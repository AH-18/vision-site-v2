import PageHeader from "@/components/PageHeader";
import Card from "@/components/Card";
import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";

export default async function SubmissionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // Await params in Next.js 16+
  const { id } = await params;
  
  // Get the current user's session
  const session = await auth();

  // Fetch the submission
  const submission = session?.user?.id
    ? await prisma.userPost.findFirst({
        where: { id: id, userId: session.user.id },
      })
    : null;

  if (!submission) {
    notFound();
  }

  const getStatusDetails = (status: string) => {
    switch (status) {
      case "approved":
        return {
          icon: "✅",
          title: "Approved",
          color: "text-green-400",
          bgColor: "bg-green-500/10",
          borderColor: "border-green-500/50",
          message: "Great! Your post has been approved and counts toward your level.",
        };
      case "rejected":
        return {
          icon: "❌",
          title: "Rejected",
          color: "text-red-400",
          bgColor: "bg-red-500/10",
          borderColor: "border-red-500/50",
          message: submission.rejectionReason
            ? `Reason: ${submission.rejectionReason}`
            : "Your post did not meet the requirements.",
        };
      case "pending":
      default:
        return {
          icon: "⏳",
          title: "Pending Review",
          color: "text-yellow-400",
          bgColor: "bg-yellow-500/10",
          borderColor: "border-yellow-500/50",
          message: "Your post is being reviewed. This usually takes 24-48 hours.",
        };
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

  const statusDetails = getStatusDetails(submission.status);

  return (
    <div>
      <PageHeader
        title="Submission"
        gradientWord="Details"
        subtitle="View your post status"
      />

      <div className="px-6 pb-6">
        {/* Status Card */}
        <Card
          className={`mb-6 border ${statusDetails.borderColor} ${statusDetails.bgColor}`}
        >
          <div className="flex items-start gap-4">
            <div className="text-4xl">{statusDetails.icon}</div>
            <div className="flex-1">
              <h2 className={`font-display text-2xl ${statusDetails.color}`}>
                {statusDetails.title}
              </h2>
              <p className="mt-2 text-grey-300">{statusDetails.message}</p>
            </div>
          </div>
        </Card>

        {/* Submission Details */}
        <Card className="mb-6">
          <div className="space-y-4">
            <div className="border-b border-grey-700 pb-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-grey-500">
                Platform
              </p>
              <p className="mt-1 font-display text-lg">
                {getPlatformIcon(submission.platform)}{" "}
                {submission.platform.charAt(0).toUpperCase() +
                  submission.platform.slice(1)}
              </p>
            </div>

            <div className="border-b border-grey-700 pb-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-grey-500">
                Posted Date
              </p>
              <p className="mt-1 font-display text-lg">
                {new Date(submission.postedAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>

            {submission.externalPostId && (
              <div className="border-b border-grey-700 pb-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-grey-500">
                  Post ID
                </p>
                <p className="mt-1 font-mono text-sm text-grey-300">
                  {submission.externalPostId}
                </p>
              </div>
            )}

            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-grey-500">
                Submitted
              </p>
              <p className="mt-1 text-sm text-grey-300">
                {new Date(submission.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          </div>
        </Card>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Link
            href="/submissions"
            className="flex-1 rounded-full border-2 border-grey-700 bg-transparent py-3 text-center font-mono text-xs uppercase tracking-[0.2em] text-white transition-all duration-200 hover:border-gold hover:bg-gold/5"
          >
            Back to Submissions
          </Link>
          {submission.status === "rejected" && (
            <Link
              href="/submit-post"
              className="flex-1 rounded-full border-2 border-gold bg-transparent py-3 text-center font-mono text-xs uppercase tracking-[0.2em] text-white transition-all duration-200 hover:bg-gold/10 hover:shadow-[0_0_20px_rgba(225,48,108,0.45)]"
            >
              Submit Again
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
