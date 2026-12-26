export default function Loading() {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="flex flex-col items-center gap-3">
        <span className="inline-block w-8 h-8 border-4 border-navy/15 border-t-glacier rounded-full animate-spin"></span>
        <p className="text-xs font-bold text-navy/50">Loading...</p>
      </div>
    </div>
  );
}
