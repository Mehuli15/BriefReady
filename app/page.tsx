
"use client";

import { useEffect, useState } from "react";
import {
  ShieldCheck,
  AlertTriangle,
  CircleHelp,
  Lock,
  Clipboard,
  Check,
  Loader2,
  FileText,
  Sparkles,
  Plus,
  Trash2,
  MessageCircle,
  Mail,
  Wand2,
} from "lucide-react";

import type {
  AuditResponse,
  ConfirmedItem,
  UnclearItem,
  MissingItem,
} from "@/types/brief";

type EditableDeliverable = {
  id: string;
  label: string;
};

type EditableConfirmedItem = ConfirmedItem & {
  originalValue?: string;
  originalLabel?: string;
  isEdited?: boolean;
};

type EditableAudit = Omit<AuditResponse, "confirmed"> & {
  confirmed: EditableConfirmedItem[];
  deliverables: EditableDeliverable[];
};

// Normalize terms so case, extra spaces, and punctuation do not create duplicates.
function normalizeTerm(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .replace(/\s+/g, " ");
}

// Keep the first occurrence of each unclear term.
function deduplicateUnclear(items: UnclearItem[] = []) {
  const seen = new Set<string>();

  return items.filter((item) => {
    const key = normalizeTerm(item.term ?? "");

    if (!key) return true;
    if (seen.has(key)) return false;

    seen.add(key);
    return true;
  });
}

// Match Updated Requirements history to its current confirmed fact.
function findRelatedConfirmed(
  historyItem: NonNullable<AuditResponse["superseded"]>[number],
  confirmedItems: EditableConfirmedItem[]
) {
  const historyLabel = normalizeTerm(historyItem.label ?? "");

  return confirmedItems.find((fact) => {
    return (
      normalizeTerm(fact.label ?? "") === historyLabel ||
      normalizeTerm(fact.originalLabel ?? "") === historyLabel
    );
  });
}

