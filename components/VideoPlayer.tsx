
import React from 'react';
import { Video } from '../types';

export const VideoPlayer = ({ video }: { video: Video }) => {
  const getCleanEmbedUrl = (url: string) => {
    if (!url) return '';
    const cleanUrl = url.trim();

    // STRICT REGEX: Extract only ID, ignore everything else
    const ytRegex = /(?:youtu\.be\/|youtube\.com\/(?:.*v=|.*\/)|v\/)([^?&"'>]+)/;
    const match = cleanUrl.match(ytRegex);
    
    if (match && match[1]) {
      // Pure Embed. No origin, no modestbranding, no rel.
      // This is the most compatible format for sandboxed environments.
      return `https://www.youtube.com/embed/${match[1]}`;
    }

    if (cleanUrl.includes('dood')) return cleanUrl.replace('/d/', '/e/');
    
    if (cleanUrl.includes('bilibili.com')) {
      const match = cleanUrl.match(/video\/(BV[a-zA-Z0-9]+)/);
      const bvid = match ? match[1] : '';
      return `https://player.bilibili.com/player.html?bvid=${bvid}&page=1&high_quality=1`;
    }

    return cleanUrl;
  };

  const finalSrc = getCleanEmbedUrl(video.embedLink || video.src || '');

  return (
    <div className="relative w-full aspect-video overflow-hidden rounded-xl bg-black shadow-2xl ring-1 ring-white/10">
      <iframe
        src={finalSrc}
        className="absolute inset-0 h-full w-full z-10"
        frameBorder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        title={video.title || "Video Player"}
      />
      {/* Loading Placeholder / Backdrop */}
      <div className="absolute inset-0 flex items-center justify-center bg-surface -z-10">
        <div className="h-10 w-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    </div>
  );
};
