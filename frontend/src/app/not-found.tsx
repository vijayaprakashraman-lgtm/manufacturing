import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center max-w-full">
      <div className="w-16 h-16 rounded-2xl bg-glacier/15 flex items-center justify-center mb-4">
        <span className="text-xl font-black text-navy">404</span>
      </div>
      <h1 className="text-lg font-extrabold text-navy">Page not found</h1>
      <p className="text-xs text-navy/60 font-semibold mt-1 max-w-sm">
        The page you are looking for does not exist or may have been moved.
      </p>
      <Link
        href="/"
        className="mt-5 px-5 py-2.5 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl border border-lemon/60 shadow-md transition-all"
      >
        Back to Dashboard
      </Link>
    </div>
  );
}
