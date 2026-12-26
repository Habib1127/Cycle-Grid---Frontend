'use client';

/**
 * Public & Dashboard Layout Shells
 * --------------------------------
 * Renders the role-aware public navbar, Bangladesh-localized footer,
 * responsive dashboard sidebar, notification popover, and profile dropdown.
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Package,
  Recycle,
  ShieldCheck,
  User as UserIcon,
  Users,
  X,
  CreditCard,
  PlusCircle,
  ClipboardList,
  Layers,
} from 'lucide-react';
import { Link, useRouter } from '../lib/router';
import { useAuth } from '../lib/auth';
import { ThemeToggle } from '../lib/theme';
import { apiRequest, formatDateTime, formatLabel, getDashboardPathForRole } from '../lib/api';
import { CycleGridMark, XLogo } from './Artwork';
import type { AppNotification, WasteCategory } from '../types';

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const { path, navigate } = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [footerCategories, setFooterCategories] = useState<WasteCategory[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    apiRequest<{ categories: WasteCategory[] }>('/api/categories?activeOnly=true')
      .then((res) => setFooterCategories(res.categories.slice(0, 6)))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const navItems = [
    { label: 'Home', to: '/' },
    { label: 'About Us', to: '/about' },
    { label: 'Services', to: '/services' },
    { label: 'Categories', to: '/waste-categories' },
  ];

  const dashboardHref = getDashboardPathForRole(user?.role);

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      {/* Strict 3-zone top bar */}
      <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-sm border-b border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark */}
          <Link to="/" className="inline-flex items-center gap-2.5 text-lg font-bold font-display text-ink whitespace-nowrap shrink-0">
            <CycleGridMark className="w-6 h-6 shrink-0" />
            <span>CycleGrid</span>
          </Link>

          {/* Zone 2: Clean single-line navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-ink-muted" aria-label="Main navigation">
            {navItems.map((item) => {
              const active = path === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`whitespace-nowrap shrink-0 transition-colors hover:text-ink py-1 border-b-2 ${
                    active ? 'text-ink font-bold border-pine' : 'border-transparent'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            {user && (
              <Link
                to={dashboardHref}
                className="whitespace-nowrap shrink-0 transition-colors hover:text-ink py-1 border-b-2 border-transparent text-pine font-bold"
              >
                Dashboard
              </Link>
            )}
          </nav>

          {/* Zone 3: Theme toggle and auth actions */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            <ThemeToggle />
            {!user ? (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-semibold text-ink bg-surface border border-border rounded-lg hover:bg-surface-muted transition-colors whitespace-nowrap shrink-0"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-bold text-white bg-pine rounded-lg hover:bg-pine-hover transition-colors whitespace-nowrap shrink-0"
                >
                  Register
                </Link>
              </>
            ) : (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen((v) => !v)}
                  className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-ink bg-surface border border-border rounded-lg hover:bg-surface-muted transition-colors whitespace-nowrap shrink-0"
                >
                  {user.avatarUrl ? (
                    <img src={user.avatarUrl} alt={user.name} className="w-5 h-5 rounded-full object-cover" />
                  ) : (
                    <span className="w-5 h-5 rounded-full bg-pine-soft text-pine text-xs font-semibold flex items-center justify-center">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                  )}
                  <span className="max-w-[120px] truncate">{user.name}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-ink-subtle" />
                </button>
                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-surface border border-border rounded-xl shadow-lg py-1.5 z-50">
                    <div className="px-3.5 py-2.5 border-b border-border">
                      <p className="text-sm font-semibold text-ink truncate">{user.name}</p>
                      <p className="text-xs text-ink-subtle truncate">{user.email}</p>
                      <p className="text-xs font-medium text-pine mt-0.5">{formatLabel(user.role)}</p>
                    </div>
                    <Link
                      to={dashboardHref}
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 px-3.5 py-2 text-sm text-ink hover:bg-surface-muted"
                    >
                      <LayoutDashboard className="w-4 h-4 text-ink-subtle" />
                      Dashboard
                    </Link>
                    <Link
                      to={
                        user.role === 'ADMIN'
                          ? '/admin/profile'
                          : user.role === 'OPERATOR'
                          ? '/operator/profile'
                          : '/dashboard/profile'
                      }
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 px-3.5 py-2 text-sm text-ink hover:bg-surface-muted"
                    >
                      <UserIcon className="w-4 h-4 text-ink-subtle" />
                      Profile
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        logout();
                        navigate('/');
                      }}
                      className="w-full flex items-center gap-2 px-3.5 py-2 text-sm text-danger-text hover:bg-error-bg text-left"
                    >
                      <LogOut className="w-4 h-4" />
                      Log out
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Mobile controls */}
          <div className="md:hidden flex items-center gap-2 shrink-0">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="p-2 rounded-lg text-ink hover:bg-surface-muted"
              aria-label="Toggle navigation menu"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu panel */}
        {menuOpen && (
          <div className="md:hidden border-t border-border bg-surface px-4 py-4 space-y-3">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className="block py-2 text-sm font-medium text-ink hover:text-pine"
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-3 border-t border-border flex flex-col gap-2">
              {!user ? (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="w-full text-center px-4 py-2.5 text-sm font-medium text-ink border border-border rounded-lg"
                  >
                    Log in
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMenuOpen(false)}
                    className="w-full text-center px-4 py-2.5 text-sm font-medium text-white bg-pine rounded-lg"
                  >
                    Register
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to={dashboardHref}
                    onClick={() => setMenuOpen(false)}
                    className="w-full text-center px-4 py-2.5 text-sm font-medium text-white bg-pine rounded-lg"
                  >
                    Open Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      logout();
                      navigate('/');
                    }}
                    className="w-full text-center px-4 py-2.5 text-sm font-medium text-danger-text border border-border rounded-lg"
                  >
                    Log out
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Complete footer */}
      <footer className="bg-surface border-t border-border mt-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <Link to="/" className="inline-flex items-center gap-2 text-base font-bold font-display text-ink">
              <CycleGridMark className="w-5 h-5" />
              <span>CycleGrid</span>
            </Link>
            <p className="text-sm text-ink-muted leading-relaxed">
              Doorstep waste pickup, verified billing, and transparent recycling across Bangladesh.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="#x-channel"
                onClick={(e) => e.preventDefault()}
                aria-label="CycleGrid on X"
                className="p-2 rounded-lg border border-border text-ink-muted hover:text-ink hover:bg-surface-muted transition-colors"
              >
                <XLogo className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-ink mb-3 font-display">Navigation</h3>
            <ul className="space-y-2 text-sm font-medium text-ink-muted">
              <li><Link to="/" className="hover:text-ink transition-colors">Home</Link></li>
              <li><Link to="/about" className="hover:text-ink transition-colors">About Us</Link></li>
              <li><Link to="/services" className="hover:text-ink transition-colors">Services</Link></li>
              <li><Link to="/waste-categories" className="hover:text-ink transition-colors">Waste Categories</Link></li>
              <li><Link to="/register" className="hover:text-ink transition-colors">Request Pickup</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-ink mb-3 font-display">Waste Categories</h3>
            <ul className="space-y-2 text-sm font-medium text-ink-muted">
              {footerCategories.map((cat) => (
                <li key={cat.id}>
                  <Link to="/waste-categories" className="hover:text-ink transition-colors">
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-ink mb-3 font-display">Contact</h3>
            <ul className="space-y-2 text-sm font-medium text-ink-muted">
              <li>Road 11, Dhanmondi, Dhaka 1209</li>
              <li>Bangladesh</li>
              <li>support@cyclegrid.com.bd</li>
              <li className="font-mono tabular-nums">+880 1700-000000</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-border">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-ink-subtle">
            <span>© {new Date().getFullYear()} CycleGrid Waste Management Platform. All rights reserved.</span>
            <div className="flex items-center gap-5">
              <Link to="/privacy" className="hover:text-ink transition-colors">Privacy Policy</Link>
              <Link to="/terms" className="hover:text-ink transition-colors">Terms and Conditions</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

interface SidebarNavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
}

export function DashboardLayout({
  title,
  breadcrumb,
  children,
}: {
  title: string;
  breadcrumb: string;
  children: React.ReactNode;
}) {
  const { user, logout } = useAuth();
  const { path, navigate } = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const notifRef = useRef<HTMLDivElement>(null);

  const loadNotifications = async () => {
    try {
      const res = await apiRequest<{ notifications: AppNotification[]; unreadCount: number }>('/api/notifications');
      setNotifications(res.notifications);
      setUnreadCount(res.unreadCount);
    } catch {
      // Ignore transient poll errors
    }
  };

  useEffect(() => {
    loadNotifications();
    const timer = window.setInterval(loadNotifications, 25000);
    return () => window.clearInterval(timer);
  }, [path]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const markAllRead = async () => {
    try {
      await apiRequest('/api/notifications/read-all', { method: 'PATCH' });
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch {
      // Ignore
    }
  };

  const markRead = async (ntf: AppNotification) => {
    if (!ntf.read) {
      try {
        await apiRequest(`/api/notifications/${ntf.id}/read`, { method: 'PATCH' });
        setNotifications((prev) => prev.map((n) => (n.id === ntf.id ? { ...n, read: true } : n)));
        setUnreadCount((c) => Math.max(0, c - 1));
      } catch {
        // Ignore
      }
    }
    if (ntf.requestId) {
      setNotifOpen(false);
      if (user?.role === 'CUSTOMER') navigate(`/dashboard/requests/${ntf.requestId}`);
      else if (user?.role === 'OPERATOR') navigate(`/operator/requests/${ntf.requestId}`);
      else if (user?.role === 'ADMIN') navigate('/admin/requests');
    }
  };

  let navItems: SidebarNavItem[] = [];
  if (user?.role === 'CUSTOMER') {
    navItems = [
      { label: 'Overview', to: '/dashboard', icon: LayoutDashboard },
      { label: 'Request Pickup', to: '/dashboard/request-pickup', icon: PlusCircle },
      { label: 'My Requests', to: '/dashboard/requests', icon: ClipboardList },
      { label: 'Payment History', to: '/dashboard/payments', icon: CreditCard },
      { label: 'Profile', to: '/dashboard/profile', icon: UserIcon },
    ];
  } else if (user?.role === 'OPERATOR') {
    navItems = [
      { label: 'Overview', to: '/operator/dashboard', icon: LayoutDashboard },
      { label: 'Assigned Requests', to: '/operator/requests', icon: Package },
      { label: 'Sorting & Recycling', to: '/operator/recycling', icon: Recycle },
      { label: 'Profile', to: '/operator/profile', icon: UserIcon },
    ];
  } else if (user?.role === 'ADMIN') {
    navItems = [
      { label: 'Overview', to: '/admin/dashboard', icon: LayoutDashboard },
      { label: 'Collection Requests', to: '/admin/requests', icon: ClipboardList },
      { label: 'Waste Categories', to: '/admin/categories', icon: Layers },
      { label: 'Operators', to: '/admin/operators', icon: Users },
      { label: 'Service Areas', to: '/admin/areas', icon: MapPin },
      { label: 'Profile', to: '/admin/profile', icon: UserIcon },
    ];
  }

  return (
    <div className="min-h-screen flex bg-canvas text-ink">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-ink/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 lg:z-20 h-screen w-64 bg-surface border-r border-border flex flex-col transition-transform duration-200 shrink-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-5 border-b border-border flex items-center justify-between shrink-0">
          <Link to="/" className="inline-flex items-center gap-2.5 text-lg font-bold font-display text-ink whitespace-nowrap">
            <CycleGridMark className="w-6 h-6" />
            <span>CycleGrid</span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-ink-subtle hover:bg-surface-muted"
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <p className="px-3 pb-2 text-sm font-bold text-ink">
            {user?.role === 'ADMIN'
              ? 'Administration'
              : user?.role === 'OPERATOR'
              ? 'Operations'
              : 'Customer Portal'}
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              path === item.to ||
              (item.to !== '/dashboard' &&
                item.to !== '/operator/dashboard' &&
                item.to !== '/admin/dashboard' &&
                path.startsWith(item.to));
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-pine-soft text-pine font-bold'
                    : 'text-ink-muted hover:text-ink hover:bg-surface-muted'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-border space-y-2 shrink-0">
          <div className="px-3 py-2 flex items-center gap-2.5">
            {user?.avatarUrl ? (
              <img src={user.avatarUrl} alt={user.name} className="w-8 h-8 rounded-full object-cover shrink-0" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-pine-soft text-pine text-xs font-bold flex items-center justify-center shrink-0">
                {user?.name?.charAt(0).toUpperCase() ?? 'U'}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink truncate">{user?.name}</p>
              <p className="text-xs text-ink-subtle truncate flex items-center gap-1">
                {user?.role === 'ADMIN' && <ShieldCheck className="w-3.5 h-3.5 text-pine" />}
                {formatLabel(user?.role)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="flex-1 text-center px-3 py-2 text-xs font-medium text-ink-muted border border-border rounded-lg hover:bg-surface-muted whitespace-nowrap"
            >
              Public Site
            </Link>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="px-3 py-2 text-xs font-medium text-danger-text border border-border rounded-lg hover:bg-error-bg whitespace-nowrap"
            >
              Log out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-10 h-16 bg-surface border-b border-border px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-ink hover:bg-surface-muted"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-xs text-ink-subtle truncate">{breadcrumb}</p>
              <h1 className="text-lg font-semibold text-ink font-display truncate leading-tight">{title}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle />
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  if (!notifOpen) loadNotifications();
                }}
                aria-label="Notifications"
                className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg border border-border bg-surface text-ink hover:bg-surface-muted transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-pine text-white text-xs font-semibold flex items-center justify-center tabular-nums">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-24px)] bg-surface border border-border rounded-xl shadow-xl overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-border flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-ink font-display">Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllRead}
                        className="px-2.5 py-1 text-xs font-semibold text-pine bg-pine-soft border border-pine/20 rounded-md hover:bg-pine/15 transition-colors"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-border">
                    {notifications.length === 0 ? (
                      <div className="px-4 py-8 text-center text-sm text-ink-subtle">
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.map((ntf) => (
                        <button
                          key={ntf.id}
                          type="button"
                          onClick={() => markRead(ntf)}
                          className={`w-full text-left px-4 py-3 hover:bg-surface-muted transition-colors ${
                            ntf.read ? 'bg-surface' : 'bg-pine-soft/45'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-semibold text-ink">{ntf.title}</p>
                            {!ntf.read && (
                              <span className="text-xs font-medium text-pine shrink-0">New</span>
                            )}
                          </div>
                          <p className="text-xs text-ink-muted mt-0.5 leading-relaxed">{ntf.message}</p>
                          <p className="text-xs font-mono text-ink-subtle mt-1">{formatDateTime(ntf.createdAt)}</p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
