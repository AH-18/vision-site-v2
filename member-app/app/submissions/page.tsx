import PageHeader from "@/components/PageHeader";
import Card from "@/components/Card";
import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export default async function SubmissionsPage() {
  // Get the current user's session
  const session = await auth();

  // Fetch user's submissions
  const submissions = session?.user?.id
    ? await prisma.userPost.findMany({
        where: { userId: session.user.id },
        orderBy: { postedAt: "desc" },
      })
    : [];

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-green-500/20 text-green-400 border-green-500/50";
      case "rejected":
        return "bg-red-500/20 text-red-400 border-red-500/50";
      case "pending":
      default:
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/50";
    }
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform?.toLowerCase()) {
      case "instagram":
        return "📸";
      case "tiktok":
        return "🎵";
      case "youtube":
        return "▶️";
      default:
        return "📱";
    }
  };

  return (
    <div>
      <PageHeader
        title="My"
        gradientWord="Submissions"
        subtitle="Track your post submissions"
      />

      <div className="px-6">
        {submissions.length === 0 ? (
          <Card className="py-12 text-center">
            <p className="text-grey-400">No submissions yet</p>
            <Link
              href="/submit-post"
              className="mt-4 inline-block rounded-full border-2 border-gold bg-transparent px-6 py-2 font-mono text-xs uppercase tracking-[0.2em] text-white transition-all duration-200 hover:bg-gold/10 hover:shadow-[0_0_20px_rgba(225,48,108,0.45)]"
            >
              Submit Your First Post
            </Link>
          </Card>
        ) : (
          <div className="space-y-3 pb-6">
            {submissions.map((submission) => (
              <Link key={submission.id} href={`/submissions/${submission.id}`}>
                <Card className="cursor-pointer transition-all hover:border-gold/50 hover:shadow-[0_0_20px_rgba(225,48,108,0.2)]">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex flex-1 items-center gap-4">
                      <div className="text-3xl">
                        {getPlatformIcon(submission.platform)}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-display text-lg">
                          {submission.platform.charAt(0).toUpperCase() +
                            submission.platform.slice(1)}{" "}
                          Post
                        </h3>
                        <p className="text-sm text-grey-400">
                          {new Date(submission.postedAt).toLocaleDateString(
                            "en-US",
                            {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            }
                          )}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span
                        className={`rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.15em] ${getStatusBadgeColor(
                          submission.status
                        )}`}
                      >
                        {submission.status}
                      </span>
                      {submission.externalPostId && (
                        <span className="text-[10px] text-grey-500">
                          ID: {submission.externalPostId.slice(0, 8)}...
                        </span>
                      )}
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
