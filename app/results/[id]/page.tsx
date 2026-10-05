'use client';

import { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/navbar';
import { ReliabilitySummary } from '@/components/reliability-summary';
import { ClaimCard } from '@/components/claim-card';
import { LimitationsNote } from '@/components/limitations-note';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowLeft, AlertCircle, RotateCcw } from 'lucide-react';
import type { VerificationResult } from '@/lib/types';

interface CheckRecord {
  id: string;
  input_text: string;
  input_type: string;
  claims: VerificationResult['claims'];
  summary: VerificationResult['summary'];
  created_at: string;
}

export default function ResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [data, setData] = useState<CheckRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCheck() {
      try {
        const response = await fetch(`/api/history/${id}`);
        const json = await response.json();

        if (!response.ok) {
          throw new Error(json.error || 'Failed to load results.');
        }

        setData(json.check);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load results.');
      } finally {
        setLoading(false);
      }
    }
    fetchCheck();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading verification results...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
          <AlertCircle className="h-8 w-8 text-destructive" />
          <p className="text-muted-foreground">{error || 'Results not found.'}</p>
          <Link href="/">
            <Button variant="outline" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        {/* Back + new */}
        <div className="mb-6 flex items-center justify-between">
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              New Check
            </Button>
          </Link>
          <Link href="/history">
            <Button variant="ghost" size="sm" className="gap-2">
              <RotateCcw className="h-4 w-4" />
              History
            </Button>
          </Link>
        </div>

        {/* Input text */}
        <div className="mb-6 rounded-2xl border border-border/60 bg-card/50 p-5">
          <div className="mb-2 flex items-center gap-2">
            <span className="rounded-md bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
              {data.input_type === 'url' ? 'URL' : 'Text'}
            </span>
            <span className="text-xs text-muted-foreground">
              {new Date(data.created_at).toLocaleString()}
            </span>
          </div>
          <p className="line-clamp-4 text-sm text-muted-foreground">
            {data.input_text}
          </p>
        </div>

        {/* Summary */}
        <div className="mb-6">
          <ReliabilitySummary summary={data.summary} />
        </div>

        {/* Per-claim results */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Claim-by-Claim Results</h2>
          {data.claims.length === 0 ? (
            <div className="rounded-2xl border border-border/60 bg-card/50 p-8 text-center">
              <p className="text-muted-foreground">
                No factual claims were extracted from this input.
              </p>
            </div>
          ) : (
            data.claims.map((claim, i) => (
              <ClaimCard key={i} claim={claim} index={i} />
            ))
          )}
        </div>

        {/* Limitations */}
        <div className="mt-10">
          <LimitationsNote />
        </div>
      </div>
    </div>
  );
}
