
import React, { useState, useEffect } from 'react';
import { Save, Globe, Search, Tag, FileText } from 'lucide-react';
import { api } from '../../lib/backend';
import { SiteSettings } from '../../types';

export const GeneralSettings = () => {
  const [settings, setSettings] = useState<SiteSettings>({
    websiteName: '', seoTitle: '', seoDescription: '', seoKeywords: '', footerText: ''
  });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    api.getSettings().then(setSettings);
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.updateSettings(settings);
      setStatus('Settings Saved Successfully!');
      setTimeout(() => setStatus(null), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <form onSubmit={handleSave} className="space-y-8 bg-surface p-10 rounded-[3rem] border border-white/5 shadow-2xl">
        {status && (
          <div className="p-4 bg-green-500/10 text-green-500 rounded-2xl text-sm font-bold text-center animate-fadeIn">
            {status}
          </div>
        )}

        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-[0.2em] text-gray-500 flex items-center gap-2">
              <Globe className="h-3 w-3" /> Website Name
            </label>
            <input 
              value={settings.websiteName}
              onChange={e => setSettings({...settings, websiteName: e.target.value})}
              className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-[0.2em] text-gray-500 flex items-center gap-2">
              <Search className="h-3 w-3" /> SEO Meta Title
            </label>
            <input 
              value={settings.seoTitle}
              onChange={e => setSettings({...settings, seoTitle: e.target.value})}
              className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white focus:border-primary outline-none transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-[0.2em] text-gray-500 flex items-center gap-2">
              <FileText className="h-3 w-3" /> SEO Description
            </label>
            <textarea 
              rows={3}
              value={settings.seoDescription}
              onChange={e => setSettings({...settings, seoDescription: e.target.value})}
              className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white focus:border-primary outline-none transition-all resize-none"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-[0.2em] text-gray-500 flex items-center gap-2">
              <Tag className="h-3 w-3" /> Keywords
            </label>
            <input 
              value={settings.seoKeywords}
              onChange={e => setSettings({...settings, seoKeywords: e.target.value})}
              placeholder="movies, drama, etc"
              className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white focus:border-primary outline-none transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-[0.2em] text-gray-500 flex items-center gap-2">
               Footer Text
            </label>
            <input 
              value={settings.footerText}
              onChange={e => setSettings({...settings, footerText: e.target.value})}
              className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white focus:border-primary outline-none transition-all"
            />
          </div>
        </div>

        <button 
          type="submit"
          disabled={loading}
          className="w-full bg-primary hover:bg-blue-600 text-white font-black py-5 rounded-2xl flex items-center justify-center gap-3 transition-all active:scale-[0.98] shadow-xl shadow-primary/20 disabled:opacity-50"
        >
          {loading ? "SAVING..." : <><Save className="h-5 w-5" /> SAVE CONFIGURATION</>}
        </button>
      </form>
    </div>
  );
};
