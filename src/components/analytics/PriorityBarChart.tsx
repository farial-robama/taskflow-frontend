// src/components/analytics/PriorityBarChart.tsx
'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { Skeleton } from '@/components/ui/Skeleton';

const PRIORITY_COLORS: Record<string, string> = {
  urgent: '#ef4444',
  high: '#f97316',
  medium: '#f59e0b',
  low: '#64748b',
};

interface PriorityBarChartProps {
  data: Array<{ priority: string; count: number }>;
  isLoading: boolean;
}

export function PriorityBarChart({ data, isLoading }: PriorityBarChartProps) {
  const sorted = ['urgent', 'high', 'medium', 'low'].map((p) => {
    const found = data.find((d) => d.priority === p);
    return { priority: p.charAt(0).toUpperCase() + p.slice(1), count: found?.count ?? 0 };
  });

  return (
    <div className="card p-5">
      <h3 className="font-semibold text-slate-900 dark:text-white text-sm mb-5">
        Tasks by Priority
      </h3>

      {isLoading ? (
        <Skeleton className="h-56 w-full rounded-xl" />
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={sorted} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" strokeOpacity={0.5} />
            <XAxis
              dataKey="priority"
              tick={{ fontSize: 12, fill: '#94a3b8' }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: '#94a3b8' }}
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
            />
            <Tooltip
              contentStyle={{
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border-default)',
                borderRadius: '12px',
                fontSize: '12px',
              }}
              formatter={(v: number) => [`${v} tasks`, 'Count']}
            />
            <Bar dataKey="count" radius={[6, 6, 0, 0]}>
              {sorted.map((entry, i) => (
                <Cell key={i} fill={PRIORITY_COLORS[entry.priority.toLowerCase()] || '#6366f1'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
