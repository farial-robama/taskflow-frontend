// src/components/analytics/MemberProductivityTable.tsx
'use client';

import { Avatar } from '@/components/ui/Avatar';
import { Skeleton } from '@/components/ui/Skeleton';

interface Member {
  userId: string;
  name: string;
  avatar?: string;
  totalAssigned: number;
  completed: number;
  inProgress: number;
  overdue: number;
  completionRate: number;
}

export function MemberProductivityTable({
  data,
  isLoading,
}: {
  data: Member[];
  isLoading: boolean;
}) {
  return (
    <div className="card p-5">
      <h3 className="font-semibold text-slate-900 dark:text-white text-sm mb-5">
        Team Productivity
      </h3>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center gap-3 animate-pulse">
              <Skeleton className="w-8 h-8 rounded-full" />
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="h-4 w-20" />
            </div>
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                <th className="text-left pb-3 font-medium">Member</th>
                <th className="text-center pb-3 font-medium">Assigned</th>
                <th className="text-center pb-3 font-medium">Done</th>
                <th className="text-center pb-3 font-medium">Overdue</th>
                <th className="text-right pb-3 font-medium">Completion</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {data.map((member) => (
                <tr key={member.userId} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="py-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar src={member.avatar} name={member.name} size="sm" />
                      <span className="font-medium text-slate-700 dark:text-slate-200 truncate max-w-[120px]">
                        {member.name}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 text-center text-slate-500">{member.totalAssigned}</td>
                  <td className="py-3 text-center text-emerald-600 font-medium">
                    {member.completed}
                  </td>
                  <td className="py-3 text-center text-red-500">{member.overdue}</td>
                  <td className="py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <div className="w-16 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                          style={{ width: `${member.completionRate}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-300 w-8">
                        {member.completionRate}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