export default function BriefReadyWorkbench() {
  const [rawText, setRawText] = useState("");
  const [audit, setAudit] = useState<EditableAudit | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [selectedGuardrails, setSelectedGuardrails] = useState<string[]>([]);
  const [newDeliverable, setNewDeliverable] = useState("");

  const [activeTab, setActiveTab] = useState<
    "overview" | "clarifications" | "deliverables" | "signoff" | "tone"
  >("overview");

  // Tone Shifter state
  const [toneChannel, setToneChannel] = useState<"whatsapp" | "email">("whatsapp");
  const [tone, setTone] = useState<"informal" | "neutral" | "formal">("neutral");
  const [originalMessage, setOriginalMessage] = useState("");
  const [toneSubject, setToneSubject] = useState("");
  const [toneOutput, setToneOutput] = useState("");
  const [toneLoading, setToneLoading] = useState(false);
  const [toneError, setToneError] = useState("");
  const [toneCopied, setToneCopied] = useState(false);

  // Restore saved brief and audit.
  useEffect(() => {
    const savedText = localStorage.getItem("briefready-text");
    const savedAudit = localStorage.getItem("briefready-audit");

    if (savedText) setRawText(savedText);

    if (savedAudit) {
      try {
        const parsed = JSON.parse(savedAudit) as EditableAudit;

        const restoredConfirmed = (parsed.confirmed ?? []).map((item) => ({
          ...item,
          originalValue: item.originalValue ?? item.value,
          originalLabel: item.originalLabel ?? item.label,
          isEdited: item.isEdited ?? false,
        }));

        setAudit({
          ...parsed,
          confirmed: restoredConfirmed,
          unclear: deduplicateUnclear(parsed.unclear ?? []),
          deliverables: parsed.deliverables ?? [],
        });

        setActiveTab("overview");
      } catch {
        localStorage.removeItem("briefready-audit");
      }
    }
  }, []);

  // Save original brief.
  useEffect(() => {
    localStorage.setItem("briefready-text", rawText);
  }, [rawText]);

  // Save edited audit automatically.
  useEffect(() => {
    if (audit) {
      localStorage.setItem("briefready-audit", JSON.stringify(audit));
    }
  }, [audit]);

  // Update confirmed facts.
  const updateConfirmed = (
    id: string,
    field: "label" | "value",
    value: string
  ) => {
    setAudit((previous) => {
      if (!previous) return previous;

      return {
        ...previous,
        confirmed: previous.confirmed.map((item) => {
          if (item.id !== id) return item;

          const updatedItem = {
            ...item,
            [field]: value,
          };

          const nextLabel = field === "label" ? value : item.label;
          const nextValue = field === "value" ? value : item.value;

          return {
            ...updatedItem,
            isEdited:
              nextLabel !== (item.originalLabel ?? item.label) ||
              nextValue !== (item.originalValue ?? item.value),
          };
        }),
      };
    });
  };

  // Update unclear requirements.
  const updateUnclear = (
    id: string,
    field: "term" | "reason",
    value: string
  ) => {
    setAudit((previous) => {
      if (!previous) return previous;

      return {
        ...previous,
        unclear: deduplicateUnclear(
          previous.unclear.map((item) =>
            item.id === id ? { ...item, [field]: value } : item
          )
        ),
      };
    });
  };

  // Update missing decisions.
  const updateMissing = (
    id: string,
    field: "field" | "question" | "priority" | "resolvedValue",
    value: string
  ) => {
    setAudit((previous) => {
      if (!previous) return previous;

      return {
        ...previous,
        missing: previous.missing.map((item) =>
          item.id === id ? { ...item, [field]: value } : item
        ),
      };
    });
  };

  // Add a deliverable.
  const addDeliverable = () => {
    if (!newDeliverable.trim()) return;

    setAudit((previous) => {
      if (!previous) return previous;

      return {
        ...previous,
        deliverables: [
          ...previous.deliverables,
          {
            id: `d-${Date.now()}`,
            label: newDeliverable.trim(),
          },
        ],
      };
    });

    setNewDeliverable("");
  };

  // Edit a deliverable.
  const updateDeliverable = (id: string, value: string) => {
    setAudit((previous) => {
      if (!previous) return previous;

      return {
        ...previous,
        deliverables: previous.deliverables.map((item) =>
          item.id === id ? { ...item, label: value } : item
        ),
      };
    });
  };

  // Delete a deliverable.
  const deleteDeliverable = (id: string) => {
    setAudit((previous) => {
      if (!previous) return previous;

      return {
        ...previous,
        deliverables: previous.deliverables.filter(
          (item) => item.id !== id
        ),
      };
    });
  };

  // Run audit API.
  const handleAudit = async () => {
    if (rawText.trim().length < 5) {
      setError("Please enter a project brief with at least 5 characters.");
      return;
    }

    setLoading(true);
    setError("");
    setAudit(null);
    setSelectedGuardrails([]);
    setNewDeliverable("");

    try {
      const response = await fetch("/api/audit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ rawText }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to audit the brief.");
      }

      const confirmedWithOriginals: EditableConfirmedItem[] = (
        (data.confirmed ?? []) as ConfirmedItem[]
      ).map((item) => ({
        ...item,
        originalValue: item.value,
        originalLabel: item.label,
        isEdited: false,
      }));

      setAudit({
        ...(data as AuditResponse),
        confirmed: confirmedWithOriginals,
        unclear: deduplicateUnclear(data.unclear ?? []),
        deliverables: Array.isArray(data.deliverables)
          ? data.deliverables.map(
              (item: string | { id?: string; label?: string }) => ({
                id:
                  typeof item === "string"
                    ? `d-${Date.now()}-${Math.random()}`
                    : item.id ?? `d-${Date.now()}-${Math.random()}`,
                label:
                  typeof item === "string" ? item : item.label ?? "",
              })
            )
          : [],
      });

      // Always open Overview after a successful audit.
      setActiveTab("overview");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Generate a rewritten message using the separate Tone Shifter API.
  const handleToneShift = async () => {
    if (originalMessage.trim().length < 3) {
      setToneError("Please enter a message with at least 3 characters.");
      return;
    }

    setToneLoading(true);
    setToneError("");
    setToneOutput("");
    setToneSubject("");
    setToneCopied(false);

    try {
      const response = await fetch("/api/tone-shift", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: originalMessage,
          channel: toneChannel,
          tone,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to rewrite the message.");
      }

      if (
        typeof data.rewrittenMessage !== "string" ||
        !data.rewrittenMessage.trim()
      ) {
        throw new Error("The AI returned an empty rewritten message.");
      }

      if (
        toneChannel === "email" &&
        (typeof data.subject !== "string" || !data.subject.trim())
      ) {
        throw new Error("The AI did not return a valid email subject.");
      }

      setToneSubject(typeof data.subject === "string" ? data.subject : "");
      setToneOutput(data.rewrittenMessage);
    } catch (err) {
      setToneError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setToneLoading(false);
    }
  };

  // Copy the rewritten message, including the email subject when applicable.
  const handleCopyTone = async () => {
    if (!toneOutput.trim()) return;

    const textToCopy =
      toneChannel === "email" && toneSubject.trim()
        ? `Subject: ${toneSubject.trim()}\n\n${toneOutput}`
        : toneOutput;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(textToCopy);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = textToCopy;
        textArea.style.position = "fixed";
        textArea.style.opacity = "0";
        textArea.style.pointerEvents = "none";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();

        const successful = document.execCommand("copy");
        document.body.removeChild(textArea);

        if (!successful) {
          throw new Error("Copy command was unsuccessful.");
        }
      }

      setToneError("");
      setToneCopied(true);
      window.setTimeout(() => setToneCopied(false), 2500);
    } catch {
      setToneError("Unable to copy. Please check your browser permissions.");
    }
  };

  // Generate sign-off using edited content.
  const generateSignOff = () => {
    if (!audit) return "";

    const confirmedText = audit.confirmed
      .map((item) => {
        const editNote = item.isEdited
          ? ` [REVIEWER-EDITED from: ${item.originalValue ?? "original value"}; verify this change with the client]`
          : "";
        const sourceNote = item.exactQuote
          ? `\n  Original client statement: "${item.exactQuote}"`
          : "";

        return `• ${item.label}: ${item.value}${editNote}${sourceNote}`;
      })
      .join("\n");

    const updatedText = (audit.superseded ?? [])
      .map((item) => {
        const relatedFact = findRelatedConfirmed(item, audit.confirmed);
        const currentWorkingValue = relatedFact?.value ?? item.currentValue;

        return (
          `• ${item.label}: Client change history: ${item.previousValue} → ${item.currentValue}` +
          `\n  Current working scope: ${currentWorkingValue}` +
          (relatedFact?.isEdited
            ? " (reviewer-edited; confirm with client)"
            : "")
        );
      })
      .join("\n");

    const deliverablesText = audit.deliverables
      .map((item) => `• ${item.label}`)
      .join("\n");

    const unclearText = audit.unclear
      .map((item) => `• ${item.term}: ${item.reason}`)
      .join("\n");

    const missingText = audit.missing
      .map((item) => {
        const value = item.resolvedValue?.trim() || "[TBC]";
        return `• ${item.field}: ${value}\n  Question: ${item.question}`;
      })
      .join("\n");

    const guardrailText = selectedGuardrails
      .map((item) => `• ${item}`)
      .join("\n");

    return `PROJECT SIGN-OFF: ${audit.projectTitle}

CONFIRMED SCOPE
${confirmedText || "No confirmed details."}

DELIVERABLES CHECKLIST
${deliverablesText || "No deliverables added."}

UPDATED REQUIREMENTS
${updatedText || "No updated requirements."}

ITEMS REQUIRING CLARIFICATION
${unclearText || "No unclear terms identified."}

PENDING DECISIONS AND CLIENT QUESTIONS
${missingText || "No pending decisions identified."}

PROTECTIVE GUARDRAILS
${guardrailText || "No additional guardrails selected."}

Please review the above scope and confirm that these requirements accurately reflect our understanding before work begins. Any pending decisions marked [TBC] will require agreement before they are treated as part of the confirmed scope.`;
  };

  // Copy sign-off message.
  const handleCopy = async () => {
    const textToCopy = generateSignOff();

    if (!textToCopy) return;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(textToCopy);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = textToCopy;
        textArea.style.position = "fixed";
        textArea.style.opacity = "0";
        textArea.style.pointerEvents = "none";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();

        const successful = document.execCommand("copy");
        document.body.removeChild(textArea);

        if (!successful) throw new Error("Copy command was unsuccessful.");
      }

      setError("");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setError("Unable to copy. Please check your browser permissions.");
    }
  };

  // Toggle guardrails.
  const toggleGuardrail = (item: string) => {
    setSelectedGuardrails((previous) =>
      previous.includes(item)
        ? previous.filter((value) => value !== item)
        : [...previous, item]
    );
  };

  // Reset workbench.
  const resetWorkbench = () => {
    setRawText("");
    setAudit(null);
    setError("");
    setSelectedGuardrails([]);
    setNewDeliverable("");
    setActiveTab("overview");

    localStorage.removeItem("briefready-text");
    localStorage.removeItem("briefready-audit");
  };

  const inputClass =
    "mt-1.5 w-full min-w-0 rounded-lg border border-slate-700/80 bg-slate-950/80 px-3 py-2 text-sm text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20";

  const labelClass =
    "text-[11px] font-semibold uppercase tracking-wide text-slate-500";

  const cardClass =
    "rounded-2xl border border-slate-800/90 bg-slate-900/75 p-4 shadow-lg shadow-black/10 transition-all duration-200 hover:-translate-y-1 hover:border-indigo-500/40 hover:shadow-xl hover:shadow-indigo-950/30 sm:p-5";

  const tabs = [
    { id: "overview", label: "Overview", icon: ShieldCheck },
    { id: "clarifications", label: "Clarifications", icon: CircleHelp },
    { id: "deliverables", label: "Deliverables", icon: Clipboard },
    { id: "signoff", label: "Sign-off", icon: FileText },
    { id: "tone", label: "Tone Shifter", icon: Wand2 },
  ] as const;

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#080d1b] text-slate-100 selection:bg-indigo-500/30">
      <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden">
        <div className="absolute -left-32 -top-32 h-80 w-80 rounded-full bg-indigo-600/10 blur-3xl" />
        <div className="absolute -right-32 top-1/3 h-96 w-96 rounded-full bg-cyan-500/5 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-3 py-5 sm:px-6 sm:py-8 lg:px-8">
        {/* Header */}
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="rounded-xl bg-gradient-to-br from-indigo-500 to-violet-700 p-2.5 shadow-lg shadow-indigo-950/50">
              <ShieldCheck size={25} />
            </div>

            <div className="min-w-0">
              <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
                BriefReady<span className="text-indigo-400">.</span>
              </h1>
              <p className="truncate text-xs text-slate-500 sm:text-sm">
                Deterministic Scope Defense Workbench
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-400/10 px-3 py-1.5 text-xs font-medium text-indigo-200">
            <Sparkles size={14} /> AI-Powered Scope Audit
          </span>
        </header>

        {/* Brief input */}
        <section className="mb-6 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/80 shadow-xl shadow-black/20">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-4 py-3 sm:px-5">
            <div className="flex items-center gap-2.5">
              <div className="rounded-lg bg-indigo-500/10 p-2 text-indigo-300">
                <FileText size={17} />
              </div>

              <div>
                <h2 className="text-sm font-bold sm:text-base">
                  Project brief
                </h2>
                <p className="text-[11px] text-slate-500">
                  Paste the client's original request to audit its scope.
                </p>
              </div>
            </div>

            <span className="rounded-full bg-slate-800 px-2.5 py-1 text-[11px] tabular-nums text-slate-400">
              {rawText.length.toLocaleString()} characters
            </span>
          </div>

          <div className="p-3 sm:p-5">
            <textarea
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Example: I need a modern website with 5 pages. It should be completed ASAP..."
              className="min-h-28 w-full resize-y rounded-xl border border-slate-800 bg-[#080d1b] p-3 text-sm leading-6 text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 sm:min-h-32 sm:p-4"
            />

            <div className="mt-3 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
              <button
                onClick={resetWorkbench}
                type="button"
                className="rounded-lg px-3 py-2 text-xs font-medium text-slate-500 transition hover:bg-slate-800 hover:text-slate-200"
              >
                Reset brief
              </button>

              <button
                onClick={handleAudit}
                disabled={loading || rawText.trim().length < 5}
                type="button"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-bold shadow-lg shadow-indigo-950/40 transition duration-200 hover:-translate-y-0.5 hover:from-indigo-500 hover:to-violet-500 hover:shadow-indigo-900/50 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
              >
                {loading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Auditing brief...
                  </>
                ) : (
                  <>
                    <ShieldCheck size={16} />
                    Audit brief
                  </>
                )}
              </button>
            </div>

            {error && (
              <p className="mt-3 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-300">
                {error}
              </p>
            )}
          </div>
        </section>

        {/* Five-tab navigation — outside the audit condition */}
        <nav
          aria-label="BriefReady sections"
          className="sticky top-2 z-20 mb-4 grid grid-cols-5 gap-1 rounded-xl border border-slate-800 bg-[#0d1425]/95 p-1 shadow-xl shadow-black/20 backdrop-blur-xl"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active =
              activeTab === tab.id || (!audit && tab.id === "tone");
            const disabled = !audit && tab.id !== "tone";

            return (
              <button
                key={tab.id}
                type="button"
                disabled={disabled}
                onClick={() => setActiveTab(tab.id)}
                className={`flex min-w-0 items-center justify-center gap-1 rounded-lg px-1 py-2.5 text-[10px] font-semibold transition-all duration-200 sm:gap-2 sm:px-2 sm:text-xs ${
                  active
                    ? "bg-indigo-500/20 text-indigo-200 shadow-inner shadow-indigo-500/10"
                    : disabled
                      ? "cursor-not-allowed text-slate-700"
                      : "text-slate-500 hover:bg-slate-800 hover:text-slate-200"
                }`}
              >
                <Icon size={14} />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Audit workspace */}
        {audit && activeTab !== "tone" && (
          <div className="space-y-4">
            {/* Audit heading and stats */}
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-300">
                  Audit workspace
                </p>
                <h2 className="mt-1 truncate text-xl font-bold sm:text-2xl">
                  {audit.projectTitle}
                </h2>
                <p className="mt-1 flex items-center gap-1.5 text-[11px] text-emerald-400">
                  <Check size={12} /> Changes save automatically in this browser
                </p>
              </div>

              <button
                onClick={handleCopy}
                type="button"
                className="inline-flex items-center gap-2 rounded-lg border border-indigo-400/25 bg-indigo-500/10 px-3 py-2 text-xs font-semibold text-indigo-200 transition hover:border-indigo-300/50 hover:bg-indigo-500/20 hover:text-white"
              >
                {copied ? <Check size={14} /> : <Clipboard size={14} />}
                {copied ? "Copied" : "Copy sign-off"}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                {
                  label: "Confirmed",
                  count: audit.confirmed.length,
                  color: "text-emerald-300",
                  tint: "bg-emerald-400/10",
                  icon: ShieldCheck,
                },
                {
                  label: "Updated",
                  count: audit.superseded?.length ?? 0,
                  color: "text-blue-300",
                  tint: "bg-blue-400/10",
                  icon: AlertTriangle,
                },
                {
                  label: "Unclear",
                  count: audit.unclear.length,
                  color: "text-amber-300",
                  tint: "bg-amber-400/10",
                  icon: CircleHelp,
                },
                {
                  label: "Decisions",
                  count: audit.missing.length,
                  color: "text-rose-300",
                  tint: "bg-rose-400/10",
                  icon: CircleHelp,
                },
              ].map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.label}
                    className="group flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-3 transition duration-200 hover:-translate-y-0.5 hover:border-slate-700 hover:bg-slate-800/90"
                  >
                    <span className={`rounded-lg p-2 ${stat.tint} ${stat.color}`}>
                      <Icon size={16} />
                    </span>

                    <span>
                      <span className="block text-lg font-bold leading-5 tabular-nums">
                        {stat.count}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        {stat.label}
                      </span>
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Overview */}
            {activeTab === "overview" && (
              <div className="space-y-4">
                <section className={cardClass}>
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <div>
                      <h3 className="flex items-center gap-2 text-sm font-bold text-emerald-300">
                        <ShieldCheck size={17} /> Confirmed facts
                      </h3>
                      <p className="mt-1 text-[11px] text-slate-500">
                        Edit extracted facts; changes are clearly marked for client verification.
                      </p>
                    </div>

                    <span className="rounded-full bg-emerald-400/10 px-2.5 py-1 text-xs font-bold text-emerald-300">
                      {audit.confirmed.length}
                    </span>
                  </div>

                  {audit.confirmed.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      No verified facts found.
                    </p>
                  ) : (
                    <div className="grid gap-3 md:grid-cols-2">
                      {audit.confirmed.map((item: EditableConfirmedItem) => (
                        <article
                          key={item.id}
                          className="min-w-0 rounded-xl border border-slate-800 bg-[#0a1020] p-3 transition duration-200 hover:border-emerald-500/30 hover:bg-[#0d1728]"
                        >
                          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[10px] font-semibold uppercase tracking-wide text-emerald-300">
                              {item.source || "Initially Confirmed"}
                            </span>

                            {item.isEdited && (
                              <span className="rounded-full bg-amber-400/10 px-2 py-1 text-[9px] font-semibold text-amber-300">
                                Edited · verify
                              </span>
                            )}
                          </div>

                          <label className={labelClass}>Requirement</label>
                          <input
                            value={item.label}
                            onChange={(e) =>
                              updateConfirmed(item.id, "label", e.target.value)
                            }
                            className={inputClass}
                          />

                          <label className={`${labelClass} mt-2 block`}>
                            Value
                          </label>
                          <textarea
                            value={item.value}
                            onChange={(e) =>
                              updateConfirmed(item.id, "value", e.target.value)
                            }
                            rows={2}
                            className={inputClass}
                          />

                          {item.isEdited && (
                            <div className="mt-2 rounded-lg border border-amber-500/20 bg-amber-500/5 p-2 text-[10px] text-amber-200">
                              <b>Original:</b> {item.originalValue ?? "Not available"}
                              <br />
                              <b>Current:</b> {item.value}
                              <p className="mt-1 text-amber-200/70">
                                Verify this edit with the client before treating it as agreed scope.
                              </p>
                            </div>
                          )}

                          {item.exactQuote && (
                            <details className="mt-2 text-[10px] text-slate-500">
                              <summary className="cursor-pointer transition hover:text-emerald-300">
                                View original client evidence
                              </summary>
                              <p className="mt-1 border-l border-emerald-500/40 pl-2 italic">
                                “{item.exactQuote}”
                              </p>
                            </details>
                          )}
                        </article>
                      ))}
                    </div>
                  )}
                </section>

                {/* Updated requirements */}
                {audit.superseded?.length > 0 && (
                  <section className={cardClass}>
                    <div className="mb-3 flex items-center justify-between">
                      <div>
                        <h3 className="flex items-center gap-2 text-sm font-bold text-blue-300">
                          <AlertTriangle size={17} /> Updated requirements
                        </h3>
                        <p className="mt-1 text-[11px] text-slate-500">
                          Client change history and latest working scope.
                        </p>
                      </div>

                      <span className="rounded-full bg-blue-400/10 px-2.5 py-1 text-xs font-bold text-blue-300">
                        {audit.superseded.length}
                      </span>
                    </div>

                    <div className="grid gap-3 md:grid-cols-2">
                      {audit.superseded.map((item) => {
                        const relatedFact = findRelatedConfirmed(item, audit.confirmed);
                        const currentWorkingValue =
                          relatedFact?.value ?? item.currentValue;

                        return (
                          <article
                            key={item.id}
                            className="rounded-xl border border-blue-500/15 bg-blue-500/[0.04] p-3 transition hover:border-blue-400/35 hover:bg-blue-500/[0.07]"
                          >
                            <p className="mb-2 text-xs font-bold text-slate-200">
                              {item.label}
                            </p>

                            <div className="grid grid-cols-2 gap-2">
                              <div className="rounded-lg bg-red-500/5 p-2">
                                <p className="text-[9px] font-bold uppercase text-red-300">
                                  Previous
                                </p>
                                <p className="mt-1 text-xs">
                                  {item.previousValue}
                                </p>
                              </div>

                              <div className="rounded-lg bg-blue-500/10 p-2">
                                <p className="text-[9px] font-bold uppercase text-blue-300">
                                  Client update
                                </p>
                                <p className="mt-1 text-xs">
                                  {item.currentValue}
                                </p>
                              </div>
                            </div>

                            <div className="mt-2 rounded-lg bg-slate-950/70 p-2">
                              <p className="text-[9px] font-bold uppercase text-cyan-300">
                                Current working scope
                              </p>
                              <p className="mt-1 text-xs font-semibold">
                                {currentWorkingValue}
                              </p>

                              {relatedFact?.isEdited && (
                                <p className="mt-1 text-[10px] text-amber-300">
                                  Reviewer-edited — confirm with client.
                                </p>
                              )}
                            </div>

                            <details className="mt-2 text-[10px] text-slate-500">
                              <summary className="cursor-pointer hover:text-blue-300">
                                View source and explanation
                              </summary>
                              <p className="mt-1">
                                Previous: “{item.previousQuote}”
                              </p>
                              <p>Updated: “{item.currentQuote}”</p>
                              <p className="mt-1">{item.explanation}</p>
                            </details>
                          </article>
                        );
                      })}
                    </div>
                  </section>
                )}
              </div>
            )}

            {/* Clarifications */}
            {activeTab === "clarifications" && (
              <div className="grid items-start gap-4 lg:grid-cols-2">
                <section className={cardClass}>
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <h3 className="flex items-center gap-2 text-sm font-bold text-amber-300">
                        <AlertTriangle size={17} /> Unclear requirements
                      </h3>
                      <p className="mt-1 text-[11px] text-slate-500">
                        Subjective terms that need a precise definition.
                      </p>
                    </div>

                    <span className="rounded-full bg-amber-400/10 px-2.5 py-1 text-xs font-bold text-amber-300">
                      {audit.unclear.length}
                    </span>
                  </div>

                  {audit.unclear.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      No unclear terms found.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {audit.unclear.map((item: UnclearItem) => (
                        <article
                          key={item.id}
                          className="rounded-xl border border-slate-800 bg-[#0a1020] p-3 transition hover:border-amber-500/30"
                        >
                          <label className={labelClass}>Unclear term</label>
                          <input
                            value={item.term}
                            onChange={(e) =>
                              updateUnclear(item.id, "term", e.target.value)
                            }
                            className={inputClass}
                          />

                          <label className={`${labelClass} mt-2 block`}>
                            Why it needs clarification
                          </label>
                          <textarea
                            value={item.reason}
                            onChange={(e) =>
                              updateUnclear(item.id, "reason", e.target.value)
                            }
                            rows={2}
                            className={inputClass}
                          />

                          {item.exactQuote && (
                            <p className="mt-2 text-[10px] italic text-slate-500">
                              Source: “{item.exactQuote}”
                            </p>
                          )}
                        </article>
                      ))}
                    </div>
                  )}
                </section>

                <section className={cardClass}>
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <h3 className="flex items-center gap-2 text-sm font-bold text-rose-300">
                        <CircleHelp size={17} /> Missing decisions
                      </h3>
                      <p className="mt-1 text-[11px] text-slate-500">
                        Questions that should be resolved before work begins.
                      </p>
                    </div>

                    <span className="rounded-full bg-rose-400/10 px-2.5 py-1 text-xs font-bold text-rose-300">
                      {audit.missing.length}
                    </span>
                  </div>

                  {audit.missing.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      No missing decisions identified.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {audit.missing.map((item: MissingItem) => (
                        <article
                          key={item.id}
                          className="rounded-xl border border-slate-800 bg-[#0a1020] p-3 transition hover:border-rose-500/30"
                        >
                          <div className="mb-2 flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-slate-200">
                              {item.field}
                            </span>
                            <span
                              className={`rounded-full px-2 py-1 text-[9px] font-semibold ${
                                item.priority === "Blocker"
                                  ? "bg-rose-400/10 text-rose-300"
                                  : "bg-slate-700 text-slate-300"
                              }`}
                            >
                              {item.priority}
                            </span>
                          </div>

                          <label className={labelClass}>Decision / field</label>
                          <input
                            value={item.field}
                            onChange={(e) =>
                              updateMissing(item.id, "field", e.target.value)
                            }
                            className={inputClass}
                          />

                          <label className={`${labelClass} mt-2 block`}>
                            Question for client
                          </label>
                          <textarea
                            value={item.question}
                            onChange={(e) =>
                              updateMissing(item.id, "question", e.target.value)
                            }
                            rows={2}
                            className={inputClass}
                          />

                          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-[1fr_auto]">
                            <div>
                              <label className={labelClass}>
                                Client answer / resolution
                              </label>
                              <input
                                value={item.resolvedValue ?? ""}
                                onChange={(e) =>
                                  updateMissing(
                                    item.id,
                                    "resolvedValue",
                                    e.target.value
                                  )
                                }
                                placeholder="Leave blank for TBC"
                                className={inputClass}
                              />
                            </div>

                            <div className="self-end rounded-lg bg-slate-950 px-3 py-2 text-[10px] text-slate-500">
                              {item.resolvedValue?.trim()
                                ? "Resolved"
                                : "Pending"}
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            )}

            {/* Deliverables and guardrails */}
            {activeTab === "deliverables" && (
              <div className="grid items-start gap-4 lg:grid-cols-2">
                <section className={cardClass}>
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <h3 className="flex items-center gap-2 text-sm font-bold text-cyan-300">
                        <Clipboard size={17} /> Deliverables checklist
                      </h3>
                      <p className="mt-1 text-[11px] text-slate-500">
                        List exactly what the client will receive.
                      </p>
                    </div>

                    <span className="rounded-full bg-cyan-400/10 px-2.5 py-1 text-xs font-bold text-cyan-300">
                      {audit.deliverables.length}
                    </span>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      value={newDeliverable}
                      onChange={(e) => setNewDeliverable(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") addDeliverable();
                      }}
                      placeholder="e.g. 5-page responsive website"
                      className={`${inputClass} mt-0 flex-1`}
                    />

                    <button
                      onClick={addDeliverable}
                      disabled={!newDeliverable.trim()}
                      type="button"
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-cyan-600 px-4 py-2.5 text-xs font-bold text-white transition hover:-translate-y-0.5 hover:bg-cyan-500 disabled:opacity-40"
                    >
                      <Plus size={15} /> Add item
                    </button>
                  </div>

                  {audit.deliverables.length === 0 ? (
                    <p className="mt-3 rounded-lg border border-dashed border-slate-700 p-4 text-center text-xs text-slate-500">
                      No deliverables added yet.
                    </p>
                  ) : (
                    <div className="mt-3 space-y-2">
                      {audit.deliverables.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center gap-2 rounded-lg border border-slate-800 bg-[#0a1020] p-2 transition hover:border-cyan-500/30"
                        >
                          <span className="text-cyan-300">•</span>
                          <input
                            value={item.label}
                            onChange={(e) =>
                              updateDeliverable(item.id, e.target.value)
                            }
                            className="min-w-0 flex-1 bg-transparent px-1 py-1 text-xs outline-none"
                          />
                          <button
                            onClick={() => deleteDeliverable(item.id)}
                            type="button"
                            title="Delete deliverable"
                            aria-label="Delete deliverable"
                            className="rounded-md p-2 text-slate-500 transition hover:bg-red-500/10 hover:text-red-300"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                <section className={cardClass}>
                  <div className="mb-3">
                    <h3 className="flex items-center gap-2 text-sm font-bold text-violet-300">
                      <Lock size={17} /> Protective guardrails
                    </h3>
                    <p className="mt-1 text-[11px] text-slate-500">
                      Optional clauses. These are not client-approved until confirmed.
                    </p>
                  </div>

                  {audit.guardrailSuggestions.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      No guardrail suggestions.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {audit.guardrailSuggestions.map((item, index) => (
                        <label
                          key={`${index}-${item}`}
                          className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition duration-200 ${
                            selectedGuardrails.includes(item)
                              ? "border-violet-400/40 bg-violet-500/10"
                              : "border-slate-800 bg-[#0a1020] hover:border-violet-500/30 hover:bg-violet-500/[0.04]"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={selectedGuardrails.includes(item)}
                            onChange={() => toggleGuardrail(item)}
                            className="mt-0.5 accent-violet-500"
                          />
                          <span className="flex-1 text-xs leading-5 text-slate-300">
                            {item}
                          </span>
                          <span className="rounded-full bg-violet-400/10 px-2 py-0.5 text-[9px] text-violet-300">
                            Optional
                          </span>
                        </label>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            )}

            {/* Sign-off */}
            {activeTab === "signoff" && (
              <section className={cardClass}>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="flex items-center gap-2 text-sm font-bold text-indigo-200">
                      <FileText size={17} /> Ready-to-send sign-off
                    </h3>
                    <p className="mt-1 text-[11px] text-slate-500">
                      Preview uses your latest edited values and selected guardrails.
                    </p>
                  </div>

                  <button
                    onClick={handleCopy}
                    type="button"
                    className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-950/30 transition hover:-translate-y-0.5 hover:bg-indigo-500"
                  >
                    {copied ? <Check size={14} /> : <Clipboard size={14} />}
                    {copied ? "Copied successfully" : "Copy final message"}
                  </button>
                </div>

                <div className="mb-3 flex flex-wrap gap-2 text-[9px]">
                  <span className="rounded-full bg-emerald-400/10 px-2 py-1 text-emerald-300">
                    ● Initially confirmed
                  </span>
                  <span className="rounded-full bg-blue-400/10 px-2 py-1 text-blue-300">
                    ● Clarified later
                  </span>
                  <span className="rounded-full bg-amber-400/10 px-2 py-1 text-amber-300">
                    ● Reviewer-edited
                  </span>
                  <span className="rounded-full bg-violet-400/10 px-2 py-1 text-violet-300">
                    ● Optional guardrail
                  </span>
                </div>

                <div className="max-h-[65vh] overflow-y-auto rounded-xl border border-slate-200 bg-white p-4 text-xs leading-6 text-slate-900 shadow-inner sm:p-6">
                  <h4 className="border-b border-slate-200 pb-3 text-base font-bold">
                    {audit.projectTitle}
                  </h4>

                  <p className="mb-2 mt-4 font-bold">CONFIRMED SCOPE</p>

                  {audit.confirmed.map((item) => {
                    const wasClarifiedLater = (item.source ?? "")
                      .toLowerCase()
                      .includes("clarif");

                    const sourceHighlight = wasClarifiedLater
                      ? "border-blue-300 bg-blue-50"
                      : "border-emerald-300 bg-emerald-50";

                    const sourceLabel = wasClarifiedLater
                      ? "Clarified later"
                      : "Initially confirmed";

                    const sourceLabelColor = wasClarifiedLater
                      ? "text-blue-800"
                      : "text-emerald-800";

                    return (
                      <div
                        key={item.id}
                        className={`mb-3 rounded-lg border-l-4 px-3 py-2 ${sourceHighlight}`}
                      >
                        <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={`text-[9px] font-bold uppercase tracking-wide ${sourceLabelColor}`}
                          >
                            {sourceLabel}
                          </span>

                          {item.isEdited && (
                            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[9px] font-bold text-amber-800">
                              Reviewer-edited · verify
                            </span>
                          )}
                        </div>

                        <p>
                          <b>{item.label}:</b> {item.value}
                        </p>

                        {item.isEdited && (
                          <p className="mt-1 text-[10px] text-amber-800">
                            Reviewer-edited from: {item.originalValue ?? "original value"} — verify with client.
                          </p>
                        )}

                        {item.exactQuote && (
                          <p className="mt-1 text-[10px] italic text-slate-600">
                            Original client statement: “{item.exactQuote}”
                          </p>
                        )}
                      </div>
                    );
                  })}

                  <p className="mb-2 mt-4 font-bold">DELIVERABLES CHECKLIST</p>
                  {audit.deliverables.length ? (
                    audit.deliverables.map((item) => (
                      <p key={item.id}>• {item.label}</p>
                    ))
                  ) : (
                    <p>No deliverables added.</p>
                  )}

                  <p className="mb-2 mt-4 font-bold">UPDATED REQUIREMENTS</p>
                  {(audit.superseded ?? []).length ? (
                    (audit.superseded ?? []).map((item) => {
                      const relatedFact = findRelatedConfirmed(item, audit.confirmed);

                      return (
                        <p key={item.id} className="mb-2">
                          <b>{item.label}:</b> {item.previousValue} → {item.currentValue}
                          <br />
                          Current working scope: {relatedFact?.value ?? item.currentValue}
                          {relatedFact?.isEdited
                            ? " (reviewer-edited; confirm with client)"
                            : ""}
                        </p>
                      );
                    })
                  ) : (
                    <p>No updated requirements.</p>
                  )}

                  <p className="mb-2 mt-4 font-bold">
                    ITEMS REQUIRING CLARIFICATION
                  </p>
                  {audit.unclear.length ? (
                    audit.unclear.map((item) => (
                      <p key={item.id}>
                        • {item.term}: {item.reason}
                      </p>
                    ))
                  ) : (
                    <p>No unclear terms.</p>
                  )}

                  <p className="mb-2 mt-4 font-bold">
                    PENDING DECISIONS AND CLIENT QUESTIONS
                  </p>
                  {audit.missing.length ? (
                    audit.missing.map((item) => (
                      <p key={item.id} className="mb-2">
                        • {item.field}: {item.resolvedValue?.trim() || "[TBC]"}
                        <br />
                        Question: {item.question}
                      </p>
                    ))
                  ) : (
                    <p>No pending decisions.</p>
                  )}

                  <p className="mb-2 mt-4 font-bold">PROTECTIVE GUARDRAILS</p>
                  {selectedGuardrails.length ? (
                    <div className="space-y-2">
                      {selectedGuardrails.map((item) => (
                        <p
                          key={item}
                          className="rounded-lg border-l-4 border-violet-300 bg-violet-50 px-3 py-2 text-violet-950"
                        >
                          • {item}
                          <span className="ml-2 text-[9px] font-bold uppercase tracking-wide text-violet-700">
                            Optional guardrail
                          </span>
                        </p>
                      ))}
                    </div>
                  ) : (
                    <p>No additional guardrails selected.</p>
                  )}

                  <p className="mt-5 border-t border-slate-200 pt-3">
                    Please review the above scope and confirm that these requirements accurately reflect our understanding before work begins. Any pending decisions marked [TBC] will require agreement before they are treated as part of the confirmed scope.
                  </p>
                </div>

                <p className="mt-3 text-[10px] text-slate-500">
                  The copied message includes the current values from all sections. Reviewer edits remain labelled separately from original client statements.
                </p>
              </section>
            )}
          </div>
        )}

        {/* Tone Shifter */}
        {(!audit || activeTab === "tone") && (
          <section className={`${cardClass} space-y-5`}>
            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold text-indigo-200">
                <Wand2 size={20} />
                Tone Shifter
              </h2>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                Rewrite client messages for WhatsApp or Email while preserving
                their original meaning and commitments.
              </p>
            </div>

            {/* Channel selection */}
            <div>
              <label className={labelClass}>Communication channel</label>

              <div className="mt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setToneChannel("whatsapp");
                    setToneOutput("");
                    setToneSubject("");
                    setToneError("");
                  }}
                  className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold transition ${
                    toneChannel === "whatsapp"
                      ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-300"
                      : "border-slate-700 bg-slate-950/50 text-slate-400 hover:border-slate-500"
                  }`}
                >
                  <MessageCircle size={17} />
                  WhatsApp
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setToneChannel("email");
                    setToneOutput("");
                    setToneSubject("");
                    setToneError("");
                  }}
                  className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold transition ${
                    toneChannel === "email"
                      ? "border-blue-400/40 bg-blue-500/10 text-blue-300"
                      : "border-slate-700 bg-slate-950/50 text-slate-400 hover:border-slate-500"
                  }`}
                >
                  <Mail size={17} />
                  Email
                </button>
              </div>
            </div>

            {/* Tone selection */}
            <div>
              <label className={labelClass}>Choose tone</label>

              <div className="mt-2 grid grid-cols-3 gap-2">
                {(["informal", "neutral", "formal"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => {
                      setTone(option);
                      setToneOutput("");
                      setToneSubject("");
                      setToneError("");
                    }}
                    className={`rounded-lg border px-2 py-2.5 text-xs font-semibold capitalize transition ${
                      tone === option
                        ? "border-indigo-400/40 bg-indigo-500/15 text-indigo-200"
                        : "border-slate-700 bg-slate-950/50 text-slate-400 hover:border-slate-500"
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            {/* Original message */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <label className={labelClass}>Original message</label>
                <span className="text-[10px] tabular-nums text-slate-600">
                  {originalMessage.length}/10,000
                </span>
              </div>

              <textarea
                value={originalMessage}
                onChange={(e) => {
                  setOriginalMessage(e.target.value.slice(0, 10000));
                  setToneOutput("");
                  setToneSubject("");
                  setToneError("");
                  setToneCopied(false);
                }}
                maxLength={10000}
                rows={6}
                placeholder={
                  toneChannel === "whatsapp"
                    ? "Example: Hey, I wanted to ask if you can send the website content by Friday..."
                    : "Paste the email you want to rewrite..."
                }
                className={`${inputClass} resize-y leading-6`}
              />
            </div>

            {/* Generate button */}
            <button
              type="button"
              onClick={handleToneShift}
              disabled={toneLoading || originalMessage.trim().length < 3}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-950/40 transition hover:-translate-y-0.5 hover:from-indigo-500 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
            >
              {toneLoading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Rewriting message...
                </>
              ) : (
                <>
                  <Wand2 size={16} />
                  Rewrite message
                </>
              )}
            </button>

            {toneError && (
              <p className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-300">
                {toneError}
              </p>
            )}

            {/* Rewritten result */}
            {toneOutput && (
              <div className="space-y-3 rounded-xl border border-indigo-500/20 bg-indigo-500/[0.04] p-3 sm:p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-indigo-200">
                    Rewritten message
                  </h3>

                  <span className="rounded-full bg-emerald-400/10 px-2 py-1 text-[9px] font-semibold text-emerald-300">
                    Ready to review
                  </span>
                </div>

                {toneChannel === "email" && (
                  <div>
                    <label className={labelClass}>Email subject</label>
                    <input
                      value={toneSubject}
                      onChange={(e) => setToneSubject(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                )}

                <div>
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <label className={labelClass}>Editable output</label>
                    <span className="text-[10px] text-slate-600">
                      You can edit before copying
                    </span>
                  </div>

                  <textarea
                    value={toneOutput}
                    onChange={(e) => {
                      setToneOutput(e.target.value);
                      setToneCopied(false);
                    }}
                    rows={8}
                    className={`${inputClass} resize-y leading-6`}
                  />
                </div>

                <button
                  type="button"
                  onClick={handleCopyTone}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-indigo-400/30 bg-indigo-500/15 px-4 py-2.5 text-xs font-bold text-indigo-200 transition hover:bg-indigo-500/25"
                >
                  {toneCopied ? (
                    <>
                      <Check size={15} />
                      Copied successfully
                    </>
                  ) : (
                    <>
                      <Clipboard size={15} />
                      Copy rewritten message
                    </>
                  )}
                </button>
              </div>
            )}

            <div className="rounded-lg border border-amber-500/15 bg-amber-500/[0.04] p-3">
              <p className="text-[10px] leading-5 text-amber-200/80">
                <b>Meaning protection:</b> BriefReady is designed to preserve
                facts, prices, deadlines, deliverables, and commitments. Always
                review the rewritten message before sending it.
              </p>
            </div>
          </section>
        )}

        {/* Footer */}
        <footer className="mt-8 border-t border-slate-800/80 pt-4 text-center text-[10px] text-slate-600">
          BriefReady · Protecting project scope through verifiable requirements
        </footer>
      </div>
    </main>
  );
}
