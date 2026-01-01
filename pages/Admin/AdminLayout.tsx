
import React, { useState } from 'react';
import { 
  LayoutDashboard, Settings, Users, PlusCircle, Library, 
  ArrowLeft, ShieldCheck, ChevronRight, Menu, X
} from 'lucide-react';
import { AdminSubView } from '../../types';
import { GeneralSettings } from './GeneralSettings';
import { UserManagement } from './UserManagement';
import { UploadCenter } from './UploadCenter';
import { DashboardHome } from './DashboardHome';
import { LibraryManager } from './LibraryManager';

export const AdminLayout = ({ 
  onVideoAdded,
  onExit
}: { 
  onVideoAdded: (c?: string) => void;
  onExit: () => void;
}) => {
  const [activeTab, setActiveTab] = useState<AdminSubView>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'upload', label: 'Upload Center', icon: PlusCircle },
    { id: 'library', label: 'Library Manager', icon: Library },
    { id: 'users', label: 'User Management', icon: Users },
    { id: 'settings', label: 'Site Settings', icon: Settings },
  ];

  const renderView = () => {
    switch (activeTab) {
      case 'dashboard': return <DashboardHome />;
      case 'upload': return <UploadCenter onVideoAdded={() => onVideoAdded()} />;
      case 'library': return <LibraryManager onVideoAdded={() => onVideoAdded()} />;
      case 'settings': return <GeneralSettings />;
      case 'users': return <UserManagement />;
      default: return <DashboardHome />;
    }
  };

  const handleTabChange = (id: AdminSubView) => {
    setActiveTab(id);
    setSidebarOpen(false); // Close sidebar on mobile when navigating
  };

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden font-sans antialiased text-gray-200">
      
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/80 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Admin Sidebar - Responsive (Slide-over on Mobile, Static on Desktop) */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-72 bg-surface border-r border-white/5 flex flex-col shrink-0 transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 lg:w-80
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6 lg:p-8 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 lg:h-12 lg:w-12 items-center justify-center rounded-2xl bg-primary/20 text-primary shadow-lg shadow-primary/10">
              <ShieldCheck className="h-6 w-6 lg:h-7 lg:w-7" />
            </div>
            <div>
              <h2 className="text-lg lg:text-xl font-black text-white leading-tight tracking-tighter">Roman<span className="text-primary">Admin</span></h2>
              <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mt-0.5">Control Panel v2.0</p>
            </div>
          </div>
          <button 
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 p-4 lg:p-6 space-y-2 overflow-y-auto custom-scrollbar">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleTabChange(item.id as AdminSubView)}
              className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 lg:px-5 lg:py-4 transition-all duration-200 group ${
                activeTab === item.id 
                  ? 'bg-primary text-white shadow-xl shadow-primary/20 transform scale-[1.02]' 
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3 lg:gap-4">
                <item.icon className={`h-5 w-5 ${activeTab === item.id ? 'text-white' : 'text-gray-500 group-hover:text-primary'}`} />
                <span className="text-sm font-bold tracking-tight">{item.label}</span>
              </div>
              <ChevronRight className={`h-4 w-4 transition-all duration-300 ${activeTab === item.id ? 'rotate-90 opacity-100' : 'opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0'}`} />
            </button>
          ))}
        </nav>

        <div className="p-4 lg:p-6 mt-auto border-t border-white/5 bg-black/20">
          <button 
            onClick={onExit} 
            className="flex w-full items-center gap-3 rounded-2xl px-4 py-4 lg:px-5 text-xs font-black uppercase tracking-[0.2em] text-gray-400 hover:bg-white/10 hover:text-white transition-all active:scale-95"
          >
            <ArrowLeft className="h-4 w-4" /> <span className="truncate">Go to Website</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 bg-black/40 overflow-hidden relative">
        <header className="h-16 lg:h-20 bg-surface/80 backdrop-blur-xl border-b border-white/5 flex items-center justify-between px-4 lg:px-10 shrink-0 z-30">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-white/5 text-gray-400 hover:text-white hover:bg-white/10"
            >
              <Menu className="h-6 w-6" />
            </button>
            <h2 className="text-lg lg:text-xl font-black text-white uppercase tracking-[0.15em] drop-shadow-sm truncate">
              {menuItems.find(i => i.id === activeTab)?.label || 'Admin'}
            </h2>
          </div>
          
          <div className="flex items-center gap-3 lg:gap-5">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-black text-white tracking-tight">Management Mode</p>
              <p className="text-[10px] text-primary font-black uppercase tracking-widest flex items-center justify-end gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" /> Live Server
              </p>
            </div>
            <div className="h-10 w-10 lg:h-12 lg:w-12 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-black text-lg shadow-lg border border-white/10">
              R
            </div>
          </div>
        </header>

        {/* Scrollable Container */}
        <div className="flex-1 overflow-y-auto custom-scrollbar relative">
          <div className="p-4 lg:p-12 max-w-[1400px] mx-auto pb-32">
            <div className="animate-fadeIn">
              {renderView()}
            </div>
          </div>
        </div>
      </main>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.05); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.1); }
      `}</style>
    </div>
  );
};
