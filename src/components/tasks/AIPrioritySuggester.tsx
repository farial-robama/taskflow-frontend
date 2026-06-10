// src/components/tasks/AIPrioritySuggester.tsx
'use client';

import { useState, useEffect } from 'react';
import { Sparkles, Loader2, Check } from 'lucide-react';
import { aiApi } from '@/lib/api/ai.api';
import { useDebounce } from '@/hooks/useDebounce';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';

interface AIPrioritySuggesterProps {
  title: string;
  description: string;
  onAccept: (priority: string) => void;
  currentPriority: string;
}

export function AIPrioritySuggester({
  title,
  description,
  onAccept,
  currentPriority,
}: AIPrioritySuggesterProps) {
  const [suggestion, setSuggestion] = useState<{
    priority: string;
    reasoning: string;
    confidence: number;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [accepted, setAccepted] = useState(false);

  const debouncedTitle = useDebounce(title, 1000);

  useEffect(() => {
    // Reset accepted state when priority changes externally
    setAccepted(false);
  }, [currentPriority]);

  useEffect(() => {
    if (debouncedTitle.length < 5) return;

    const suggest = async () => {
      setIsLoading(true);
      setSuggestion(null);
      try {
        const result = await aiApi.suggestPriority(debouncedTitle, description);
        // Only show if different from current
        if (result.priority !== currentPriority) {
          setSuggestion(result);
        }
      } catch {
        /* Silently fail — non-critical */
      } finally {
        setIsLoading(false);
      }
    };

    suggest();
  }, [debouncedTitle]);

  if (!suggestion && !isLoading) return null;

  return (
    <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30">
      <div className="w-5 h-5 rounded bg-amber-400 flex items-center justify-center shrink-0 mt-0.5">
        {isLoading ? (
          <Loader2 size={11} className="animate-spin text-white" />
        ) : (
          <Sparkles size={11} className="text-white" />
        )}
      </div>

      {isLoading ? (
        <p className="text-xs text-amber-700 dark:text-amber-300">Analyzing priority...</p>
      ) : (
        suggestion && (
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <p className="text-xs font-medium text-amber-700 dark:text-amber-300">AI suggests:</p>
              <Badge variant={suggestion.priority as any} size="sm">
                {suggestion.priority}
              </Badge>
              <span className="text-xs text-amber-500">({suggestion.confidence}% confident)</span>
            </div>
            <p className="text-xs text-amber-600 dark:text-amber-400 mb-2">
              {suggestion.reasoning}
            </p>
            {!accepted ? (
              <button
                onClick={() => {
                  onAccept(suggestion.priority);
                  setAccepted(true);
                }}
                className="text-xs font-medium text-amber-700 dark:text-amber-300 hover:underline flex items-center gap-1"
              >
                <Check size={11} /> Accept suggestion
              </button>
            ) : (
              <p className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <Check size={11} /> Priority updated
              </p>
            )}
          </div>
        )
      )}
    </div>
  );
}
