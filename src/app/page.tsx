
"use client";

import { useState } from "react";
import {
  ArrowRight, CheckCircle2, CircleHelp, FileText, Layers3,
  Loader2, Copy, Sparkles, ShieldCheck, AlertCircle,
  Download, RotateCcw, ClipboardCheck, Clock3, Users,
} from "lucide-react";

type Requirement = {
  item: string;
  status: "confirmed" | "unclear";
  category?: string;
  sourceQuote: string;
  explanation: string;
};

type Analysis = {
  suggestedTitle?: string;
  overview: string;
  requirements: Requirement[];
  missing: { item: string; explanation: string }[];
  deliverables: { item: string; status: string }[];
  questions: {
    question: string;
    priority: "high" | "medium" | "low";
    reason: string;
    source?: string;
    sourceType?: "missing" | "unclear";
    sourceRef?: string;
  }[];
};

function createBrief(
  analysis: Analysis,
  projectTitle: string,
  generatedAt: string
): string {
  const titleLine = projectTitle.trim()
    ? `PROJECT: ${projectTitle.trim()}`
    : "PROJECT: Untitled Project Request";
  return [
    "BRIEFREADY — PROJECT BRIEF",
    titleLine,
    `GENERATED: ${generatedAt}`,
    "",
    "PROJECT OVERVIEW",
    analysis.overview,
    "",
    "CONFIRMED REQUIREMENTS",
    ...(analysis.requirements
      .filter((r) => r.status === "confirmed")
      .map(
        (r) =>
          `- ${r.category ? `[${r.category}] ` : ""}${r.item}\n  Evidence: "${r.sourceQuote}"`
      )),
    "",
    "UNCLEAR REQUIREMENTS",
    ...(analysis.requirements
      .filter((r) => r.status === "unclear")
      .map(
        (r) =>
          `- ${r.category ? `[${r.category}] ` : ""}${r.item}\n  Evidence: "${r.sourceQuote}"\n  Clarification: ${r.explanation}`
      )),
    "",
    "MISSING INFORMATION",
    ...analysis.missing.map(
      (m) => `- ${m.item}: To be confirmed. ${m.explanation}`
    ),
    "",
    "DELIVERABLES",
    ...analysis.deliverables.map(
      (d) => `- ${d.item} — ${d.status}`
    ),
    "",
    "CLIENT QUESTIONS",
    ...analysis.questions.map(
      (q, i) =>
        `${i + 1}. [${q.priority.toUpperCase()}] ${q.question}${
          q.sourceRef ? ` (Source: ${q.sourceRef})` : ""
        }`
    ),
    "",
    "Note: This report uses rule-based text analysis. Review findings with the client.",
  ].join("\n");
}

