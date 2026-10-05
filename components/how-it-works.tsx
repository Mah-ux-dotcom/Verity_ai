import { ScanSearch, Globe, Cpu, ArrowRight, Layers } from 'lucide-react';

export function HowItWorks() {
  return (
    <div>
      <div className="mb-10 text-center">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          How Verity verifies
        </h2>
        <p className="mt-2 text-muted-foreground">
          A tiered pipeline that routes each claim to the right model for the job.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {/* Step 1 */}
        <div className="group relative rounded-2xl border border-border/60 bg-card/50 p-6 transition-all hover:border-primary/30 hover:bg-card">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 ring-1 ring-primary/20">
            <ScanSearch className="h-5 w-5 text-primary" />
          </div>
          <div className="mb-1 text-sm font-medium text-muted-foreground">
            Step 1
          </div>
          <h3 className="mb-2 font-semibold">Extract Claims</h3>
          <p className="text-sm text-muted-foreground">
            Nemotron Nano reads the full text and pulls out discrete, checkable
            factual claims — not opinions.
          </p>
        </div>

        {/* Step 2 */}
        <div className="group relative rounded-2xl border border-border/60 bg-card/50 p-6 transition-all hover:border-primary/30 hover:bg-card">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 ring-1 ring-primary/20">
            <Globe className="h-5 w-5 text-primary" />
          </div>
          <div className="mb-1 text-sm font-medium text-muted-foreground">
            Step 2
          </div>
          <h3 className="mb-2 font-semibold">Gather Evidence</h3>
          <p className="text-sm text-muted-foreground">
            Each claim is queried against live web sources via Tavily Search.
            Top results are collected as evidence.
          </p>
        </div>

        {/* Step 3 */}
        <div className="group relative rounded-2xl border border-border/60 bg-card/50 p-6 transition-all hover:border-primary/30 hover:bg-card">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 ring-1 ring-primary/20">
            <Layers className="h-5 w-5 text-primary" />
          </div>
          <div className="mb-1 text-sm font-medium text-muted-foreground">
            Step 3
          </div>
          <h3 className="mb-2 font-semibold">Classify Agreement</h3>
          <p className="text-sm text-muted-foreground">
            Nemotron Nano classifies each claim&apos;s sources as supporting,
            contradicting, mixed, or insufficient.
          </p>
        </div>

        {/* Step 4 */}
        <div className="group relative rounded-2xl border-2 border-primary/20 bg-primary/5 p-6 transition-all hover:border-primary/40">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 ring-1 ring-primary/30">
            <Cpu className="h-5 w-5 text-primary" />
          </div>
          <div className="mb-1 text-sm font-medium text-primary/80">
            Step 4 — Escalation
          </div>
          <h3 className="mb-2 font-semibold">Deep Reasoning</h3>
          <p className="text-sm text-muted-foreground">
            Only mixed/conflicting claims escalate to Nemotron Ultra, which
            reasons through the disagreement and delivers a final verdict.
          </p>
        </div>
      </div>

      {/* Tier routing visualization */}
      <div className="mt-8 rounded-2xl border border-border/60 bg-muted/30 p-6">
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:justify-center sm:gap-6 sm:text-left">
        <div className="flex items-center gap-3">
            <span className="rounded-lg bg-secondary px-3 py-1.5 text-sm font-medium">
              Nano
            </span>
            <span className="text-sm text-muted-foreground">
              Fast tier — resolves most claims
            </span>
          </div>
          <ArrowRight className="hidden h-4 w-4 text-muted-foreground sm:block" />
          <div className="flex items-center gap-3">
            <span className="rounded-lg bg-primary/15 px-3 py-1.5 text-sm font-medium text-primary ring-1 ring-primary/20">
              Nano + Ultra
            </span>
            <span className="text-sm text-muted-foreground">
              Deep tier — only for conflicting claims
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
