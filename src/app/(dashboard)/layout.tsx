// src/app/(dashboard)/layout.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { RefreshCw } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { checkAuthSession } from '@/store/slices/authSlice';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { usePathname } from 'next/navigation';

// Map routes to page titles
const pageTitles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/tasks': 'My Tasks',
  '/kanban': 'Kanban Board',
  '/analytics': 'Analytics',
  '/team': 'Team',
  '/settings': 'Settings',
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  // isSessionLoading tracks the checkAuthSession bootstrap (fired once by
  // AuthInitializer at the app root). isLoading only tracks login/register
  // submit state and starts false, so gating on it here meant this guard
  // fired before the session check had a chance to run at all.
  //
  // sessionCheckError is set when the session check fails for a reason
  // OTHER than "you're not logged in" (429 rate limited, 5xx, network
  // error). We must NOT redirect to /login in that case — the refresh-token
  // cookie is still valid, so middleware would just bounce the request
  // straight back to /dashboard, and that redirect loop is what re-triggers
  // the rate limit that caused the failure in the first place.
  const { isAuthenticated, isSessionLoading, sessionCheckError } = useAppSelector(
    (state) => state.auth
  );
  const router = useRouter();

  // Auth guard — redirect to login only on a DEFINITIVE logout
  useEffect(() => {
    if (!isSessionLoading && !isAuthenticated && !sessionCheckError) {
      router.push('/login');
    }
  }, [isAuthenticated, isSessionLoading, sessionCheckError, router]);

  if (isSessionLoading) {
    return <DashboardSkeleton />;
  }

  if (sessionCheckError) {
    return (
      <SessionCheckErrorState
        message={sessionCheckError}
        onRetry={() => dispatch(checkAuthSession())}
      />
    );
  }

  if (!isAuthenticated) {
    return null; // Router will redirect
  }

  const currentTitle = pageTitles[pathname] || 'TaskFlow AI';

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-900">
      {/* Sidebar */}
      <Sidebar isOpen={isSidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Navbar onSidebarToggle={() => setSidebarOpen(true)} title={currentTitle} />

        {/* Page content with scroll */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">{children}</div>
        </main>
      </div>
    </div>
  );
}

// Shown when checkAuthSession fails for a transient reason (rate limit,
// server error, network blip) — never redirects, always retryable.
function SessionCheckErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="flex h-screen items-center justify-center bg-slate-50 dark:bg-slate-900">
      <div className="text-center max-w-sm px-4">
        <div className="w-14 h-14 bg-amber-50 dark:bg-amber-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <RefreshCw size={24} className="text-amber-500" />
        </div>
        <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1">
          Couldn&apos;t verify your session
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">{message}</p>
        <button
          onClick={onRetry}
          className="px-4 py-2 text-sm font-medium rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-colors"
        >
          Try again
        </button>
      </div>
    </div>
  );
}

// Skeleton for the entire dashboard layout while checking auth
function DashboardSkeleton() {
  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-900 animate-pulse">
      {/* Sidebar skeleton */}
      <div className="hidden lg:flex w-64 flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-4 gap-3">
        <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded-lg mb-4" />
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-10 bg-slate-200 dark:bg-slate-700 rounded-lg" />
        ))}
      </div>
      {/* Main skeleton */}
      <div className="flex-1 flex flex-col">
        <div className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800" />
        <div className="flex-1 p-8 space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-white dark:bg-slate-800 rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
}