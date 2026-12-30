import { NextResponse } from "next/server";

type Priority = "high" | "medium" | "low";

interface VagueTermDef {
  category: string;
  isUrgency?: boolean;
  pattern: RegExp;
  clarificationHint: string;
  questionTemplate: (phrase: string) => string;
}

const vagueTermDefs: VagueTermDef[] = [
  {
    category: "Subjective design",
    pattern:
      /\b(modern|clean|sleek|minimalist?|beautiful|attractive|eye[- ]catching|professional|polished|premium|engaging)\b/gi,
    clarificationHint:
      "Clarify visual style, brand guidelines, or reference websites.",
    questionTemplate: (phrase) =>
      `What specifically do you mean by "${phrase}" in terms of layout, colors, or reference websites?`,
  },
  {
    category: "Vague usability",
    pattern:
      /\b(simple|easy(?: to use)?|user[- ]friendly|intuitive|seamless|smooth|effortless)\b/gi,
    clarificationHint:
      "Clarify usability expectations, target user flows, or simplicity criteria.",
    questionTemplate: (phrase) =>
      `What makes the experience "${phrase}" for your users? Are there specific workflows or examples to follow?`,
  },
  {
    category: "Vague timeline",
    isUrgency: true,
    pattern:
      /\b(as soon as possible|asap|quickly|soon|urgent(?:ly)?|in a hurry|right away)\b/gi,
    clarificationHint:
      "Urgency phrase is not an exact deadline. Confirm a specific launch date or milestone schedule.",
    questionTemplate: (phrase) =>
      `You requested "${phrase}" — what is the exact target launch date or milestone schedule?`,
  },
  {
    category: "Vague performance or scale",
    pattern:
      /\b(fast|responsive|scalable|flexible|high[- ]quality|robust|powerful|reliable|secure|optimized)\b/gi,
    clarificationHint:
      "Measurable quality or scale target needed (e.g., load time, supported devices, expected traffic, or security standards).",
    questionTemplate: (phrase) =>
      `What measurable standard defines "${phrase}" for this project (e.g., load time, device support, traffic volume, or compliance)?`,
  },
  {
    category: "Vague cost",
    pattern:
      /\b(affordable|cheap|low[- ]cost|budget[- ]friendly|reasonable price)\b/gi,
    clarificationHint:
      "Subjective cost term. Confirm a concrete budget range or cost ceiling.",
    questionTemplate: (phrase) =>
      `What budget range corresponds to "${phrase}" for this project?`,
  },
];

