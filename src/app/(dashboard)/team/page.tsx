// src/app/(dashboard)/team/page.tsx
'use client';

import { useQuery } from '@tanstack/react-query';
import { Crown, Shield, User as UserIcon, Eye } from 'lucide-react';
import { workspaceApi } from '@/lib/api/workspace.api';
import { useWorkspace } from '@/hooks/useWorkspace';
import { NoWorkspaceState } from '@/components/workspace/NoWorkspaceState';
import { SkeletonTaskCard } from '@/components/ui/Skeleton';

const ROLE_META = {
  owner: {
    label: 'Owner',
    icon: Crown,
    className: 'text-amber-600 bg-amber-50 dark:bg-amber-500/10 dark:text-amber-400',
  },
  admin: {
    label: 'Admin',
    icon: Shield,
    className: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-500/10 dark:text-indigo-400',
  },
  member: {
    label: 'Member',
    icon: UserIcon,
    className: 'text-slate-600 bg-slate-100 dark:bg-slate-800 dark:text-slate-300',
  },
  viewer: {
    label: 'Viewer',
    icon: Eye,
    className: 'text-slate-500 bg-slate-100 dark:bg-slate-800 dark:text-slate-400',
  },
} as const;

export default function TeamPage() {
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

  const workspace = workspaceQuery.data;
  const members = workspace?.members ?? [];

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Team</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          {members.length} member{members.length === 1 ? '' : 's'}
          {workspace ? ` in ${workspace.name}` : ''}
        </p>
      </div>

      {workspaceQuery.isLoading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <SkeletonTaskCard key={i} />
          ))}
        </div>
      ) : workspaceQuery.isError ? (
        <div className="text-center py-16 text-slate-500">
          <p>Failed to load team members. Please try again.</p>
        </div>
      ) : members.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-sm text-slate-500 dark:text-slate-400">No members yet.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
          {members.map((member) => {
            const meta = ROLE_META[member.role] ?? ROLE_META.member;
            const RoleIcon = meta.icon;

            return (
              <div key={member.user._id} className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={
                      member.user.avatar ||
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(
                        member.user.name
                      )}&background=6366f1&color=fff`
                    }
                    alt={member.user.name}
                    className="w-9 h-9 rounded-full shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                      {member.user.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {member.user.email}
                    </p>
                  </div>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium shrink-0 ${meta.className}`}
                >
                  <RoleIcon size={12} />
                  {meta.label}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}