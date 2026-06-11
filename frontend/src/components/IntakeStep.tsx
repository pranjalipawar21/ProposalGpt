"use client";

import { useState, useRef } from "react";
import { Zap, Upload, X, AlertCircle, ChevronDown } from "lucide-react";
import { IntakeForm, extractBrandVoice } from "@/lib/api";
import clsx from "clsx";

interface Props {
  onSubmit: (form: IntakeForm) => void;
  error: string | null;
}

const DEAL_SIZES = [
  "Under $10K",
  "$10K – $25K",
  "$25K – $50K",
  "$50K – $100K",
  "$100K – $250K",
  "$250K+",
];

export default function IntakeStep({ onSubmit, error }: Props) {
  const [form, setForm] = useState<IntakeForm>({
    company_url: "",
    company_name: "",
    deal_size: "",
    pain_point: "",
    decision_maker: "",
    differentiator: "",
    notes: "",
    brand_voice: "",
  });
  const [brandVoiceText, setBrandVoiceText] = useState("");
  const [extractingVoice, setExtractingVoice] = useState(false);
  const [voiceExtracted, setVoiceExtracted] = useState(false);
  const [showBrandVoice, setShowBrandVoice] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Partial<IntakeForm>>({});
  const fileRef = useRef<HTMLInputElement>(null);

  function set(key: keyof IntakeForm, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
    setFieldErrors((e) => ({ ...e, [key]: "" }));
  }

  function validate(): boolean {
    const errs: Partial<IntakeForm> = {};
    if (!form.company_url.trim()) errs.company_url = "Required";
    else if (!form.company_url.startsWith("http"))
      errs.company_url = "Must start with https://";
    if (!form.company_name.trim()) errs.company_name = "Required";
    if (!form.deal_size) errs.deal_size = "Required";
    if (!form.pain_point.trim()) errs.pain_point = "Required";
    if (!form.decision_maker.trim()) errs.decision_maker = "Required";
    if (!form.differentiator.trim()) errs.differentiator = "Required";
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleSubmit() {
    if (validate()) onSubmit(form);
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setBrandVoiceText(text.slice(0, 4000));
    setExtractingVoice(true);
    try {
      const voice = await extractBrandVoice(text);
      setForm((f) => ({ ...f, brand_voice: voice }));
      setVoiceExtracted(true);
    } catch {
      setForm((f) => ({ ...f, brand_voice: text.slice(0, 500) }));
    }
    setExtractingVoice(false);
  }

  const canSubmit =
    form.company_url &&
    form.company_name &&
    form.deal_size &&
    form.pain_point &&
    form.decision_maker &&
    form.differentiator;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center gap-3">
          <div className="w-8 h-8 bg-[#0f172a] rounded-lg flex items-center justify-center">
            <Zap size={16} className="text-white" fill="white" />
          </div>
          <span
            className="font-semibold text-[#0f172a] tracking-tight"
            style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}
          >
            ProposalGPT
          </span>
          <span className="ml-auto text-xs text-slate-400 font-medium">
            AI Sales Proposals
          </span>
        </div>
      </header>

      {/* Hero */}
      <div className="bg-[#0f172a] text-white px-6 py-14">
        <div className="max-w-2xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 text-white/80 text-xs font-medium px-3 py-1.5 rounded-full mb-6 border border-white/10">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
            AI-Powered · Researches your prospect automatically
          </div>
          <h1
            className="text-4xl md:text-5xl font-bold leading-tight mb-4"
            style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}
          >
            From URL to proposal
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">
              in under two minutes.
            </span>
          </h1>
          <p className="text-slate-400 text-lg leading-relaxed">
            Paste a prospect&apos;s website and fill in your deal notes. 
            ProposalGPT researches their company, reads the news, and writes 
            every section of your proposal — tailored to them.
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="flex-1 px-6 py-10">
        <div className="max-w-2xl mx-auto">
          {error && (
            <div className="mb-6 flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
              <AlertCircle size={16} className="mt-0.5 shrink-0 text-red-500" />
              <div>
                <p className="font-medium">Generation failed</p>
                <p className="text-red-600 mt-0.5">{error}</p>
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            {/* Section 1: Prospect */}
            <div className="px-6 pt-6 pb-5">
              <SectionLabel number="1" label="Prospect details" />

              <div className="mt-4 space-y-4">
                <Field
                  label="Company website"
                  hint="We'll scrape this automatically"
                  error={fieldErrors.company_url}
                >
                  <input
                    type="url"
                    placeholder="https://stripe.com"
                    value={form.company_url}
                    onChange={(e) => set("company_url", e.target.value)}
                    className={inputClass(!!fieldErrors.company_url)}
                  />
                </Field>

                <Field label="Company name" error={fieldErrors.company_name}>
                  <input
                    type="text"
                    placeholder="Stripe"
                    value={form.company_name}
                    onChange={(e) => set("company_name", e.target.value)}
                    className={inputClass(!!fieldErrors.company_name)}
                  />
                </Field>
              </div>
            </div>

            <Divider />

            {/* Section 2: Deal context */}
            <div className="px-6 py-5">
              <SectionLabel number="2" label="Deal context" />

              <div className="mt-4 space-y-4">
                <Field label="Deal size" error={fieldErrors.deal_size}>
                  <div className="relative">
                    <select
                      value={form.deal_size}
                      onChange={(e) => set("deal_size", e.target.value)}
                      className={clsx(
                        inputClass(!!fieldErrors.deal_size),
                        "appearance-none pr-10",
                        !form.deal_size && "text-slate-400"
                      )}
                    >
                      <option value="" disabled>
                        Select range
                      </option>
                      {DEAL_SIZES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={16}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                    />
                  </div>
                </Field>

                <Field
                  label="Primary pain point"
                  hint="What problem are they hiring you to solve?"
                  error={fieldErrors.pain_point}
                >
                  <textarea
                    rows={3}
                    placeholder="Their engineering team manually processes 500+ expense reports monthly, taking 3 hours per person..."
                    value={form.pain_point}
                    onChange={(e) => set("pain_point", e.target.value)}
                    className={inputClass(!!fieldErrors.pain_point)}
                  />
                </Field>

                <Field
                  label="Decision maker"
                  hint="Name and title of the person who signs"
                  error={fieldErrors.decision_maker}
                >
                  <input
                    type="text"
                    placeholder="Sarah Chen, VP of Finance"
                    value={form.decision_maker}
                    onChange={(e) => set("decision_maker", e.target.value)}
                    className={inputClass(!!fieldErrors.decision_maker)}
                  />
                </Field>

                <Field
                  label="Your key differentiator for this deal"
                  hint="Why you, not a competitor?"
                  error={fieldErrors.differentiator}
                >
                  <textarea
                    rows={2}
                    placeholder="We're the only platform that integrates with their existing Netsuite setup with zero migration..."
                    value={form.differentiator}
                    onChange={(e) => set("differentiator", e.target.value)}
                    className={inputClass(!!fieldErrors.differentiator)}
                  />
                </Field>

                <Field label="Additional notes" optional>
                  <textarea
                    rows={2}
                    placeholder="They mentioned budget pressure in Q3, prefer quarterly billing, CTO is skeptical of AI tools..."
                    value={form.notes}
                    onChange={(e) => set("notes", e.target.value)}
                    className={inputClass(false)}
                  />
                </Field>
              </div>
            </div>

            <Divider />

            {/* Section 3: Brand voice */}
            <div className="px-6 py-5">
              <button
                type="button"
                onClick={() => setShowBrandVoice((v) => !v)}
                className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
              >
                <SectionLabel number="3" label="Brand voice" inline />
                <span className="text-xs text-slate-400 font-normal ml-1">
                  Optional — upload a past proposal to match your style
                </span>
                <ChevronDown
                  size={14}
                  className={clsx(
                    "ml-auto text-slate-400 transition-transform duration-200",
                    showBrandVoice && "rotate-180"
                  )}
                />
              </button>

              {showBrandVoice && (
                <div className="mt-4 space-y-3 animate-fade-up">
                  <input
                    ref={fileRef}
                    type="file"
                    accept=".txt,.md,.pdf"
                    className="hidden"
                    onChange={handleFileUpload}
                  />

                  {!voiceExtracted ? (
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      disabled={extractingVoice}
                      className="w-full border-2 border-dashed border-slate-200 rounded-xl py-6 text-center hover:border-blue-300 hover:bg-blue-50/50 transition-all group"
                    >
                      {extractingVoice ? (
                        <div className="flex items-center justify-center gap-2 text-blue-600 text-sm font-medium">
                          <span className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                          Analysing your writing style...
                        </div>
                      ) : (
                        <>
                          <Upload
                            size={20}
                            className="mx-auto mb-2 text-slate-400 group-hover:text-blue-500 transition-colors"
                          />
                          <p className="text-sm font-medium text-slate-600 group-hover:text-blue-600">
                            Upload a past proposal (.txt or .md)
                          </p>
                          <p className="text-xs text-slate-400 mt-1">
                            AI extracts your tone and style automatically
                          </p>
                        </>
                      )}
                    </button>
                  ) : (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium text-emerald-800">
                            ✓ Brand voice extracted
                          </p>
                          <p className="text-xs text-emerald-600 mt-1 leading-relaxed">
                            {form.brand_voice.slice(0, 140)}...
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            setVoiceExtracted(false);
                            setBrandVoiceText("");
                            setForm((f) => ({ ...f, brand_voice: "" }));
                          }}
                          className="text-emerald-400 hover:text-emerald-700 mt-0.5"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    </div>
                  )}

                  <p className="text-xs text-slate-400 text-center">
                    Or{" "}
                    <button
                      type="button"
                      className="text-blue-500 hover:underline"
                      onClick={() => {
                        const voice = prompt(
                          "Describe your brand voice (e.g. 'Confident but not pushy. Plain English. We use short sentences.'):"
                        );
                        if (voice) set("brand_voice", voice);
                      }}
                    >
                      type a style guide manually
                    </button>
                  </p>
                </div>
              )}
            </div>

            <Divider />

            {/* Submit */}
            <div className="px-6 py-5">
              <button
                type="button"
                onClick={handleSubmit}
                disabled={!canSubmit}
                className={clsx(
                  "w-full py-3.5 rounded-xl font-semibold text-sm transition-all duration-200",
                  canSubmit
                    ? "bg-[#0f172a] text-white hover:bg-[#1e293b] active:scale-[0.99] shadow-sm"
                    : "bg-slate-100 text-slate-400 cursor-not-allowed"
                )}
              >
                {canSubmit ? (
                  <span className="flex items-center justify-center gap-2">
                    <Zap size={16} fill="currentColor" />
                    Generate Proposal
                  </span>
                ) : (
                  "Fill in required fields to continue"
                )}
              </button>

              <p className="text-center text-xs text-slate-400 mt-3">
                Takes about 30–60 seconds · Researches the company automatically
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Shared sub-components ── */

function SectionLabel({
  number,
  label,
  inline = false,
}: {
  number: string;
  label: string;
  inline?: boolean;
}) {
  if (inline) {
    return (
      <span className="flex items-center gap-2">
        <span className="w-5 h-5 rounded-md bg-[#0f172a] text-white text-[11px] font-bold flex items-center justify-center">
          {number}
        </span>
        <span
          className="text-sm font-semibold text-[#0f172a]"
          style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}
        >
          {label}
        </span>
      </span>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <span className="w-6 h-6 rounded-lg bg-[#0f172a] text-white text-xs font-bold flex items-center justify-center">
        {number}
      </span>
      <span
        className="text-sm font-semibold text-[#0f172a]"
        style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}
      >
        {label}
      </span>
    </div>
  );
}

function Divider() {
  return <div className="h-px bg-slate-100 mx-0" />;
}

function Field({
  label,
  hint,
  error,
  optional,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-baseline gap-2 mb-1.5">
        <label className="text-sm font-medium text-slate-700">{label}</label>
        {optional && (
          <span className="text-xs text-slate-400 font-normal">Optional</span>
        )}
        {hint && !error && (
          <span className="text-xs text-slate-400 ml-auto">{hint}</span>
        )}
        {error && (
          <span className="text-xs text-red-500 ml-auto font-medium">
            {error}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

function inputClass(hasError: boolean) {
  return clsx(
    "w-full rounded-xl border text-sm px-3.5 py-2.5 text-slate-800",
    "placeholder:text-slate-400 outline-none transition-all duration-150",
    "focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400",
    hasError
      ? "border-red-300 bg-red-50/50"
      : "border-slate-200 bg-white hover:border-slate-300"
  );
}
