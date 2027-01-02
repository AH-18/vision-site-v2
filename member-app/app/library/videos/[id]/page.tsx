"use client";

import Icon from "@/components/Icon";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import Card from "@/components/Card";
import IdentityQuickView from "@/components/IdentityQuickView";
import type { Template } from "@/lib/templates";

export default function TemplateDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [template, setTemplate] = useState<Template | null | undefined>(undefined);

  useEffect(() => {
    fetch(`/api/templates/${id}`)
      .then((res) => (res.ok ? res.json() : null))
      .then(setTemplate)
      .catch(() => setTemplate(null));
  }, [id]);

  if (template === undefined) return null;

  if (template === null) {
    return (
      <div className="px-6 py-16 text-center">
        <p className="text-sm text-grey-300">Couldn&apos;t find that template.</p>
        <Link href="/library/videos" className="mt-3 inline-block text-sm text-gold underline">
          Back to Videos
        </Link>
      </div>
    );
  }

  return (
    <div>
      <IdentityQuickView />

      {/* Leaves room for the floating My Identity button */}
      <div className="pt-12">
        <PageHeader
          title={template.title}
          subtitle={`${template.format} · ${template.pillar} · ${template.date}`}
        />
      </div>

      <div className="space-y-5 px-6 pb-6">
        {/* Preview */}
        <div className="mx-auto aspect-[9/16] w-full max-w-[220px] thumb" />

        <Card>
          <span className="label text-grey-500">
            Description
          </span>
          <p className="mt-2 text-sm text-grey-200">{template.description}</p>
        </Card>

        <Card>
          <span className="label text-grey-500">
            Composition Guide
          </span>
          <p className="mt-2 text-sm text-grey-200">{template.compositionGuide}</p>
        </Card>

        <Card>
          <span className="label text-grey-500">
            Suggested Audio
          </span>
          <ul className="mt-2 space-y-1.5">
            {template.suggestedAudio.map((audio, i) => (
              <li key={i} className="text-sm text-grey-200">
                <Icon name="music" size={15} className="mr-1.5 align-[-0.15em] text-gold" />
                {audio}
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <span className="label text-grey-500">
            Text On Screen
          </span>
          <p className="field mt-2">
            {template.textOnScreen}
          </p>
        </Card>

        <Card>
          <span className="label text-grey-500">
            Niche Examples
          </span>
          <ul className="mt-2 space-y-1.5">
            {template.nicheExamples.map((example, i) => {
              const isLink = /^https?:\/\//.test(example);
              return (
                <li key={i} className="text-sm text-grey-200">
                  {isLink ? (
                    <a
                      href={example}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gold underline decoration-dotted underline-offset-4 transition-colors hover:text-white"
                    >
                      <Icon name="link" size={15} className="mr-1.5 align-[-0.15em]" />
                      View example reel
                    </a>
                  ) : (
                    <>
                      <Icon name="link" size={15} className="mr-1.5 align-[-0.15em] text-gold" />
                      {example}
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        </Card>

        <Card>
          <span className="label text-grey-500">
            Caption Outline
          </span>
          <div className="mt-2 space-y-3">
            {template.captionVariants.map((caption, i) => (
              <p key={i} className="text-sm text-grey-200">
                {caption}
              </p>
            ))}
          </div>
        </Card>

        <div className="flex gap-3 pt-1">
          <button
            type="button"
            className="btn-secondary flex-1"
          >
            Edit Prompt
          </button>
          <button
            type="button"
            className="btn-primary flex-1"
          >
            Quick Schedule
          </button>
        </div>
      </div>
    </div>
  );
}
