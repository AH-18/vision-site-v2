import Link from "next/link";
import Card from "@/components/Card";
import PageHeader from "@/components/PageHeader";
import ProgressBar from "@/components/ProgressBar";
import { getLevelProgress } from "@/lib/levels";
import { COURSES } from "@/lib/courses";
import { getSequences, getTrendingTemplates } from "@/lib/content";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

// "Users to watch" has no backing data model yet — still placeholder.
const USERS_TO_WATCH = [
  { id: 1, name: "Creator One", handle: "@creator_one" },
  { id: 2, name: "Creator Two", handle: "@creator_two" },
  { id: 3, name: "Creator Three", handle: "@creator_three" },
];

export default async function HomePage() {
  // Get the current user's session
  const session = await auth();

  const [sequences, viralVideos] = await Promise.all([
    getSequences(),
    getTrendingTemplates(3),
  ]);
  // Placeholder pick — real logic (level/quiz-based) comes later.
  const suggestedSequence = sequences[0];
  
  // Fetch user's actual postsMade from database
  let userPostsMade = 0;
  let isSuperAdmin = false;
  let isStaff = false;
  let adminRoles: string[] = [];
  if (session?.user?.id) {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { postsMade: true, isSuperAdmin: true, isStaff: true, adminRoles: true },
    });
    userPostsMade = user?.postsMade || 0;
    isSuperAdmin = user?.isSuperAdmin || false;
    isStaff = user?.isStaff || false;
    adminRoles = user?.adminRoles || [];
  }

  const canReviewSubmissions = isSuperAdmin || adminRoles.includes("SUBMISSIONS");
  const canReviewVideos = isSuperAdmin || adminRoles.includes("VIDEOS");

  const { postsMade, currentLevel, nextLevel, percent } = getLevelProgress(userPostsMade);

  return (
    <div className="px-6">
      <PageHeader title="Welcome Back," gradientWord="Creator" />

      {/* TEMP: role-gated shortcut to the scraping Review GUI. Remove once
          the Settings/nav gets a real "Staff" entry point. */}
      {canReviewVideos && (
        <Link
          href="/admin/review"
          className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-gold/60 bg-grey-950/90 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.15em] text-gold shadow-[0_0_14px_rgba(225,48,108,0.35)] backdrop-blur transition-colors hover:border-gold hover:shadow-[0_0_20px_rgba(225,48,108,0.5)]"
        >
          ⚙ Admin · Review GUI
        </Link>
      )}

      {/* TEMP: role-gated shortcut to the Submissions review panel. */}
      {canReviewSubmissions && (
        <Link
          href="/admin/submissions"
          className="mb-3 ml-3 inline-flex items-center gap-1.5 rounded-full border border-gold/60 bg-grey-950/90 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.15em] text-gold shadow-[0_0_14px_rgba(225,48,108,0.35)] backdrop-blur transition-colors hover:border-gold hover:shadow-[0_0_20px_rgba(225,48,108,0.5)]"
        >
          📋 Review Submissions
        </Link>
      )}

      {/* TEMP: super-admin-only shortcut to the Super Admin panel. */}
      {isSuperAdmin && (
        <Link
          href="/admin/super"
          className="mb-6 ml-3 inline-flex items-center gap-1.5 rounded-full border border-gold/60 bg-grey-950/90 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.15em] text-gold shadow-[0_0_14px_rgba(225,48,108,0.35)] backdrop-blur transition-colors hover:border-gold hover:shadow-[0_0_20px_rgba(225,48,108,0.5)]"
        >
          👑 Super Admin
        </Link>
      )}

      {/* 1. Track progress — same source as the Rewards page */}
      <Link href="/rewards" className="mb-6 block">
        <Card className="cursor-pointer transition-transform hover:scale-105">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl">Your Progress</h2>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-grey-400">
              {currentLevel ? `Level ${currentLevel.level}` : "Not Started"}
            </span>
          </div>
          <div className="mt-3">
            <ProgressBar percent={percent} />
          </div>
          <p className="mt-2 text-sm text-grey-300">
            {currentLevel ? currentLevel.title : "Post To Begin"}
            {nextLevel && (
              <span className="text-grey-500">
                {" "}
                · {nextLevel.postsRequired - postsMade} posts to &quot;{nextLevel.title}&quot;
              </span>
            )}
          </p>
        </Card>
      </Link>

      {/* 2. This week's highlights */}
      <section className="mb-6">
        <h2 className="mb-3 font-display text-2xl">This Week&apos;s Highlights</h2>
        <Card>
          <p className="text-sm text-grey-300">Highlights placeholder</p>
        </Card>
      </section>

      {/* 3. Suggested sequence, based on level choice */}
      <section className="mb-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-2xl">
            Suggested <span className="insta-gradient-text">Sequence</span>
          </h2>
          <Link
            href="/sequences"
            className="font-mono text-[10px] uppercase tracking-[0.15em] text-grey-400"
          >
            View All
          </Link>
        </div>
        <Link href={`/sequences/${suggestedSequence.id}`}>
          <Card>
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl">{suggestedSequence.title}</h3>
              <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-grey-500">
                {suggestedSequence.goal}
              </span>
            </div>
            <p className="mt-2 text-sm text-grey-300">{suggestedSequence.description}</p>
          </Card>
        </Link>
      </section>

      {/* 4. This week's viral videos */}
      <section className="mb-6">
        <h2 className="mb-3 font-display text-2xl">This Week&apos;s Viral Videos</h2>
        {viralVideos.length > 0 ? (
          <div className="flex gap-3 overflow-x-auto pb-1">
            {viralVideos.map((v) => (
              <Link key={v.id} href={`/library/videos/${v.id}`}>
                <Card className="w-32 shrink-0 p-0 overflow-hidden">
                  <div className="aspect-[9/16] w-full bg-grey-800" />
                  <span className="block px-2 py-2 font-mono text-[10px] uppercase tracking-[0.15em] text-grey-300">
                    {v.title}
                  </span>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <Card>
            <p className="text-sm text-grey-300">No trending videos this week yet.</p>
          </Card>
        )}
      </section>

      {/* 5. Users to watch */}
      <section className="mb-6">
        <h2 className="mb-3 font-display text-2xl">Users To Watch</h2>
        <div className="space-y-3">
          {USERS_TO_WATCH.map((u) => (
            <Card key={u.id} className="flex items-center gap-4 py-3">
              <div className="h-11 w-11 shrink-0 rounded-full border border-gold/40 bg-grey-800" />
              <div>
                <p className="text-sm text-grey-100">{u.name}</p>
                <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-grey-500">
                  {u.handle}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* 6. Courses */}
      <section className="mb-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-2xl">Courses</h2>
          <Link
            href="/courses"
            className="font-mono text-[10px] uppercase tracking-[0.15em] text-grey-400"
          >
            View All
          </Link>
        </div>
        <div className="space-y-3">
          {COURSES.slice(0, 2).map((c) => (
            <Link key={c.id} href={`/courses`}>
              <Card className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-gold/35 bg-gold/5">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="url(#coursesGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="5 3 19 12 5 21 5 3" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-display text-lg">{c.title}</h3>
                  <p className="text-sm text-grey-300">{c.desc}</p>
                </div>
              </Card>
            </Link>
          ))}
        </div>
        <svg width="0" height="0" className="absolute">
          <defs>
            <linearGradient id="coursesGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#833AB4" />
              <stop offset="50%" stopColor="#E1306C" />
              <stop offset="100%" stopColor="#FCAF45" />
            </linearGradient>
          </defs>
        </svg>
      </section>
    </div>
  );
}
