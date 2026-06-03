// src/components/ui/Avatar.tsx
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { getInitials } from '@/lib/utils';

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface AvatarProps {
  src?: string | null;
  name?: string;
  size?: AvatarSize;
  className?: string;
  showOnlineStatus?: boolean;
  isOnline?: boolean;
}

const sizeConfig: Record<AvatarSize, { container: string; text: string; img: number }> = {
  xs: { container: 'w-6 h-6',  text: 'text-[10px]', img: 24  },
  sm: { container: 'w-8 h-8',  text: 'text-xs',     img: 32  },
  md: { container: 'w-10 h-10', text: 'text-sm',    img: 40  },
  lg: { container: 'w-12 h-12', text: 'text-base',  img: 48  },
  xl: { container: 'w-16 h-16', text: 'text-lg',    img: 64  },
};

export function Avatar({
  src,
  name = 'User',
  size = 'md',
  className,
  showOnlineStatus = false,
  isOnline = false,
}: AvatarProps) {
  const { container, text, img } = sizeConfig[size];
  const initials = getInitials(name);

  return (
    <div className={cn('relative inline-flex shrink-0', className)}>
      <div
        className={cn(
          container,
          'rounded-full overflow-hidden',
          'bg-gradient-to-br from-indigo-400 to-purple-500',
          'flex items-center justify-center',
          'ring-2 ring-white dark:ring-slate-800'
        )}
      >
        {src ? (
          <Image
            src={src}
            alt={name}
            width={img}
            height={img}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className={cn(text, 'font-semibold text-white select-none')}>
            {initials}
          </span>
        )}
      </div>

      {showOnlineStatus && (
        <span
          className={cn(
            'absolute bottom-0 right-0',
            'w-2.5 h-2.5 rounded-full border-2 border-white dark:border-slate-800',
            isOnline ? 'bg-emerald-500' : 'bg-slate-400'
          )}
        />
      )}
    </div>
  );
}

// AvatarGroup component for showing multiple users
interface AvatarGroupProps {
  users: Array<{ name: string; avatar?: string | null }>;
  max?: number;
  size?: AvatarSize;
}

export function AvatarGroup({ users, max = 3, size = 'sm' }: AvatarGroupProps) {
  const visible = users.slice(0, max);
  const remaining = users.length - max;

  return (
    <div className="flex -space-x-1.5">
      {visible.map((user, i) => (
        <Avatar
          key={i}
          src={user.avatar}
          name={user.name}
          size={size}
          className="ring-2 ring-white dark:ring-slate-800"
        />
      ))}
      {remaining > 0 && (
        <div
          className={cn(
            sizeConfig[size].container,
            'rounded-full bg-slate-200 dark:bg-slate-600',
            'flex items-center justify-center',
            'ring-2 ring-white dark:ring-slate-800',
            sizeConfig[size].text,
            'font-medium text-slate-600 dark:text-slate-300'
          )}
        >
          +{remaining}
        </div>
      )}
    </div>
  );
}