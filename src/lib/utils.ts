// src/lib/utils.ts
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { formatDistanceToNow, format, isToday, isTomorrow, isPast } from 'date-fns';

/**
 * cn — merge Tailwind classes intelligently
 * Prevents conflicts like: cn('px-4', 'px-6') → 'px-6' (last wins)
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * getInitials — extract initials from a name
 * "John Doe" → "JD", "Alice" → "AL", "" → "U"
 */
export function getInitials(name: string): string {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * formatDate — human-friendly date formatting
 * "Today", "Tomorrow", "Dec 25", "Dec 25, 2024"
 */
export function formatDate(dateString: string | Date | null | undefined): string {
  if (!dateString) return 'No date';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return 'Invalid date';
  if (isToday(date)) return 'Today';
  if (isTomorrow(date)) return 'Tomorrow';
  const currentYear = new Date().getFullYear();
  const dateYear = date.getFullYear();
  return format(date, dateYear === currentYear ? 'MMM d' : 'MMM d, yyyy');
}

/**
 * formatRelativeTime — "2 hours ago", "in 3 days"
 */
export function formatRelativeTime(dateString: string | Date): string {
  const date = new Date(dateString);
  return formatDistanceToNow(date, { addSuffix: true });
}

/**
 * isOverdue — check if a task deadline has passed
 */
export function isOverdue(
  deadline: string | Date | null | undefined,
  status: string
): boolean {
  if (!deadline || status === 'done') return false;
  return isPast(new Date(deadline));
}

/**
 * getPriorityWeight — for sorting by priority
 */
export function getPriorityWeight(priority: string): number {
  return { urgent: 4, high: 3, medium: 2, low: 1 }[priority] ?? 0;
}

/**
 * truncate — truncate text with ellipsis
 */
export function truncate(text: string, maxLength: number = 60): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + '...';
}

/**
 * generateAvatarColor — generate consistent color for user avatars
 */
export function generateAvatarColor(name: string): string {
  const colors = [
    'from-indigo-400 to-purple-500',
    'from-blue-400 to-cyan-500',
    'from-emerald-400 to-teal-500',
    'from-amber-400 to-orange-500',
    'from-pink-400 to-rose-500',
  ];
  const index = name.charCodeAt(0) % colors.length;
  return colors[index];
}

/**
 * formatFileSize — "1.5 MB", "234 KB"
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`;
}

/**
 * sleep — async delay (useful for testing loading states)
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}