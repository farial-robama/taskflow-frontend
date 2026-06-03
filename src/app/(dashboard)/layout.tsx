// src/app/(dashboard)/layout.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppSelector } from '@/store/hooks';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { usePathname } from 'next/navigation';

// Map routes to page titles
const pageTitles: Record<string, string> = {
  '/dashboard':  'Dashboard',
  '/tasks':      'My Tasks',
  '/kanban':     'Kanban Board',
  '/analytics':  'Analytics',
  '/team':       'Team',
  '/settings':   'Settings',
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  const { isAuthenticated, isLoading } = useAppSelector((state) => state.auth);
  const router = useRouter();

  // Auth guard — redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (!isAuthenticated) {
    return null;  // Router will redirect
  }

  const currentTitle = pageTitles[pathname] || 'TaskFlow AI';

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-900">
      {/* Sidebar */}
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Navbar
          onSidebarToggle={() => setSidebarOpen(true)}
          title={currentTitle}
        />

        {/* Page content with scroll */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
            {children}
          </div>
        </main>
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