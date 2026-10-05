// Verity verification pipeline orchestration
// Extract claims → search per claim → classify → escalate mixed → assemble results

import {
  extractClaims,
  classifyAgreement,
  escalateReasoning,
  fetchUrlContent,
  type SourceAgreement,
} from './nebius';
import { tavilySearch } from './tavily';
import type {
  ClaimResult,
  VerificationResult,
  VerificationSummary,
  VerificationSource,
  VerdictLabel,
} from './types';

function isUrl(input: string): boolean {
  const trimmed = input.trim();
  return /^https?:\/\//i.test(trimmed);
}

export async function runVerification(rawInput: string): Promise<VerificationResult> {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    throw new Error('Input is empty');
  }

  const inputType = isUrl(trimmed) ? 'url' : 'text';

  // Step 1: Get the text to analyze
  let textToAnalyze: string;
  if (inputType === 'url') {
    textToAnalyze = await fetchUrlContent(trimmed);
    if (textToAnalyze.length < 50) {
      throw new Error(
        'Could not extract enough readable text from the provided URL. The page may be paywalled, require JavaScript, or block automated access.'
      );
    }
  } else {
    textToAnalyze = trimmed;
  }

  // Step 2: Extract claims (fast tier)
  const extracted = await extractClaims(textToAnalyze);
  if (extracted.length === 0) {
    return {
      inputText: trimmed,
      inputType,
      claims: [],
      summary: {
        total: 0,
        supported: 0,
        disputed: 0,
        unverified: 0,
        insufficient: 0,
        nanoResolved: 0,
        ultraResolved: 0,
      },
    };
  }

  // Step 3-5: For each claim — search, classify, escalate if mixed
  const claimResults: ClaimResult[] = [];
  for (const { claim } of extracted) {
    const result = await verifyClaim(claim);
    claimResults.push(result);
  }

  const summary = buildSummary(claimResults);

  return {
    inputText: trimmed,
    inputType,
    claims: claimResults,
    summary,
  };
}

async function verifyClaim(claimText: string): Promise<ClaimResult> {
  // Step 3: Evidence gathering via Tavily
  let sources: VerificationSource[] = [];
  try {
    const tavilyResults = await tavilySearch(claimText);
    sources = tavilyResults.map((r) => ({
      title: r.title,
      url: r.url,
      snippet: r.content,
    }));
  } catch {
    sources = [];
  }

  // Step 4: Agreement classification (fast tier)
  const classification = await classifyAgreement(claimText, sources);
  const agreement: SourceAgreement = classification.agreement;

  // Step 5: Escalation — only MIXED_CONFLICTING goes to Ultra
  if (agreement === 'MIXED_CONFLICTING') {
    const escalation = await escalateReasoning(claimText, sources);
    return {
      claim: claimText,
      verdict: mapVerdict(escalation.verdict),
      agreement,
      tier: 'Nano+Ultra',
      sources,
      reasoning: escalation.reasoning,
    };
  }

  // Non-escalated claims — resolved by Nano only
  return {
    claim: claimText,
    verdict: mapAgreementToVerdict(agreement),
    agreement,
    tier: 'Nano',
    sources,
  };
}

function mapAgreementToVerdict(agreement: SourceAgreement): VerdictLabel {
  switch (agreement) {
    case 'STRONG_SUPPORT':
      return 'Supported';
    case 'STRONG_CONTRADICTION':
      // Per honesty constraints: never claim "false" — use Disputed
      return 'Disputed';
    case 'MIXED_CONFLICTING':
      return 'Disputed';
    case 'INSUFFICIENT_SOURCES':
      return 'Insufficient Evidence';
    default:
      return 'Insufficient Evidence';
  }
}

function mapVerdict(verdict: 'SUPPORTED' | 'DISPUTED' | 'UNVERIFIABLE'): VerdictLabel {
  switch (verdict) {
    case 'SUPPORTED':
      return 'Supported';
    case 'DISPUTED':
      return 'Disputed';
    case 'UNVERIFIABLE':
      return 'Unverified';
    default:
      return 'Unverified';
  }
}

function buildSummary(claims: ClaimResult[]): VerificationSummary {
  const summary: VerificationSummary = {
    total: claims.length,
    supported: 0,
    disputed: 0,
    unverified: 0,
    insufficient: 0,
    nanoResolved: 0,
    ultraResolved: 0,
  };

  for (const claim of claims) {
    switch (claim.verdict) {
      case 'Supported':
        summary.supported++;
        break;
      case 'Disputed':
        summary.disputed++;
        break;
      case 'Unverified':
        summary.unverified++;
        break;
      case 'Insufficient Evidence':
        summary.insufficient++;
        break;
    }
    if (claim.tier === 'Nano') {
      summary.nanoResolved++;
    } else {
      summary.ultraResolved++;
    }
  }

  return summary;
}
