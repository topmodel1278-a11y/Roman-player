
import React, { useState, useEffect } from 'react';
import { 
  Send, Film, Tag, Type, FileText, Image as ImageIcon, 
  Link as LinkIcon, CheckCircle, AlertCircle, Loader2, Save
} from 'lucide-react';
import { api } from '../../lib/backend';

interface ContentFormProps {
  initialData?: any;
  onSubmit: (data: any) => Promise<void>;
  loading: boolean;
  successMessage?: string | null;
  errorMessage?: string | null;
  isEdit?: boolean;
}

export const ContentForm = ({ 
  initialData, 
  onSubmit, 
  loading, 
  successMessage, 
  errorMessage,
  isEdit = false 
}: ContentFormProps) => {
  const [form, setForm] = useState({
    category: 'movies',
    title: '',
    description: '',
    hashtags: '',
    thumbnailUrl: '',
    videoUrl: ''
  });
  const [thumbnailUploading, setThumbnailUploading] = useState(false);

  useEffect(() => {
    if (initialData) {
      setForm({
        category: initialData.category?.toLowerCase() || 'movies',
        title: initialData.title || '',
        description: initialData.description || '',
        hashtags: (initialData.tags || []).join(', '),
        thumbnailUrl: initialData.thumbnail || '',
        videoUrl: initialData.embedLink || initialData.src || ''
      });
    }
  }, [initialData]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setThumbnailUploading(true);
    try {
      const url = await api.uploadThumbnail(file);
      setForm(prev => ({ ...prev, thumbnailUrl: url }));
    } catch (err: any) {
      alert("Thumbnail upload failed: " + err.message);
    } finally {
      setThumbnailUploading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form onSubmit={handleFormSubmit} className="space-y-6 lg:space-y-8 pb-32">
      {/* Status Messages */}
      {successMessage && (
        <div className="p-5 bg-green-500/10 border border-green-500/20 text-green-500 rounded-2xl flex items-center justify-center gap-3 animate-fadeIn">
          <CheckCircle className="h-5 w-5" />
          <span className="font-bold text-sm uppercase tracking-wider">{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-5 bg-red-500/10 border border-red-500/20 text-red-500 rounded-2xl flex items-center gap-3 animate-fadeIn">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span className="text-sm font-bold">{errorMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:gap-8">
        {/* Detail Section */}
        <div className="space-y-6 bg-black/20 p-5 lg:p-8 rounded-[2rem] border border-white/5">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Video Title</label>
            <input 
              required 
              value={form.title} 
              onChange={e => setForm({...form, title: e.target.value})} 
              className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 px-6 text-white text-base lg:text-lg font-bold outline-none focus:border-primary transition-all" 
              placeholder="e.g. Inception (2010)"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Description</label>
            <textarea 
              required 
              rows={3} 
              value={form.description} 
              onChange={e => setForm({...form, description: e.target.value})} 
              className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 px-6 text-white outline-none focus:border-primary transition-all resize-none" 
              placeholder="Enter plot summary..." 
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Category</label>
              <select 
                value={form.category}
                onChange={e => setForm({...form, category: e.target.value})}
                className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 px-6 text-white outline-none focus:border-primary appearance-none cursor-pointer"
              >
                <option value="movies">Movies</option>
                <option value="dramas">Dramas</option>
                <option value="stories">Stories</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Hashtags</label>
              <input 
                value={form.hashtags} 
                onChange={e => setForm({...form, hashtags: e.target.value})} 
                className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 px-6 text-white outline-none focus:border-primary transition-all" 
                placeholder="Drama, Action..."
              />
            </div>
          </div>
        </div>

        {/* Assets Section */}
        <div className="space-y-6 bg-black/20 p-5 lg:p-8 rounded-[2rem] border border-white/5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Source Link</label>
                <div className="relative">
                  <LinkIcon className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-600" />
                  <input 
                    required 
                    value={form.videoUrl} 
                    onChange={e => setForm({...form, videoUrl: e.target.value})} 
                    className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 pl-12 pr-6 text-white outline-none focus:border-primary transition-all" 
                    placeholder="https://..."
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Thumbnail</label>
                <input 
                  value={form.thumbnailUrl} 
                  onChange={e => setForm({...form, thumbnailUrl: e.target.value})} 
                  className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 px-6 text-white outline-none focus:border-primary mb-4" 
                  placeholder="https://image.url"
                />
                <div className="relative group">
                  <input type="file" onChange={handleFileUpload} className="hidden" id="admin-file-upload" accept="image/*" />
                  <label htmlFor="admin-file-upload" className={`w-full h-32 bg-black/40 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-all ${thumbnailUploading ? 'border-primary/50 opacity-50' : 'border-white/10 hover:border-primary/40'}`}>
                    {thumbnailUploading ? <Loader2 className="h-6 w-6 text-primary animate-spin" /> : <ImageIcon className="h-6 w-6 text-gray-600" />}
                    <span className="text-[9px] font-bold uppercase mt-2 text-gray-500">Quick Upload</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex flex-col">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2 mb-2">Poster Preview</label>
              <div className="flex-1 min-h-[200px] bg-black/60 rounded-2xl border border-white/5 overflow-hidden flex items-center justify-center">
                {form.thumbnailUrl ? (
                  <img src={form.thumbnailUrl} className="w-full h-full object-cover" alt="Preview" />
                ) : (
                  <ImageIcon className="h-10 w-10 text-gray-800" />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <button 
        type="submit"
        disabled={loading || thumbnailUploading}
        className="w-full bg-primary hover:bg-blue-600 text-white font-black py-5 rounded-2xl flex items-center justify-center gap-3 transition-all active:scale-[0.98] shadow-2xl shadow-primary/30 disabled:opacity-50"
      >
        {loading ? <Loader2 className="h-6 w-6 animate-spin" /> : isEdit ? <><Save className="h-5 w-5" /> UPDATE CONTENT</> : <><Send className="h-5 w-5" /> PUBLISH TO LIBRARY</>}
      </button>
    </form>
  );
};
