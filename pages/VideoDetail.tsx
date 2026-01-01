
import React, { useState, useEffect } from 'react';
import { 
  ThumbsUp, Share2, MessageCircle, Send, Check, Bookmark, Calendar, Eye, Trash2, Loader2
} from 'lucide-react';
import { Video, Comment } from '../types';
import { db } from '../lib/firebase';
import { 
  collection, 
  query, 
  orderBy, 
  onSnapshot, 
  Timestamp,
  doc,
  setDoc,
  deleteDoc,
  writeBatch
} from 'firebase/firestore';
import { api } from '../lib/backend';

export const VideoDetailPage = ({ 
  video, 
  allVideos, 
  onVideoSelect,
  user
}: { 
  video: Video; 
  allVideos: Video[];
  onVideoSelect: (v: Video) => void;
  user?: any;
}) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [posting, setPosting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  // Ensure iframe only renders on client to avoid hydration mismatches
  useEffect(() => {
    setMounted(true);
    window.scrollTo(0, 0);
  }, [video.id]);

  // CRITICAL: Pure ID extraction. No extra parameters.
  const getCleanEmbedUrl = (url: string) => {
    if (!url) return "";
    const cleanUrl = url.trim();

    // Regex to extract ONLY the 11-char ID from any YouTube link format
    const ytRegex = /(?:youtu\.be\/|youtube\.com\/(?:.*v=|.*\/)|v\/)([^?&"'>]+)/;
    const match = cleanUrl.match(ytRegex);

    if (match && match[1]) {
      // Return bare bones embed URL. 
      // NO origin param. NO generic params.
      return `https://www.youtube.com/embed/${match[1]}`;
    }

    // Fallbacks
    if (cleanUrl.includes('dood')) return cleanUrl.replace('/d/', '/e/');
    if (cleanUrl.includes('bilibili')) {
       const bvid = cleanUrl.match(/video\/(BV[a-zA-Z0-9]+)/)?.[1];
       if (bvid) return `https://player.bilibili.com/player.html?bvid=${bvid}&page=1&high_quality=1`;
    }
    
    return cleanUrl;
  };

  useEffect(() => {
    const commentsRef = collection(db, 'movies', video.id, 'comments');
    const q = query(commentsRef, orderBy('timestamp', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedComments = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        date: doc.data().timestamp?.toDate()?.toLocaleDateString() || 'Just now'
      } as Comment));
      setComments(fetchedComments);
    });
    
    if (user) {
      api.addToHistory(user.uid, video);
      checkUserInteractions();
    }

    return () => unsubscribe();
  }, [video.id, user]);

  const checkUserInteractions = async () => {
    if (!user) return;
    try {
      const userLikes = await api.getLikedVideos(user.uid);
      const userSaved = await api.getFavorites(user.uid);
      setIsLiked(userLikes.some(v => v.id === video.id));
      setIsSaved(userSaved.some(v => v.id === video.id));
    } catch (e) {
      console.warn("Interactions check failed", e);
    }
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !user || posting) return;
    
    setPosting(true);
    const commentText = newComment.trim();
    setNewComment('');

    try {
      const timestamp = Timestamp.now();
      const sharedCommentId = doc(collection(db, 'temp')).id;
      
      const commentData = {
        user: user.email || 'User',
        userId: user.uid,
        avatar: '',
        text: commentText,
        likes: 0,
        timestamp: timestamp,
        videoId: video.id,
        videoTitle: video.title,
        videoThumbnail: video.thumbnail
      };

      await setDoc(doc(db, 'movies', video.id, 'comments', sharedCommentId), commentData);
      await setDoc(doc(db, 'users', user.uid, 'commentHistory', sharedCommentId), commentData);
    } catch (e) {
      console.error("Post comment error", e);
      alert("Could not post comment.");
    } finally {
      setPosting(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!user || deletingId) return;
    if (!window.confirm("Permanently delete this comment?")) return;

    setDeletingId(commentId);
    try {
      await deleteDoc(doc(db, 'movies', video.id, 'comments', commentId));
      await deleteDoc(doc(db, 'users', user.uid, 'commentHistory', commentId));
    } catch (e) {
      console.error("Delete error", e);
      alert("Failed to delete comment.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const relatedVideos = allVideos.filter(v => v.id !== video.id).slice(0, 8);
  const embedSrc = getCleanEmbedUrl(video.embedLink || video.src || '');

  return (
    <div className="px-4 py-6 lg:px-12 lg:py-10 animate-fadeIn">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {/* PLAYER CONTAINER */}
          <div className="relative w-full aspect-video overflow-hidden rounded-xl bg-black shadow-2xl ring-1 ring-white/10">
            {mounted ? (
              <iframe
                src={embedSrc}
                className="w-full h-full absolute top-0 left-0 border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                title={video.title}
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-surface z-10">
                <Loader2 className="h-10 w-10 text-primary animate-spin" />
              </div>
            )}
          </div>

          <div className="mt-8">
            <div className="flex flex-wrap items-start justify-between gap-6 border-b border-white/5 pb-8">
              <div className="flex-1">
                <h1 className="text-2xl font-black text-white md:text-4xl">{video.title}</h1>
                <div className="mt-4 flex items-center gap-6 text-xs font-bold uppercase tracking-widest text-gray-500">
                  <span className="flex items-center gap-2"><Eye className="h-4 w-4" /> {video.views} Views</span>
                  <span className="flex items-center gap-2"><Calendar className="h-4 w-4" /> {video.date}</span>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => user ? api.toggleLike(user.uid, video, !isLiked).then(() => setIsLiked(!isLiked)) : alert("Please sign in")}
                  className={`flex h-12 items-center gap-3 rounded-2xl px-6 text-sm font-black transition-all ${
                    isLiked ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-white/5 text-gray-400 hover:bg-white/10'
                  }`}
                >
                  <ThumbsUp className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
                  {isLiked ? 'LIKED' : 'LIKE'}
                </button>
                <button 
                  onClick={() => user ? api.toggleFavorite(user.uid, video, !isSaved).then(() => setIsSaved(!isSaved)) : alert("Please sign in")}
                  className={`flex h-12 items-center gap-3 rounded-2xl px-6 text-sm font-black transition-all ${
                    isSaved ? 'bg-accent text-white shadow-lg shadow-accent/20' : 'bg-white/5 text-gray-400 hover:bg-white/10'
                  }`}
                >
                  <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
                  {isSaved ? 'SAVED' : 'SAVE'}
                </button>
                <button onClick={handleShare} className="flex h-12 items-center gap-3 rounded-2xl bg-white/5 px-6 text-sm font-black text-gray-400 hover:bg-white/10 transition-all">
                  {isCopied ? <Check className="h-4 w-4 text-green-500" /> : <Share2 className="h-4 w-4" />}
                  {isCopied ? 'COPIED' : 'SHARE'}
                </button>
              </div>
            </div>

            <div className="mt-12">
              <h3 className="mb-8 text-xl font-black text-white flex items-center gap-3">
                 <MessageCircle className="h-6 w-6 text-primary" />
                 {comments.length} Discussion
              </h3>
              
              {user ? (
                <div className="mb-12">
                  <form onSubmit={handlePostComment} className="flex gap-5">
                    <div className="h-12 w-12 flex-shrink-0 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center font-black text-white shadow-lg">
                      {user.email[0].toUpperCase()}
                    </div>
                    <div className="flex-1 space-y-3">
                        <textarea 
                          value={newComment}
                          onChange={(e) => setNewComment(e.target.value)}
                          placeholder="Join the discussion..."
                          rows={2}
                          className="w-full rounded-2xl border border-white/10 bg-black/30 p-4 text-sm text-white focus:border-primary/50 focus:outline-none transition-all"
                        />
                        <div className="flex justify-end">
                          <button type="submit" disabled={!newComment.trim() || posting} className="flex items-center gap-2 rounded-xl bg-primary px-8 py-3 text-xs font-black uppercase text-white hover:bg-blue-600 disabled:opacity-50 transition-all">
                              {posting ? 'Posting...' : 'Add Comment'} <Send className="h-3 w-3" />
                          </button>
                        </div>
                    </div>
                  </form>
                </div>
              ) : (
                <div className="mb-12 rounded-2xl bg-white/5 p-8 text-center border border-dashed border-white/10">
                   <p className="text-sm text-gray-500 font-bold uppercase tracking-widest">Sign in to participate</p>
                </div>
              )}

              <div className="space-y-8">
                 {comments.map(comment => (
                    <div key={comment.id} className="flex gap-5 group animate-fadeIn">
                       <div className="h-12 w-12 flex-shrink-0 rounded-2xl bg-white/5 flex items-center justify-center font-black text-gray-600 border border-white/5">
                          {comment.user ? comment.user[0].toUpperCase() : '?'}
                       </div>
                       <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                             <div className="flex items-center gap-3">
                                <span className="text-sm font-black text-white">{comment.user}</span>
                                <span className="text-[10px] font-bold text-gray-600 uppercase tracking-widest">{comment.date}</span>
                             </div>
                             {user && comment.userId === user.uid && (
                               <button 
                                 onClick={() => handleDeleteComment(comment.id)}
                                 className="text-gray-600 hover:text-red-500 transition-colors p-2 rounded-lg hover:bg-red-500/10"
                                 title="Delete this comment"
                               >
                                 {deletingId === comment.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                               </button>
                             )}
                          </div>
                          <p className="text-sm text-gray-400 leading-relaxed bg-white/5 p-4 rounded-2xl border border-white/5">
                            {comment.text}
                          </p>
                       </div>
                    </div>
                 ))}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-gray-500">Up Next</h3>
          <div className="flex flex-col gap-5">
            {relatedVideos.map(rv => (
              <div key={rv.id} className="group flex gap-4 cursor-pointer" onClick={() => onVideoSelect(rv)}>
                <div className="relative h-24 w-40 flex-shrink-0 overflow-hidden rounded-2xl bg-black border border-white/10">
                  <img src={rv.thumbnail} className="h-full w-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" alt={rv.title} />
                </div>
                <div className="flex-1 py-1">
                  <h4 className="line-clamp-2 text-sm font-black text-white group-hover:text-primary transition-colors">{rv.title}</h4>
                  <div className="mt-2 text-[10px] font-bold text-gray-500 uppercase">{rv.views} Views</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
