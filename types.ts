
export interface Video {
  id: string;
  title: string;
  thumbnail: string;
  duration: string;
  views: string;
  date: string;
  uploader: string;
  description: string;
  tags: string[];
  src?: string;
  embedLink?: string;
  embedCode?: string; // Added for explicit iframe storage
  type: 'mp4' | 'hls' | 'embed';
  category?: string;
  createdAt?: any;
}

export interface Comment {
  id: string;
  user: string;
  avatar: string;
  text: string;
  likes: number;
  date: string;
  videoId: string;
  timestamp?: any;
  videoTitle?: string;
}

export interface SiteSettings {
  websiteName: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  footerText: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  status: 'active' | 'banned';
  createdAt: any;
}

export type ViewState = 'home' | 'video' | 'search' | 'privacy' | 'terms' | 'dmca' | 'admin' | 'auth' | 'profile';
export type AdminSubView = 'dashboard' | 'upload' | 'library' | 'settings' | 'users';
