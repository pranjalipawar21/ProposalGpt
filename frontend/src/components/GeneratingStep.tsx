"use client";

import { useEffect, useState } from "react";
import { Zap } from "lucide-react";

interface Props {
  companyName: string;
}

const STEPS = [
  {
    id: "scraping",
    label: "Scraping company website",
    detail: "Reading homepage, products, and about pages",
    duration: 8000,
  },
  {
    id: "news",
    label: "Fetching recent news",
    detail: "Scanning last 90 days for key events",
    duration: 5000,
  },
  {
    id: "brief",
    label: "Assembling prospect brief",
    detail: "Merging all sources into a structured context",
    duration: 3000,
  },
  {
    id: "writing",
    label: "Writing your proposal",
    detail: "Generating 6 sections tailored to this prospect",
    duration: 35000,
  },
];

type StepStatus = "pending" | "active" | "done";

interface StepState {
  status: StepStatus;
}

export default function GeneratingStep({ companyName }: Props) {
  const [stepStates, setStepStates] = useState<StepState[]>(
    STEPS.map(() => ({ status: "pending" as StepStatus }))
  );
  const [activeStep, setActiveStep] = useState(0);
  const [dots, setDots] = useState(".");

  // Animate dots
  useEffect(() => {
    const id = setInterval(() => {
      setDots((d) => (d.length >= 3 ? "." : d + "."));
    }, 500);
    return () => clearInterval(id);
  }, []);

  // Progress through steps
  useEffect(() => {
    let stepIndex = 0;

    function advance() {
      if (stepIndex >= STEPS.length) return;

      // Mark current as active
      setActiveStep(stepIndex);
      setStepStates((prev) =>
        prev.map((s, i) => ({
          status: i < stepIndex ? "done" : i === stepIndex ? "active" : "pending",
        }))
      );

      const timer = setTimeout(() => {
        // Mark current as done
        setStepStates((prev) =>
          prev.map((s, i) => ({
            status: i <= stepIndex ? "done" : "pending",
          }))
        );
        stepIndex++;
        advance();
      }, STEPS[stepIndex].duration);

      return timer;
    }

    const timer = advance();
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, []);

  const activeStepData = STEPS[activeStep];

  return (
    <div className="min-h-screen flex flex-col bg-[#0f172a]">
      {/* Header */}
      <header className="px-6 py-4 border-b border-white/10">
        <div className="max-w-5xl mx-auto flex items-center gap-3">
          <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center">
            <Zap size={16} className="text-white" fill="white" />
          </div>
          <span
            className="font-semibold text-white tracking-tight"
            style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}
          >
            ProposalGPT
          </span>
          <span className="ml-auto text-xs text-white/40 font-medium">
            Generating…
          </span>
        </div>
      </header>

      {/* Main content */}
      <div className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="max-w-lg w-full">
          {/* Company badge */}
          <div className="flex items-center justify-center mb-10">
            <div className="inline-flex items-center gap-2.5 bg-white/10 border border-white/15 rounded-full px-4 py-2">
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
              <span className="text-sm text-white/80 font-medium">
                Researching{" "}
                <span className="text-white font-semibold">{companyName}</span>
              </span>
            </div>
          </div>

          {/* Headline */}
          <h1
            className="text-4xl font-bold text-white text-center mb-3 leading-tight"
            style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}
          >
            Building your proposal
            <span className="text-blue-400">{dots}</span>
          </h1>
          <p className="text-slate-400 text-center text-base mb-12">
            Sit tight — we&apos;re doing the research so you don&apos;t have to
          </p>

          {/* Step cards */}
          <div className="space-y-3">
            {STEPS.map((step, i) => {
              const status = stepStates[i].status;
              return (
                <div
                  key={step.id}
                  className={`
                    flex items-center gap-4 px-5 py-4 rounded-2xl border transition-all duration-500
                    ${
                      status === "active"
                        ? "bg-blue-600/20 border-blue-500/40 scale-[1.02]"
                        : status === "done"
                        ? "bg-white/5 border-white/10 opacity-70"
                        : "bg-white/3 border-white/5 opacity-40"
                    }
                  `}
                >
                  {/* Status indicator */}
                  <div className="relative shrink-0">
                    {status === "done" ? (
                      <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center animate-check-in">
                        <svg
                          className="w-4 h-4 text-white"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2.5}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      </div>
                    ) : status === "active" ? (
                      <div className="w-8 h-8 rounded-full bg-blue-500/20 border-2 border-blue-400 flex items-center justify-center relative step-dot-active">
                        <div className="w-3 h-3 border-2 border-blue-300 border-t-transparent rounded-full animate-spin" />
                      </div>
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                        <span className="text-white/30 text-xs font-bold">
                          {i + 1}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Text */}
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-sm font-semibold ${
                        status === "done"
                          ? "text-emerald-300"
                          : status === "active"
                          ? "text-white"
                          : "text-white/30"
                      }`}
                    >
                      {step.label}
                      {status === "done" && " ✓"}
                    </p>
                    {status === "active" && (
                      <p className="text-xs text-blue-300/70 mt-0.5 animate-fade-in">
                        {step.detail}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer note */}
          <p className="text-center text-xs text-white/25 mt-8">
            Typically takes 30–60 seconds · Do not close this tab
          </p>
        </div>
      </div>
    </div>
  );
}
