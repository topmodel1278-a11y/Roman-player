
import React, { useState } from 'react';
import { Menu, Search, Bell, User, Play, LogOut, Shield, UserCircle } from 'lucide-react';
import { ViewState } from '../types';

interface HeaderProps {
  toggleSidebar: () => void;
  onSearch: (q: string) => void;
  onNavigate: (view: ViewState) => void;
  user: any; 
  onLogout: () => void;
}

export const Header = ({ 
  toggleSidebar, 
  onSearch, 
  onNavigate,
  user,
  onLogout
}: HeaderProps) => {
  const [query, setQuery] = useState('');
  const [showMenu, setShowMenu] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query);
  };

  const isAdmin = user?.email === 'zapremoverbg@gmail.com';

  return (
    <header className="fixed left-0 right-0 top-0 z-40 flex h-16 items-center justify-between border-b border-white/5 bg-surface/95 px-4 backdrop-blur-md">
      <div className="flex items-center gap-4">
        <button onClick={toggleSidebar} className="rounded-full p-2 hover:bg-white/10 lg:hidden">
          <Menu className="h-6 w-6" />
        </button>
        <div 
          onClick={() => onNavigate('home')} 
          className="flex cursor-pointer items-center gap-2 text-2xl font-bold tracking-tighter text-white"
        >
          <Play className="fill-primary text-primary" />
          <span>Roman<span className="text-primary">Player</span></span>
        </div>
      </div>

      <form onSubmit={handleSearch} className="hidden max-w-xl flex-1 px-8 md:block">
        <div className="relative group">
          <input 
            type="text" 
            placeholder="Search movies..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-full border border-white/10 bg-black/20 py-2.5 pl-12 pr-4 text-sm text-white placeholder-gray-500 transition-all focus:border-primary/50 focus:bg-black/40 focus:outline-none focus:ring-1 focus:ring-primary/50"
          />
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500 group-focus-within:text-primary" />
        </div>
      </form>

      <div className="flex items-center gap-2 sm:gap-4">
        {isAdmin && (
          <button 
            onClick={() => onNavigate('admin')}
            className="hidden rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary transition-all hover:bg-primary/20 md:block"
          >
            Admin Panel
          </button>
        )}

        <button className="hidden rounded-full p-2 hover:bg-white/10 sm:block">
          <Search className="h-6 w-6 md:hidden" />
        </button>
        
        {user ? (
          <div className="relative">
            <button 
              onClick={() => setShowMenu(!showMenu)}
              className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-gradient-to-br from-primary to-accent shadow-inner transition-transform active:scale-95"
            >
              <div className="flex h-full w-full items-center justify-center font-bold text-white">
                {user.email?.[0].toUpperCase()}
              </div>
            </button>
            
            {showMenu && (
              <div className="absolute right-0 top-12 w-56 overflow-hidden rounded-xl border border-white/10 bg-surface shadow-2xl animate-fadeIn">
                <div className="border-b border-white/10 px-4 py-4 bg-white/5">
                  <p className="text-xs text-gray-500">Account</p>
                  <p className="text-sm font-semibold text-white truncate">{user.email}</p>
                </div>
                
                <div className="p-1">
                  <button 
                    onClick={() => {
                      onNavigate('profile');
                      setShowMenu(false);
                    }}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-300 hover:bg-white/5"
                  >
                    <UserCircle className="h-4 w-4 text-primary" /> My Dashboard
                  </button>

                  {isAdmin && (
                    <button 
                      onClick={() => {
                        onNavigate('admin');
                        setShowMenu(false);
                      }}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-300 hover:bg-white/5"
                    >
                      <Shield className="h-4 w-4 text-primary" /> Admin Panel
                    </button>
                  )}
                  <button 
                    onClick={() => {
                      onLogout();
                      setShowMenu(false);
                    }}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-400 hover:bg-red-500/10"
                  >
                    <LogOut className="h-4 w-4" /> Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <button 
            onClick={() => onNavigate('auth')}
            className="rounded-full bg-primary px-6 py-2 text-sm font-bold text-white transition-all hover:bg-blue-600 active:scale-95"
          >
            Sign In
          </button>
        )}
      </div>
    </header>
  );
};
