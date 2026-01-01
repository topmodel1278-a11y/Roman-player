
import { Video, Comment } from '../types';

// Using reliable public test streams
export const INITIAL_VIDEOS: Video[] = [
  {
    id: '1',
    title: 'Big Buck Bunny (4K)',
    thumbnail: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Big_buck_bunny_poster_big.jpg/1200px-Big_buck_bunny_poster_big.jpg',
    duration: '09:56',
    views: '12.5M',
    date: '2008',
    uploader: 'Blender Foundation',
    description: 'Big Buck Bunny tells the story of a giant rabbit with a heart bigger than himself. When one sunny day three rodents rudely harass him, something snaps... and the bunny goes bad.',
    tags: ['animation', 'short', 'rabbit', 'funny'],
    src: 'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    type: 'mp4'
  },
  {
    id: '2',
    title: 'Sintel - Third Open Movie',
    thumbnail: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/82/Sintel_poster.jpg/800px-Sintel_poster.jpg',
    duration: '14:48',
    views: '8.1M',
    date: '2010',
    uploader: 'Blender Foundation',
    description: 'Sintel is an independently produced short film, initiated by the Blender Foundation.',
    tags: ['fantasy', 'dragon', 'epic', 'animation'],
    src: 'https://storage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
    type: 'mp4'
  },
  {
    id: '3',
    title: 'Tears of Steel (Sci-Fi)',
    thumbnail: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/Tears_of_Steel_poster.jpg/800px-Tears_of_Steel_poster.jpg',
    duration: '12:14',
    views: '5.2M',
    date: '2012',
    uploader: 'Blender Foundation',
    description: 'A group of warriors and scientists gather at the "Oude Kerk" in Amsterdam to stage a crucial event from the past.',
    tags: ['scifi', 'vfx', 'liveaction', 'robot'],
    src: 'https://storage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    type: 'mp4'
  },
  {
    id: '4',
    title: 'Live HLS Stream Test',
    thumbnail: 'https://images.unsplash.com/photo-1492619856354-889f49345e27?q=80&w=1000&auto=format&fit=crop',
    duration: 'LIVE',
    views: '12K',
    date: 'Live Now',
    uploader: 'Test Network',
    description: 'This is a test of HTTP Live Streaming (HLS) adaptive bitrate playback. Quality settings should be available.',
    tags: ['test', 'hls', 'live', 'streaming'],
    src: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
    type: 'hls'
  },
  {
    id: '5',
    title: 'For Bigger Blazes',
    thumbnail: 'https://storage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerBlazes.jpg',
    duration: '00:15',
    views: '1M',
    date: '1 year ago',
    uploader: 'Google',
    description: 'HBO GO now works with Chromecast.',
    tags: ['promo', 'short', 'tech'],
    src: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    type: 'mp4'
  },
  {
    id: '6',
    title: 'For Bigger Escapes',
    thumbnail: 'https://storage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerEscapes.jpg',
    duration: '00:15',
    views: '500K',
    date: '1 year ago',
    uploader: 'Google',
    description: 'Introducing Chromecast. The easiest way to enjoy online video and music on your TV.',
    tags: ['promo', 'travel', 'relax'],
    src: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    type: 'mp4'
  }
];

export const INITIAL_COMMENTS: Comment[] = [
  // Fixed: Added missing videoId to INITIAL_COMMENTS
  { id: '1', user: 'CinemaLover', avatar: '', text: 'The animation quality holds up so well even years later!', likes: 124, date: '2 days ago', videoId: '1' },
  { id: '2', user: 'TechGuide', avatar: '', text: 'Testing the 1080p playback, looks crisp.', likes: 45, date: '1 week ago', videoId: '4' },
];

export const CATEGORIES = ['All', 'Animation', 'Sci-Fi', 'Tech', 'Live', 'Shorts', 'Movies', 'Music', 'Gaming'];