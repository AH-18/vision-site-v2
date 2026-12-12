"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import Card from "@/components/Card";
import type { Sequence } from "@/lib/sequences";
import type { Template } from "@/lib/templates";
import {
  type BrandProfileAnswers,
  getAnswersForSequence,
  loadBrandProfile,
} from "@/lib/brandProfile";

export default function SequenceDetailClient({
  sequence,
  templates,
}: {
  sequence: Sequence;
  templates: Template[];
}) {
  const [brand, setBrand] = useState<BrandProfileAnswers>({});

  // Read on mount — the brand profile comes from the server via fetch.
  useEffect(() => {
    loadBrandProfile().then(setBrand);
  }, []);

  const suggestions = getAnswersForSequence(sequence.id, brand);

  return (
    <div>
      <PageHeader title={sequence.title} subtitle={sequence.goal} />

      <div className="px-6">
        <Card className="mb-6">
          <p className="text-sm text-grey-300">{sequence.description}</p>
        </Card>

        {/* Suggestions — pulled from My Identity, scoped to only this sequence */}
        <h2 className="mb-3 font-display text-xl">
          Your <span className="insta-gradient-text">Suggestions</span>
        </h2>

        {suggestions.length > 0 ? (
          <div className="mb-6 space-y-3">
            {suggestions.map(({ question, answer }) => (
              <Card key={question.id} className="py-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-grey-500">
                  {question.label}
                </span>
                <p className="mt-1 text-sm text-grey-200">{answer}</p>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="mb-6">
            <p className="text-sm text-grey-300">
              Fill in your My Identity answers on your Profile to see suggestions tailored to
              this sequence.
            </p>
            <Link
              href="/profile"
              className="mx-auto mt-4 block w-full max-w-sm rounded-full border-2 border-gold bg-transparent py-3 text-center font-mono text-xs uppercase tracking-[0.2em] text-white transition-all duration-200 hover:bg-gold/10 hover:shadow-[0_0_20px_rgba(225,48,108,0.45)] active:scale-95 active:bg-gold/20"
            >
              Go To Profile
            </Link>
          </Card>
        )}

        {/* Templates in this sequence, in the order to post them */}
        <h2 className="mb-3 font-display text-xl">Templates</h2>
        {templates.length > 0 ? (
          <div className="space-y-3">
            {templates.map((t, i) => (
              <Link key={t.id} href={`/library/videos/${t.id}`}>
                <Card className="flex items-center gap-3 py-3">
                  <span className="font-mono text-xs text-grey-500">{i + 1}</span>
                  <div className="aspect-[9/16] w-10 shrink-0 rounded bg-grey-800" />
                  <div>
                    <p className="text-sm text-grey-100">{t.title}</p>
                    <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-grey-500">
                      {t.format} · {t.pillar}
                    </span>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <Card>
            <p className="text-sm text-grey-300">
              No templates have been linked to this sequence yet.
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
