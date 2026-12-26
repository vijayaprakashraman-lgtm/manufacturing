'use client';

import Link from 'next/link';
import { AlertCircle } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center max-w-full">
      <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center mb-4 border border-red-200">
        <AlertCircle className="w-8 h-8 text-red-600" />
      </div>
      <h1 className="text-lg font-extrabold text-navy">Something went wrong</h1>
      <p className="text-xs text-navy/60 font-semibold mt-1 max-w-md break-words">
        {error?.message || 'An unexpected error occurred while loading this page.'}
      </p>
      <div className="flex items-center gap-3 mt-5">
        <button
          onClick={() => reset()}
          className="px-5 py-2.5 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl border border-lemon/60 shadow-md transition-all"
        >
          Try again
        </button>
        <Link
          href="/"
          className="px-5 py-2.5 bg-workspace hover:bg-navy/5 text-navy font-extrabold text-xs rounded-xl border border-navy/10 transition-all"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
