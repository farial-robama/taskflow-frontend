// src/app/(dashboard)/analytics/page.tsx
'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { analyticsApi } from '@/lib/api/analytics.api';
import { useWorkspace } from '@/hooks/useWorkspace';
import { OverviewCards } from '@/components/analytics/OverviewCards';
import { DailyCompletionsChart } from '@/components/analytics/DailyCompletionsChart';
import { StatusDonutChart } from '@/components/analytics/StatusDonutChart';
import { PriorityBarChart } from '@/components/analytics/PriorityBarChart';
import { WeeklyTrendChart } from '@/components/analytics/WeeklyTrendChart';
import { MemberProductivityTable } from '@/components/analytics/MemberProductivityTable';
import { ProductivityScore } from '@/components/analytics/ProductivityScore';
import { TagCloud } from '@/components/analytics/TagCloud';
import { NoWorkspaceState } from '@/components/workspace/NoWorkspaceState';

export default function AnalyticsPage() {
  const {
    workspaceId,
    isLoading: isWorkspaceLoading,
    isError: isWorkspaceError,
    refetch: refetchWorkspace,
  } = useWorkspace();
  const [period, setPeriod] = useState<30 | 60 | 90>(30);

  const overview = useQuery({
    queryKey: ['analytics', 'overview', workspaceId],
    queryFn: () => analyticsApi.getOverview(workspaceId!),
    enabled: !!workspaceId,
  });
  const daily = useQuery({
    queryKey: ['analytics', 'daily', workspaceId, period],
    queryFn: () => analyticsApi.getDailyCompletions(workspaceId!, period),
    enabled: !!workspaceId,
  });
  const members = useQuery({
    queryKey: ['analytics', 'members', workspaceId],
    queryFn: () => analyticsApi.getMemberProductivity(workspaceId!),
    enabled: !!workspaceId,
  });
  const weekly = useQuery({
    queryKey: ['analytics', 'weekly', workspaceId],
    queryFn: () => analyticsApi.getWeeklyTrend(workspaceId!),
    enabled: !!workspaceId,
  });
  const tags = useQuery({
    queryKey: ['analytics', 'tags', workspaceId],
    queryFn: () => analyticsApi.getTagUsage(workspaceId!),
    enabled: !!workspaceId,
  });
  const score = useQuery({
    queryKey: ['analytics', 'score', workspaceId],
    queryFn: () => analyticsApi.getProductivityScore(workspaceId!),
    enabled: !!workspaceId,
  });

  if (isWorkspaceLoading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <OverviewCards data={undefined} isLoading />
      </div>
    );
  }

  if (!workspaceId || isWorkspaceError) {
    return <NoWorkspaceState onRetry={refetchWorkspace} />;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Analytics</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Workspace productivity overview
          </p>
        </div>
        {/* Period selector */}
        <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-xl p-1 gap-1">
          {([30, 60, 90] as const).map((d) => (
            <button
              key={d}
              onClick={() => setPeriod(d)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                period === d
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              {d}d
            </button>
          ))}
        </div>
      </div>

      {/* Overview KPI cards */}
      <OverviewCards data={overview.data?.summary} isLoading={overview.isLoading} />

      {/* 2-column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <DailyCompletionsChart
            data={daily.data || []}
            isLoading={daily.isLoading}
            period={period}
          />
        </div>
        <StatusDonutChart
          data={overview.data?.statusDistribution || []}
          isLoading={overview.isLoading}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <WeeklyTrendChart data={weekly.data || []} isLoading={weekly.isLoading} />
        <PriorityBarChart
          data={overview.data?.priorityDistribution || []}
          isLoading={overview.isLoading}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <MemberProductivityTable data={members.data || []} isLoading={members.isLoading} />
        </div>
        <div className="space-y-6">
          <ProductivityScore data={score.data} isLoading={score.isLoading} />
          <TagCloud data={tags.data || []} isLoading={tags.isLoading} />
        </div>
      </div>
    </div>
  );
}