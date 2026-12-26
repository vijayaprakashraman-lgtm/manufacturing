'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { ChevronRight, Home } from 'lucide-react';
import Link from 'next/link';
import { linkableHrefs } from '@/lib/navigation';
import { getStoredUser } from '@/services/session';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function formatSegment(segment: string): string {
  if (UUID_PATTERN.test(segment) || segment.length > 24) return 'Details';
  return segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' ');
}

export const Breadcrumb: React.FC = () => {
  const pathname = usePathname();
  const user = getStoredUser();

  // Hide breadcrumb on single-screen worker, marketing & inventory manager workspaces
  if (user?.role === 'INVENTORY_MANAGER' || pathname === '/worker-dashboard' || pathname === '/marketing-dashboard' || pathname === '/branch-dashboard' || pathname === '/' || pathname === '/login') {
    return null;
  }

  const segments = pathname.split('/').filter(Boolean);

  return (
    <nav className="flex items-center gap-2 text-xs font-medium text-navy/60 mb-6 overflow-x-auto whitespace-nowrap scrollbar-none max-w-full">
      <Link href="/" className="flex items-center gap-1 hover:text-glacier transition-colors shrink-0">
        <Home className="w-3.5 h-3.5 text-glacier" />
        <span>Home</span>
      </Link>
      {segments.map((segment, index) => {
        const href = `/${segments.slice(0, index + 1).join('/')}`;
        const isLast = index === segments.length - 1;
        const label = formatSegment(segment);
        // Only link to parents that actually exist as pages - prevents breadcrumb 404s.
        const canLink = !isLast && linkableHrefs.has(href);

        return (
          <React.Fragment key={href}>
            <ChevronRight className="w-3.5 h-3.5 text-navy/30" />
            {isLast ? (
              <span className="text-navy font-extrabold">{label}</span>
            ) : canLink ? (
              <Link href={href} className="hover:text-glacier transition-colors">
                {label}
              </Link>
            ) : (
              <span className="text-navy/40 font-semibold">{label}</span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
