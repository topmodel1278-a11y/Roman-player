
import React, { useState } from 'react';
import { api } from '../lib/backend';
import { Video } from '../types';
import { Plus, Link, Image, Film, Tag, AlertCircle, CheckCircle } from 'lucide-react';

export const AdminPage = ({ onVideoAdded }: { onVideoAdded: () => void }) => {
  const [formData, setFormData] = useState({
    title: '',
    thumbnail: '',
    category: '',
    embedLink: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const newVideo: Omit<Video, 'id'> = {
        title: formData.title,
        thumbnail: formData.thumbnail,
        duration: 'N/A',
        views: '0',
        date: new Date().toLocaleDateString(),
        uploader: 'Admin',
        description: 'Premium content added via Roman Player Admin.',
        tags: [formData.category],
        type: 'embed',
        embedLink: formData.embedLink,
        category: formData.category
      };

      await api.addVideo(newVideo);
      setSuccess(true);
      setFormData({ title: '', thumbnail: '', category: '', embedLink: '' });
      onVideoAdded();
      setTimeout(() => setSuccess(false), 5000);
    } catch (e: any) {
      console.error(e);
      if (e.code === 'permission-denied') {
        setError("You do not have permission to write to the database. Please ensure you are logged in as an administrator.");
      } else {
        setError(e.message || 'Failed to add movie. Check your connection or Firestore setup.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl p-4 lg:p-8 animate-fadeIn">
      <div className="mb-8 flex items-center gap-3 border-b border-white/10 pb-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/20 text-primary">
          <Film className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Roman Admin Panel</h1>
          <p className="text-gray-400">Expand the cinematic library</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 rounded-[2rem] bg-surface p-8 shadow-2xl ring-1 ring-white/5">
        {success && (
          <div className="flex items-center gap-3 rounded-xl bg-green-500/10 p-4 text-sm font-bold text-green-500 border border-green-500/20">
            <CheckCircle className="h-5 w-5" /> Movie added successfully!
          </div>
        )}

        {error && (
          <div className="flex items-start gap-3 rounded-xl bg-red-500/10 p-4 text-sm text-red-500 border border-red-500/20">
            <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold uppercase tracking-wider text-[10px]">Permission Error</p>
              <p className="mt-1 opacity-90">{error}</p>
            </div>
          </div>
        )}

        <div className="space-y-2">
          <label className="text-xs font-black uppercase tracking-widest text-gray-500 ml-1">Movie Title</label>
          <input
            required
            value={formData.title}
            onChange={e => setFormData({...formData, title: e.target.value})}
            className="w-full rounded-xl border border-white/10 bg-black/30 p-4 text-white placeholder-gray-700 focus:border-primary/50 focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all"
            placeholder="The Last Roman"
          />
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-gray-500 ml-1">
              Thumbnail URL
            </label>
            <input
              required
              value={formData.thumbnail}
              onChange={e => setFormData({...formData, thumbnail: e.target.value})}
              className="w-full rounded-xl border border-white/10 bg-black/30 p-4 text-white placeholder-gray-700 focus:border-primary/50 focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all"
              placeholder="https://images.com/poster.jpg"
            />
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-gray-500 ml-1">
              Category
            </label>
            <input
              required
              value={formData.category}
              onChange={e => setFormData({...formData, category: e.target.value})}
              className="w-full rounded-xl border border-white/10 bg-black/30 p-4 text-white placeholder-gray-700 focus:border-primary/50 focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all"
              placeholder="Action, Movies, Drama..."
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-gray-500 ml-1">
            Embed URL (HLS or Iframe)
          </label>
          <input
            required
            value={formData.embedLink}
            onChange={e => setFormData({...formData, embedLink: e.target.value})}
            className="w-full rounded-xl border border-white/10 bg-black/30 p-4 text-white placeholder-gray-700 focus:border-primary/50 focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all"
            placeholder="https://player.vimeo.com/..."
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-3 rounded-2xl bg-primary py-5 text-sm font-black uppercase tracking-[0.2em] text-white shadow-xl shadow-primary/20 transition-all hover:bg-blue-600 disabled:opacity-50 active:scale-95"
        >
          {loading ? (
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          ) : (
            <><Plus className="h-5 w-5" /> PUBLISH MOVIE</>
          )}
        </button>
      </form>
    </div>
  );
};
