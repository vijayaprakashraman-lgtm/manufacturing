import type { ComponentType } from 'react';
import {
  BarChart3,
  Boxes,
  Building,
  Building2,
  CreditCard,
  Factory,
  FileSpreadsheet,
  FolderOpen,
  GitBranch,
  History,
  MapPin,
  MessageSquare,
  Package,
  PlayCircle,
  PlusCircle,
  Settings,
  Shield,
  ShoppingCart,
  Users,
  Warehouse,
} from 'lucide-react';

export type NavIcon = ComponentType<{ className?: string }>;

export interface NavItem {
  name: string;
  href: string;
  icon: NavIcon;
  roles: string[];
  requiresStaffPermission?: boolean;
  /** Extra path prefixes that highlight/activate this item (e.g. legacy routes). */
  aliases?: string[];
}

export interface NavGroup {
  id: string;
  title: string;
  icon: NavIcon;
  items: NavItem[];
}

/**
 * Single source of truth for the role → landing page mapping.
 * Used by the login page, the route guard and the sidebar.
 */
export const ROLE_DASHBOARDS: Record<string, string> = {
  SUPER_ADMIN: '/superadmin',
  OWNER_ADMIN: '/',
  BRANCH_MANAGER: '/branch-dashboard',
  PRODUCTION_WORKER: '/worker-dashboard',
  MARKETING_EMPLOYEE: '/marketing-dashboard',
  INVENTORY_MANAGER: '/inventory',
};

export function isKnownRole(role?: string | null): boolean {
  return Boolean(role && ROLE_DASHBOARDS[role]);
}

export function getRoleDashboardHref(role?: string | null): string | null {
  return (role && ROLE_DASHBOARDS[role]) || null;
}

/**
 * Sidebar groups. `roles` here is the authoritative access matrix for these
 * routes - the route guard below is derived from the same data.
 */
export const navGroups: NavGroup[] = [
  {
    id: 'superadmin',
    title: 'Business Management',
    icon: Shield,
    items: [
      { name: 'Business Accounts', href: '/superadmin/businesses', icon: Building2, roles: ['SUPER_ADMIN'] },
      { name: 'Create Business', href: '/superadmin/businesses/create', icon: PlusCircle, roles: ['SUPER_ADMIN'] },
      { name: 'System Audit Logs', href: '/superadmin/audit-logs', icon: History, roles: ['SUPER_ADMIN'] },
      { name: 'Pending Requests', href: '/superadmin/registrations', icon: Shield, roles: ['SUPER_ADMIN'] },
    ],
  },
  {
    id: 'company',
    title: 'Company Management',
    icon: Building2,
    items: [
      { name: 'Company Profile', href: '/company', icon: Building, roles: ['OWNER_ADMIN'] },
      { name: 'Locations', href: '/locations', icon: MapPin, roles: ['OWNER_ADMIN'] },
      { name: 'Branches', href: '/branches', icon: GitBranch, roles: ['OWNER_ADMIN'] },
      { name: 'Employees', href: '/employees', icon: Users, roles: ['OWNER_ADMIN', 'BRANCH_MANAGER'], requiresStaffPermission: true },
    ],
  },
  {
    id: 'production',
    title: 'Production',
    icon: Factory,
    items: [
      { name: 'Products & Categories', href: '/production/products', icon: Package, roles: ['OWNER_ADMIN', 'BRANCH_MANAGER'], aliases: ['/products'] },
      { name: 'Make Production', href: '/production/make', icon: PlayCircle, roles: ['OWNER_ADMIN', 'BRANCH_MANAGER'] },
      { name: 'Bill of Materials', href: '/boms', icon: FileSpreadsheet, roles: ['OWNER_ADMIN', 'BRANCH_MANAGER'] },
      { name: 'Overall Report', href: '/production/overall', icon: BarChart3, roles: ['OWNER_ADMIN'] },
    ],
  },
  {
    id: 'sales',
    title: 'Sales & Customers',
    icon: ShoppingCart,
    items: [
      { name: 'Sales Hub', href: '/sales', icon: ShoppingCart, roles: ['OWNER_ADMIN', 'BRANCH_MANAGER'] },
    ],
  },
  {
    id: 'inventory',
    title: 'Inventory & Purchasing',
    icon: Boxes,
    items: [
      { name: 'Inventory Hub', href: '/inventory', icon: Warehouse, roles: ['OWNER_ADMIN', 'BRANCH_MANAGER', 'INVENTORY_MANAGER'] },
    ],
  },
  {
    id: 'communication',
    title: 'Communication & Documents',
    icon: MessageSquare,
    items: [
      { name: 'WhatsApp Messaging', href: '/whatsapp/messages', icon: MessageSquare, roles: ['OWNER_ADMIN'] },
      { name: 'Documents Center', href: '/documents', icon: FolderOpen, roles: ['OWNER_ADMIN', 'BRANCH_MANAGER'] },
    ],
  },
  {
    id: 'reports',
    title: 'Reports & Settings',
    icon: BarChart3,
    items: [
      { name: 'Reports Center', href: '/reports', icon: BarChart3, roles: ['OWNER_ADMIN'] },
      { name: 'Settings', href: '/settings', icon: Settings, roles: ['OWNER_ADMIN'] },
    ],
  },
];

