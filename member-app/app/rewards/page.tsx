import Icon, { IconBadge } from "@/components/Icon";
import PageHeader from "@/components/PageHeader";
import Card from "@/components/Card";
import ProgressBar from "@/components/ProgressBar";
import Link from "next/link";
import { LEVELS, getLevelProgress } from "@/lib/levels";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export default async function RewardsPage() {
  // Get the current user's session
  const session = await auth();
  
  // Fetch user's actual postsMade from database
  let userPostsMade = 0;
  if (session?.user?.id) {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { postsMade: true },
    });
    userPostsMade = user?.postsMade || 0;
  }

  const { postsMade, currentLevel, nextLevel, percent } = getLevelProgress(userPostsMade);

  return (
    <div>
      <PageHeader title="Your" gradientWord="Rewards" subtitle="Level and progress" />

      <div className="px-6">
        <Card className="mb-6">
          <h2 className="font-display text-lg">How To Win Rewards</h2>
          <div className="mt-3 flex flex-col gap-6 md:flex-row md:items-center">
            <div className="aspect-video w-full max-w-md thumb" />
            <div>
              <p className="font-display text-xl">Post. Level Up. Repeat.</p>
              <ul className="mt-4 space-y-3 text-base text-grey-200">
                <li className="flex items-center gap-3">
                  <IconBadge name="gift" size={36} />
                  Free months
                </li>
                <li className="flex items-center gap-3">
                  <IconBadge name="megaphone" size={36} />
                  Story shoutouts
                </li>
                <li className="flex items-center gap-3">
                  <IconBadge name="users" size={36} />
                  Free community access
                </li>
                <li className="flex items-center gap-3">
                  <IconBadge name="phone" size={36} />
                  1:1 call with Vision
                </li>
              </ul>
            </div>
          </div>
        </Card>

        <Card className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <span className="label text-grey-400">
                {currentLevel ? `Level ${currentLevel.level}` : "Not Started"}
              </span>
              <h2 className="font-display text-xl">
                {currentLevel ? currentLevel.title : "Post To Begin"}
              </h2>
            </div>
            <span className="shrink-0 font-display text-xl insta-gradient-text">
              {postsMade} posts
            </span>
          </div>
          <div className="mt-4">
            <ProgressBar percent={percent} />
          </div>
          {nextLevel && (
            <p className="label mt-2 text-grey-500">
              {nextLevel.postsRequired - postsMade} posts to &quot;{nextLevel.title}&quot;
            </p>
          )}
          <Link
            href="/submit-post"
            className="btn-primary mx-auto mt-4 block w-full max-w-sm"
          >
            Submit Your Post
          </Link>
        </Card>

        {/* My Submissions Section */}
        <div className="mb-6 flex gap-3">
          <Link
            href="/submissions"
            className="btn-secondary flex-1"
          >
            <Icon name="clipboard" />
            My Submissions
          </Link>
        </div>

        <h2 className="mb-3 font-display text-lg">Levels</h2>
        <div className="space-y-3">
          {LEVELS.map((l) => {
            const unlocked = postsMade >= l.postsRequired;
            return (
              <Card
                key={l.level}
                className={`flex items-center gap-4 py-4 ${unlocked ? "" : "opacity-50"}`}
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border font-display text-base ${
                    unlocked
                      ? "border-transparent text-ink insta-gradient-bg"
                      : "border-grey-700 text-grey-500"
                  }`}
                >
                  {l.level}
                </div>
                <div>
                  <p className="text-sm text-grey-100">{l.title}</p>
                  <p className="label text-grey-500">
                    Your first {l.postsRequired} posts
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
