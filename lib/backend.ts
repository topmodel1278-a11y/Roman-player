
import { db, auth, storage } from './firebase';
import { 
  collection, getDocs, addDoc, query, orderBy, Timestamp, 
  where, doc, setDoc, deleteDoc, getDoc, limit, onSnapshot, updateDoc,
  collectionGroup
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { sendPasswordResetEmail } from 'firebase/auth';
import { Video, Comment, SiteSettings, UserProfile } from '../types';
import { INITIAL_VIDEOS, INITIAL_COMMENTS } from './database';

const USERS_COL = collection(db, 'users');

export const api = {
  // Helper to map UI categories to the actual Firestore Collection
  getCollectionName(category: string): string {
    const cat = category.toLowerCase();
    if (cat === 'drama') return 'dramas';
    if (cat === 'stories') return 'stories';
    return 'movies'; // Default for All, Trending, Latest, Movies
  },

  // --- Site Settings ---
  async getSettings(): Promise<SiteSettings> {
    try {
      const docRef = doc(db, 'settings', 'site');
      const snap = await getDoc(docRef);
      if (snap.exists()) return snap.data() as SiteSettings;
      return {
        websiteName: "Roman Player",
        seoTitle: "Roman Player - Premium Streaming",
        seoDescription: "Watch movies, dramas and stories in high quality.",
        seoKeywords: "streaming, movies, drama, entertainment",
        footerText: "© 2025 Roman Player. All Rights Reserved."
      };
    } catch (e) {
      return { 
        websiteName: "Roman Player", 
        seoTitle: "Roman Player", 
        seoDescription: "", 
        seoKeywords: "", 
        footerText: "© 2025 Roman Player" 
      };
    }
  },

  async updateSettings(settings: SiteSettings) {
    await setDoc(doc(db, 'settings', 'site'), settings);
  },

  // --- User Management ---
  async getAllUsers(): Promise<UserProfile[]> {
    try {
      const snap = await getDocs(query(USERS_COL, orderBy('createdAt', 'desc')));
      return snap.docs.map(d => ({ uid: d.id, ...d.data() } as UserProfile));
    } catch (e) {
      return [];
    }
  },

  async updateUserStatus(uid: string, status: 'active' | 'banned') {
    await updateDoc(doc(db, 'users', uid), { status });
  },

  async deleteUser(uid: string) {
    await deleteDoc(doc(db, 'users', uid));
  },

  // --- Content Management ---
  async getCollectionCount(collName: string): Promise<number> {
    try {
      const snap = await getDocs(collection(db, collName));
      return snap.size;
    } catch { return 0; }
  },

  async addContent(collName: string, data: any) {
    await addDoc(collection(db, collName), {
      ...data,
      createdAt: Timestamp.now(),
      views: "0",
      date: new Date().getFullYear().toString()
    });
  },

  async updateContent(collName: string, id: string, data: any) {
    const docRef = doc(db, collName, id);
    await updateDoc(docRef, { ...data, updatedAt: Timestamp.now() });
  },

  async deleteContent(collName: string, id: string) {
    const docRef = doc(db, collName, id);
    await deleteDoc(docRef);
  },

  async getVideos(categoryOrColl: string = 'movies'): Promise<Video[]> {
    try {
      // Map the UI category to the actual Firestore collection name
      const collName = this.getCollectionName(categoryOrColl);
      const q = query(collection(db, collName), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      
      if (!snapshot.empty) {
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Video));
      }
      
      // Return defaults only for the main movie collection if empty
      return collName === 'movies' ? INITIAL_VIDEOS : [];
    } catch (error: any) {
      console.warn("Fetch error, using defaults:", error.message);
      return categoryOrColl === 'movies' || categoryOrColl === 'All' ? INITIAL_VIDEOS : [];
    }
  },

  // --- User Actions & Social ---
  async addVideo(video: Omit<Video, 'id'>) {
    await api.addContent('movies', video);
  },

  // FIXED: Explicit object construction to prevent Circular Structure errors
  async addToHistory(userId: string, video: Video) {
    if (!userId || !video) return;
    try {
      const historyRef = doc(db, 'users', userId, 'history', video.id);
      
      // SANITIZATION: Create a clean object with only primitive data.
      // Do NOT spread ...video directly as it may contain React synthetic events or circular refs.
      const cleanData = {
        id: String(video.id),
        title: String(video.title || ''),
        thumbnail: String(video.thumbnail || ''),
        duration: String(video.duration || ''),
        views: String(video.views || '0'),
        date: String(video.date || ''),
        uploader: String(video.uploader || ''),
        description: String(video.description || ''),
        tags: Array.isArray(video.tags) ? video.tags : [],
        src: String(video.src || ''),
        embedLink: String(video.embedLink || ''),
        embedCode: String(video.embedCode || ''),
        category: String(video.category || ''),
        type: video.type || 'embed',
        viewedAt: Timestamp.now()
      };
      
      await setDoc(historyRef, cleanData, { merge: true });
    } catch (e) {
      console.warn('History sync failed', e);
    }
  },

  async getHistory(userId: string): Promise<Video[]> {
    if (!userId) return [];
    try {
      const q = query(collection(db, 'users', userId, 'history'), orderBy('viewedAt', 'desc'), limit(20));
      const snap = await getDocs(q);
      return snap.docs.map(d => ({ id: d.id, ...d.data() } as Video));
    } catch (e) { return []; }
  },

  async getLikedVideos(userId: string): Promise<Video[]> {
    if (!userId) return [];
    try {
      const snap = await getDocs(collection(db, 'users', userId, 'likes'));
      return snap.docs.map(d => ({ id: d.id, ...d.data() } as Video));
    } catch (e) { return []; }
  },

  // FIXED: Explicit object construction
  async toggleLike(userId: string, video: Video, state: boolean) {
    if (!userId) return;
    const likeRef = doc(db, 'users', userId, 'likes', video.id);
    if (state) {
      const cleanData = {
        id: String(video.id),
        title: String(video.title),
        thumbnail: String(video.thumbnail),
        duration: String(video.duration),
        views: String(video.views),
        date: String(video.date),
        likedAt: Timestamp.now()
      };
      await setDoc(likeRef, cleanData);
    } else {
      await deleteDoc(likeRef);
    }
  },

  async getFavorites(userId: string): Promise<Video[]> {
    if (!userId) return [];
    try {
      const snap = await getDocs(collection(db, 'users', userId, 'favorites'));
      return snap.docs.map(d => ({ id: d.id, ...d.data() } as Video));
    } catch (e) { return []; }
  },

  // FIXED: Explicit object construction
  async toggleFavorite(userId: string, video: Video, state: boolean) {
    if (!userId) return;
    const favRef = doc(db, 'users', userId, 'favorites', video.id);
    if (state) {
      const cleanData = {
        id: String(video.id),
        title: String(video.title),
        thumbnail: String(video.thumbnail),
        duration: String(video.duration),
        views: String(video.views),
        date: String(video.date),
        savedAt: Timestamp.now()
      };
      await setDoc(favRef, cleanData);
    } else {
      await deleteDoc(favRef);
    }
  },

  async getUserComments(userId: string): Promise<Comment[]> {
    if (!userId) return [];
    try {
      // Use the dedicated commentHistory subcollection for better performance
      const q = query(collection(db, 'users', userId, 'commentHistory'), orderBy('timestamp', 'desc'));
      const snap = await getDocs(q);
      return snap.docs.map(doc => ({ 
        id: doc.id, 
        ...doc.data(),
        date: doc.data().timestamp?.toDate().toLocaleDateString() || 'Just now'
      } as Comment));
    } catch (e) { 
      return []; 
    }
  },

  // --- Media Upload ---
  async uploadThumbnail(file: File): Promise<string> {
    const storageRef = ref(storage, `thumbnails/${Date.now()}_${file.name}`);
    const snapshot = await uploadBytes(storageRef, file);
    return getDownloadURL(snapshot.ref);
  },

  // --- Embed Generator ---
  // STRICT FIX: Clean ID extraction to avoid Error 153
  generateEmbedCode(url: string): string {
    if (!url) return '';
    const cleanUrl = url.trim();
    
    // Regex matches: youtu.be/ID, youtube.com/v/ID, youtube.com/embed/ID, youtube.com/watch?v=ID
    const ytRegex = /(?:youtu\.be\/|youtube\.com\/(?:.*v=|.*\/)|v\/)([^?&"'>]+)/;
    const match = cleanUrl.match(ytRegex);

    if (match && match[1]) {
      // Only return the standard embed with ID. NO params.
      return `https://www.youtube.com/embed/${match[1]}`;
    }

    if (cleanUrl.includes('dood')) {
      const id = cleanUrl.split('/').pop();
      return `https://dood.li/e/${id}`;
    }
    if (cleanUrl.includes('bilibili.com')) {
      const match = cleanUrl.match(/video\/(BV[a-zA-Z0-9]+)/);
      const bvid = match ? match[1] : '';
      return `https://player.bilibili.com/player.html?bvid=${bvid}&page=1&high_quality=1`;
    }
    return cleanUrl;
  },

  // --- Core Methods ---
  subscribeToComments(videoId: string, callback: (comments: Comment[]) => void) {
    const commentsCol = collection(db, 'movies', videoId, 'comments');
    const q = query(commentsCol, orderBy('timestamp', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const comments = snapshot.docs.map(doc => ({ 
        id: doc.id, 
        ...doc.data(),
        date: doc.data().timestamp?.toDate().toLocaleDateString() || 'Just now'
      } as Comment));
      callback(comments.length > 0 ? comments : INITIAL_COMMENTS.filter(c => c.videoId === videoId));
    });
  },

  async postComment(videoId: string, text: string, user: string, userId: string, videoTitle: string): Promise<Comment> {
    const commentData = {
      user,
      userId,
      avatar: '',
      text,
      likes: 0,
      timestamp: Timestamp.now(),
      videoId,
      videoTitle
    };
    const docRef = await addDoc(collection(db, 'movies', videoId, 'comments'), commentData);
    return { ...commentData, id: docRef.id, date: 'Just now' } as Comment;
  },

  async searchVideos(queryText: string): Promise<Video[]> {
    const allVideos = await api.getVideos();
    if (!queryText) return allVideos;
    const lowerQuery = queryText.toLowerCase();
    return allVideos.filter(v => 
      v.title.toLowerCase().includes(lowerQuery) || 
      (v.category && v.category.toLowerCase().includes(lowerQuery))
    );
  },

  async resetPassword(email: string) {
    await sendPasswordResetEmail(auth, email);
  }
};
