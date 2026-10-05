// Shared types for the Verity verification pipeline

import type { SourceAgreement, FinalVerdict } from './nebius';

export interface VerificationSource {
  title: string;
  url: string;
  snippet: string;
}

export interface ClaimResult {
  claim: string;
  verdict: VerdictLabel;
  agreement: SourceAgreement;
  tier: 'Nano' | 'Nano+Ultra';
  sources: VerificationSource[];
  reasoning?: string; // present only for Nano+Ultra (escalated) claims
}

export type VerdictLabel = 'Supported' | 'Disputed' | 'Unverified' | 'Insufficient Evidence';

export interface VerificationSummary {
  total: number;
  supported: number;
  disputed: number;
  unverified: number;
  insufficient: number;
  nanoResolved: number;
  ultraResolved: number;
}

export interface VerificationResult {
  inputText: string;
  inputType: 'url' | 'text';
  claims: ClaimResult[];
  summary: VerificationSummary;
}
