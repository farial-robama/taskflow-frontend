// src/components/dashboard/WelcomeBanner.tsx
'use client';

import { Sparkles } from 'lucide-react';

interface WelcomeBannerProps {
  userName: string;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function WelcomeBanner({ userName }: WelcomeBannerProps) {
  const greeting = getGreeting();
  const today = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date());

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-600 to-purple-600 p-6 sm:p-7 text-white shadow-lg shadow-indigo-500/20">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-black/5 rounded-full translate-y-1/2 -translate-x-1/4 pointer-events-none" />

      <div className="relative">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles size={16} className="text-indigo-200" />
          <span className="text-indigo-200 text-sm">{today}</span>
        </div>

        <h2 className="text-2xl font-bold mb-1">
          {greeting},{' '}
          <span className="text-white">
            {userName.split(' ')[0]}
          </span>
          ! 👋
        </h2>

        <p className="text-indigo-200 text-sm">
          You have 2 overdue tasks and 3 tasks due today. Let&apos;s get them done!
        </p>

        <div className="mt-4 flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-1.5 text-sm">
            <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
            2 overdue
          </div>
          <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-1.5 text-sm">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            3 due today
          </div>
        </div>
      </div>
    </div>
  );
}