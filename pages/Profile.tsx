
import React, { useState, useEffect } from 'react';
import { 
  History, Heart, MessageSquare, Settings, 
  Lock, Mail, Bookmark, Play, ShieldCheck, Film, Trash2, Loader2, LogOut
} from 'lucide-react';
import { Video, Comment } from '../types';
import { api } from '../lib/backend';
import { db, auth } from '../lib/firebase';
import { collection, getDocs, writeBatch, doc, query, orderBy, deleteDoc } from 'firebase/firestore';
import { signOut } from 'firebase/auth';

export const ProfilePage = ({ user, onVideoSelect }: { user: any, onVideoSelect: (v: Video) => void }) => {
  const [activeTab, setActiveTab] = useState<'history' | 'likes' | 'favorites' | 'comments' | 'settings'>('history');
  const [history, setHistory] = useState<Video[]>([]);
  const [likes, setLikes] = useState<Video[]>([]);
  const [favorites, setFavorites] = useState<Video[]>([]);
  const [comments, setComments] = useState<any[]>([]); 
  const [loading, setLoading] = useState(true);
  const [clearing, setClearing] = useState(false);

  useEffect(() => {
    if (user) {
      loadUserData();
    }
  }, [user, activeTab]);

  const loadUserData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'history') setHistory(await api.getHistory(user.uid));
      if (activeTab === 'likes') setLikes(await api.getLikedVideos(user.uid));
      if (activeTab === 'favorites') setFavorites(await api.getFavorites(user.uid));
      if (activeTab === 'comments') setComments(await api.getUserComments(user.uid));
    } catch (e) {
      console.error("Data load failed:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = async () => {
    if (!user || clearing) return;
    
    let subColl = '';
    let label = '';
    
    switch (activeTab) {
      case 'history': subColl = 'history'; label = 'Watch History'; break;
      case 'likes': subColl = 'likes'; label = 'Liked Videos'; break;
      case 'favorites': subColl = 'favorites'; label = 'Saved Videos'; break;
      case 'comments': subColl = 'commentHistory'; label = 'Comment History'; break;
      default: return;
    }

    if (!window.confirm(`Are you sure you want to wipe your entire ${label}? This cannot be undone.`)) return;

    setClearing(true);
    try {
      // BATCH DELETE LOGIC
      const batch = writeBatch(db);
      const q = query(collection(db, 'users', user.uid, subColl));
      const snapshot = await getDocs(q);
      
      if (snapshot.empty) {
        setClearing(false);
        return;
      }

      snapshot.docs.forEach(d => {
        batch.delete(d.ref);
      });
      
      await batch.commit();
      
      // Update local state immediately
      if (activeTab === 'history') setHistory([]);
      if (activeTab === 'likes') setLikes([]);
      if (activeTab === 'favorites') setFavorites([]);
      if (activeTab === 'comments') setComments([]);
    } catch (e) {
      console.error("Batch clear failed:", e);
      alert("Failed to clear data. Please try again.");
    } finally {
      setClearing(false);
    }
  };

  const handleLogout = () => {
    signOut(auth);
  };

  const tabs = [
    { id: 'history', label: 'History', icon: History },
    { id: 'favorites', label: 'Saved', icon: Bookmark },
    { id: 'likes', label: 'Liked', icon: Heart },
    { id: 'comments', label: 'My Comments', icon: MessageSquare },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const currentTabInfo = tabs.find(t => t.id === activeTab);
  const TabIcon = currentTabInfo?.icon;

  const EmptyState = ({ message, icon: Icon }: { message: string, icon: any }) => (
    <div className="flex flex-col items-center justify-center py-20 text-gray-500">
      <div className="h-16 w-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
        <Icon className="h-8 w-8 opacity-50" />
      </div>
      <p className="font-bold">{message}</p>
    </div>
  );

  return (
    <div className="mx-auto max-w-6xl p-4 lg:p-12 animate-fadeIn">
      {/* Profile Header */}
      <div className="mb-12 flex flex-col items-center gap-6 rounded-[2.5rem] bg-gradient-to-br from-surface to-black p-10 border border-white/5 md:flex-row shadow-2xl">
        <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-primary text-4xl font-black text-white shadow-xl shadow-primary/20">
          {user.email[0].toUpperCase()}
        </div>
        <div className="flex-1 text-center md:text-left">
          <h1 className="text-3xl font-black text-white">{user.email.split('@')[0]}</h1>
          <p className="mt-2 text-gray-500 font-medium flex items-center gap-2 justify-center md:justify-start">
            <Mail className="h-4 w-4" /> {user.email}
          </p>
          <div className="mt-4 flex gap-3 justify-center md:justify-start">
             <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">Free Plan</span>
             <span className="bg-green-500/10 text-green-500 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">Active</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-10 flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-3 whitespace-nowrap rounded-2xl px-6 py-4 text-sm font-black uppercase tracking-widest transition-all ${
              activeTab === tab.id ? 'bg-primary text-white scale-105 shadow-lg shadow-primary/20' : 'bg-white/5 text-gray-500 hover:bg-white/10'
            }`}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="min-h-[400px]">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black text-white flex items-center gap-3">
                {TabIcon && <TabIcon className="text-primary h-5 w-5" />}
                {currentTabInfo?.label}
              </h2>
              {activeTab !== 'settings' && (history.length > 0 || likes.length > 0 || favorites.length > 0 || comments.length > 0) && (
                <button 
                  onClick={handleClearHistory}
                  disabled={clearing}
                  className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-red-500 hover:text-red-400 bg-red-500/5 px-4 py-2 rounded-xl border border-red-500/10 transition-all hover:bg-red-500/10 disabled:opacity-50"
                >
                  {clearing ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3 w-3" />}
                  Clear {currentTabInfo?.label}
                </button>
              )}
            </div>

            {/* CONTENT RENDERERS */}
            {(activeTab === 'history' || activeTab === 'likes' || activeTab === 'favorites') && (
              (() => {
                const data = activeTab === 'history' ? history : activeTab === 'likes' ? likes : favorites;
                if (data.length === 0) return <EmptyState message={`No ${activeTab} found`} icon={TabIcon || History} />;
                
                return (
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {data.map(video => (
                      <div key={video.id} onClick={() => onVideoSelect(video)} className="group cursor-pointer overflow-hidden rounded-2xl border border-white/5 bg-surface transition-all hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10">
                        <div className="relative aspect-video">
                          <img src={video.thumbnail} className="h-full w-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" alt={video.title} />
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
                            <div className="h-12 w-12 rounded-full bg-primary flex items-center justify-center">
                                <Play className="h-5 w-5 fill-white text-white ml-1" />
                            </div>
                          </div>
                          <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/80 text-[10px] font-bold text-white">{video.duration}</div>
                        </div>
                        <div className="p-4">
                            <h3 className="line-clamp-1 font-bold text-white text-sm group-hover:text-primary transition-colors">{video.title}</h3>
                            <p className="text-xs text-gray-500 mt-1">{video.views} views • {video.date}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()
            )}

            {activeTab === 'comments' && (
              <div className="grid grid-cols-1 gap-4">
                {comments.length > 0 ? comments.map(comment => (
                  <div key={comment.id} className="group flex gap-6 rounded-3xl border border-white/5 bg-surface p-6 hover:border-primary/30 transition-all">
                    <div className="h-20 w-32 flex-shrink-0 overflow-hidden rounded-2xl bg-black border border-white/5">
                      <img src={comment.videoThumbnail} className="h-full w-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" alt="Thumbnail" />
                    </div>
                    <div className="flex-1 flex flex-col justify-center">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-sm font-black text-white flex items-center gap-2">
                            <Film className="h-3 w-3 text-primary" /> 
                            {comment.videoTitle}
                        </h4>
                        <span className="text-[10px] text-gray-600 font-bold uppercase">{comment.date}</span>
                      </div>
                      <p className="text-sm text-gray-300 leading-relaxed bg-white/5 p-3 rounded-xl border border-white/5">"{comment.text}"</p>
                    </div>
                  </div>
                )) : <EmptyState message="No comments posted yet" icon={MessageSquare} />}
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="max-w-2xl mx-auto space-y-6">
                 <div className="bg-surface p-8 rounded-[2rem] border border-white/5">
                    <h3 className="text-lg font-black text-white mb-6">Account Settings</h3>
                    
                    <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl">
                            <div className="flex items-center gap-4">
                                <Mail className="text-gray-400" />
                                <div>
                                    <p className="text-sm font-bold text-white">Email Address</p>
                                    <p className="text-xs text-gray-500">{user.email}</p>
                                </div>
                            </div>
                            <span className="text-xs text-gray-500 bg-black/20 px-3 py-1 rounded-full">Verified</span>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl">
                            <div className="flex items-center gap-4">
                                <Lock className="text-gray-400" />
                                <div>
                                    <p className="text-sm font-bold text-white">Password</p>
                                    <p className="text-xs text-gray-500">Last changed recently</p>
                                </div>
                            </div>
                            <button onClick={() => api.resetPassword(user.email)} className="text-xs font-bold text-primary hover:underline">Reset</button>
                        </div>
                    </div>
                 </div>

                 <button 
                    onClick={handleLogout}
                    className="w-full py-4 rounded-2xl bg-red-500/10 text-red-500 font-black uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all flex items-center justify-center gap-2"
                 >
                    <LogOut className="h-4 w-4" /> Sign Out
                 </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
