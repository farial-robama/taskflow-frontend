// src/components/analytics/StatusDonutChart.tsx
'use client';

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Skeleton } from '@/components/ui/Skeleton';

const STATUS_COLORS: Record<string, string> = {
  'todo':        '#94a3b8',
  'in-progress': '#f59e0b',
  'review':      '#a855f7',
  'done':        '#10b981',
};

const STATUS_LABELS: Record<string, string> = {
  'todo':        'To Do',
  'in-progress': 'In Progress',
  'review':      'Review',
  'done':        'Done',
};

interface StatusDonutChartProps {
  data: Array<{ status: string; count: number }>;
  isLoading: boolean;
}

export function StatusDonutChart({ data, isLoading }: StatusDonutChartProps) {
  const total = data.reduce((sum, d) => sum + d.count, 0);

  const chartData = data.map((d) => ({
    name:  STATUS_LABELS[d.status] || d.status,
    value: d.count,
    color: STATUS_COLORS[d.status] || '#94a3b8',
    pct:   total > 0 ? Math.round((d.count / total) * 100) : 0,
  }));

  const CustomLabel = ({ cx, cy }: any) => (
    <>
      <text x={cx} y={cy - 8} textAnchor="middle" fill="#0f172a" className="dark:fill-white" fontSize={28} fontWeight={700}>
        {total}
      </text>
      <text x={cx} y={cy + 14} textAnchor="middle" fill="#94a3b8" fontSize={12}>
        Total Tasks
      </text>
    </>
  );

  return (
    <div className="card p-5">
      <h3 className="font-semibold text-slate-900 dark:text-white text-sm mb-5">
        Status Distribution
      </h3>

      {isLoading ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : (
        <ResponsiveContainer width="100%" height={240}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={70}
              outerRadius={100}
              paddingAngle={3}
              dataKey="value"
              labelLine={false}
              label={CustomLabel}
            >
              {chartData.map((entry, i) => (
                <Cell
                  key={i}
                  fill={entry.color}
                  stroke="none"
                />
              ))}
            </Pie>
            <Tooltip
              formatter={(value: number, name: string) => [`${value} tasks`, name]}
              contentStyle={{
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border-default)',
                borderRadius: '12px',
                fontSize: '12px',
              }}
            />
            <Legend
              iconType="circle"
              iconSize={8}
              formatter={(value, entry: any) => (
                <span style={{ color: '#64748b', fontSize: '12px' }}>
                  {value} ({entry.payload?.pct}%)
                </span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}