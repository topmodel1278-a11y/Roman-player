
import React, { useState, useEffect } from 'react';
import { Search, Trash2, Edit2, Filter, X, Film, CheckCircle } from 'lucide-react';
import { db } from '../../lib/firebase';
import { collection, query, orderBy, getDocs, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { api } from '../../lib/backend';
import { Video } from '../../types';
import { ContentForm } from '../../components/Admin/ContentForm';

export const LibraryManager = ({ onVideoAdded }: { onVideoAdded: () => void }) => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('movies'); // maps directly to collection names
  const [searchTerm, setSearchTerm] = useState('');
  
  // Edit State
  const [editingVideo, setEditingVideo] = useState<Video | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    fetchVideos();
  }, [filter]);

  const fetchVideos = async () => {
    setLoading(true);
    try {
      // Direct Firestore Query for robustness
      // Use the 'filter' state as the collection name
      const q = query(collection(db, filter), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Video));
      setVideos(data);
    } catch (e) {
      console.error("Fetch failed:", e);
      setVideos([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this content? This cannot be undone.")) return;
    try {
      // Direct Firestore Delete
      await deleteDoc(doc(db, filter, id));
      
      // Update local state immediately
      setVideos(prev => prev.filter(v => v.id !== id));
      onVideoAdded(); // Trigger global refresh
    } catch (e) {
      console.error("Delete failed:", e);
      alert("Failed to delete content. Please check permissions.");
    }
  };

  const handleUpdate = async (formData: any) => {
    if (!editingVideo) return;
    setIsUpdating(true);
    try {
      const finalEmbed = api.generateEmbedCode(formData.videoUrl);
      const updateData = {
        title: formData.title,
        description: formData.description,
        thumbnail: formData.thumbnailUrl,
        embedLink: formData.videoUrl,
        embedCode: finalEmbed,
        tags: formData.hashtags.split(',').map((s: string) => s.trim()),
        category: filter.charAt(0).toUpperCase() + filter.slice(1) // Capitalize for display
      };

      // Direct Firestore Update
      const docRef = doc(db, filter, editingVideo.id);
      await updateDoc(docRef, updateData);

      setEditingVideo(null);
      fetchVideos();
      onVideoAdded();
    } catch (e) {
      console.error(e);
      alert("Update failed.");
    } finally {
      setIsUpdating(false);
    }
  };

  const filteredVideos = videos.filter(v => 
    v.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 lg:space-y-10 pb-24">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h3 className="text-2xl lg:text-3xl font-black text-white tracking-tighter">Library Manager</h3>
          <p className="text-gray-500 font-bold uppercase tracking-widest text-xs mt-1">Browse and moderate global content</p>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="relative w-full sm:w-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
            <input 
              placeholder="Search library..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-64 lg:w-80 bg-surface border border-white/5 rounded-2xl py-3 pl-12 pr-6 text-sm outline-none focus:border-primary"
            />
          </div>
          
          <div className="flex bg-surface p-1 rounded-2xl border border-white/5 w-full sm:w-auto overflow-x-auto">
            {['movies', 'dramas', 'stories'].map((cat) => (
              <button 
                key={cat}
                onClick={() => setFilter(cat)} 
                className={`flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-black uppercase transition-all whitespace-nowrap ${filter === cat ? 'bg-primary text-white shadow-lg' : 'text-gray-500 hover:text-white'}`}
              >
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-surface rounded-[2rem] lg:rounded-[3rem] border border-white/5 overflow-hidden shadow-2xl">
        {loading ? (
          <div className="p-20 flex flex-col items-center justify-center gap-4">
            <div className="h-10 w-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
            <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest">Accessing Cloud...</p>
          </div>
        ) : filteredVideos.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead>
                <tr className="border-b border-white/5 text-left">
                  <th className="p-4 lg:p-8 text-[10px] font-black uppercase tracking-widest text-gray-500">Content</th>
                  <th className="p-4 lg:p-8 text-[10px] font-black uppercase tracking-widest text-gray-500">Stats</th>
                  <th className="p-4 lg:p-8 text-[10px] font-black uppercase tracking-widest text-gray-500 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredVideos.map((video) => (
                  <tr key={video.id} className="group hover:bg-white/[0.02] transition-colors">
                    <td className="p-4 lg:p-8">
                      <div className="flex items-center gap-4 lg:gap-6">
                        <div className="h-16 w-28 lg:h-20 lg:w-36 rounded-xl overflow-hidden bg-black shrink-0 border border-white/5">
                          <img src={video.thumbnail} className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity" alt={video.title} />
                        </div>
                        <div>
                          <h4 className="font-bold text-white group-hover:text-primary transition-colors text-sm lg:text-base">{video.title}</h4>
                          <p className="text-xs text-gray-500 mt-1 line-clamp-1 max-w-xs">{video.description}</p>
                          <div className="mt-2 flex gap-2">
                             {video.tags?.map((tag, i) => (
                               <span key={i} className="px-2 py-0.5 rounded bg-white/5 text-[10px] text-gray-400 border border-white/5">{tag}</span>
                             ))}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 lg:p-8">
                      <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Views: <span className="text-white">{video.views || '0'}</span></span>
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Date: <span className="text-white">{video.date || 'N/A'}</span></span>
                      </div>
                    </td>
                    <td className="p-4 lg:p-8 text-right">
                      <div className="flex items-center justify-end gap-2 lg:gap-3 lg:opacity-0 lg:group-hover:opacity-100 transition-all">
                        <button onClick={() => setEditingVideo(video)} className="p-2 lg:p-3 bg-white/5 rounded-xl text-gray-400 hover:text-white hover:bg-white/10 transition-all"><Edit2 className="h-4 w-4" /></button>
                        <button onClick={() => handleDelete(video.id)} className="p-2 lg:p-3 bg-red-500/10 rounded-xl text-red-500 hover:bg-red-500 hover:text-white transition-all"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-20 text-center">
            <Filter className="h-10 w-10 text-gray-800 mx-auto mb-4" />
            <h4 className="text-lg font-black text-white">No content found</h4>
            <p className="text-gray-500 text-sm mt-2">Try adding some videos via Upload Center</p>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {editingVideo && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fadeIn">
          <div className="bg-surface w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[2rem] lg:rounded-[3rem] border border-white/10 shadow-2xl relative custom-scrollbar">
            <button 
              onClick={() => setEditingVideo(null)} 
              className="sticky top-4 lg:top-8 float-right mr-4 lg:mr-8 z-50 p-2 lg:p-3 rounded-full bg-black/50 hover:bg-white/10 text-white transition-all"
            >
              <X className="h-5 w-5 lg:h-6 lg:w-6" />
            </button>
            
            <div className="p-6 lg:p-12">
              <div className="flex items-center gap-4 mb-8 lg:mb-10">
                <div className="h-10 w-10 lg:h-12 lg:w-12 rounded-2xl bg-primary/20 text-primary flex items-center justify-center">
                  <Film className="h-5 w-5 lg:h-6 lg:w-6" />
                </div>
                <div>
                  <h3 className="text-xl lg:text-2xl font-black text-white uppercase tracking-tighter">Edit Content</h3>
                  <p className="text-gray-500 text-xs font-bold uppercase tracking-widest">Updating: {editingVideo.title}</p>
                </div>
              </div>

              <ContentForm 
                isEdit 
                initialData={editingVideo} 
                onSubmit={handleUpdate} 
                loading={isUpdating} 
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
