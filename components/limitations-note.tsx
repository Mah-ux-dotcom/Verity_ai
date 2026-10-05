import { AlertTriangle } from 'lucide-react';

export function LimitationsNote() {
  return (
    <div className="rounded-2xl border border-warning/20 bg-warning/5 p-6">
      <div className="flex gap-4">
        <div className="shrink-0">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-warning/10 ring-1 ring-warning/20">
            <AlertTriangle className="h-5 w-5 text-warning" />
          </div>
        </div>
        <div>
          <h3 className="mb-2 font-semibold">Limitations</h3>
          <ul className="space-y-1.5 text-sm text-muted-foreground">
            <li>
              Verity checks claims against indexed web sources only — it cannot
              verify firsthand or eyewitness claims.
            </li>
            <li>
              Paywalled sources and content behind logins may not be accessible
              to the search index.
            </li>
            <li>
              Very recent events may have limited coverage, leading to
              &ldquo;unverifiable&rdquo; results that reflect information lag,
              not falsehood.
            </li>
            <li>
              Verity never labels a claim as &ldquo;false&rdquo; — only
              Disputed (sources conflict) or Unverified (no good sources found).
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
