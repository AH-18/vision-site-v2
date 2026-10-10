// Stage-2 filtering for the content-ops pipeline (see
// claude/content-ops-workflow.md). Turns a weekly pool of candidates —
// from Apify scraping AND from staff manually adding posts they found —
// into a ranked shortlist of ~15-20, which a human then picks the final 7
// "winners" from in the Review GUI (Stage 3 — never automated).
//
// Formula, agreed via the marketing-council pressure-test session:
//   40%  Overperformance  — view/follower ratio, percentile-ranked within
//                           an account-size bracket (a 20K and a 500K
//                           account can't share one flat bar)
//   35%  Velocity         — views per day since posting, percentile-ranked
//                           within the week's batch (freshest signal —
//                           reflects what the algorithm is pushing *now*)
//   25%  Engagement rate  — (likes+comments)/views, percentile-ranked
//                           within the batch
//   +10  Trend bonus      — same audio shows up on 2+ different accounts
//                           this week (a real trend, not one account's fluke)
//
// Both sources are scored the same way — "manual" only means a staff
// member found and submitted the candidate instead of Apify, not that it
// skips evaluation. The manual-add form (app/admin/review/new) collects
// the same performance numbers (views, followers, likes, comments, posted
// date) so the formula has something to work with either way.
//
// The score only builds the shortlist. It is never shown as a ranked
// leaderboard in the UI and never auto-picks the final 7 — that stays a
// human judgment call (replicability + effort, see content-ops-workflow.md).

import type { ScrapedVideo } from "./scrapedVideos";

export interface ScoredVideo extends ScrapedVideo {
  score: number;
  flags: string[];
}

// Default cutoff when the caller doesn't pick one. The Review Queue UI
// lets staff switch between Top 10 / 20 / 30 — see buildShortlist's
// `shortlistSize` param.
const DEFAULT_SHORTLIST_SIZE = 20;

// Rough follower brackets so a small account's ratio isn't judged against a
// huge one's. Boundaries are a starting point — tune once real outcome data
// exists (see content-ops-workflow.md's open questions).
function followerBracket(followers: number): string {
  if (followers < 50_000) return "small";
  if (followers < 200_000) return "mid";
  if (followers < 1_000_000) return "large";
  return "mega";
}

// Simple keyword check for concepts a member likely can't replicate
// (pets, kids, a rare location/event). Flags for the reviewer — never
// auto-excludes, since a human might disagree.
const UNREPLICABLE_HINTS = [
  "my dog",
  "my cat",
  "my puppy",
  "my baby",
  "my daughter",
  "my son",
  "my kids",
  "giveaway",
  "once in a lifetime",
  "my wedding",
  "my house",
  "beach house",
];

function flagForReplicability(caption: string): string[] {
  const lower = caption.toLowerCase();
  const hit = UNREPLICABLE_HINTS.find((h) => lower.includes(h));
  return hit ? [`May not be replicable — mentions "${hit}"`] : [];
}

function daysSince(dateStr: string, now: Date): number {
  const then = new Date(dateStr).getTime();
  const diffDays = (now.getTime() - then) / (1000 * 60 * 60 * 24);
  return Math.max(1, diffDays); // floor at 1 day so same-day posts don't divide by ~0
}

/** Percentile rank (0-100) of value within values — higher value = higher percentile. */
function percentileRank(value: number, values: number[]): number {
  if (values.length <= 1) return 100;
  const sorted = [...values].sort((a, b) => a - b);
  const below = sorted.filter((v) => v < value).length;
  return (below / (sorted.length - 1)) * 100;
}

/**
 * Scores and ranks the pool of pending candidates (scraped + manual alike)
 * into a shortlist. A video missing performance data (e.g. a manual add
 * where no one filled in follower/view numbers) scores low rather than
 * erroring — it'll land in "rest of pool" with a flag, not disappear.
 */
export function buildShortlist(
  allVideos: ScrapedVideo[],
  shortlistSize: number = DEFAULT_SHORTLIST_SIZE,
  now: Date = new Date()
) {
  const pending = allVideos.filter((v) => v.status === "pending_review");

  // --- raw metrics per video ---
  const withMetrics = pending.map((v) => {
    const followers = v.accountFollowers ?? 0;
    const ratio = followers > 0 ? v.views / followers : 0;
    const velocity = v.views / daysSince(v.postedAt ?? v.scrapedAt, now);
    const engagement = v.views > 0 ? ((v.likes ?? 0) + (v.comments ?? 0)) / v.views : 0;
    return { v, followers, ratio, velocity, engagement };
  });

  // --- trend bonus: same audio on 2+ distinct accounts ---
  const audioToAccounts = new Map<string, Set<string>>();
  for (const { v } of withMetrics) {
    if (!v.audio) continue;
    const key = v.audio.trim().toLowerCase();
    if (!audioToAccounts.has(key)) audioToAccounts.set(key, new Set());
    audioToAccounts.get(key)!.add(v.account);
  }
  const trendingAudio = new Set(
    [...audioToAccounts.entries()].filter(([, accounts]) => accounts.size >= 2).map(([k]) => k)
  );

  // --- percentile ranks, bucketed where it matters ---
  const byBracket = new Map<string, number[]>();
  for (const m of withMetrics) {
    const bracket = followerBracket(m.followers);
    if (!byBracket.has(bracket)) byBracket.set(bracket, []);
    byBracket.get(bracket)!.push(m.ratio);
  }
  const allVelocity = withMetrics.map((m) => m.velocity);
  const allEngagement = withMetrics.map((m) => m.engagement);

  const scored: ScoredVideo[] = withMetrics.map((m) => {
    const bracketRatios = byBracket.get(followerBracket(m.followers))!;
    const ratioPct = percentileRank(m.ratio, bracketRatios);
    const velocityPct = percentileRank(m.velocity, allVelocity);
    const engagementPct = percentileRank(m.engagement, allEngagement);

    const audioKey = m.v.audio?.trim().toLowerCase();
    const trendBonus = audioKey && trendingAudio.has(audioKey) ? 10 : 0;

    const score = Math.min(
      100,
      ratioPct * 0.4 + velocityPct * 0.35 + engagementPct * 0.25 + trendBonus
    );

    const flags = flagForReplicability(m.v.caption);
    if (trendBonus > 0) flags.push("Trending — same audio on multiple accounts this week");
    if (m.followers === 0) flags.push("No performance data entered — scored as lowest-confidence");

    return { ...m.v, score: Math.round(score), flags };
  });

  scored.sort((a, b) => b.score - a.score);

  return {
    shortlist: scored.slice(0, shortlistSize),
    restOfPool: scored.slice(shortlistSize),
  };
}
