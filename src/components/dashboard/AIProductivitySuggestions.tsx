// src/components/dashboard/AIProductivitySuggestions.tsx
'use client';

import { useEffect, useState } from 'react';
import { Sparkles, Loader2, RefreshCw, Lightbulb } from 'lucide-react';
import { aiApi } from '@/lib/api/ai.api';
import { useQuery } from '@tanstack/react-query';
import { analyticsApi } from '@/lib/api/analytics.api';

const WORKSPACE_ID = 'YOUR_WORKSPACE_ID';

export function AIProductivitySuggestions() {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const scoreQuery = useQuery({
    queryKey: ['analytics', 'score', WORKSPACE_ID],
    queryFn: () => analyticsApi.getProductivityScore(WORKSPACE_ID),
  });

  const overviewQuery = useQuery({
    queryKey: ['analytics', 'overview', WORKSPACE_ID],
    queryFn: () => analyticsApi.getOverview(WORKSPACE_ID),
  });

  const tagsQuery = useQuery({
    queryKey: ['analytics', 'tags', WORKSPACE_ID],
    queryFn: () => analyticsApi.getTagUsage(WORKSPACE_ID),
  });

  const fetchSuggestions = async () => {
    if (!scoreQuery.data || !overviewQuery.data) return;

    setIsLoading(true);
    try {
      const stats = {
        overdueTasks: scoreQuery.data.overdueCount,
        completedThisWeek: scoreQuery.data.completedThisWeek,
        totalAssigned: scoreQuery.data.totalAssigned,
        inProgressCount:
          overviewQuery.data.statusDistribution?.find((s: any) => s.status === 'in-progress')
            ?.count || 0,
        avgCompletionRate: overviewQuery.data.summary?.completionRate || 0,
        topTags: (tagsQuery.data || []).slice(0, 3).map((t: any) => t.tag),
      };

      const result = await aiApi.getProductivitySuggestions(stats);
      setSuggestions(result);
    } finally {
      setIsLoading(false);
    }
  };

  // Auto-fetch when data is available
  useEffect(() => {
    if (scoreQuery.data && overviewQuery.data && suggestions.length === 0) {
      fetchSuggestions();
    }
  }, [scoreQuery.data, overviewQuery.data]);

  if (!suggestions.length && !isLoading) return null;

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center">
            <Sparkles size={14} className="text-white" />
          </div>
          <h3 className="font-semibold text-slate-900 dark:text-white text-sm">AI Suggestions</h3>
        </div>
        <button
          onClick={fetchSuggestions}
          disabled={isLoading}
          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 transition-colors"
          title="Refresh suggestions"
        >
          <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
        </button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex gap-2.5 animate-pulse">
              <div className="w-5 h-5 rounded bg-slate-200 dark:bg-slate-700 shrink-0 mt-0.5" />
              <div className="flex-1 space-y-1.5">
                <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-full" />
                <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {suggestions.map((s, i) => (
            <div key={i} className="flex gap-2.5">
              <div className="w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-500/20 flex items-center justify-center shrink-0 mt-0.5">
                <Lightbulb size={11} className="text-indigo-600 dark:text-indigo-400" />
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{s}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