export const navItems: NavItem[] = [
  { name: 'Dashboard', href: '/', icon: BarChart3, roles: ['OWNER_ADMIN', 'BRANCH_MANAGER', 'PRODUCTION_WORKER', 'MARKETING_EMPLOYEE'] },
  { name: 'Super Admin Dashboard', href: '/superadmin', icon: Shield, roles: ['SUPER_ADMIN'] },
  ...navGroups.flatMap((group) => group.items),
];

interface RoutePolicy {
  href: string;
  roles: string[];
  requiresStaffPermission?: boolean;
}

/**
 * Routes that exist in the app but are not shown in the sidebar. They are
 * listed explicitly so the guard can stay fail-closed without breaking
 * legitimate direct-URL access.
 */
const extraRoutePolicies: RoutePolicy[] = [
  // Legacy pages kept reachable by direct URL after the Production module was simplified.
  { href: '/central-factory', roles: ['OWNER_ADMIN'] },
  { href: '/products', roles: ['OWNER_ADMIN', 'BRANCH_MANAGER'] },
  { href: '/production/plans', roles: ['OWNER_ADMIN', 'BRANCH_MANAGER'] },
  { href: '/production/teams', roles: ['OWNER_ADMIN', 'BRANCH_MANAGER'] },
  { href: '/execution/batches', roles: ['OWNER_ADMIN', 'BRANCH_MANAGER'] },
  // Inventory screens now live inside the Inventory Hub; keep their URLs working.
  { href: '/suppliers', roles: ['OWNER_ADMIN', 'BRANCH_MANAGER', 'INVENTORY_MANAGER'] },
  { href: '/raw-materials', roles: ['OWNER_ADMIN', 'INVENTORY_MANAGER'] },
  { href: '/purchases', roles: ['OWNER_ADMIN', 'INVENTORY_MANAGER'] },
  { href: '/goods-receipts', roles: ['OWNER_ADMIN', 'BRANCH_MANAGER', 'INVENTORY_MANAGER'] },
  { href: '/quality', roles: ['OWNER_ADMIN', 'BRANCH_MANAGER'] },
  { href: '/packaging', roles: ['OWNER_ADMIN', 'BRANCH_MANAGER'] },
  { href: '/notifications', roles: ['OWNER_ADMIN', 'BRANCH_MANAGER', 'PRODUCTION_WORKER', 'MARKETING_EMPLOYEE', 'INVENTORY_MANAGER'] },
  { href: '/superadmin/registrations', roles: ['SUPER_ADMIN'] },
];

const routePolicies: RoutePolicy[] = [
  ...navGroups.flatMap((group) => group.items),
  ...extraRoutePolicies,
];

/** Hrefs that exist as pages and can safely be used as breadcrumb links. */
export const linkableHrefs: Set<string> = new Set([
  ...navItems.map((item) => item.href),
  ...extraRoutePolicies.map((policy) => policy.href),
]);

function normalizePath(pathname: string): string {
  const clean = (pathname || '/').split('?')[0].split('#')[0].replace(/\/+$/, '');
  return clean || '/';
}

/**
 * Resolves the sidebar group a route belongs to, including legacy routes that
 * are aliased on a nav item (e.g. /products/add -> Production).
 */
export function getActiveNavGroup(pathname: string): NavGroup | undefined {
  const path = normalizePath(pathname);
  return navGroups.find((group) =>
    group.items.some(
      (item) =>
        path === item.href ||
        path.startsWith(`${item.href}/`) ||
        (item.aliases || []).some((alias) => path === alias || path.startsWith(`${alias}/`))
    )
  );
}

function findRoutePolicy(path: string): RoutePolicy | undefined {
  let best: RoutePolicy | undefined;
  for (const policy of routePolicies) {
    const matches = path === policy.href || path.startsWith(`${policy.href}/`);
    if (matches && (!best || policy.href.length > best.href.length)) {
      best = policy;
    }
  }
  return best;
}

/**
 * Client-side route guard. Fails closed: an unknown route or an unknown role
 * is denied, and single-screen roles only ever reach their own workspace.
 */
export function isRouteAllowedForRole(
  pathname: string,
  role?: string | null,
  canManageStaff = false
): boolean {
  const path = normalizePath(pathname);

  if (path === '/login') return true;
  if (!role || !isKnownRole(role)) return false;

  const home = ROLE_DASHBOARDS[role];
  if (path === home) return true;

  if (role === 'SUPER_ADMIN') {
    return path.startsWith('/superadmin/');
  }

  if (role === 'OWNER_ADMIN') {
    return !path.startsWith('/superadmin');
  }

  if (role === 'PRODUCTION_WORKER' || role === 'MARKETING_EMPLOYEE') {
    return false;
  }

  if (role === 'BRANCH_MANAGER') {
    if (path === '/' || path === '/worker-dashboard' || path === '/marketing-dashboard') {
      return false;
    }
    if (path.startsWith('/superadmin')) return false;
  }

  const policy = findRoutePolicy(path);
  if (!policy) return false;

  if (!policy.roles.includes(role)) return false;

  if (policy.requiresStaffPermission && role === 'BRANCH_MANAGER' && !canManageStaff) {
    return false;
  }

  return true;
}
