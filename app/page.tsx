import { Navbar } from '@/components/navbar';
import { VerifyInput } from '@/components/verify-input';
import { HowItWorks } from '@/components/how-it-works';
import { LimitationsNote } from '@/components/limitations-note';

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero + Input */}
      <section className="relative overflow-hidden">
        {/* Background accent */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-0 h-[400px] w-[800px] -translate-x-1/2 rounded-full bg-primary/10 blur-[120px]" />
        </div>

        <div className="relative mx-auto max-w-3xl px-4 pt-16 pb-12 sm:px-6 sm:pt-24">
          <div className="text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border/60 bg-card/50 px-4 py-1.5 text-sm text-muted-foreground backdrop-blur-sm">
              <span className="flex h-2 w-2 rounded-full bg-success" />
              Powered by NVIDIA Nemotron + Tavily Search
            </div>
            <h1 className="text-balance text-4xl font-bold tracking-tight sm:text-5xl">
              Don&apos;t trust.{' '}
              <span className="text-primary">Verify.</span>
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-balance text-lg text-muted-foreground">
              Paste any article, post, or forwarded message. Verity extracts
              factual claims, checks them against live web sources, and shows
              you exactly what holds up.
            </p>
          </div>

          <div className="mt-10 animate-slide-up">
            <VerifyInput />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <HowItWorks />
      </section>

      {/* Limitations */}
      <section className="mx-auto max-w-4xl px-4 pb-20 sm:px-6">
        <LimitationsNote />
      </section>

      {/* Footer */}
      <footer className="border-t border-border/40 py-8">
        <div className="mx-auto max-w-5xl px-4 text-center text-sm text-muted-foreground sm:px-6">
          Verity checks claims against indexed web sources. It does not replace
          human judgment.
        </div>
      </footer>
    </div>
  );
}
