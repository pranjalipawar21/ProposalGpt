"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Download,
  RotateCcw,
  Copy,
  Check,
  ChevronRight,
  Zap,
} from "lucide-react";
import { ProposalResult, exportPDF } from "@/lib/api";
import clsx from "clsx";

interface Props {
  proposal: ProposalResult;
  onReset: () => void;
}

const SECTIONS = [
  { key: "executive_summary", label: "Executive Summary", emoji: "📋" },
  { key: "problem_statement", label: "The Challenge", emoji: "🎯" },
  { key: "proposed_solution", label: "Our Solution", emoji: "💡" },
  { key: "roi_estimate", label: "Business Impact", emoji: "📈" },
  { key: "pricing_table", label: "Investment", emoji: "💰" },
  { key: "next_steps", label: "Next Steps", emoji: "🚀" },
] as const;

type SectionKey = (typeof SECTIONS)[number]["key"];

export default function ProposalView({ proposal, onReset }: Props) {
  const [activeSection, setActiveSection] = useState<SectionKey>(
    "executive_summary"
  );
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);

  const currentSection = SECTIONS.find((s) => s.key === activeSection)!;
  const currentContent =
    proposal.sections[activeSection as keyof typeof proposal.sections];

  async function handleCopy() {
    await navigator.clipboard.writeText(currentContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleExport() {
    setExporting(true);
    try {
      const blob = await exportPDF(proposal.company_name, proposal.sections);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${proposal.company_name.replace(/\s+/g, "_")}_Proposal.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert("PDF export failed. Check that the backend is running.");
    }
    setExporting(false);
  }

  const date = new Date(proposal.generated_at).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc]">
      {/* Top bar */}
      <header className="bg-white border-b border-slate-200 px-6 py-3 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto flex items-center gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-[#0f172a] rounded-lg flex items-center justify-center">
              <Zap size={14} className="text-white" fill="white" />
            </div>
            <span
              className="font-semibold text-[#0f172a] text-sm"
              style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}
            >
              ProposalGPT
            </span>
          </div>

          <ChevronRight size={14} className="text-slate-300" />

          <div>
            <span className="text-sm font-semibold text-slate-700">
              {proposal.company_name}
            </span>
            <span className="text-xs text-slate-400 ml-2">{date}</span>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={onReset}
              className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 px-3 py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <RotateCcw size={14} />
              New proposal
            </button>
            <button
              onClick={handleExport}
              disabled={exporting}
              className="flex items-center gap-1.5 text-sm font-medium bg-[#0f172a] text-white px-4 py-1.5 rounded-lg hover:bg-[#1e293b] transition-colors disabled:opacity-60"
            >
              {exporting ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  Exporting...
                </>
              ) : (
                <>
                  <Download size={14} />
                  Export PDF
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Body */}
      <div className="flex-1 flex max-w-6xl mx-auto w-full px-6 py-8 gap-6">
        {/* Sidebar */}
        <aside className="w-52 shrink-0">
          <div className="bg-white rounded-2xl border border-slate-200 p-2 sticky top-20">
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest px-2 py-1.5 mb-1">
              Sections
            </p>
            {SECTIONS.map((section) => {
              const isActive = activeSection === section.key;
              return (
                <button
                  key={section.key}
                  onClick={() => setActiveSection(section.key)}
                  className={clsx(
                    "w-full text-left flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-sm transition-all duration-150",
                    isActive
                      ? "bg-[#0f172a] text-white font-medium"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  )}
                >
                  <span className="text-base leading-none">{section.emoji}</span>
                  <span className="leading-tight">{section.label}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 min-w-0">
          {/* Section header */}
          <div className="flex items-center justify-between mb-4">
            <div>
              <span className="text-lg mr-2">{currentSection.emoji}</span>
              <span
                className="text-xl font-bold text-[#0f172a]"
                style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}
              >
                {currentSection.label}
              </span>
            </div>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-slate-300 bg-white transition-all"
            >
              {copied ? (
                <>
                  <Check size={13} className="text-emerald-500" />
                  <span className="text-emerald-600">Copied</span>
                </>
              ) : (
                <>
                  <Copy size={13} />
                  Copy section
                </>
              )}
            </button>
          </div>

          {/* Content card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 min-h-[420px]">
            <div className="proposal-content">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {currentContent}
              </ReactMarkdown>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex justify-between mt-4">
            {SECTIONS.indexOf(currentSection) > 0 ? (
              <button
                onClick={() =>
                  setActiveSection(
                    SECTIONS[SECTIONS.indexOf(currentSection) - 1].key
                  )
                }
                className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-all"
              >
                ← Previous
              </button>
            ) : (
              <div />
            )}

            {SECTIONS.indexOf(currentSection) < SECTIONS.length - 1 ? (
              <button
                onClick={() =>
                  setActiveSection(
                    SECTIONS[SECTIONS.indexOf(currentSection) + 1].key
                  )
                }
                className="flex items-center gap-2 text-sm font-medium text-white bg-[#0f172a] hover:bg-[#1e293b] px-4 py-2 rounded-xl transition-all"
              >
                Next section →
              </button>
            ) : (
              <button
                onClick={handleExport}
                className="flex items-center gap-2 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-cyan-600 px-4 py-2 rounded-xl hover:opacity-90 transition-all"
              >
                <Download size={14} />
                Export full proposal
              </button>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