const missingChecks: {
  id: string;
  label: string;
  pattern: RegExp;
  question: string;
  priority: Priority;
}[] = [
  {
    id: "deadline",
    label: "Project deadline",
    pattern:
      /\b(deadline|due date|launch date|target date|go[- ]live|delivery date|timeline|schedule|by (?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|end of|eod|next (?:week|month|quarter)|q[1-4]|\d{1,2}(?:st|nd|rd|th)?(?:\s+[a-z]+)?|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)|within \d+ (?:days?|weeks?|months?)|in \d+ (?:days?|weeks?|months?)|ready in \d+ (?:days?|weeks?|months?))\b/i,
    question: "What is the exact project deadline or expected launch date?",
    priority: "high",
  },
  {
    id: "budget",
    label: "Project budget",
    pattern:
      /\b(budget|cost estimate|project cost|fixed price|hourly rate|pricing|funding|spend|allocated|₹\s?\d|\$\s?\d|€\s?\d|£\s?\d|\d+\s?(?:k|lakh|lakhs|cr|crore)?\s?(?:inr|usd|eur|gbp|rs\.?|rupees|dollars))\b/i,
    question: "What budget has been allocated for this project?",
    priority: "high",
  },
  {
    id: "pages",
    label: "Required pages or screens",
    pattern:
      /\b(pages?|screens?|views?|tabs?|sections?|sitemap|home ?page|landing page|product page|about page|contact page|checkout page|admin panel|dashboard view)\b/i,
    question: "Which pages or screens should the project include?",
    priority: "high",
  },
  {
    id: "content",
    label: "Content responsibility",
    pattern:
      /\b(?:i|client|we|team|you|stakeholder|owner)\s+(?:will|must|should|to|can|'ll)\s+(?:provide|supply|create|write|prepare|share|send)\s+(?:the\s+|all\s+|our\s+|my\s+)?(?:(?:product|site|website|brand|marketing|page)\s+)?(?:content|copy|text|descriptions?|images?|photos?|videos?|logo|branding|assets?|media)\b|\b(copywriting|content provided by|assets ready|we have (?:the )?(?:content|images|photos|logo|copy))\b/i,
    question: "Who will provide the text, images, logo, and other content?",
    priority: "medium",
  },
  {
    id: "audience",
    label: "Target audience",
    pattern:
      /\b(target audience|target users?|customers?|end[- ]users?|visitors?|students?|employees?|merchants?|patients?|teachers?|clients?|b2b|b2c|shoppers?|members?|buyers?|kids|parents|professionals)\b/i,
    question: "Who is the intended target audience?",
    priority: "medium",
  },
  {
    id: "technology",
    label: "Technology requirements",
    pattern:
      /\b(react|next\.?js|angular|vue|svelte|node\.?js|python|django|flask|java|spring|php|laravel|wordpress|shopify|webflow|wix|flutter|react native|swift|kotlin|firebase|supabase|postgres(?:ql)?|mysql|mongodb|aws|vercel|netlify|technology|tech stack|framework|platform)\b/i,
    question: "Are there preferred technologies, platforms, or framework restrictions?",
    priority: "medium",
  },
  {
    id: "roles",
    label: "Roles and responsibilities",
    pattern:
      /\b(?:client|we|team|you|stakeholder|owner|manager)\s+(?:will|must|should)\s+(?:handle|manage|provide|approve|review|sign[- ]off|own)\b|\b(responsible for|responsibilities|project owner|point of contact|decision maker)\b/i,
    question: "Who will handle development, content, feedback, and final approvals?",
    priority: "medium",
  },
  {
    id: "definition_of_done",
    label: "Definition of done",
    pattern:
      /\b(acceptance criteria|definition of done|success criteria|approved when|completion criteria|kpi|kpis|mvp scope|launch criteria|done when)\b/i,
    question: "What conditions must be met for the project to be considered complete?",
    priority: "high",
  },
  {
    id: "payments",
    label: "Payment and checkout requirements",
    pattern:
      /\b(payment gateway|online payment|checkout|payment processing|accept payments|stripe|razorpay|paypal|upi|cod|cash on delivery|subscription|billing|invoices?)\b/i,
    question:
      "Will the project need online payments? If yes, which payment methods or providers should be supported?",
    priority: "medium",
  },
  {
    id: "auth",
    label: "Authentication requirements",
    pattern:
      /\b(login|log in|sign in|sign up|registration|register|authentication|user accounts?|oauth|sso|2fa|mfa|roles? and permissions|rbac)\b/i,
    question: "Will users need accounts, registration, login, or role-based permissions?",
    priority: "medium",
  },
  {
    id: "integrations",
    label: "Third-party integrations",
    pattern:
      /\b(integration|integrate|api|webhook|third[- ]party|crm|erp|analytics|google analytics|email service|sms|whatsapp|slack|zapier|google maps|payment provider)\b/i,
    question: "Does the project require integration with any external services or APIs?",
    priority: "medium",
  },
];

const actionPattern =
  /\b(build|create|develop|design|deliver|implement|produce|redesign|launch|migrate|automate)\b/i;

const deliverablePattern =
  /\b(website|web app|application|app|platform|portal|dashboard|admin panel|software|system|store|e-commerce|ecommerce|mobile app|landing page|portfolio|booking system|marketplace|api|saas|mvp)\b/i;

const splitPatterns =
  /\s+and\s+(?=(?:browse|view|search|filter|contact|purchase|buy|track|manage|download|register|login|log in|sign in|sign up|pay|book|order|compare|upload|edit|delete|update|create|access|receive|send|export|share|approve|review|launch|make|build|add|include|keep|ship|deliver)\b)/i;

const priorityOrder: Record<Priority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

function splitSentences(text: string): string[] {
  const normalized = text
    .replace(/\r\n/g, "\n")
    .replace(/^\s*(?:[-*•]|\d+[.)])\s+/gm, "");

  return (normalized.match(/[^.!?;:\n]+(?:[.!?;:]+|$)/g) || [])
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 2);
}

