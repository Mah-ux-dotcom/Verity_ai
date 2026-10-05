'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/navbar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Loader2, AlertCircle, ArrowLeft, Trash2, Clock } from 'lucide-react';

interface HistoryItem {
  id: string;
  input_text: string;
  input_type: string;
  summary: {
    total: number;
    supported: number;
    disputed: number;
    unverified: number;
    insufficient: number;
    nanoResolved: number;
    ultraResolved: number;
  };
  created_at: string;
}

export default function HistoryPage() {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    async function fetchHistory() {
      try {
        const response = await fetch('/api/history');
        const json = await response.json();
        if (!response.ok) throw new Error(json.error || 'Failed to load history.');
        setItems(json.checks ?? []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load history.');
      } finally {
        setLoading(false);
      }
    }
    fetchHistory();
  }, []);

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      await fetch(`/api/history/${id}`, { method: 'DELETE' });
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch {
      setError('Failed to delete check.');
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading history...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight">Verification History</h1>
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              New Check
            </Button>
          </Link>
        </div>

        {error && (
          <div className="mb-4 flex items-start gap-2 rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {items.length === 0 ? (
          <div className="rounded-2xl border border-border/60 bg-card/50 p-12 text-center">
            <Clock className="mx-auto mb-4 h-8 w-8 text-muted-foreground/50" />
            <p className="text-muted-foreground">
              No past checks yet. Verify something to build your history.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <Card
                key={item.id}
                className="group flex items-center justify-between gap-4 p-4 transition-all hover:border-primary/30"
              >
                <Link
                  href={`/results/${item.id}`}
                  className="min-w-0 flex-1"
                >
                  <div className="flex items-center gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-sm font-medium">
                        {item.input_text}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span>
                          {new Date(item.created_at).toLocaleDateString(undefined, {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                        <span className="text-muted-foreground/40">·</span>
                        <span>
                          {item.summary.supported} supported
                        </span>
                        {item.summary.disputed > 0 && (
                          <span className="text-destructive">
                            {item.summary.disputed} disputed
                          </span>
                        )}
                        {item.summary.unverified > 0 && (
                          <span className="text-warning">
                            {item.summary.unverified} unverified
                          </span>
                        )}
                        <span className="text-muted-foreground/40">·</span>
                        <span>{item.summary.total} claims</span>
                      </div>
                    </div>
                  </div>
                </Link>
                <Button
                  variant="ghost"
                  size="icon"
                  className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
                  onClick={() => handleDelete(item.id)}
                  disabled={deletingId === item.id}
                >
                  {deletingId === item.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4 text-muted-foreground" />
                  )}
                </Button>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
