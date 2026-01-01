
import React, { useState } from 'react';
import { auth } from '../lib/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { api } from '../lib/backend';
import { Lock, Mail, AlertCircle, Play, ChevronLeft, CheckCircle } from 'lucide-react';

type AuthMode = 'signin' | 'signup' | 'forgot';

export const AuthPage = ({ onComplete }: { onComplete: () => void }) => {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'signin') {
        await signInWithEmailAndPassword(auth, email, password);
        onComplete();
      } else if (mode === 'signup') {
        await createUserWithEmailAndPassword(auth, email, password);
        onComplete();
      } else {
        await api.resetPassword(email);
        setResetSuccess(true);
        setTimeout(() => setMode('signin'), 3000);
      }
    } catch (err: any) {
      let message = 'An error occurred. Please try again.';
      switch (err.code) {
        case 'auth/user-not-found': message = 'No account found with this email.'; break;
        case 'auth/wrong-password': message = 'Incorrect password.'; break;
        case 'auth/email-already-in-use': message = 'An account already exists with this email.'; break;
      }
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[85vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md overflow-hidden rounded-[2.5rem] border border-white/10 bg-surface shadow-2xl animate-fadeIn">
        <div className="bg-gradient-to-r from-primary/20 to-accent/20 p-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary shadow-lg shadow-primary/20">
            <Play className="h-8 w-8 fill-white text-white" />
          </div>
          <h1 className="text-3xl font-black tracking-tighter text-white">
            Roman<span className="text-primary">Player</span>
          </h1>
          <p className="mt-2 text-sm text-gray-400">{mode === 'forgot' ? 'Account Recovery' : 'Premium Cinema Experience'}</p>
        </div>

        {mode !== 'forgot' && (
          <div className="flex bg-black/20 p-1 mx-8 mt-6 rounded-xl border border-white/5">
            <button 
              onClick={() => { setMode('signin'); setError(''); }}
              className={`flex flex-1 items-center justify-center gap-2 py-2.5 text-xs font-bold transition-all rounded-lg ${
                mode === 'signin' ? 'bg-primary text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              Sign In
            </button>
            <button 
              onClick={() => { setMode('signup'); setError(''); }}
              className={`flex flex-1 items-center justify-center gap-2 py-2.5 text-xs font-bold transition-all rounded-lg ${
                mode === 'signup' ? 'bg-primary text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              Sign Up
            </button>
          </div>
        )}

        <div className="p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && <div className="flex items-center gap-3 rounded-xl bg-red-500/10 p-4 text-sm text-red-500 border border-red-500/20"><AlertCircle className="h-5 w-5 shrink-0" /><span>{error}</span></div>}
            
            {resetSuccess && <div className="flex items-center gap-3 rounded-xl bg-green-500/10 p-4 text-sm text-green-500 border border-green-500/20"><CheckCircle className="h-5 w-5 shrink-0" /><span>Reset link sent!</span></div>}

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-500 ml-1">Email Address</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500 group-focus-within:text-primary" />
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-white/10 bg-black/30 py-3.5 pl-12 pr-4 text-white focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" placeholder="name@example.com" />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div className="space-y-1.5">
                <div className="flex justify-between items-center ml-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-500">Password</label>
                  <button type="button" onClick={() => setMode('forgot')} className="text-[10px] font-black uppercase text-primary hover:underline">Forgot Password?</button>
                </div>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500 group-focus-within:text-primary" />
                  <input type="password" required={mode !== 'forgot'} minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl border border-white/10 bg-black/30 py-3.5 pl-12 pr-4 text-white focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" placeholder="••••••••" />
                </div>
              </div>
            )}

            <button type="submit" disabled={loading} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-4 text-sm font-black uppercase tracking-widest text-white transition-all hover:bg-blue-600 disabled:opacity-50 shadow-xl shadow-primary/20">
              {loading ? 'Processing...' : (mode === 'signin' ? 'Enter Roman Player' : mode === 'signup' ? 'Join Community' : 'Reset Password')}
            </button>

            {mode === 'forgot' && (
              <button type="button" onClick={() => setMode('signin')} className="flex w-full items-center justify-center gap-2 text-xs font-bold text-gray-500 hover:text-white">
                <ChevronLeft className="h-4 w-4" /> Back to Sign In
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};
