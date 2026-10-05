'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Loader2, AlertCircle, Link2, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

export function VerifyInput() {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const isUrl = /^https?:\/\//i.test(input.trim());

  async function handleSubmit() {
    const trimmed = input.trim();
    if (!trimmed) return;
    if (trimmed.length > 50000) {
      setError('Input is too long (max 50,000 characters).');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: trimmed }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Verification failed.');
      }

      const id = data.id;
      if (id) {
        router.push(`/results/${id}`);
      } else {
        // If not saved, pass result via sessionStorage
        sessionStorage.setItem('verity-result', JSON.stringify(data.result));
        router.push('/results?unsaved=true');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      handleSubmit();
    }
  }

  return (
    <div className="w-full">
      <div className="relative">
        <div className="absolute left-4 top-4 z-10">
          {isUrl ? (
            <Link2 className="h-5 w-5 text-muted-foreground" />
          ) : (
            <FileText className="h-5 w-5 text-muted-foreground" />
          )}
        </div>
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Paste an article, a social post, a forwarded message, or a URL to fact-check..."
          className={cn(
            'min-h-[180px] resize-y rounded-xl pl-12 pr-4 py-4 text-base',
            'border-2 border-border/60 bg-card/50 backdrop-blur-sm',
            'focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:border-primary/50',
            'transition-all duration-200'
          )}
          disabled={loading}
        />
      </div>

      {error && (
        <div className="mt-3 flex items-start gap-2 rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="mt-4 flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          {input.length > 0 ? `${input.length.toLocaleString()} characters` : 'Press Ctrl+Enter to verify'}
        </p>
        <Button
          onClick={handleSubmit}
          disabled={loading || !input.trim()}
          size="lg"
          className="gap-2 rounded-xl px-8"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Verifying...
            </>
          ) : (
            <>
              <Search className="h-4 w-4" />
              Verify Claims
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
