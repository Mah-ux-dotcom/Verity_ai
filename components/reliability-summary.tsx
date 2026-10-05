import type { VerificationSummary } from '@/lib/types';
import { CheckCircle2, XCircle, HelpCircle, SearchX, Zap, Brain } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ReliabilitySummaryProps {
  summary: VerificationSummary;
}

export function ReliabilitySummary({ summary }: ReliabilitySummaryProps) {
  if (summary.total === 0) {
    return (
      <div className="rounded-2xl border border-border/60 bg-card/50 p-8 text-center">
        <p className="text-muted-foreground">
          No factual claims were found in the provided text. Verity only
          extracts checkable factual statements, not opinions or predictions.
        </p>
      </div>
    );
  }

  const items = [
    { label: 'Supported', count: summary.supported, icon: CheckCircle2, color: 'text-success' },
    { label: 'Disputed', count: summary.disputed, icon: XCircle, color: 'text-destructive' },
    { label: 'Unverified', count: summary.unverified, icon: HelpCircle, color: 'text-warning' },
    { label: 'Insufficient', count: summary.insufficient, icon: SearchX, color: 'text-muted-foreground' },
  ];

  return (
    <div className="rounded-2xl border border-border/60 bg-card/50 p-6 sm:p-8">
      <div className="mb-6">
        <h2 className="text-lg font-semibold">Article Reliability</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {summary.total} {summary.total === 1 ? 'claim' : 'claims'} checked
          against live web sources
        </p>
      </div>

      {/* Breakdown bar */}
      <div className="mb-6 flex h-3 w-full overflow-hidden rounded-full bg-muted">
        {items.map((item) =>
          item.count > 0 ? (
            <div
              key={item.label}
              className={cn(
                'h-full transition-all',
                item.color.replace('text-', 'bg-')
              )}
              style={{
                width: `${(item.count / summary.total) * 100}%`,
              }}
            />
          ) : null
        )}
      </div>

      {/* Breakdown items */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-xl border border-border/50 bg-background/50 p-4"
            >
              <div className="flex items-center gap-2">
                <Icon className={cn('h-4 w-4', item.color)} />
                <span className="text-sm text-muted-foreground">{item.label}</span>
              </div>
              <div className="mt-2 text-2xl font-bold">{item.count}</div>
            </div>
          );
        })}
      </div>

      {/* Tier routing summary */}
      <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-border/40 pt-6 text-sm">
        <span className="text-muted-foreground">Model routing:</span>
        <span className="inline-flex items-center gap-1.5">
          <Zap className="h-4 w-4 text-muted-foreground" />
          <span className="font-medium">{summary.nanoResolved}</span>
          <span className="text-muted-foreground">resolved by Nano</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Brain className="h-4 w-4 text-primary" />
          <span className="font-medium">{summary.ultraResolved}</span>
          <span className="text-muted-foreground">escalated to Nano+Ultra</span>
        </span>
      </div>
    </div>
  );
}
