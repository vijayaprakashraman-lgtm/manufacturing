import React from 'react';
import { Factory } from 'lucide-react';

export default function Loading() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] py-12 select-none">
      <div className="relative w-16 h-16 flex items-center justify-center mb-4">
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-glacier via-lemon to-glacier opacity-60 blur-md animate-spin" style={{ animationDuration: '4s' }}></div>
        <div className="relative w-12 h-12 rounded-xl bg-navy border border-white/20 flex items-center justify-center shadow-lg">
          <Factory className="w-6 h-6 text-lemon animate-bounce" style={{ animationDuration: '1.5s' }} />
        </div>
      </div>
      <p className="text-xs font-black tracking-widest text-navy uppercase flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full bg-glacier animate-ping"></span>
        Loading Application...
      </p>
    </div>
  );
}
