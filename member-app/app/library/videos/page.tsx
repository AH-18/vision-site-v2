"use client";

import { useState } from "react";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import FilterChip from "@/components/FilterChip";
import Card from "@/components/Card";
import { useEffect } from "react";
import { TEMPLATE_FORMATS, TEMPLATE_STYLES, type Template } from "@/lib/templates";

const TYPE_FILTERS = [{ value: "All", label: "All" }, ...TEMPLATE_FORMATS];
const STYLE_FILTERS = ["All", ...TEMPLATE_STYLES];

export default function LibraryVideosPage() {
  const [type, setType] = useState<string>("All");
  const [style, setStyle] = useState<string>("All");
  const [showMore, setShowMore] = useState(false);
  const [templates, setTemplates] = useState<Template[]>([]);

  useEffect(() => {
    fetch("/api/templates")
      .then((res) => (res.ok ? res.json() : []))
      .then(setTemplates)
      .catch(() => setTemplates([]));
  }, []);

  const filtered = templates.filter(
    (t) => (type === "All" || t.format === type) && (style === "All" || t.pillar === style)
  );

  return (
    <div>
      <PageHeader title="Content" gradientWord="Library" />

      <div className="space-y-4 px-6">
        <div>
          <span className="mb-2 block font-mono text-sm font-bold uppercase tracking-[0.2em] text-white">
            Type
          </span>
          <div className="flex flex-wrap gap-2">
            {TYPE_FILTERS.map((f) => (
              <FilterChip
                key={f.value}
                label={f.label}
                active={type === f.value}
                onClick={() => setType(f.value)}
              />
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowMore((v) => !v)}
          aria-expanded={showMore}
          className="text-glow flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.15em]"
        >
          {showMore ? "Fewer filters" : "More filters"}
          {!showMore && style !== "All" && (
            <span className="rounded-full px-2 py-0.5 text-white insta-gradient-bg">{style}</span>
          )}
          <span aria-hidden className={`transition-transform ${showMore ? "rotate-180" : ""}`}>
            ▾
          </span>
        </button>

        {showMore && (
          <div>
            <span className="mb-2 block font-mono text-sm font-bold uppercase tracking-[0.2em] text-white">
              Style
            </span>
            <div className="flex flex-wrap gap-2">
              {STYLE_FILTERS.map((f) => (
                <FilterChip key={f} label={f} active={style === f} onClick={() => setStyle(f)} />
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 px-6">
        <div className="mx-auto grid max-w-2xl grid-cols-4 gap-3">
          {filtered.map((t) => (
            <Link key={t.id} href={`/library/videos/${t.id}`}>
              <Card className="flex flex-col gap-1.5 p-2">
                <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-gold">
                  {t.format}
                </span>
                <div className="aspect-[9/16] w-full rounded bg-grey-800" />
                <span className="font-display text-sm leading-tight">{t.title}</span>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
