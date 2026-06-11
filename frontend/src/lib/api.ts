/**
 * Typed API client for the ProposalGPT backend.
 * Calls go through Next.js rewrites (/api → backend) to avoid CORS.
 */

export interface IntakeForm {
  company_url: string;
  company_name: string;
  deal_size: string;
  pain_point: string;
  decision_maker: string;
  differentiator: string;
  notes: string;
  brand_voice: string;
}

export interface ProposalSections {
  executive_summary: string;
  problem_statement: string;
  proposed_solution: string;
  roi_estimate: string;
  pricing_table: string;
  next_steps: string;
}

export interface ProposalResult {
  company_name: string;
  generated_at: string;
  sections: ProposalSections;
}

/** Base URL — empty string means relative URL (same origin, goes through Next.js rewrite) */
const API_BASE =
  typeof window !== "undefined"
    ? ""
    : process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const json = await res.json();
      detail = json.detail || detail;
    } catch {
      // ignore
    }
    throw new Error(detail);
  }

  return res.json() as Promise<T>;
}

export async function generateProposal(
  form: IntakeForm
): Promise<ProposalResult> {
  return post<ProposalResult>("/api/proposal/generate", form);
}

export async function extractBrandVoice(text: string): Promise<string> {
  const result = await post<{ brand_voice: string }>(
    "/api/proposal/extract-voice",
    { text }
  );
  return result.brand_voice;
}

export async function exportPDF(
  company_name: string,
  sections: ProposalSections
): Promise<Blob> {
  const res = await fetch(`${API_BASE}/api/export/pdf`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ company_name, sections }),
  });

  if (!res.ok) {
    throw new Error(`PDF export failed: HTTP ${res.status}`);
  }

  return res.blob();
}
