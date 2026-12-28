
"use client";

import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  CircleHelp,
  FileText,
  Layers3,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";

export default function Home() {
  const [request, setRequest] = useState("");

  return (
    <main className="min-h-screen bg-[#faf9f6] text-[#142c2b]">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <a href="#" className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#176e61] text-white">
            <Layers3 size={21} />
          </span>
          BriefReady<span className="text-[#219b7c]">.</span>
        </a>

        <div className="hidden items-center gap-8 text-sm font-medium text-gray-600 md:flex">
          <a href="#how-it-works" className="hover:text-[#176e61]">How it works</a>
          <a href="#features" className="hover:text-[#176e61]">Features</a>
        </div>

        <a href="#workspace" className="rounded-full bg-[#176e61] px-5 py-3 text-sm font-semibold text-white hover:bg-[#10574d]">
          Try BriefReady <ArrowRight className="ml-2 inline" size={16} />
        </a>
      </nav>

      <section className="mx-auto max-w-5xl px-6 pb-20 pt-20 text-center">
        <div className="mx-auto mb-7 flex w-fit items-center gap-2 rounded-full border border-[#cde4d9] bg-[#edf7f1] px-4 py-2 text-sm font-medium text-[#176e61]">
          <Sparkles size={16} />
          Clear requirements. Better projects.
        </div>

        <h1 className="text-5xl font-bold leading-tight tracking-tight md:text-7xl">
          Turn unclear requests into
          <span className="block text-[#218b73]">clear project briefs.</span>
        </h1>

        <p className="mx-auto mt-7 max-w-2xl text-lg leading-8 text-gray-600">
          Stop guessing what your clients mean. Identify confirmed
          requirements, uncover missing details and ask better questions
          before starting your next project.
        </p>

        <div className="mt-10 flex flex-wrap justify-center gap-4 text-sm text-gray-600">
          <span className="flex items-center gap-2"><CheckCircle2 size={17} className="text-[#218b73]" /> Evidence-backed requirements</span>
          <span className="flex items-center gap-2"><ShieldCheck size={17} className="text-[#218b73]" /> Human-reviewed briefs</span>
          <span className="flex items-center gap-2"><Zap size={17} className="text-[#218b73]" /> Faster clarification</span>
        </div>
      </section>

      <section id="workspace" className="mx-auto max-w-5xl px-6 pb-24">
        <div className="rounded-3xl border border-[#e5e7df] bg-white p-6 shadow-xl shadow-gray-200/50 md:p-10">
          <div className="mb-7 flex items-center gap-3">
            <div className="rounded-xl bg-[#edf7f1] p-3 text-[#176e61]">
              <FileText size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold">Paste your project request</h2>
              <p className="mt-1 text-sm text-gray-500">
                Start with the original message from your client.
              </p>
            </div>
          </div>

          <textarea
            value={request}
            onChange={(e) => setRequest(e.target.value)}
            placeholder="Example: I need a modern website for my clothing business. Customers should be able to browse products and contact us. Launch it ASAP..."
            className="min-h-48 w-full resize-y rounded-2xl border border-gray-200 bg-[#fcfcfa] p-5 text-base leading-7 outline-none transition focus:border-[#218b73] focus:ring-4 focus:ring-[#218b73]/10"
          />

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-gray-400">
              Your original wording will be preserved.
            </p>
            <button
              disabled={!request.trim()}
              className="rounded-xl bg-[#176e61] px-7 py-4 font-semibold text-white transition hover:bg-[#10574d] disabled:cursor-not-allowed disabled:opacity-40"
              onClick={() => {
                alert("Request input received. AI analysis will be connected in the next development stage.");
              }}
            >
              Analyse Request <ArrowRight className="ml-2 inline" size={18} />
            </button>
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-6xl px-6 pb-24">
        <div className="mb-12 text-center">
          <p className="font-semibold text-[#218b73]">OUR APPROACH</p>
          <h2 className="mt-3 text-3xl font-bold">Understand before you build.</h2>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <Feature
            icon={<CheckCircle2 size={25} />}
            title="Confirmed"
            description="Requirements explicitly stated in the client's original request, supported by source evidence."
            color="green"
          />
          <Feature
            icon={<CircleHelp size={25} />}
            title="Unclear"
            description="Vague wording and ambiguous decisions that need clarification before work begins."
            color="yellow"
          />
          <Feature
            icon={<FileText size={25} />}
            title="Missing"
            description="Important information that has not been provided. Never silently filled with assumptions."
            color="red"
          />
        </div>
      </section>

      <footer className="border-t border-gray-200 py-8 text-center text-sm text-gray-500">
        © 2026 BriefReady. Built for clearer project communication.
      </footer>
    </main>
  );
}

function Feature({
  icon,
  title,
  description,
  color,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  color: string;
}) {
  const styles: Record<string, string> = {
    green: "bg-emerald-50 text-emerald-700",
    yellow: "bg-amber-50 text-amber-700",
    red: "bg-rose-50 text-rose-700",
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-7 transition hover:-translate-y-1 hover:shadow-lg">
      <div className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl ${styles[color]}`}>
        {icon}
      </div>
      <h3 className="mb-3 text-xl font-bold">{title}</h3>
      <p className="leading-7 text-gray-600">{description}</p>
    </div>
  );
}
