import type { ClaimResult } from '@/lib/types';
import { VerdictBadge } from '@/components/verdict-badge';
import { TierBadge } from '@/components/tier-badge';
import { ExternalLink, Brain, FileText } from 'lucide-react';

interface ClaimCardProps {
  claim: ClaimResult;
  index: number;
}

export function ClaimCard({ claim, index }: ClaimCardProps) {
  return (
    <div
      className="animate-slide-up rounded-2xl border border-border/60 bg-card/50 p-5 sm:p-6 transition-all hover:border-border"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      {/* Header row */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-secondary text-sm font-semibold text-secondary-foreground">
            {index + 1}
          </span>
          <p className="font-medium leading-snug">{claim.claim}</p>
        </div>
      </div>

      {/* Badges */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <VerdictBadge verdict={claim.verdict} />
        <TierBadge tier={claim.tier} size="sm" />
      </div>

      {/* Reasoning (only for escalated claims) */}
      {claim.reasoning && (
        <div className="mt-4 rounded-xl border border-primary/20 bg-primary/5 p-4">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-primary">
            <Brain className="h-4 w-4" />
            Ultra Reasoning
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {claim.reasoning}
          </p>
        </div>
      )}

      {/* Sources */}
      <div className="mt-4">
        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <FileText className="h-4 w-4" />
          {claim.sources.length > 0
            ? `${claim.sources.length} ${claim.sources.length === 1 ? 'source' : 'sources'} used`
            : 'No sources found'}
        </div>

        {claim.sources.length === 0 ? (
          <p className="rounded-lg bg-muted/50 px-4 py-3 text-sm text-muted-foreground">
            No sources found — this claim is unverifiable from indexed web
            sources.
          </p>
        ) : (
          <div className="space-y-2">
            {claim.sources.map((source, i) => (
              <a
                key={i}
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group block rounded-xl border border-border/50 bg-background/40 p-3 transition-all hover:border-primary/30 hover:bg-background/80"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium group-hover:text-primary">
                      {source.title}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                      {source.snippet}
                    </p>
                    <p className="mt-1 truncate text-xs text-muted-foreground/70">
                      {source.url}
                    </p>
                  </div>
                  <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/50 transition-colors group-hover:text-primary" />
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
