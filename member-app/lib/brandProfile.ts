// Single source of truth for the "My Identity" brand questionnaire (lives
// inline on the Profile page). Answers here are reused as contextual,
// sequence-specific suggestions when the user works through a Sequence (Top
// of Funnel, Middle of Funnel, etc.) — each sequence only pulls the subset of
// questions mapped to it below, never all of them at once. Full spec:
// claude/profile-questionnaire.md in the project docs.
//
// Every question is optional — an empty box is fine. getAnswersForSequence()
// below simply skips anything left blank.

export type SequenceId =
  | "first-8-posts"
  | "top-of-funnel"
  | "middle-of-funnel"
  | "bottom-of-funnel"
  | "trial-reels";

export type BrandQuestionId =
  | "brandNiche"
  | "differentiator"
  | "idealFollower"
  | "painPoint"
  | "coreOffer"
  | "result"
  | "proof"
  | "originStory"
  | "beforeAfter"
  | "audienceLanguage"
  | "brandVoice";

export interface BrandQuestion {
  id: BrandQuestionId;
  label: string;
  prompt: string;
  placeholder: string;
  // Optional fill-in-the-blank sentence. Each entry is the static text that
  // comes before one blank, e.g. ["I am", "and I help", "do"] renders
  // "I am [ ] and I help [ ] do [ ]". The answer is still saved as ONE plain
  // string (see joinFillIn / splitFillIn) so sequence suggestions keep working.
  fillIn?: string[];
  // Optional: a different hint for each blank (same order as fillIn).
  fillInPlaceholders?: string[];
  // Optional: put each label above its field instead of beside it (use when
  // the labels are long).
  fillInStacked?: boolean;
  // Optional: ask "do you know this yet?" before showing the answer box.
  allowUnknown?: boolean;
}

export function joinFillIn(lead: string[], values: string[]): string {
  if (values.every((v) => !v.trim())) return "";
  return lead.map((t, i) => `${t} ${values[i] ?? ""}`).join(" ");
}

export function splitFillIn(lead: string[], answer: string): string[] {
  const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(
    "^" + lead.map((t) => `${esc(t)} (.*?)`).join(" ") + "$",
    "s",
  );
  const m = answer.match(re);
  return lead.map((_, i) => (m ? m[i + 1] ?? "" : ""));
}

export const BRAND_QUESTIONS: BrandQuestion[] = [
  {
    id: "brandNiche",
    label: "Brand & Niche",
    prompt: "What is your brand name and what do you do — one sentence?",
    placeholder: "[ write here ]",
    fillIn: ["I am", "and I help", "do"],
  },
  {
    id: "originStory",
    label: "Origin Story",
    prompt: "What's your origin story — how did you get into this?",
    placeholder: "e.g. I burned out in corporate and found freedom building my own audience.",
  },
  {
    id: "beforeAfter",
    label: "Before & After",
    prompt: "What's the moment that changed everything — your \"before vs after\"?",
    placeholder:
      "e.g. Before: posting randomly with no plan. After: fully booked from Instagram alone.",
  },
  {
    id: "idealFollower",
    label: "Ideal Follower",
    prompt: "Describe your ideal follower — age, gender, situation.",
    placeholder: "e.g. Women 28-40, early-stage coaches, overwhelmed by content.",
  },
  {
    id: "painPoint",
    label: "Their Biggest Pain Point",
    prompt: "What is their single biggest pain point that you could help them with?",
    placeholder: "e.g. They want to feel attractive again, but they've lost all confidence in their body.",
  },
  {
    id: "audienceLanguage",
    label: "Audience's Words",
    prompt: "What words or phrases does your audience use most when talking about this topic?",
    placeholder: "e.g. \"burnt out\", \"imposter syndrome\", \"stuck at 500 followers\"",
  },
  {
    id: "differentiator",
    label: "What Makes You Different",
    prompt: "What makes you different from every competitor in your space?",
    placeholder: "[ write here ]",
    fillIn: ["Everyone else", "but I"],
  },
  {
    id: "coreOffer",
    label: "Core Offer",
    prompt: "What is your core offer?",
    placeholder: "e.g. A 12-week 1:1 coaching program.",
  },
  {
    id: "result",
    label: "Result / Transformation",
    prompt: "What specific result or transformation does it deliver to the client?",
    placeholder: "e.g. Lose 10 kg in 3 months and feel confident again.",
  },
  {
    id: "proof",
    label: "Proof",
    prompt: "Do you have testimonials or case studies?",
    placeholder: 'Sarah K. — "I lost 9 kg in 3 months and finally love getting dressed."',
  },
  {
    id: "brandVoice",
    label: "Brand Voice",
    prompt: "What's your personal brand voice — words to use, words to avoid?",
    placeholder: "[ write here ]",
    fillIn: ["Things to say:", "Things to avoid:"],
    fillInPlaceholders: [
      "e.g. direct, no-fluff, punchy",
      "e.g. corporate jargon, \"game-changer\"",
    ],
    fillInStacked: true,
  },
];

