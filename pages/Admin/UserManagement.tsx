
import React, { useState, useEffect } from 'react';
import { UserX, ShieldAlert, Trash2, CheckCircle, Search } from 'lucide-react';
import { api } from '../../lib/backend';
import { UserProfile } from '../../types';

export const UserManagement = () => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [query, setQuery] = useState('');

  useEffect(() => {
    api.getAllUsers().then(setUsers);
  }, []);

  const handleStatus = async (uid: string, current: string) => {
    const next = current === 'active' ? 'banned' : 'active';
    await api.updateUserStatus(uid, next);
    setUsers(users.map(u => u.uid === uid ? { ...u, status: next } : u));
  };

  const handleDelete = async (uid: string) => {
    if (!window.confirm("Delete this user permanently?")) return;
    await api.deleteUser(uid);
    setUsers(users.filter(u => u.uid !== uid));
  };

  const filtered = users.filter(u => u.email.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="space-y-8 bg-surface p-10 rounded-[3rem] border border-white/5 shadow-2xl">
      <div className="flex flex-col sm:flex-row gap-6 items-center justify-between">
        <h3 className="text-xl font-black text-white">Active Memberships</h3>
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
          <input 
            placeholder="Filter by email..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="w-full bg-black/30 border border-white/10 rounded-full py-3 pl-12 pr-6 text-sm outline-none focus:border-primary"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-white/5">
              <th className="pb-6 text-xs font-black text-gray-500 uppercase tracking-widest px-4">User</th>
              <th className="pb-6 text-xs font-black text-gray-500 uppercase tracking-widest px-4">Status</th>
              <th className="pb-6 text-xs font-black text-gray-500 uppercase tracking-widest px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {filtered.map(user => (
              <tr key={user.uid} className="group hover:bg-white/[0.02] transition-colors">
                <td className="py-6 px-4">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold">
                      {user.email[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">{user.email}</p>
                      <p className="text-[10px] text-gray-500 mt-0.5 uppercase tracking-tighter">UID: {user.uid.slice(0,8)}...</p>
                    </div>
                  </div>
                </td>
                <td className="py-6 px-4">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                    user.status === 'active' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'
                  }`}>
                    <div className={`h-1.5 w-1.5 rounded-full ${user.status === 'active' ? 'bg-green-500' : 'bg-red-500'}`} />
                    {user.status}
                  </span>
                </td>
                <td className="py-6 px-4 text-right">
                  <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => handleStatus(user.uid, user.status)}
                      title={user.status === 'active' ? 'Ban User' : 'Unban User'}
                      className={`p-2 rounded-lg transition-all ${
                        user.status === 'active' ? 'hover:bg-red-500/20 text-red-500' : 'hover:bg-green-500/20 text-green-500'
                      }`}
                    >
                      {user.status === 'active' ? <ShieldAlert className="h-4 w-4" /> : <CheckCircle className="h-4 w-4" />}
                    </button>
                    <button 
                      onClick={() => handleDelete(user.uid)}
                      className="p-2 hover:bg-red-500/20 text-red-500 rounded-lg transition-all"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
