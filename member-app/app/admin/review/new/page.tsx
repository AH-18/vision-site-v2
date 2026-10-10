"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import Card from "@/components/Card";
import { addManualScrapedVideo } from "@/lib/scrapedVideos";

function toNumberOrUndefined(s: string): number | undefined {
  const n = Number(s.replace(/,/g, "").trim());
  return s.trim() === "" || Number.isNaN(n) ? undefined : n;
}

export default function AddManualVideoPage() {
  const router = useRouter();
  const [account, setAccount] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [audio, setAudio] = useState("");
  const [views, setViews] = useState("");
  const [accountFollowers, setAccountFollowers] = useState("");
  const [likes, setLikes] = useState("");
  const [comments, setComments] = useState("");
  const [postedAt, setPostedAt] = useState("");

  const canContinue = account.trim() && videoUrl.trim();

  function handleContinue() {
    if (!canContinue) return;
    const video = addManualScrapedVideo({
      account: account.trim().startsWith("@") ? account.trim() : `@${account.trim()}`,
      videoUrl: videoUrl.trim(),
      caption: caption.trim() || undefined,
      audio: audio.trim() || undefined,
      views: toNumberOrUndefined(views),
      accountFollowers: toNumberOrUndefined(accountFollowers),
      likes: toNumberOrUndefined(likes),
      comments: toNumberOrUndefined(comments),
      postedAt: postedAt || undefined,
    });
    router.push(`/admin/review/${video.id}`);
  }

  return (
    <div>
      <PageHeader
        title="Add"
        gradientWord="Manually"
        subtitle="For a video your team found, not the scraper"
      />

      <div className="space-y-5 px-6 pb-6">
        <Card>
          <p className="text-sm text-grey-300">
            Drop in what you can find on the post — it still runs through the same Stage-2
            scoring as a scraped video (view/follower ratio, velocity, engagement), so fill in
            as many of the performance fields as you can. Leave any blank and it&apos;ll just
            score as lowest-confidence rather than block you. The rest of the template write-up
            (description, composition guide, captions, etc.) comes on the next page, same as any
            scraped video.
          </p>
        </Card>

        <Card>
          <div className="space-y-4">
            <label className="block text-xs text-grey-400">
              Creator / Account
              <input
                type="text"
                value={account}
                onChange={(e) => setAccount(e.target.value)}
                placeholder="@creator.handle"
                className="mt-1 w-full border border-grey-700 bg-black/40 p-2 font-mono text-sm text-grey-100"
              />
            </label>

            <label className="block text-xs text-grey-400">
              Video Link
              <input
                type="text"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://www.instagram.com/reel/..."
                className="mt-1 w-full border border-grey-700 bg-black/40 p-2 font-mono text-sm text-grey-100"
              />
            </label>

            <label className="block text-xs text-grey-400">
              Caption (optional)
              <input
                type="text"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Copy the post's caption"
                className="mt-1 w-full border border-grey-700 bg-black/40 p-2 text-sm text-grey-100"
              />
            </label>

            <label className="block text-xs text-grey-400">
              Audio (optional)
              <input
                type="text"
                value={audio}
                onChange={(e) => setAudio(e.target.value)}
                placeholder="Audio/sound name, if shown"
                className="mt-1 w-full border border-grey-700 bg-black/40 p-2 font-mono text-sm text-grey-100"
              />
            </label>
          </div>
        </Card>

        <Card>
          <span className="mb-3 block font-mono text-[10px] uppercase tracking-[0.15em] text-grey-500">
            Performance Numbers — used for Stage-2 scoring
          </span>
          <div className="space-y-4">
            <div className="flex gap-3">
              <label className="flex-1 text-xs text-grey-400">
                Views
                <input
                  type="text"
                  inputMode="numeric"
                  value={views}
                  onChange={(e) => setViews(e.target.value)}
                  placeholder="e.g. 340000"
                  className="mt-1 w-full border border-grey-700 bg-black/40 p-2 font-mono text-sm text-grey-100"
                />
              </label>
              <label className="flex-1 text-xs text-grey-400">
                Account Followers
                <input
                  type="text"
                  inputMode="numeric"
                  value={accountFollowers}
                  onChange={(e) => setAccountFollowers(e.target.value)}
                  placeholder="e.g. 60000"
                  className="mt-1 w-full border border-grey-700 bg-black/40 p-2 font-mono text-sm text-grey-100"
                />
              </label>
            </div>

            <div className="flex gap-3">
              <label className="flex-1 text-xs text-grey-400">
                Likes
                <input
                  type="text"
                  inputMode="numeric"
                  value={likes}
                  onChange={(e) => setLikes(e.target.value)}
                  className="mt-1 w-full border border-grey-700 bg-black/40 p-2 font-mono text-sm text-grey-100"
                />
              </label>
              <label className="flex-1 text-xs text-grey-400">
                Comments
                <input
                  type="text"
                  inputMode="numeric"
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  className="mt-1 w-full border border-grey-700 bg-black/40 p-2 font-mono text-sm text-grey-100"
                />
              </label>
            </div>

            <label className="block text-xs text-grey-400">
              Date Posted
              <input
                type="date"
                value={postedAt}
                onChange={(e) => setPostedAt(e.target.value)}
                className="mt-1 w-full border border-grey-700 bg-black/40 p-2 font-mono text-sm text-grey-100"
              />
            </label>
          </div>
        </Card>

        <div className="flex gap-3 pt-1">
          <Link
            href="/admin/review"
            className="flex-1 border border-grey-700 py-3 text-center font-mono text-xs uppercase tracking-[0.2em] text-grey-200 transition-colors hover:border-gold/50"
          >
            Cancel
          </Link>
          <button
            type="button"
            onClick={handleContinue}
            disabled={!canContinue}
            className="flex-1 rounded-full border border-gold/60 bg-grey-950/90 py-3 font-mono text-xs uppercase tracking-[0.2em] text-gold shadow-[0_0_14px_rgba(225,48,108,0.35)] backdrop-blur transition-colors hover:border-gold hover:shadow-[0_0_20px_rgba(225,48,108,0.5)] disabled:cursor-not-allowed"
          >
            Continue →
          </button>
        </div>
      </div>
    </div>
  );
}
