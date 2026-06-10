// src/components/tasks/AITaskSummary.tsx
'use client';

import { useState } from 'react';
import { Sparkles, ChevronDown, ChevronUp, Loader2, RefreshCw } from 'lucide-react';
import { aiApi } from '@/lib/api/ai.api';
import { cn } from '@/lib/utils';

interface AITaskSummaryProps {
  taskId: string;
}

export function AITaskSummary({ taskId }: AITaskSummaryProps) {
  const [summary, setSummary] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSummary = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await aiApi.summarizeTask(taskId);
      setSummary(result);
      setIsOpen(true);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to generate summary');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50/50 dark:bg-indigo-500/5 overflow-hidden">
      {/* Header button */}
      <button
        onClick={summary ? () => setIsOpen((p) => !p) : fetchSummary}
        disabled={isLoading}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-indigo-100/50 dark:hover:bg-indigo-500/10 transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-6 h-6 rounded-md bg-indigo-600 flex items-center justify-center">
            <Sparkles size={13} className="text-white" />
          </div>
          <span className="text-sm font-medium text-indigo-700 dark:text-indigo-300">
            AI Summary
          </span>
        </div>

        {isLoading ? (
          <Loader2 size={15} className="animate-spin text-indigo-400" />
        ) : summary ? (
          isOpen ? (
            <ChevronUp size={15} className="text-indigo-400" />
          ) : (
            <ChevronDown size={15} className="text-indigo-400" />
          )
        ) : (
          <span className="text-xs text-indigo-500 bg-indigo-100 dark:bg-indigo-500/20 px-2 py-0.5 rounded-full">
            Generate
          </span>
        )}
      </button>

      {/* Summary content */}
      {isOpen && summary && (
        <div className="px-4 pb-4">
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{summary}</p>
          <button
            onClick={fetchSummary}
            disabled={isLoading}
            className="mt-3 flex items-center gap-1.5 text-xs text-indigo-500 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors"
          >
            <RefreshCw size={11} className={isLoading ? 'animate-spin' : ''} />
            Regenerate
          </button>
        </div>
      )}

      {error && (
        <div className="px-4 pb-3">
          <p className="text-xs text-red-500">{error}</p>
        </div>
      )}
    </div>
  );
}
