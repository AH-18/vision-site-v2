"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import Card from "@/components/Card";
import { loadScrapedVideos, type ScrapedVideo } from "@/lib/scrapedVideos";
import { buildShortlist, type ScoredVideo } from "@/lib/scoring";

function formatViews(n: number) {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${Math.round(n / 1000)}K`;
  return `${n}`;
}

const STATUS_LABEL: Record<ScrapedVideo["status"], string> = {
  pending_review: "Pending Review",
  pushed: "Pushed Live",
  rejected: "Rejected",
};

// Shortlist cards are deliberately NOT sorted by score — Stage 2 narrows the
// pool, it doesn't rank it into a leaderboard. Sorting by account keeps the
// score from becoming the thing reviewers chase. See lib/scoring.ts.
function byAccount(a: ScrapedVideo, b: ScrapedVideo) {
  return a.account.localeCompare(b.account);
}

function ScoreBadge({ score }: { score: number }) {
  return (
    <span className="font-mono text-[9px] uppercase tracking-[0.15em] text-grey-500">
      score {score}
    </span>
  );
}

function FlagBadges({ flags }: { flags: string[] }) {
  if (flags.length === 0) return null;
  return (
    <div className="mt-1 flex flex-wrap gap-1.5">
      {flags.map((f) => (
        <span
          key={f}
          className="font-mono text-[9px] uppercase tracking-[0.1em] text-gold/70"
        >
          ⚑ {f}
        </span>
      ))}
    </div>
  );
}

function CandidateCard({ v }: { v: ScoredVideo }) {
  return (
    <Link href={`/admin/review/${v.id}`}>
      <Card className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-gold">
              {v.account}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-grey-500">
              · {formatViews(v.views)} views · {v.scrapedAt}
            </span>
            {v.source === "manual" && (
              <span className="font-mono text-[9px] uppercase tracking-[0.15em] text-gold/70">
                · manual
              </span>
            )}
            <ScoreBadge score={v.score} />
          </div>
          <p className="mt-1.5 truncate text-sm text-grey-200">
            {v.caption || "No caption yet"}
          </p>
          <FlagBadges flags={v.flags} />
        </div>
        <span className="shrink-0 font-mono text-xs uppercase tracking-[0.15em] text-grey-400">
          Review →
        </span>
      </Card>
    </Link>
  );
}

export default function ReviewQueuePage() {
  const [videos, setVideos] = useState<ScrapedVideo[]>([]);
  const [showRest, setShowRest] = useState(false);
  const [shortlistSize, setShortlistSize] = useState(20);

  useEffect(() => {
    setVideos(loadScrapedVideos());
  }, []);

  const { shortlist, restOfPool } = useMemo(
    () => buildShortlist(videos, shortlistSize),
    [videos, shortlistSize]
  );

  const reviewed = videos
    .filter((v) => v.status !== "pending_review")
    .sort((a, b) => (a.scrapedAt < b.scrapedAt ? 1 : -1));

  const totalPending = shortlist.length + restOfPool.length;

  return (
    <div>
      <PageHeader title="Scraped" gradientWord="Queue" subtitle="Scraped + manually added, scored the same way" />

      <div className="space-y-3 px-6 pb-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl">
            Pending{" "}
            <span className="font-mono text-sm text-grey-500">({totalPending})</span>
          </h2>
          <Link
            href="/admin/review"
            className="font-mono text-[10px] uppercase tracking-[0.15em] text-grey-400"
          >
            ← Review Home
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-grey-500">
            Shortlist size
          </span>
          <div className="flex gap-1.5">
            {[10, 20, 30].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setShortlistSize(n)}
                className={`rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.15em] transition-colors ${
                  shortlistSize === n
                    ? "border-gold/60 bg-grey-950/90 text-gold shadow-[0_0_14px_rgba(225,48,108,0.35)]"
                    : "border-grey-700 text-grey-400 hover:border-gold/40"
                }`}
              >
                Top {n}
              </button>
            ))}
          </div>
        </div>

        {totalPending === 0 ? (
          <Card>
            <p className="text-sm text-grey-300">
              Nothing waiting on review. New scrapes land here once the daily n8n → Apify job is
              wired up — for now this list is seeded with mock data.
            </p>
          </Card>
        ) : (
          <>
            {shortlist.length > 0 && (
              <div className="space-y-2">
                <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-grey-400">
                  Shortlist — top {shortlist.length} by Stage-2 score ({shortlist.length})
                </h3>
                <div className="space-y-3">
                  {[...shortlist].sort(byAccount).map((v) => (
                    <CandidateCard key={v.id} v={v} />
                  ))}
                </div>
              </div>
            )}

            {restOfPool.length > 0 && (
              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRest((s) => !s)}
                  className="font-mono text-[10px] uppercase tracking-[0.2em] text-grey-500 underline"
                >
                  {showRest ? "Hide" : "Show"} rest of pool — scored below the shortlist cutoff (
                  {restOfPool.length})
                </button>
                {showRest && (
                  <div className="space-y-3">
                    {[...restOfPool].sort(byAccount).map((v) => (
                      <CandidateCard key={v.id} v={v} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {reviewed.length > 0 && (
        <div className="space-y-3 px-6 pb-6">
          <h2 className="font-display text-xl text-grey-300">Recently Reviewed</h2>
          <div className="space-y-2">
            {reviewed.map((v) => (
              <Card key={v.id} className="flex items-center justify-between gap-4 py-3">
                <div className="min-w-0">
                  <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-grey-500">
                    {v.account} · {formatViews(v.views)} views
                  </span>
                  <p className="mt-1 truncate text-sm text-grey-300">
                    {v.caption || "No caption yet"}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span
                    className={`font-mono text-[10px] uppercase tracking-[0.15em] ${
                      v.status === "pushed" ? "text-gold" : "text-grey-500"
                    }`}
                  >
                    {STATUS_LABEL[v.status]}
                  </span>
                  {v.status === "pushed" && v.pushedTemplateId && (
                    <Link
                      href={`/library/videos/${v.pushedTemplateId}`}
                      className="font-mono text-[10px] uppercase tracking-[0.15em] text-grey-400 underline"
                    >
                      View live
                    </Link>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
