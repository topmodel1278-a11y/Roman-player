
import React, { useState, useEffect } from 'react';
import { auth } from './lib/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { AgeGate } from './components/AgeGate';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { HomePage } from './pages/Home';
import { VideoDetailPage } from './pages/VideoDetail';
import { SearchPage } from './pages/Search';
import { StaticPage } from './pages/Static';
import { AdminLayout } from './pages/Admin/AdminLayout';
import { AuthPage } from './pages/Auth';
import { ProfilePage } from './pages/Profile';
import { ViewState, Video, SiteSettings } from './types';
import { api } from './lib/backend';
import { Play } from 'lucide-react';

export const App = () => {
  const [ageVerified, setAgeVerified] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentView, setCurrentView] = useState<ViewState>('home');
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [videos, setVideos] = useState<Video[]>([]);
  const [searchResults, setSearchResults] = useState<Video[]>([]);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  const ADMIN_EMAIL = 'zapremoverbg@gmail.com';

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const init = async () => {
      const s = await api.getSettings();
      setSettings(s);
      loadVideos();
    };
    init();
  }, []);

  const loadVideos = async (coll: string = 'movies') => {
    const data = await api.getVideos(coll);
    setVideos(data);
  };

  useEffect(() => {
    if (window.innerWidth < 1024) setSidebarOpen(false);
    const handleResize = () => {
      if (window.innerWidth >= 1024) setSidebarOpen(true);
      else setSidebarOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleVideoSelect = (video: Video) => {
    setSelectedVideo(video);
    setCurrentView('video');
    window.scrollTo(0, 0);
  };

  const handleSearch = async (q: string) => {
    setSearchQuery(q);
    const results = await api.searchVideos(q);
    setSearchResults(results);
    setCurrentView('search');
  };

  const handleLogout = async () => {
    await signOut(auth);
    setCurrentView('home');
  };

  const navigateTo = (view: ViewState, category?: string) => {
    if (category) {
      setActiveCategory(category);
      // Data loading is handled by HomePage's useEffect now, but we trigger a refresh here if needed
      const coll = api.getCollectionName(category);
      loadVideos(coll);
    }
    setCurrentView(view);
  };

  if (loading) return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background text-white">
      <div className="mb-6 flex h-20 w-20 animate-pulse items-center justify-center rounded-3xl bg-primary/20 text-primary">
        <Play className="h-10 w-10 fill-primary" />
      </div>
      <p className="text-xs font-black uppercase tracking-widest text-gray-500">Initializing Roman Player...</p>
    </div>
  );

  if (currentView === 'admin' && user?.email === ADMIN_EMAIL) {
    return <AdminLayout onVideoAdded={() => loadVideos(api.getCollectionName(activeCategory))} onExit={() => setCurrentView('home')} />;
  }

  const renderContent = () => {
    switch (currentView) {
      case 'home':
        return <HomePage onVideoSelect={handleVideoSelect} activeCategory={activeCategory} />;
      case 'search':
        return <SearchPage results={searchResults} query={searchQuery} onVideoSelect={handleVideoSelect} />;
      case 'video':
        return selectedVideo ? <VideoDetailPage video={selectedVideo} allVideos={videos} onVideoSelect={handleVideoSelect} user={user} /> : null;
      case 'auth':
        return <AuthPage onComplete={() => setCurrentView('home')} />;
      case 'profile':
        return user ? <ProfilePage user={user} onVideoSelect={handleVideoSelect} /> : <AuthPage onComplete={() => setCurrentView('profile')} />;
      case 'privacy': return <StaticPage title="Privacy Policy" content={`Roman Player respects your privacy...`} />;
      case 'terms': return <StaticPage title="Terms & Conditions" content={`Welcome to Roman Player...`} />;
      case 'dmca': return <StaticPage title="DMCA Policy" content={`Roman Player respects IP rights...`} />;
      default: return <HomePage onVideoSelect={handleVideoSelect} />;
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-white">
      {!ageVerified && <AgeGate onVerify={() => setAgeVerified(true)} />}
      <Header toggleSidebar={() => setSidebarOpen(!sidebarOpen)} onSearch={handleSearch} onNavigate={navigateTo} user={user} onLogout={handleLogout} />
      <div className="flex flex-1 pt-16">
        <Sidebar isOpen={sidebarOpen} close={() => setSidebarOpen(false)} onNavigate={navigateTo} activeCategory={activeCategory} />
        <main className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'lg:ml-64' : ''}`}>
          {renderContent()}
        </main>
      </div>
    </div>
  );
};
