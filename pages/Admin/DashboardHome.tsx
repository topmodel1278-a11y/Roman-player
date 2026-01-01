
import React, { useState, useEffect } from 'react';
import { Users, Film, Theater, ScrollText, Activity, TrendingUp } from 'lucide-react';
import { api } from '../../lib/backend';

export const DashboardHome = () => {
  const [stats, setStats] = useState({ users: 0, movies: 0, dramas: 0, stories: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      const [u, m, d, s] = await Promise.all([
        api.getCollectionCount('users'),
        api.getCollectionCount('movies'),
        api.getCollectionCount('dramas'),
        api.getCollectionCount('stories')
      ]);
      setStats({ users: u, movies: m, dramas: d, stories: s });
    };
    fetchStats();
  }, []);

  const cards = [
    { label: 'Total Users', value: stats.users, icon: Users, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { label: 'Movies', value: stats.movies, icon: Film, color: 'text-purple-500', bg: 'bg-purple-500/10' },
    { label: 'Dramas', value: stats.dramas, icon: Theater, color: 'text-pink-500', bg: 'bg-pink-500/10' },
    { label: 'Stories', value: stats.stories, icon: ScrollText, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
  ];

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, i) => (
          <div key={i} className="bg-surface p-8 rounded-[2rem] border border-white/5 shadow-xl">
            <div className={`h-12 w-12 rounded-2xl ${card.bg} ${card.color} flex items-center justify-center mb-6`}>
              <card.icon className="h-6 w-6" />
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 mb-1">{card.label}</p>
            <h3 className="text-4xl font-black text-white">{card.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-surface rounded-[2.5rem] p-10 border border-white/5">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-black text-white flex items-center gap-3">
              <Activity className="text-primary" /> Live Status
            </h3>
            <div className="flex items-center gap-2 text-[10px] font-black text-green-500 uppercase tracking-widest bg-green-500/10 px-4 py-1 rounded-full">
              <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" /> Cloud Connected
            </div>
          </div>
          <div className="space-y-6">
            <p className="text-gray-400 text-sm leading-relaxed">
              Welcome to the Roman Player Command Center. From here, you can manage your library, moderate users, and adjust SEO settings to grow your platform.
            </p>
            <div className="p-6 rounded-3xl bg-black/40 border border-white/5 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-gray-500 uppercase">Growth Rate</p>
                <p className="text-xl font-black text-white mt-1">+12.4% This Month</p>
              </div>
              <TrendingUp className="h-8 w-8 text-primary" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