interface FoundVagueTerm {
  phrase: string;
  def: VagueTermDef;
}

function findVagueTerms(text: string): FoundVagueTerm[] {
  const found: FoundVagueTerm[] = [];
  const seen = new Set<string>();

  for (const def of vagueTermDefs) {
    def.pattern.lastIndex = 0;
    const matches = text.match(def.pattern);
    if (!matches) continue;
    for (const raw of matches) {
      const lower = raw.toLowerCase();
      if (!seen.has(lower)) {
        seen.add(lower);
        found.push({ phrase: raw, def });
      }
    }
  }
  return found;
}

function stripVagueAdjectives(text: string): string {
  let cleaned = text;
  for (const def of vagueTermDefs) {
    def.pattern.lastIndex = 0;
    cleaned = cleaned.replace(def.pattern, "");
  }
  return cleaned
    .replace(/\b(a|an)\s+(?=[aeiou])/gi, "an ")
    .replace(/\b(a|an)\s+(?=[bcdfghjklmnpqrstvwxyz])/gi, "a ")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([.,!?;:])/g, "$1")
    .replace(/^[,;\s]+|[,;\s]+$/g, "")
    .trim();
}

function inferRequirementCategory(text: string): string {
  if (/\b(login|log in|sign in|sign up|account|auth|role|permission)\b/i.test(text)) {
    return "Authentication";
  }
  if (/\b(pay|payment|checkout|cart|order|billing|subscription|invoice)\b/i.test(text)) {
    return "Payments & Commerce";
  }
  if (/\b(deadline|due|launch|week|month|day|asap|soon|quickly|timeline)\b/i.test(text)) {
    return "Timeline";
  }
  if (/\b(budget|cost|price|affordable|cheap|₹|\$|€|£)\b/i.test(text)) {
    return "Budget";
  }
  if (/\b(api|integrat|crm|erp|email|sms|whatsapp|webhook|analytics)\b/i.test(text)) {
    return "Integrations";
  }
  if (/\b(design|modern|clean|ui|ux|responsive|mobile|beautiful|theme|simple|intuitive)\b/i.test(text)) {
    return "Design & UX";
  }
  if (/\b(page|screen|dashboard|portal|website|app|store|platform|e-commerce|ecommerce)\b/i.test(text)) {
    return "Scope & Deliverable";
  }
  return "Functional";
}

function extractProjectTitle(originalRequest: string): string {
  const firstSentence = splitSentences(originalRequest)[0] || originalRequest.trim();
  const stripped = stripVagueAdjectives(firstSentence)
    .replace(/[.!?;:]+$/g, "")
    .replace(
      /^(?:i need|we need|i want|we want|please|can you|could you|looking to|need to|want to)\s+/i,
      ""
    )
    .replace(/^(?:build|create|develop|design|make)\s+(?:a|an|the)\s+/i, "")
    .trim();

  if (stripped.length >= 4) {
    const words = stripped.split(/\s+/).slice(0, 7).join(" ");
    return words.charAt(0).toUpperCase() + words.slice(1);
  }
  const fallbackWords = firstSentence.replace(/[.!?;:]+$/g, "").split(/\s+/).slice(0, 6).join(" ");
  if (fallbackWords.length >= 3) {
    return fallbackWords.charAt(0).toUpperCase() + fallbackWords.slice(1);
  }
  return "Project Requirements Review";
}

