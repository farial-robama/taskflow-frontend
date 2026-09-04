// src/app/(dashboard)/settings/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, LogOut, Trash2 } from 'lucide-react';
import { workspaceApi } from '@/lib/api/workspace.api';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui';
import { NoWorkspaceState } from '@/components/workspace/NoWorkspaceState';
import { SkeletonTaskCard } from '@/components/ui/Skeleton';

const ICON_CHOICES = ['📋', '🚀', '💡', '🎯', '🔥', '⚡', '🌱', '🛠️'];
const COLOR_CHOICES = [
  '#6366f1',
  '#8b5cf6',
  '#ec4899',
  '#f59e0b',
  '#10b981',
  '#06b6d4',
  '#ef4444',
  '#64748b',
];

export default function SettingsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { userId } = useAuth();
  const {
    workspaceId,
    isLoading: isWorkspaceLoading,
    isError: isWorkspaceError,
    refetch: refetchWorkspace,
  } = useWorkspace();

  const workspaceQuery = useQuery({
    queryKey: ['workspace', workspaceId],
    queryFn: () => workspaceApi.getWorkspace(workspaceId!),
    enabled: !!workspaceId,
  });

  const workspace = workspaceQuery.data;
  const ownerId = workspace
    ? typeof workspace.owner === 'string'
      ? workspace.owner
      : workspace.owner._id
    : undefined;
  const isOwner = !!ownerId && ownerId === userId;
  const myMembership = workspace?.members.find((m) => m.user._id === userId);
  const isAdmin = myMembership?.role === 'admin';
  const canEdit = isOwner || isAdmin;

  const [form, setForm] = useState({ name: '', description: '', color: '#6366f1', icon: '📋' });
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  useEffect(() => {
    if (workspace) {
      setForm({
        name: workspace.name,
        description: workspace.description || '',
        color: workspace.color,
        icon: workspace.icon,
      });
    }
  }, [workspace]);

  const updateMutation = useMutation({
    mutationFn: () => workspaceApi.updateWorkspace(workspaceId!, form),
    onSuccess: (updated) => {
      queryClient.setQueryData(['workspace', workspaceId], updated);
      queryClient.invalidateQueries({ queryKey: ['workspaces', 'mine'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => workspaceApi.deleteWorkspace(workspaceId!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspaces', 'mine'] });
      router.push('/dashboard');
    },
  });

  const leaveMutation = useMutation({
    mutationFn: () => workspaceApi.removeMember(workspaceId!, userId!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspaces', 'mine'] });
      router.push('/dashboard');
    },
  });

  if (isWorkspaceLoading) {
    return (
      <div className="space-y-3">
        {[...Array(4)].map((_, i) => (
          <SkeletonTaskCard key={i} />
        ))}
      </div>
    );
  }

  if (!workspaceId || isWorkspaceError) {
    return <NoWorkspaceState onRetry={refetchWorkspace} />;
  }

  if (workspaceQuery.isLoading || !workspace) {
    return (
      <div className="space-y-3">
        {[...Array(4)].map((_, i) => (
          <SkeletonTaskCard key={i} />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Settings</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Manage {workspace.name}
        </p>
      </div>

      {/* General settings */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">General</h2>

        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
            Name
          </label>
          <input
            type="text"
            value={form.name}
            disabled={!canEdit}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
            Description
          </label>
          <textarea
            value={form.description}
            disabled={!canEdit}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            rows={3}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
            Icon
          </label>
          <div className="flex flex-wrap gap-2">
            {ICON_CHOICES.map((icon) => (
              <button
                key={icon}
                type="button"
                disabled={!canEdit}
                onClick={() => setForm((f) => ({ ...f, icon }))}
                className={`w-9 h-9 flex items-center justify-center text-lg rounded-lg border transition-colors disabled:opacity-60 ${
                  form.icon === icon
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                {icon}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
            Color
          </label>
          <div className="flex flex-wrap gap-2">
            {COLOR_CHOICES.map((color) => (
              <button
                key={color}
                type="button"
                disabled={!canEdit}
                onClick={() => setForm((f) => ({ ...f, color }))}
                style={{ backgroundColor: color }}
                className={`w-8 h-8 rounded-full border-2 transition-transform disabled:opacity-60 ${
                  form.color === color
                    ? 'border-slate-900 dark:border-white scale-110'
                    : 'border-transparent'
                }`}
              />
            ))}
          </div>
        </div>

        {canEdit ? (
          <div className="flex items-center gap-3 pt-1">
            <Button
              onClick={() => updateMutation.mutate()}
              disabled={updateMutation.isPending || !form.name.trim()}
            >
              {updateMutation.isPending ? 'Saving...' : 'Save changes'}
            </Button>
            {updateMutation.isSuccess && (
              <span className="text-xs text-emerald-600 dark:text-emerald-400">Saved</span>
            )}
            {updateMutation.isError && (
              <span className="text-xs text-red-500">Failed to save. Try again.</span>
            )}
          </div>
        ) : (
          <p className="text-xs text-slate-400">
            Only the workspace owner or an admin can edit these settings.
          </p>
        )}
      </div>

      {/* Danger zone */}
      <div className="bg-white dark:bg-slate-900 border border-red-200 dark:border-red-500/20 rounded-2xl p-5 space-y-4">
        <h2 className="text-sm font-semibold text-red-600 dark:text-red-400 flex items-center gap-1.5">
          <AlertTriangle size={16} />
          Danger zone
        </h2>

        {!isOwner && (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-white">
                Leave workspace
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                You&apos;ll lose access to its tasks and boards.
              </p>
            </div>
            <Button
              variant="outline"
              leftIcon={<LogOut size={14} />}
              onClick={() => leaveMutation.mutate()}
              disabled={leaveMutation.isPending}
            >
              {leaveMutation.isPending ? 'Leaving...' : 'Leave'}
            </Button>
          </div>
        )}

        {isOwner && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">
                  Delete workspace
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Permanently deletes this workspace and all of its tasks. This can&apos;t be
                  undone.
                </p>
              </div>
              {!confirmDelete && (
                <Button
                  variant="outline"
                  className="border-red-300 text-red-600 hover:bg-red-50 dark:border-red-500/30 dark:text-red-400"
                  leftIcon={<Trash2 size={14} />}
                  onClick={() => setConfirmDelete(true)}
                >
                  Delete
                </Button>
              )}
            </div>

            {confirmDelete && (
              <div className="border border-red-200 dark:border-red-500/20 rounded-xl p-4 space-y-3 bg-red-50/50 dark:bg-red-500/5">
                <p className="text-sm text-slate-700 dark:text-slate-300">
                  Type <span className="font-semibold">{workspace.name}</span> to confirm
                  deletion.
                </p>
                <input
                  type="text"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-red-200 dark:border-red-500/30 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                />
                <div className="flex items-center gap-2">
                  <Button
                    className="bg-red-600 hover:bg-red-700 text-white"
                    disabled={deleteConfirmText !== workspace.name || deleteMutation.isPending}
                    onClick={() => deleteMutation.mutate()}
                  >
                    {deleteMutation.isPending ? 'Deleting...' : 'Yes, delete permanently'}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setConfirmDelete(false);
                      setDeleteConfirmText('');
                    }}
                  >
                    Cancel
                  </Button>
                </div>
                {deleteMutation.isError && (
                  <p className="text-xs text-red-500">Failed to delete. Try again.</p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}