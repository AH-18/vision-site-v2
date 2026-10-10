// Scraped-video inbox for the staff Review GUI.
//
// In production this gets filled by the n8n -> Apify daily job described in
// claude/content-ops-workflow.md (n8n triggers Apify, Apify writes rows here).
// That pipeline isn't wired up yet, so this file seeds a handful of mock
// scraped videos on first load and persists review state (status, which
// account/filter pulled it in) in localStorage — same temporary pattern as
// lib/brandProfile.ts, until a real Postgres-backed scraped_videos table
// exists.
//
// Stage-2 filtering (the shortlist score) lives in lib/scoring.ts and reads
// the performance fields below (accountFollowers, likes, comments, postedAt).
// Manual picks don't carry real performance numbers — a human already
// curated those — so scoring.ts skips them and they go straight to review.

export type ScrapedVideoStatus = "pending_review" | "rejected" | "pushed";

export interface ScrapedVideo {
  id: string;
  account: string; // "@handle" the video was scraped from
  videoUrl: string;
  views: number;
  caption: string;
  audio?: string;
  /** When the reel was actually posted (used for velocity = views/day). Falls back to scrapedAt if unknown. */
  postedAt?: string;
  /** Follower count of the source account at scrape time — needed for the overperformance ratio. */
  accountFollowers?: number;
  likes?: number;
  comments?: number;
  scrapedAt: string;
  status: ScrapedVideoStatus;
  /** Set once this video has been pushed, so the review page can link to the live template. */
  pushedTemplateId?: string;
  /** "scraped" = came in through the n8n/Apify job. "manual" = a team member added it by hand. */
  source: "scraped" | "manual";
}

const STORAGE_KEY = "vision_scraped_videos";

// Mock data standing in for a real Apify pull — same shape n8n would write.
// Two of these (scrape-2 and scrape-4) deliberately share an audio across
// different accounts, to demonstrate the cross-account trend bonus in
// lib/scoring.ts.
const SEED_VIDEOS: ScrapedVideo[] = [
  {
    id: "scrape-1",
    account: "@creator.sarah",
    videoUrl: "https://www.instagram.com/reels/DdSfBtSzIMo/",
    views: 412000,
    caption: "pov: you finally found a routine that actually sticks 🧘",
    audio: "Soft Piano Loop — trending audio",
    postedAt: "2026-10-02",
    accountFollowers: 180000,
    likes: 38000,
    comments: 1200,
    scrapedAt: "2026-10-04",
    status: "pending_review",
    source: "scraped",
  },
  {
    id: "scrape-2",
    account: "@thecontentguy",
    videoUrl: "https://www.instagram.com/reel/placeholder-scrape-2/",
    views: 865000,
    caption: "3 things nobody tells you about starting a newsletter",
    audio: "Upbeat Viral Sound",
    postedAt: "2026-10-03",
    accountFollowers: 900000,
    likes: 52000,
    comments: 900,
    scrapedAt: "2026-10-04",
    status: "pending_review",
    source: "scraped",
  },
  {
    id: "scrape-3",
    account: "@wellness.with.mia",
    videoUrl: "https://www.instagram.com/reel/placeholder-scrape-3/",
    views: 340000,
    caption: "before vs after: 6 months of showing up consistently",
    audio: "Lo-fi Morning",
    postedAt: "2026-10-01",
    accountFollowers: 60000,
    likes: 29000,
    comments: 2100,
    scrapedAt: "2026-10-03",
    status: "pending_review",
    source: "scraped",
  },
  {
    id: "scrape-4",
    account: "@creator.sarah",
    videoUrl: "https://www.instagram.com/reel/placeholder-scrape-4/",
    views: 301000,
    caption: "me explaining my niche to literally anyone who'll listen 😂",
    audio: "Upbeat Viral Sound",
    postedAt: "2026-10-01",
    accountFollowers: 180000,
    likes: 25000,
    comments: 800,
    scrapedAt: "2026-10-03",
    status: "pending_review",
    source: "scraped",
  },
];

function isBrowser() {
  return typeof window !== "undefined";
}

/** Loads the scraped-video inbox, seeding it on first run. */
export function loadScrapedVideos(): ScrapedVideo[] {
  if (!isBrowser()) return SEED_VIDEOS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_VIDEOS));
      return SEED_VIDEOS;
    }
    return JSON.parse(raw) as ScrapedVideo[];
  } catch {
    return SEED_VIDEOS;
  }
}

function saveScrapedVideos(videos: ScrapedVideo[]) {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(videos));
  } catch {
    // localStorage unavailable (private window, etc.) — fail silently, same as brandProfile.ts
  }
}

export function getScrapedVideoById(id: string): ScrapedVideo | undefined {
  return loadScrapedVideos().find((v) => v.id === id);
}

export function updateScrapedVideoStatus(
  id: string,
  status: ScrapedVideoStatus,
  pushedTemplateId?: string
) {
  const videos = loadScrapedVideos().map((v) =>
    v.id === id ? { ...v, status, pushedTemplateId } : v
  );
  saveScrapedVideos(videos);
}

/**
 * Adds a video a team member found and submitted by hand (not from the
 * Apify pull) and drops it into the same pending-review queue, so it goes
 * through the exact same scoring + write-up + checklist + Accept/Reject
 * flow as a scraped one — "manual" only labels where it came from, it
 * does not skip Stage-2 scoring (see lib/scoring.ts). The performance
 * fields are optional because a reviewer may not always have them handy,
 * but leaving them blank means the video scores as lowest-confidence.
 */
export function addManualScrapedVideo(input: {
  account: string;
  videoUrl: string;
  caption?: string;
  audio?: string;
  views?: number;
  accountFollowers?: number;
  likes?: number;
  comments?: number;
  postedAt?: string;
}): ScrapedVideo {
  const video: ScrapedVideo = {
    id: `manual-${Date.now()}`,
    account: input.account,
    videoUrl: input.videoUrl,
    views: input.views ?? 0,
    caption: input.caption ?? "",
    audio: input.audio,
    postedAt: input.postedAt,
    accountFollowers: input.accountFollowers,
    likes: input.likes,
    comments: input.comments,
    scrapedAt: new Date().toISOString().slice(0, 10),
    status: "pending_review",
    source: "manual",
  };
  const videos = [video, ...loadScrapedVideos()];
  saveScrapedVideos(videos);
  return video;
}
