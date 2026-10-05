import { cn } from '@/lib/utils';
import { Zap, Brain } from 'lucide-react';

interface TierBadgeProps {
  tier: 'Nano' | 'Nano+Ultra';
  size?: 'sm' | 'md';
}

export function TierBadge({ tier, size = 'md' }: TierBadgeProps) {
  const isUltra = tier === 'Nano+Ultra';
  const sizeClasses = size === 'sm' ? 'text-xs px-2.5 py-1' : 'text-sm px-3 py-1.5';

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-medium',
        isUltra
          ? 'bg-primary/15 text-primary ring-1 ring-primary/25'
          : 'bg-secondary text-secondary-foreground ring-1 ring-border',
        sizeClasses
      )}
    >
      {isUltra ? (
        <Brain className={size === 'sm' ? 'h-3 w-3' : 'h-4 w-4'} />
      ) : (
        <Zap className={size === 'sm' ? 'h-3 w-3' : 'h-4 w-4'} />
      )}
      {tier}
    </span>
  );
}
