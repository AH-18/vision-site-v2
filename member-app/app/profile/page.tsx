"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import PageHeader from "@/components/PageHeader";
import Card from "@/components/Card";
import { getLevelProgress } from "@/lib/levels";
import {
  BRAND_QUESTIONS,
  joinFillIn,
  splitFillIn,
  type BrandProfileAnswers,
  type BrandQuestionId,
  loadBrandProfile,
  saveBrandProfile,
} from "@/lib/brandProfile";

// Max characters per fill-in blank. Easy to change in one place.
const FILL_IN_MAX_LENGTH = 130;

// Single-answer field that wraps onto new lines and grows downward as the
// person types, instead of scrolling sideways. Enter is blocked and pasted
// line breaks are flattened, so the saved answer stays one sentence.
function FillInField({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  return (
    <textarea
      ref={ref}
      rows={1}
      value={value}
      maxLength={FILL_IN_MAX_LENGTH}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value.replace(/\s*\n\s*/g, " "))}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.preventDefault();
      }}
      className="min-w-0 flex-1 resize-none overflow-hidden border-b border-grey-700 bg-transparent px-1 pb-1 text-sm leading-5 text-grey-100 placeholder:text-grey-300 focus:border-gold/50 focus:outline-none"
    />
  );
}

export default function ProfilePage() {
  const [brand, setBrand] = useState<BrandProfileAnswers>({});
  const [userInfo, setUserInfo] = useState<{ username: string; email: string; postsMade: number } | null>(null);
  // Per-question "do you know this yet?" toggle — only shown for questions
  // flagged allowUnknown. undefined = not chosen yet, true = Yes (show box),
  // false = Not Sure Yet (box hidden, answer stays blank).
  const [knows, setKnows] = useState<Partial<Record<BrandQuestionId, boolean>>>({});

  // Read saved answers on mount — they come from the server via fetch.
  useEffect(() => {
    loadBrandProfile().then((saved) => {
      setBrand(saved);
      const initialKnows: Partial<Record<BrandQuestionId, boolean>> = {};
      BRAND_QUESTIONS.forEach((q) => {
        if (q.allowUnknown && saved[q.id]?.trim()) initialKnows[q.id] = true;
      });
      setKnows(initialKnows);
    });
  }, []);

  // Fetch the signed-in user's real profile data (username, email, posts made).
  useEffect(() => {
    fetch("/api/profile/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setUserInfo(data);
      })
      .catch((err) => console.error("Error loading profile:", err));
  }, []);

  const { currentLevel } = getLevelProgress(userInfo?.postsMade ?? 0);

  function handleAnswerChange(id: BrandQuestionId, value: string) {
    setBrand((prev) => ({ ...prev, [id]: value }));
  }

  function handleKnowsChoice(id: BrandQuestionId, value: boolean) {
    setKnows((prev) => ({ ...prev, [id]: value }));
    if (!value) {
      // "Not Sure Yet" — clear any text so it's skipped by sequence suggestions.
      setBrand((prev) => ({ ...prev, [id]: "" }));
    }
  }

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleSave() {
    setSaving(true);
    setSaved(false);
    const ok = await saveBrandProfile(brand);
    setSaving(false);
    setSaved(ok);
  }

  return (
    <div>
      <PageHeader title="Your Profile" />

      <div className="px-6">
        <Card className="flex items-center gap-4">
          <div className="h-16 w-16 shrink-0 rounded-full border-2 border-gold/50 bg-grey-800" />
          <div>
            <h2 className="font-display text-2xl">{userInfo?.username ?? "—"}</h2>
            <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-grey-400">
              {currentLevel ? `Level ${currentLevel.level} · ${currentLevel.title}` : "Not Started"}
            </span>
          </div>
        </Card>

        <div className="mt-6 space-y-3">
          {[
            { label: "Name", value: userInfo?.username },
            { label: "Instagram Username", value: undefined },
            { label: "Email", value: userInfo?.email },
            { label: "About You", value: undefined },
          ].map((field) => (
            <Card key={field.label} className="py-4">
              <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-grey-500">
                {field.label}
              </span>
              <p className="mt-1 text-sm text-grey-200">{field.value || "—"}</p>
            </Card>
          ))}
        </div>

        {/* My Identity — powers the sequence-specific suggestions */}
        <div className="mt-6">
          <h2 className="font-display text-xl">
            My <span className="insta-gradient-text">Identity</span>
          </h2>
          <p className="mt-1 text-xs text-grey-300">
            This fills in the suggestions you&apos;ll see inside each Sequence — only the
            part that matters for that sequence.
          </p>
        </div>

        <div className="mt-4 space-y-3">
          {BRAND_QUESTIONS.map((q) => {
            const knowsThis = knows[q.id];
            const showBox = !q.allowUnknown || knowsThis === true;

            return (
              <Card key={q.id} className="py-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-grey-500">
                  {q.label}
                </span>
                <p className="mt-1 text-sm text-grey-200">{q.prompt}</p>

                {q.allowUnknown && (
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleKnowsChoice(q.id, true)}
                      className={`flex-1 border py-2 font-mono text-[10px] uppercase tracking-[0.15em] ${
                        knowsThis === true
                          ? "border-gold/60 insta-gradient-text"
                          : "border-grey-700 text-grey-400"
                      }`}
                    >
                      Yes
                    </button>
                    <button
                      type="button"
                      onClick={() => handleKnowsChoice(q.id, false)}
                      className={`flex-1 border py-2 font-mono text-[10px] uppercase tracking-[0.15em] ${
                        knowsThis === false
                          ? "border-gold/60 text-grey-100"
                          : "border-grey-700 text-grey-400"
                      }`}
                    >
                      Not Sure Yet
                    </button>
                  </div>
                )}

                {showBox && q.fillIn && (
                  <div className="mt-3 space-y-3 text-sm text-grey-100">
                    {q.fillIn.map((lead, i) => {
                      const values = splitFillIn(q.fillIn!, brand[q.id] ?? "");
                      return (
                        <label
                          key={lead}
                          className={
                            q.fillInStacked
                              ? "flex flex-col gap-1"
                              : "flex items-start gap-3"
                          }
                        >
                          <span
                            className={`leading-5 ${q.fillInStacked ? "" : "w-24 shrink-0"}`}
                          >
                            {lead}
                          </span>
                          <FillInField
                            value={values[i]}
                            onChange={(v) => {
                              const next = [...values];
                              next[i] = v;
                              handleAnswerChange(q.id, joinFillIn(q.fillIn!, next));
                            }}
                            placeholder={q.fillInPlaceholders?.[i] ?? q.placeholder}
                          />
                        </label>
                      );
                    })}
                  </div>
                )}

                {showBox && !q.fillIn && (
                  <textarea
                    value={brand[q.id] ?? ""}
                    onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                    placeholder={q.placeholder}
                    rows={3}
                    className="mt-3 w-full resize-none border border-grey-700 bg-black/40 p-3 text-sm text-grey-100 placeholder:text-grey-300 focus:border-gold/50 focus:outline-none"
                  />
                )}
              </Card>
            );
          })}
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="mt-6 w-full insta-gradient-bg py-3 font-mono text-xs uppercase tracking-[0.2em] text-white disabled:opacity-60"
        >
          {saving ? "Saving..." : saved ? "Saved" : "Save Changes"}
        </button>
      </div>
    </div>
  );
}