export default function Home() {
  const [projectTitle, setProjectTitle] = useState("");
  const [titleManuallyEdited, setTitleManuallyEdited] = useState(false);
  const [generatedAt, setGeneratedAt] = useState("");
  const [request, setRequest] = useState("");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [brief, setBrief] = useState("");
  const [completed, setCompleted] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copyMessage, setCopyMessage] = useState("");

  async function analyseRequest() {
    if (request.trim().length < 10) {
      setError("Please enter a project request with at least 10 characters.");
      return;
    }

    setLoading(true);
    setError("");
    setCopyMessage("");
    setAnalysis(null);
    setBrief("");
    setCompleted([]);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ request }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || "Analysis failed.");
      }

      const result = data.analysis as Analysis;
      const timestamp = new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
      const resolvedTitle =
        (titleManuallyEdited && projectTitle.trim()) ||
        result.suggestedTitle ||
        "Project Requirements Review";
      setProjectTitle(resolvedTitle);
      setGeneratedAt(timestamp);
      setAnalysis(result);
      setBrief(createBrief(result, resolvedTitle, timestamp));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to analyse this request. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  async function copyText(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopyMessage(`${label} copied successfully.`);
    } catch {
      setCopyMessage(
        "Clipboard unavailable. Please select and copy the text manually."
      );
    }
  }

  function handleTitleChange(newTitle: string) {
    setProjectTitle(newTitle);
    setTitleManuallyEdited(newTitle.trim().length > 0);
    if (brief) {
      const displayTitle = newTitle.trim() || analysis?.suggestedTitle || "Project Requirements Review";
      setBrief((prev) =>
        prev.replace(/^PROJECT: .*$/m, `PROJECT: ${displayTitle}`)
      );
    }
  }

  function resetAnalysis() {
    setAnalysis(null);
    setBrief("");
    setProjectTitle("");
    setTitleManuallyEdited(false);
    setGeneratedAt("");
    setCompleted([]);
    setError("");
    setCopyMessage("");
  }

  function exportPDF() {
    window.print();
  }

  const clientQuestions =
    analysis?.questions
      .map(
        (q, i) =>
          `${i + 1}. [${q.priority.toUpperCase()}] ${q.question}\n${q.reason}`
      )
      .join("\n\n") || "";

  const confirmedCount =
    analysis?.requirements.filter((r) => r.status === "confirmed").length || 0;

  const unclearCount =
    analysis?.requirements.filter((r) => r.status === "unclear").length || 0;

  return (
    <main className="min-h-screen bg-[#faf9f6] text-[#142c2b]">

      {/* NAVIGATION */}
      <nav className="no-print mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <a href="#" className="flex items-center gap-2 text-2xl font-bold">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#176e61] text-white">
            <Layers3 size={21} />
          </span>
          BriefReady<span className="text-[#219b7c]">.</span>
        </a>
        <span className="rounded-full border border-[#cde4d9] bg-[#edf7f1] px-3 py-2 text-xs font-medium text-[#176e61]">
          Evidence-led project clarity
        </span>
      </nav>

      {/* HERO */}
      <section className="no-print mx-auto max-w-5xl px-6 pb-12 pt-12 text-center">
        <div className="mx-auto mb-6 flex w-fit items-center gap-2 rounded-full border border-[#cde4d9] bg-[#edf7f1] px-4 py-2 text-sm text-[#176e61]">
          <Sparkles size={16} />
          Clear requirements. Better projects.
        </div>

        <h1 className="text-4xl font-bold leading-tight md:text-6xl">
          Turn unclear requests into
          <span className="block text-[#218b73]">
            clear project briefs.
          </span>
        </h1>

        <p className="mx-auto mt-5 max-w-2xl leading-7 text-gray-600">
          Stop guessing what your clients mean. Identify confirmed
          requirements, uncover missing decisions and ask better
          questions before your project begins.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-5 text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <ShieldCheck size={15} className="text-[#218b73]" />
            Evidence-based review
          </span>
          <span className="flex items-center gap-1">
            <Users size={15} className="text-[#218b73]" />
            Human-reviewed briefs
          </span>
          <span className="flex items-center gap-1">
            <Clock3 size={15} className="text-[#218b73]" />
            Faster clarification
          </span>
        </div>
      </section>

      {/* INPUT */}
      <section className="no-print mx-auto max-w-5xl px-6 pb-12">
        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-xl md:p-9">
          <div className="mb-6 flex items-center gap-3">
            <FileText className="text-[#218b73]" size={25} />
            <div>
              <h2 className="text-xl font-bold">Paste your project request</h2>
              <p className="text-sm text-gray-500">
                Your original wording will be preserved.
              </p>
            </div>
          </div>

          <input
            type="text"
            value={projectTitle}
            onChange={(e) => handleTitleChange(e.target.value)}
            maxLength={120}
            placeholder="Project title (auto-generated if left blank)"
            className="mb-3 w-full rounded-xl border border-gray-200 bg-[#fcfcfa] px-4 py-3 text-sm outline-none transition focus:border-[#218b73] focus:ring-4 focus:ring-[#218b73]/10"
          />

          <textarea
            value={request}
            onChange={(e) => setRequest(e.target.value)}
            maxLength={12000}
            placeholder="Example: I need a modern e-commerce website for my clothing business. Customers should be able to browse products and contact us. Launch it ASAP..."
            className="min-h-48 w-full rounded-2xl border border-gray-200 bg-[#fcfcfa] p-5 leading-7 outline-none transition focus:border-[#218b73] focus:ring-4 focus:ring-[#218b73]/10"
          />

          <div className="mt-3 flex justify-between text-xs text-gray-400">
            <span>Original wording preserved</span>
            <span>{request.length}/12000</span>
          </div>

          <div className="mt-5 flex flex-wrap justify-end gap-3">
            <button
              onClick={resetAnalysis}
              disabled={!analysis && !request}
              className="flex items-center gap-2 rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40"
            >
              <RotateCcw size={16} />
              Reset results
            </button>

            <button
              onClick={analyseRequest}
              disabled={loading || request.trim().length < 10}
              className="flex items-center gap-2 rounded-xl bg-[#176e61] px-7 py-4 font-semibold text-white transition hover:bg-[#10574d] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={18} />
                  Analysing...
                </>
              ) : (
                <>
                  Analyse Request <ArrowRight size={18} />
                </>
              )}
            </button>
          </div>

          {error && (
            <div className="mt-5 flex gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle size={19} className="shrink-0" />
              {error}
            </div>
          )}
        </div>
      </section>

      {/* RESULTS */}
      {analysis && (
        <section className="results-area mx-auto max-w-6xl space-y-8 px-6 pb-24">

          {/* PRINT-ONLY REPORT HEADER */}
          <div className="print-only print-report-header">
            <div className="print-brand">
              <span className="print-brand-mark">B</span>
              <span>BriefReady</span>
            </div>
            <p className="print-tagline">
              Evidence-led project clarity
            </p>
            <h1>
              {projectTitle.trim()
                ? projectTitle.trim()
                : "Project Requirements Review"}
            </h1>
            <p>
              Original request analysis, unresolved decisions and client
              clarification checklist.
              {generatedAt ? ` • Generated ${generatedAt}` : ""}
            </p>
            <div className="print-rule" />
          </div>

          <div className="no-print flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold">Your project review</h2>
              <p className="mt-1 text-sm text-gray-500">
                Review the evidence and resolve open decisions with your client.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => copyText(brief, "Project brief")}
                className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold hover:bg-gray-50"
              >
                <Copy size={16} /> Copy brief
              </button>

              <button
                onClick={exportPDF}
                className="flex items-center gap-2 rounded-xl bg-[#176e61] px-4 py-3 text-sm font-semibold text-white hover:bg-[#10574d]"
              >
                <Download size={16} /> Export PDF
              </button>
            </div>
          </div>

          {copyMessage && (
            <div className="no-print rounded-xl border border-[#cde4d9] bg-[#edf7f1] p-3 text-sm text-[#176e61]">
              {copyMessage}
            </div>
          )}

          {/* ORIGINAL REQUEST */}
          <div className="report-card rounded-2xl border border-gray-200 bg-white p-6">
            <h2 className="text-xl font-bold">Original project request</h2>
            <blockquote className="mt-4 whitespace-pre-wrap rounded-xl border-l-4 border-[#218b73] bg-[#f8faf8] p-4 leading-7 text-gray-700">
              {request}
            </blockquote>
          </div>

          {/* OVERVIEW */}
          <div className="report-card rounded-2xl border border-gray-200 bg-white p-6">
            <h2 className="text-xl font-bold">Project overview</h2>
            <p className="mt-3 leading-7 text-gray-600">
              {analysis.overview}
            </p>
          </div>

          {/* REQUIREMENT ANALYSIS */}
          <div className="report-section">
            <h2 className="mb-5 text-2xl font-bold">
              Requirement analysis
            </h2>

            <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="report-card rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                <p className="text-sm font-medium text-emerald-800">
                  Confirmed requirements
                </p>
                <p className="mt-1 text-3xl font-bold text-emerald-800">
                  {confirmedCount}
                </p>
              </div>

              <div className="report-card rounded-xl border border-amber-200 bg-amber-50 p-4">
                <p className="text-sm font-medium text-amber-800">
                  Unclear requirements
                </p>
                <p className="mt-1 text-3xl font-bold text-amber-800">
                  {unclearCount}
                </p>
              </div>

              <div className="report-card rounded-xl border border-rose-200 bg-rose-50 p-4">
                <p className="text-sm font-medium text-rose-800">
                  Missing decisions
                </p>
                <p className="mt-1 text-3xl font-bold text-rose-800">
                  {analysis.missing.length}
                </p>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              <div className="report-card rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
                <CheckCircle2 className="text-emerald-700" size={25} />
                <h3 className="mt-3 font-bold text-emerald-800">Confirmed</h3>

                {analysis.requirements.filter(
                  (r) => r.status === "confirmed"
                ).length === 0 && (
                  <p className="mt-4 text-sm text-emerald-800">
                    No explicitly confirmed requirements were identified.
                  </p>
                )}

                {analysis.requirements
                  .filter((r) => r.status === "confirmed")
                  .map((r, i) => (
                    <div
                      key={i}
                      className="mt-4 border-t border-emerald-200 pt-3"
                    >
                      {r.category && (
                        <span className="mb-1 inline-block rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-800">
                          {r.category}
                        </span>
                      )}
                      <p className="font-medium text-emerald-950">{r.item}</p>
                      <p className="mt-2 text-xs text-emerald-800">
                        Evidence: &ldquo;{r.sourceQuote}&rdquo;
                      </p>
                      <p className="mt-2 text-xs text-emerald-700">
                        {r.explanation}
                      </p>
                    </div>
                  ))}
              </div>

              <div className="report-card rounded-2xl border border-amber-200 bg-amber-50 p-5">
                <CircleHelp className="text-amber-700" size={25} />
                <h3 className="mt-3 font-bold text-amber-800">Unclear</h3>

                {analysis.requirements.filter(
                  (r) => r.status === "unclear"
                ).length === 0 && (
                  <p className="mt-4 text-sm text-amber-800">
                    No vague wording was identified.
                  </p>
                )}

                {analysis.requirements
                  .filter((r) => r.status === "unclear")
                  .map((r, i) => (
                    <div
                      key={i}
                      className="mt-4 border-t border-amber-200 pt-3"
                    >
                      {r.category && (
                        <span className="mb-1 inline-block rounded bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-800">
                          {r.category}
                        </span>
                      )}
                      <p className="font-medium text-amber-950">{r.item}</p>
                      <p className="mt-2 text-xs text-amber-800">
                        Original phrase: &ldquo;{r.sourceQuote}&rdquo;
                      </p>
                      <p className="mt-2 text-sm text-amber-800">
                        {r.explanation}
                      </p>
                    </div>
                  ))}
              </div>

              <div className="report-card rounded-2xl border border-rose-200 bg-rose-50 p-5">
                <AlertCircle className="text-rose-700" size={25} />
                <h3 className="mt-3 font-bold text-rose-800">Missing</h3>

                {analysis.missing.length === 0 && (
                  <p className="mt-4 text-sm text-rose-800">
                    No missing decisions were detected by the current rules.
                  </p>
                )}

                {analysis.missing.map((m, i) => (
                  <div
                    key={i}
                    className="mt-4 border-t border-rose-200 pt-3"
                  >
                    <p className="font-medium text-rose-950">{m.item}</p>
                    <p className="mt-2 text-sm text-rose-800">
                      {m.explanation}
                    </p>
                    <span className="mt-2 inline-block text-xs font-bold text-rose-700">
                      TO BE CONFIRMED
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* EDITABLE BRIEF */}
<div className="report-card editable-brief-card rounded-2xl border border-gray-200 bg-white p-6">
            <div className="no-print flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">Editable project brief</h2>
                <p className="mt-1 text-sm text-gray-500">
                  Edit the generated brief before sharing it.
                </p>
              </div>

              <button
                onClick={() => copyText(brief, "Project brief")}
                className="flex items-center gap-2 rounded-lg bg-[#176e61] px-4 py-2 text-sm font-semibold text-white hover:bg-[#10574d]"
              >
                <Copy size={16} /> Copy brief
              </button>
            </div>

            <input
            type="text"
            value={projectTitle}
            onChange={(e) => handleTitleChange(e.target.value)}
            maxLength={120}
            placeholder="Project title (auto-generated if left blank)"
            className="mb-3 w-full rounded-xl border border-gray-200 bg-[#fcfcfa] px-4 py-3 text-sm outline-none transition focus:border-[#218b73] focus:ring-4 focus:ring-[#218b73]/10"
          />

          <textarea
              aria-label="Editable project brief"
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              className="no-print mt-5 min-h-96 w-full rounded-xl border border-gray-200 bg-[#fcfcfa] p-5 leading-7 outline-none transition focus:border-[#218b73] focus:ring-4 focus:ring-[#218b73]/10"
            />

            {/* This text version is used for printing, not the textarea. */}
            <div className="print-only printable-brief">
              <h2>Editable project brief</h2>
              <pre>{brief}</pre>
            </div>
          </div>

          {/* DELIVERABLES */}
          <div className="report-card rounded-2xl border border-gray-200 bg-white p-6">
            <div className="flex items-center gap-3">
              <ClipboardCheck className="text-[#218b73]" size={24} />
              <div>
                <h2 className="text-xl font-bold">Deliverables checklist</h2>
                <p className="mt-1 text-sm text-gray-500">
                  Review each requested deliverable.
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              {analysis.deliverables.length === 0 && (
                <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
                  No explicit deliverable was identified. Ask the client to specify the expected outputs.
                </p>
              )}

              {analysis.deliverables.map((d, i) => (
                <label
                  key={i}
                  className="flex cursor-pointer items-start gap-3 rounded-xl border border-gray-100 p-4 hover:bg-gray-50"
                >
                  <input
                    type="checkbox"
                    checked={completed.includes(i)}
                    onChange={(e) =>
                      setCompleted((old) =>
                        e.target.checked
                          ? [...old, i]
                          : old.filter((x) => x !== i)
                      )
                    }
                    className="mt-1 h-4 w-4 accent-[#176e61]"
                  />
                  <span className="min-w-0">
                    <span className="font-medium">{d.item}</span>
                    <span className="mt-1 block text-xs text-gray-500">
                      {d.status}
                    </span>
                  </span>
                </label>
              ))}
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4 text-sm text-gray-500">
              <span>
                {completed.length} / {analysis.deliverables.length} reviewed
              </span>
              <span className="font-semibold text-[#176e61]">
                {analysis.deliverables.length > 0
                  ? Math.round(
                      (completed.length / analysis.deliverables.length) * 100
                    )
                  : 0}
                %
              </span>
            </div>

            <div className="mt-2 h-2 overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full rounded-full bg-[#218b73] transition-all"
                style={{
                  width: `${
                    analysis.deliverables.length
                      ? (completed.length / analysis.deliverables.length) * 100
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>

          {/* CLIENT QUESTIONS */}
          <div className="report-card rounded-2xl border border-gray-200 bg-white p-6">
            <div className="no-print flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">Questions for your client</h2>
                <p className="mt-1 text-sm text-gray-500">
                  Resolve important decisions before development starts.
                </p>
              </div>

              <button
                onClick={() => copyText(clientQuestions, "Client questions")}
                className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium hover:bg-gray-50"
              >
                <Copy size={16} /> Copy questions
              </button>
            </div>

            {analysis.questions.length === 0 && (
              <p className="mt-5 rounded-xl bg-[#edf7f1] p-4 text-sm text-[#176e61]">
                No clarification questions were generated by the current rules. Review the request manually before proceeding.
              </p>
            )}

            <div className="mt-5 space-y-4">
              {analysis.questions.map((q, i) => (
                <div
                  key={i}
                  className="question-item rounded-xl border border-gray-100 bg-gray-50 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <p className="flex-1 font-semibold">
                      {i + 1}. {q.question}
                    </p>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${
                        q.priority === "high"
                          ? "bg-rose-100 text-rose-700"
                          : q.priority === "medium"
                            ? "bg-amber-100 text-amber-700"
                            : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      {q.priority}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-gray-500">{q.reason}</p>
                  {q.sourceRef && (
                    <span className="mt-2 inline-block rounded bg-gray-200/70 px-2 py-0.5 text-[11px] font-medium text-gray-600">
                      {q.sourceType === "unclear" ? "Unclear phrase" : "Missing decision"}: {q.sourceRef}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* RESPONSIBLE DESIGN NOTE */}
          <div className="report-card rounded-xl border border-[#cde4d9] bg-[#edf7f1] p-4 text-sm text-[#176e61]">
            <ShieldCheck className="mr-2 inline" size={18} />
            BriefReady uses rule-based text analysis. Review all
            classifications with the client before finalising requirements.
          </div>

          <div className="no-print flex flex-wrap justify-center gap-3 pt-3">
            <button
              onClick={() => copyText(brief, "Project brief")}
              className="flex items-center gap-2 rounded-xl bg-[#176e61] px-6 py-3 font-semibold text-white"
            >
              <Copy size={17} /> Copy final brief
            </button>
            <button
              onClick={exportPDF}
              className="flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-6 py-3 font-semibold text-gray-700"
            >
              <Download size={17} /> Save as PDF
            </button>
          </div>

          {/* PRINT-ONLY FOOTER */}
          <div className="print-only print-report-footer">
            BriefReady | Clear requirements. Better projects.
          </div>
        </section>
      )}

      <footer className="no-print border-t border-gray-200 bg-white px-6 py-6 text-center text-xs text-gray-500">
        © 2026 BriefReady. Clear requirements. Better projects.
        <span className="mt-1 block">
          Rule-based analysis • No external API required
        </span>
      </footer>
    </main>
  );
}
