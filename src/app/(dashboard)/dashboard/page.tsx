// src/app/(dashboard)/dashboard/page.tsx
'use client';

import { useAppSelector } from '@/store/hooks';
import { StatCard } from '@/components/dashboard/StatCard';
import { RecentTasks } from '@/components/dashboard/RecentTasks';
import { WelcomeBanner } from '@/components/dashboard/WelcomeBanner';
import { QuickActions } from '@/components/dashboard/QuickActions';
import { CheckSquare, Clock, TrendingUp, AlertCircle } from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAppSelector((state) => state.auth);

  // In Phase 4+, these will come from the database
  const stats = [
    {
      title:     'Total Tasks',
      value:     24,
      icon:      CheckSquare,
      color:     'indigo',
      trend:     { value: 12, isPositive: true, label: 'vs last week' },
    },
    {
      title:     'In Progress',
      value:     8,
      icon:      Clock,
      color:     'amber',
      trend:     { value: 3, isPositive: false, label: 'vs last week' },
    },
    {
      title:     'Completed',
      value:     14,
      icon:      TrendingUp,
      color:     'emerald',
      trend:     { value: 25, isPositive: true, label: 'vs last week' },
    },
    {
      title:     'Overdue',
      value:     2,
      icon:      AlertCircle,
      color:     'red',
      trend:     { value: 1, isPositive: true, label: 'vs last week' },
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Banner */}
      <WelcomeBanner userName={user?.name || 'there'} />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <StatCard key={i} {...stat} />
        ))}
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Tasks — takes 2 columns */}
        <div className="lg:col-span-2">
          <RecentTasks />
        </div>

        {/* Quick Actions — takes 1 column */}
        <div>
          <QuickActions />
        </div>
      </div>
    </div>
  );
}