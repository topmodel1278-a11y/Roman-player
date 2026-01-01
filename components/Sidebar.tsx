
import React from 'react';
import { Home, Flame, Clock, Film, Info, Theater, ScrollText } from 'lucide-react';
import { ViewState } from '../types';

interface SidebarProps {
  isOpen: boolean; 
  close: () => void;
  onNavigate: (view: ViewState, category?: string) => void;
  activeCategory?: string;
}

export const Sidebar = ({ 
  isOpen, 
  close,
  onNavigate,
  activeCategory
}: SidebarProps) => {
  const mainItems = [
    { icon: Home, label: 'Discovery', view: 'home', category: 'All' },
    { icon: Flame, label: 'Trending', view: 'home', category: 'Trending' }, 
    { icon: Clock, label: 'Latest', view: 'home', category: 'Latest' },
    { icon: Film, label: 'Movies', view: 'home', category: 'Movies' },
    { icon: Theater, label: 'Drama', view: 'home', category: 'Drama' },
    { icon: ScrollText, label: 'Stories', view: 'home', category: 'Stories' },
  ];

  return (
    <>
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={close}
        />
      )}
      
      <aside className={`fixed bottom-0 left-0 top-16 z-40 w-64 transform border-r border-white/5 bg-background transition-transform duration-300 ease-in-out lg:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex h-full flex-col p-4">
          <div className="space-y-1">
            {mainItems.map((item, idx) => (
              <button 
                key={idx}
                onClick={() => {
                  onNavigate(item.view as ViewState, item.category);
                  if (window.innerWidth < 1024) close();
                }}
                className={`flex w-full items-center gap-4 rounded-xl px-4 py-3 text-sm font-bold transition-all ${
                  activeCategory === item.category 
                  ? 'bg-primary/10 text-primary' 
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <item.icon className={`h-5 w-5 ${activeCategory === item.category ? 'text-primary' : ''}`} />
                {item.label}
              </button>
            ))}
          </div>
          
          <div className="my-6 border-t border-white/5" />
          
          <div className="px-4">
            <h3 className="mb-4 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-gray-600">
              <Info className="h-3 w-3" /> Information
            </h3>
            <div className="space-y-3">
              <button onClick={() => onNavigate('privacy')} className="block text-xs font-semibold text-gray-500 hover:text-white">Privacy Policy</button>
              <button onClick={() => onNavigate('terms')} className="block text-xs font-semibold text-gray-500 hover:text-white">Terms of Use</button>
              <button onClick={() => onNavigate('dmca')} className="block text-xs font-semibold text-gray-500 hover:text-white">Copyright & DMCA</button>
            </div>
          </div>

          <div className="mt-auto p-4">
            <div className="rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 p-4 border border-white/5">
              <p className="text-[10px] font-bold text-primary uppercase tracking-widest">Roman Premium</p>
              <p className="mt-1 text-[11px] text-gray-400">Enjoy ad-free cinematic experience.</p>
            </div>
            <div className="mt-6 text-[10px] font-bold text-gray-700 uppercase tracking-widest">© 2025 ROMAN PLAYER</div>
          </div>
        </div>
      </aside>
    </>
  );
};
