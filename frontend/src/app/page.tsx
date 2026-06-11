"use client";

import { useState } from "react";
import IntakeStep from "@/components/IntakeStep";
import GeneratingStep from "@/components/GeneratingStep";
import ProposalView from "@/components/ProposalView";
import { generateProposal, IntakeForm, ProposalResult } from "@/lib/api";

type Step = "intake" | "generating" | "proposal";

export default function HomePage() {
  const [step, setStep] = useState<Step>("intake");
  const [proposal, setProposal] = useState<ProposalResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentCompany, setCurrentCompany] = useState("");

  async function handleIntakeSubmit(form: IntakeForm) {
    setError(null);
    setCurrentCompany(form.company_name);
    setStep("generating");

    try {
      const result = await generateProposal(form);
      setProposal(result);
      setStep("proposal");
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "An unexpected error occurred.";
      setError(message);
      setStep("intake");
    }
  }

  function handleReset() {
    setProposal(null);
    setError(null);
    setCurrentCompany("");
    setStep("intake");
  }

  return (
    <>
      {step === "intake" && (
        <IntakeStep onSubmit={handleIntakeSubmit} error={error} />
      )}
      {step === "generating" && (
        <GeneratingStep companyName={currentCompany} />
      )}
      {step === "proposal" && proposal && (
        <ProposalView proposal={proposal} onReset={handleReset} />
      )}
    </>
  );
}