// Which questions surface as suggestions inside each Sequence.
export const SEQUENCE_QUESTION_MAP: Record<SequenceId, BrandQuestionId[]> = {
  "first-8-posts": [
    "brandNiche",
    "differentiator",
    "idealFollower",
    "painPoint",
    "result",
    "audienceLanguage",
    "brandVoice",
  ],
  "top-of-funnel": [
    "brandNiche",
    "idealFollower",
    "painPoint",
    "result",
    "beforeAfter",
    "audienceLanguage",
    "brandVoice",
  ],
  "middle-of-funnel": [
    "brandNiche",
    "differentiator",
    "result",
    "proof",
    "originStory",
    "beforeAfter",
    "brandVoice",
  ],
  "bottom-of-funnel": ["brandNiche", "coreOffer", "result", "proof", "brandVoice"],
  "trial-reels": ["brandNiche", "idealFollower", "painPoint", "audienceLanguage", "brandVoice"],
};

export type BrandProfileAnswers = Partial<Record<BrandQuestionId, string>>;

/** The questions (full objects, in order) relevant to one sequence. */
export function getQuestionsForSequence(sequenceId: string): BrandQuestion[] {
  const ids = SEQUENCE_QUESTION_MAP[sequenceId as SequenceId] ?? [];
  return BRAND_QUESTIONS.filter((q) => ids.includes(q.id));
}

/** The user's saved answers, filtered down to just the ones a sequence needs. Blanks are skipped. */
export function getAnswersForSequence(
  sequenceId: string,
  answers: BrandProfileAnswers
): { question: BrandQuestion; answer: string }[] {
  return getQuestionsForSequence(sequenceId)
    .map((question) => ({ question, answer: answers[question.id]?.trim() ?? "" }))
    .filter((entry) => entry.answer.length > 0);
}

// Answers are stored per user in the "BrandProfile" table and read/written
// through /api/profile/brand.

export const BRAND_QUESTION_IDS = BRAND_QUESTIONS.map((q) => q.id);

// Answers saved in this browser before profiles moved to the database. They
// are uploaded once, the first time the user's database profile is empty.
const LEGACY_STORAGE_KEY = "vision_brand_profile";

function readLegacyProfile(): BrandProfileAnswers {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function clearLegacyProfile() {
  try {
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch {
    // localStorage unavailable — nothing to clear.
  }
}

/** The signed-in user's saved answers. Returns {} if none or on error. */
export async function loadBrandProfile(): Promise<BrandProfileAnswers> {
  try {
    const res = await fetch("/api/profile/brand", { cache: "no-store" });
    if (!res.ok) return {};
    const answers = (await res.json()) as BrandProfileAnswers;

    const hasServerAnswers = Object.values(answers).some((v) => v?.trim());
    if (!hasServerAnswers) {
      const legacy = readLegacyProfile();
      if (Object.values(legacy).some((v) => v?.trim())) {
        if (await saveBrandProfile(legacy)) clearLegacyProfile();
        return legacy;
      }
    }
    return answers;
  } catch {
    return {};
  }
}

/** Saves the signed-in user's answers. Resolves to true on success. */
export async function saveBrandProfile(answers: BrandProfileAnswers): Promise<boolean> {
  try {
    const res = await fetch("/api/profile/brand", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(answers),
    });
    return res.ok;
  } catch {
    return false;
  }
}