function isSubstantiveClause(cleaned: string): boolean {
  const words = cleaned
    .replace(/[^\w\s-]/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const meaningful = words.filter(
    (w) =>
      !/^(?:a|an|the|it|is|be|to|and|or|for|with|in|on|of|very|really|also|should|must|can|make|keep|need|want)$/i.test(
        w
      )
  );
  return meaningful.length >= 2;
}

function analyseRequest(originalRequest: string) {
  const sentences = splitSentences(originalRequest);
  const suggestedTitle = extractProjectTitle(originalRequest);

  const requirements: {
    item: string;
    status: "confirmed" | "unclear";
    category: string;
    sourceQuote: string;
    explanation: string;
  }[] = [];

  const seenReqKeys = new Set<string>();
  const vagueItemsForQuestions: {
    phrase: string;
    def: VagueTermDef;
    sourceQuote: string;
  }[] = [];

  for (const sentence of sentences) {
    const parts = sentence
      .split(splitPatterns)
      .map((part) => part.trim())
      .filter((part) => part.length > 2);

    for (const part of parts) {
      const vagueTerms = findVagueTerms(part);
      const category = inferRequirementCategory(part);

      if (vagueTerms.length === 0) {
        const key = `confirmed:${part.toLowerCase().replace(/[^\w\s]/g, "").trim()}`;
        if (!seenReqKeys.has(key)) {
          seenReqKeys.add(key);
          requirements.push({
            item: part,
            status: "confirmed",
            category,
            sourceQuote: part,
            explanation:
              "This statement is explicitly present in the original request. Its scope may still require clarification.",
          });
        }
        continue;
      }

      // Separate the factual core from subjective/vague wording so we don't mark the whole sentence unclear
      const factualCore = stripVagueAdjectives(part);
      if (isSubstantiveClause(factualCore)) {
        const coreKey = `confirmed:${factualCore.toLowerCase().replace(/[^\w\s]/g, "").trim()}`;
        if (!seenReqKeys.has(coreKey)) {
          seenReqKeys.add(coreKey);
          requirements.push({
            item: factualCore,
            status: "confirmed",
            category: inferRequirementCategory(factualCore),
            sourceQuote: part,
            explanation:
              "Core requirement explicitly stated in the request. Subjective qualifiers have been separated for clarification.",
          });
        }
      }

      // Record each vague concept independently
      for (const term of vagueTerms) {
        const termKey = `unclear:${term.phrase.toLowerCase()}`;
        if (!seenReqKeys.has(termKey)) {
          seenReqKeys.add(termKey);
          requirements.push({
            item: `${term.phrase} — ${term.def.clarificationHint}`,
            status: "unclear",
            category: term.def.category,
            sourceQuote: part,
            explanation: term.def.clarificationHint,
          });
          vagueItemsForQuestions.push({
            phrase: term.phrase,
            def: term.def,
            sourceQuote: part,
          });
        }
      }
    }
  }

  const urgencyTerms = vagueItemsForQuestions.filter((v) => v.def.isUrgency);
  const missingEntries = missingChecks.filter(
    (check) => !check.pattern.test(originalRequest)
  );

  const missing = missingEntries.map((check) => {
    if (check.id === "deadline" && urgencyTerms.length > 0) {
      const phrases = urgencyTerms.map((u) => `"${u.phrase}"`).join(", ");
      return {
        item: check.label,
        explanation: `The request uses urgency wording (${phrases}), which signals priority but is not a confirmed launch date or deadline.`,
      };
    }
    return {
      item: check.label,
      explanation:
        "This information was not explicitly found in the original request. It must be confirmed with the client.",
    };
  });

  // Extract deliverables cleanly by splitting coordinated clauses and stripping vague adjectives
  const seenDeliverables = new Set<string>();
  const deliverables = sentences
    .flatMap((sentence) =>
      sentence
        .split(splitPatterns)
        .map((part) => part.trim())
        .filter((part) => part.length > 2)
    )
    .filter(
      (clause) => actionPattern.test(clause) && deliverablePattern.test(clause)
    )
    .map((clause) => stripVagueAdjectives(clause) || clause)
    .filter((clause) => {
      const key = clause.toLowerCase().replace(/[^\w\s]/g, "").trim();
      if (seenDeliverables.has(key)) return false;
      seenDeliverables.add(key);
      return true;
    })
    .map((clause) => ({
      item: clause,
      status: "Requested; scope to confirm",
    }));

  const hasMissingDeadline = missingEntries.some((c) => c.id === "deadline");

  const questions: {
    question: string;
    priority: Priority;
    reason: string;
    source: string;
    sourceType: "missing" | "unclear";
    sourceRef: string;
  }[] = missingEntries.map((check) => {
    if (check.id === "deadline" && urgencyTerms.length > 0) {
      const phrases = urgencyTerms.map((u) => `"${u.phrase}"`).join(", ");
      const ref = `Project deadline (${urgencyTerms.map((u) => u.phrase).join(", ")})`;
      return {
        question: `You mentioned ${phrases} — what is the exact target launch date or milestone schedule?`,
        priority: check.priority,
        reason: `Project deadline is unconfirmed because urgency wording (${phrases}) does not specify an exact date.`,
        source: `Missing decision: ${ref}`,
        sourceType: "missing" as const,
        sourceRef: ref,
      };
    }
    return {
      question: check.question,
      priority: check.priority,
      reason: `${check.label} was not explicitly specified in the request.`,
      source: `Missing decision: ${check.label}`,
      sourceType: "missing" as const,
      sourceRef: check.label,
    };
  });

  for (const vague of vagueItemsForQuestions) {
    // Avoid duplicate deadline questions when missing deadline already incorporated the urgency phrase
    if (vague.def.isUrgency && hasMissingDeadline) {
      continue;
    }
    questions.push({
      question: vague.def.questionTemplate(vague.phrase),
      priority: "high",
      reason: `Triggered by "${vague.phrase}" (${vague.def.category}) in: "${vague.sourceQuote}"`,
      source: `Unclear phrase: "${vague.phrase}"`,
      sourceType: "unclear",
      sourceRef: vague.phrase,
    });
  }

  const uniqueQuestions = Array.from(
    new Map(
      questions.map((question) => [question.question.toLowerCase(), question])
    ).values()
  ).sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  return {
    suggestedTitle,
    overview:
      "This draft is based only on information explicitly present in the original request. Missing decisions are not treated as confirmed requirements.",
    requirements,
    missing,
    deliverables,
    questions: uniqueQuestions,
  };
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload. Please send a JSON object with a 'request' string." },
      { status: 400 }
    );
  }

  try {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Request body must be a JSON object." },
        { status: 400 }
      );
    }

    const originalRequest = (body as Record<string, unknown>).request;

    if (typeof originalRequest !== "string") {
      return NextResponse.json(
        { error: "The 'request' field must be a string." },
        { status: 400 }
      );
    }

    if (originalRequest.trim().length < 10) {
      return NextResponse.json(
        { error: "Please enter at least 10 characters." },
        { status: 400 }
      );
    }

    if (originalRequest.length > 12000) {
      return NextResponse.json(
        { error: "Maximum request length is 12,000 characters." },
        { status: 400 }
      );
    }

    const analysis = analyseRequest(originalRequest);

    return NextResponse.json({
      success: true,
      originalRequest,
      analysis,
      engine: "BriefReady Rule-Based Analysis Engine v2",
      aiModelUsed: false,
    });
  } catch (err) {
    console.error("[/api/analyze] Unexpected error:", err);
    return NextResponse.json(
      { error: "Unable to analyse this request. Please try again." },
      { status: 500 }
    );
  }
}
