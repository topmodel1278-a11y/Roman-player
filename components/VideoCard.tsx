import React from 'react';
import { Video } from '../types';

interface VideoCardProps {
  video: Video;
  onClick: () => void;
}

export const VideoCard: React.FC<VideoCardProps> = ({ video, onClick }) => {
  return (
    <div 
      className="group cursor-pointer flex flex-col gap-3"
      onClick={onClick}
    >
      <div className="relative aspect-video overflow-hidden rounded-xl bg-gray-800">
        <img 
          src={video.thumbnail} 
          alt={video.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 text-xs font-medium text-white">
          {video.duration}
        </div>
        <div className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/10" />
      </div>
      <div className="flex gap-3 pr-4">
        <div className="h-9 w-9 flex-shrink-0 rounded-full bg-gray-700" />
        <div className="flex flex-col">
          <h3 className="line-clamp-2 text-sm font-semibold text-white group-hover:text-primary">
            {video.title}
          </h3>
          <div className="mt-1 text-xs text-gray-400">
            {video.uploader}
            <div className="flex items-center gap-1">
              <span>{video.views} views</span>
              <span className="text-[10px]">•</span>
              <span>{video.date}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};