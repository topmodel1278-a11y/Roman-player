
import React from 'react';
import { ShieldCheck } from 'lucide-react';

export const AgeGate = ({ onVerify }: { onVerify: () => void }) => {
  const handleExit = () => {
    try {
      window.location.href = 'https://google.com';
    } catch (e) {
      console.error('Navigation blocked', e);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-xl border border-white/10 bg-surface p-8 text-center shadow-2xl">
        <div className="mb-6 flex justify-center">
           <ShieldCheck className="h-16 w-16 text-primary" />
        </div>
        <h2 className="mb-2 text-3xl font-bold text-white">Age Verification</h2>
        <p className="mb-8 text-gray-400">
          This website contains content that may not be suitable for all audiences. 
          You must be 18 years or older to enter.
        </p>
        <div className="flex flex-col gap-4">
          <button 
            onClick={onVerify}
            className="w-full rounded-lg bg-primary py-3.5 text-lg font-semibold text-white transition-transform hover:scale-[1.02] active:scale-[0.98]"
          >
            I am 18 or older - Enter
          </button>
          <button 
            onClick={handleExit}
            className="w-full rounded-lg border border-white/10 bg-transparent py-3.5 text-lg font-semibold text-gray-400 hover:bg-white/5"
          >
            Exit
          </button>
        </div>
        <p className="mt-6 text-xs text-gray-600">
          By entering, you agree to our Terms of Service.
        </p>
      </div>
    </div>
  );
};
