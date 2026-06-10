// src/components/layout/Navbar.tsx
'use client';

import { Menu, Bell, Search } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { Avatar } from '@/components/ui/Avatar';
import { useAppSelector } from '@/store/hooks';
import { useState } from 'react';

interface NavbarProps {
  onSidebarToggle: () => void;
  title?: string;
}

export function Navbar({ onSidebarToggle, title }: NavbarProps) {
  const { user } = useAppSelector((state) => state.auth);
  const [notifCount] = useState(3); // Will be dynamic in Phase 6

  return (
    <header className="sticky top-0 z-10 h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center px-4 gap-4">
      {/* Mobile hamburger */}
      <button
        onClick={onSidebarToggle}
        className="lg:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
        aria-label="Open sidebar"
      >
        <Menu size={20} />
      </button>

      {/* Page title */}
      {title && (
        <h1 className="font-semibold text-slate-900 dark:text-white text-lg hidden sm:block">
          {title}
        </h1>
      )}

      {/* Search bar */}
      <div className="flex-1 max-w-sm hidden md:block">
        <div className="relative">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
          <input
            type="search"
            placeholder="Search tasks, projects..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all"
          />
        </div>
      </div>

      {/* Right side */}
      <div className="ml-auto flex items-center gap-2">
        <ThemeToggle />

        {/* Notification Bell */}
        <button
          className="relative p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors"
          aria-label={`${notifCount} notifications`}
        >
          <Bell size={18} />
          {notifCount > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
              {notifCount > 9 ? '9+' : notifCount}
            </span>
          )}
        </button>

        {/* User avatar */}
        <Avatar
          src={user?.avatar}
          name={user?.name || 'User'}
          size="sm"
          className="cursor-pointer"
        />
      </div>
    </header>
  );
}
