
import React, { useState, useEffect } from 'react';
import { Film, Sparkles, Clock, Flame, Theater, ScrollText, AlertTriangle } from 'lucide-react';
import { Video } from '../types';
import { VideoCard } from '../components/VideoCard';
import { api } from '../lib/backend';

export const HomePage = ({ 
  onVideoSelect,
  activeCategory = 'All'
}: { 
  onVideoSelect: (v: Video) => void;
  activeCategory?: string;
}) => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchVideos = async () => {
      setLoading(true);
      setError(false);
      try {
        // Correctly fetch data based on the selected category mapping
        const data = await api.getVideos(activeCategory);
        setVideos(data);
      } catch (e) {
        console.error("Home fetch error:", e);
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchVideos();
  }, [activeCategory]);

  const CategoryIcon = () => {
    switch (activeCategory) {
      case 'Trending': return <Flame className="text-orange-500" />;
      case 'Latest': return <Clock className="text-blue-500" />;
      case 'Movies': return <Film className="text-primary" />;
      case 'Drama': return <Theater className="text-purple-500" />;
      case 'Stories': return <ScrollText className="text-yellow-500" />;
      default: return <Sparkles className="text-primary" />;
    }
  };

  return (
    <div className="p-4 lg:p-8 animate-fadeIn">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between border-b border-white/5 pb-6">
        <h2 className="text-3xl font-black text-white flex items-center gap-4">
          <CategoryIcon />
          {activeCategory} 
          {!loading && <span className="text-gray-600 font-normal text-xl">({videos.length})</span>}
        </h2>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
            <div key={i} className="animate-pulse space-y-4">
              <div className="aspect-video rounded-2xl bg-white/5" />
              <div className="h-4 w-3/4 rounded bg-white/5" />
              <div className="h-3 w-1/2 rounded bg-white/5" />
            </div>
          ))}
        </div>
      ) : videos.length > 0 ? (
        <div className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {videos.map(video => (
            <VideoCard 
              key={video.id} 
              video={video} 
              onClick={() => onVideoSelect(video)} 
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-32 text-center">
          <div className="mb-4 rounded-full bg-white/5 p-6">
            <Film className="h-12 w-12 text-gray-600" />
          </div>
          <h3 className="text-xl font-bold text-white">No videos available</h3>
          <p className="mt-2 text-gray-500">Could not find content for this category or access was restricted.</p>
        </div>
      )}

      {error && (
        <div className="fixed bottom-8 right-8 flex items-center gap-3 rounded-xl bg-orange-500/10 p-4 text-xs font-bold text-orange-500 border border-orange-500/20 backdrop-blur-md animate-fadeIn">
          <AlertTriangle className="h-4 w-4" />
          Offline fallback mode enabled
        </div>
      )}
    </div>
  );
};
