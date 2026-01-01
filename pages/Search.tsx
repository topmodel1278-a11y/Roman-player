
import React from 'react';
import { Video } from '../types';

export const SearchPage = ({ 
  results, 
  query,
  onVideoSelect 
}: { 
  results: Video[]; 
  query: string;
  onVideoSelect: (v: Video) => void;
}) => {
  return (
    <div className="p-4 lg:p-8">
      <h2 className="mb-6 text-xl text-white">Search results for "{query}"</h2>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-1">
        {results.length > 0 ? (
          results.map(video => (
            <div key={video.id} className="flex gap-4 cursor-pointer group" onClick={() => onVideoSelect(video)}>
              <div className="relative aspect-video w-40 sm:w-64 flex-shrink-0 overflow-hidden rounded-lg bg-gray-800">
                <img src={video.thumbnail} className="h-full w-full object-cover" />
                <div className="absolute bottom-1 right-1 rounded bg-black/80 px-1 text-xs text-white">{video.duration}</div>
              </div>
              <div className="py-1">
                <h3 className="line-clamp-2 text-lg font-semibold text-white group-hover:text-primary">{video.title}</h3>
                <div className="mt-1 text-sm text-gray-400">
                  {video.uploader} • {video.views} views • {video.date}
                </div>
                <p className="mt-2 hidden line-clamp-2 text-sm text-gray-500 sm:block">{video.description}</p>
              </div>
            </div>
          ))
        ) : (
          <div className="text-gray-400">No videos found.</div>
        )}
      </div>
    </div>
  );
};
