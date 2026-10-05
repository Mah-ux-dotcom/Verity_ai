import { cn } from '@/lib/utils';
import type { VerdictLabel } from '@/lib/types';
import { CheckCircle2, XCircle, HelpCircle, SearchX } from 'lucide-react';

interface VerdictBadgeProps {
  verdict: VerdictLabel;
  size?: 'sm' | 'md';
}

const verdictConfig: Record<
  VerdictLabel,
  { className: string; icon: typeof CheckCircle2 }
> = {
  Supported: {
    className: 'bg-success/15 text-success ring-1 ring-success/30',
    icon: CheckCircle2,
  },
  Disputed: {
    className: 'bg-destructive/15 text-destructive ring-1 ring-destructive/30',
    icon: XCircle,
  },
  Unverified: {
    className: 'bg-warning/15 text-warning ring-1 ring-warning/30',
    icon: HelpCircle,
  },
  'Insufficient Evidence': {
    className: 'bg-muted text-muted-foreground ring-1 ring-border',
    icon: SearchX,
  },
};

export function VerdictBadge({ verdict, size = 'md' }: VerdictBadgeProps) {
  const config = verdictConfig[verdict];
  const Icon = config.icon;
  const sizeClasses = size === 'sm' ? 'text-xs px-2.5 py-1' : 'text-sm px-3 py-1.5';

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-medium',
        config.className,
        sizeClasses
      )}
    >
      <Icon className={size === 'sm' ? 'h-3 w-3' : 'h-4 w-4'} />
      {verdict}
    </span>
  );
}
