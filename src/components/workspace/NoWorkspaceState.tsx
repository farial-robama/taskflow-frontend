// src/components/workspace/NoWorkspaceState.tsx
'use client';

import { FolderPlus } from 'lucide-react';
import { Button } from '@/components/ui';

export function NoWorkspaceState({ onRetry }: { onRetry?: () => void }) {
  return (
    <div className="text-center py-20">
      <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
        <FolderPlus size={28} className="text-indigo-500" />
      </div>
      <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1">
        No workspace yet
      </h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
        We couldn't find a workspace on your account. Try refreshing, or contact support if this
        keeps happening.
      </p>
      {onRetry && (
        <Button variant="outline" onClick={() => onRetry()}>
          Retry
        </Button>
      )}
    </div>
  );
}