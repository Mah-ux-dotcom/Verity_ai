import { NextRequest, NextResponse } from 'next/server';
import { runVerification } from '@/lib/verify';
import { supabase } from '@/lib/supabase';
import type { VerificationResult } from '@/lib/types';

export const maxDuration = 120;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const input: string = body?.input?.trim();

    if (!input) {
      return NextResponse.json(
        { error: 'Please provide text or a URL to verify.' },
        { status: 400 }
      );
    }

    if (input.length > 50000) {
      return NextResponse.json(
        { error: 'Input is too long (max 50,000 characters).' },
        { status: 400 }
      );
    }

    const result: VerificationResult = await runVerification(input);

    // Persist to Supabase
    let savedId: string | null = null;
    try {
      const { data, error } = await supabase
        .from('checks')
        .insert({
          input_text: result.inputText,
          input_type: result.inputType,
          claims: result.claims,
          summary: result.summary,
        })
        .select('id')
        .single();

      if (!error && data) {
        savedId = data.id;
      }
    } catch {
      // Persistence failure shouldn't block the result
    }

    return NextResponse.json({ result, id: savedId });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'An unexpected error occurred during verification.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
