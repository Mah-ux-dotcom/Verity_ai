import { createClient } from '@supabase/supabase-js';

// Nebius Token Factory — OpenAI-compatible chat completions
// https://docs.tokenfactory.nebius.com/api-reference/introduction
// Model IDs: nvidia/Nemotron-3-Nano-30B-A3B (fast), nvidia/Nemotron-3-Ultra-550b-a55b (deep)

const NEBIUS_API_KEY = process.env.NEBIUS_API_KEY || '';
const NEBIUS_BASE_URL = process.env.NEBIUS_BASE_URL || 'https://api.tokenfactory.nebius.com/v1';
const NEBIUS_MODEL_FAST = process.env.NEBIUS_MODEL_FAST || 'nvidia/Nemotron-3-Nano-30B-A3B';
const NEBIUS_MODEL_DEEP = process.env.NEBIUS_MODEL_DEEP || 'nvidia/Nemotron-3-Ultra-550b-a55b';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface NebiusCompletionResult {
  content: string;
  model: string;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export type ModelTier = 'fast' | 'deep';

async function chatCompletion(
  messages: ChatMessage[],
  tier: ModelTier,
  options?: { temperature?: number; maxTokens?: number }
): Promise<NebiusCompletionResult> {
  const model = tier === 'deep' ? NEBIUS_MODEL_DEEP : NEBIUS_MODEL_FAST;
  const temperature = options?.temperature ?? 0.3;

  const body: Record<string, unknown> = {
    model,
    messages,
    temperature,
  };
  if (options?.maxTokens) {
    body.max_tokens = options.maxTokens;
  }

  const response = await fetch(`${NEBIUS_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${NEBIUS_API_KEY}`,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Unknown error');
    throw new Error(
      `Nebius API error (${response.status}): ${errorText}`
    );
  }

  const data = await response.json();
  const choice = data.choices?.[0];
  if (!choice) {
    throw new Error('Nebius API returned no choices');
  }

  return {
    content: choice.message?.content ?? '',
    model: data.model ?? model,
    usage: data.usage ?? { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 },
  };
}

// ── Claim Extraction (fast tier) ──────────────────────────────────────────

export interface ExtractedClaim {
  claim: string;
}

export async function extractClaims(text: string): Promise<ExtractedClaim[]> {
  const systemPrompt = `You are a precise claim-extraction assistant. Your job is to extract discrete, independently checkable factual claims from the given text.

Rules:
- Extract ONLY factual claims, not opinions, speculation, or subjective statements.
- Each claim must be a short, standalone sentence that can be verified independently.
- Remove hedging language ("apparently", "reportedly") — state the factual assertion directly.
- Do not include quotes, opinions, predictions, or value judgments.
- If the text contains no factual claims, return an empty array.

Return ONLY a JSON object with this exact shape:
{"claims": ["claim 1", "claim 2", ...]}

No commentary, no markdown, no explanation — only the JSON object.`;

  const result = await chatCompletion(
    [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: text },
    ],
    'fast',
    { temperature: 0.1, maxTokens: 2048 }
  );

  const parsed = parseJsonLoose<{ claims: string[] }>(result.content, { claims: [] });
  return (parsed.claims ?? []).map((c) => ({ claim: c }));
}

// ── Agreement Classification (fast tier) ──────────────────────────────────

export type SourceAgreement =
  | 'STRONG_SUPPORT'
  | 'STRONG_CONTRADICTION'
  | 'MIXED_CONFLICTING'
  | 'INSUFFICIENT_SOURCES';

export interface ClassificationResult {
  agreement: SourceAgreement;
  summary: string;
}

export async function classifyAgreement(
  claimText: string,
  sources: { title: string; url: string; snippet: string }[]
): Promise<ClassificationResult> {
  if (sources.length === 0) {
    return {
      agreement: 'INSUFFICIENT_SOURCES',
      summary: 'No sources were found for this claim.',
    };
  }

  const sourcesBlock = sources
    .map((s, i) => `[${i + 1}] ${s.title}\nURL: ${s.url}\nSnippet: ${s.snippet}`)
    .join('\n\n');

  const systemPrompt = `You are a fact-checking agreement classifier. Given a factual claim and a set of web search results, classify whether the sources collectively support, contradict, or conflict on the claim.

Classify as exactly one of:
- STRONG_SUPPORT: The sources clearly and consistently support the claim.
- STRONG_CONTRADICTION: The sources clearly and consistently contradict the claim.
- MIXED_CONFLICTING: Some sources support and some contradict, or sources disagree on key details.
- INSUFFICIENT_SOURCES: The sources do not address the claim directly, or are too vague/irrelevant to judge.

Return ONLY a JSON object:
{"agreement": "STRONG_SUPPORT" | "STRONG_CONTRADICTION" | "MIXED_CONFLICTING" | "INSUFFICIENT_SOURCES", "summary": "one sentence explaining the classification"}

No commentary, no markdown — only the JSON object.`;

  const result = await chatCompletion(
    [
      { role: 'system', content: systemPrompt },
      {
        role: 'user',
        content: `Claim: ${claimText}\n\nSources:\n${sourcesBlock}`,
      },
    ],
    'fast',
    { temperature: 0.1, maxTokens: 512 }
  );

  const parsed = parseJsonLoose<ClassificationResult>(result.content, {
    agreement: 'INSUFFICIENT_SOURCES',
    summary: 'Could not classify source agreement.',
  });

  const validAgreements: SourceAgreement[] = [
    'STRONG_SUPPORT',
    'STRONG_CONTRADICTION',
    'MIXED_CONFLICTING',
    'INSUFFICIENT_SOURCES',
  ];
  if (!validAgreements.includes(parsed.agreement)) {
    parsed.agreement = 'INSUFFICIENT_SOURCES';
  }

  return parsed;
}

// ── Escalation Reasoning (deep tier) ──────────────────────────────────────

export type FinalVerdict = 'SUPPORTED' | 'DISPUTED' | 'UNVERIFIABLE';

export interface EscalationResult {
  verdict: FinalVerdict;
  reasoning: string;
}

export async function escalateReasoning(
  claimText: string,
  sources: { title: string; url: string; snippet: string }[]
): Promise<EscalationResult> {
  const sourcesBlock = sources
    .map((s, i) => `[${i + 1}] ${s.title}\nURL: ${s.url}\nSnippet: ${s.snippet}`)
    .join('\n\n');

  const systemPrompt = `You are a senior fact-checking analyst. The claim below has been escalated because initial source classification found MIXED_CONFLICTING evidence — some sources appear to support it and some to contradict it.

Your task:
1. Reason step by step about WHY the sources disagree. Consider: different time periods, different definitions, one source outdated, one source unreliable, a genuine factual dispute, or measurement differences.
2. Decide which sources are more credible/relevant and explain why.
3. Produce a final verdict of exactly one:
   - SUPPORTED: after weighing the disagreement, the preponderance of credible sources supports the claim.
   - DISPUTED: credible sources genuinely conflict and no clear resolution is possible from available evidence.
   - UNVERIFIABLE: the sources are insufficient or too unreliable to make a determination either way.

IMPORTANT: Never label a claim as "false" — use DISPUTED or UNVERIFIABLE instead. Avoid false certainty.

Return ONLY a JSON object:
{"verdict": "SUPPORTED" | "DISPUTED" | "UNVERIFIABLE", "reasoning": "a single paragraph (3-6 sentences) explaining which specific sources you weighted and why, citing source numbers like [1], [2]"}

No commentary, no markdown — only the JSON object.`;

  const result = await chatCompletion(
    [
      { role: 'system', content: systemPrompt },
      {
        role: 'user',
        content: `Claim: ${claimText}\n\nSources:\n${sourcesBlock}`,
      },
    ],
    'deep',
    { temperature: 0.2, maxTokens: 1024 }
  );

  const parsed = parseJsonLoose<EscalationResult>(result.content, {
    verdict: 'UNVERIFIABLE',
    reasoning: 'Could not produce escalation reasoning.',
  });

  const validVerdicts: FinalVerdict[] = ['SUPPORTED', 'DISPUTED', 'UNVERIFIABLE'];
  if (!validVerdicts.includes(parsed.verdict)) {
    parsed.verdict = 'UNVERIFIABLE';
  }

  return parsed;
}

// ── URL Content Extraction (fast tier) ────────────────────────────────────

export async function extractTextFromHtml(html: string): Promise<string> {
  // Extract visible text from HTML — strip scripts, styles, tags
  const noScripts = html.replace(/<script[\s\S]*?<\/script>/gi, '');
  const noStyles = noScripts.replace(/<style[\s\S]*?<\/style>/gi, '');
  const withSpaces = noStyles
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<p[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ');
  const decoded = withSpaces
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
  return decoded;
}

export async function fetchUrlContent(url: string): Promise<string> {
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; VerityBot/1.0; +https://verity.app)',
    },
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch URL (${response.status})`);
  }

  const html = await response.text();
  const text = await extractTextFromHtml(html);
  return text.slice(0, 12000); // cap at 12k chars
}

// ── Helpers ───────────────────────────────────────────────────────────────

function parseJsonLoose<T>(raw: string, fallback: T): T {
  // Strip markdown code fences if present
  let cleaned = raw.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '');
  }

  // Find the first { and last } to extract JSON from surrounding text
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }

  try {
    return JSON.parse(cleaned) as T;
  } catch {
    return fallback;
  }
}
