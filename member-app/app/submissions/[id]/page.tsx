import Icon, { platformIcon } from "@/components/Icon";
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
          icon: "check" as const,
          title: "Approved",
          color: "text-green-400",
          bgColor: "bg-green-500/10",
          borderColor: "border-green-500/50",
          message: "Great! Your post has been approved and counts toward your level.",
        };
      case "rejected":
        return {
          icon: "x" as const,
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
          icon: "clock" as const,
          title: "Pending Review",
          color: "text-yellow-400",
          bgColor: "bg-yellow-500/10",
          borderColor: "border-yellow-500/50",
          message: "Your post is being reviewed. This usually takes 24-48 hours.",
        };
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
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border ${statusDetails.borderColor} ${statusDetails.bgColor}`}
            >
              <Icon name={statusDetails.icon} size={22} className={statusDetails.color} />
            </span>
            <div className="flex-1">
              <h2 className={`font-display text-lg ${statusDetails.color}`}>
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
              <p className="label text-grey-500">
                Platform
              </p>
              <p className="mt-1 flex items-center gap-2 font-display text-base">
                <Icon name={platformIcon(submission.platform)} />
                {submission.platform.charAt(0).toUpperCase() +
                  submission.platform.slice(1)}
              </p>
            </div>

            <div className="border-b border-grey-700 pb-4">
              <p className="label text-grey-500">
                Posted Date
              </p>
              <p className="mt-1 font-display text-base">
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
                <p className="label text-grey-500">
                  Post ID
                </p>
                <p className="mt-1 text-sm text-grey-300">
                  {submission.externalPostId}
                </p>
              </div>
            )}

            <div>
              <p className="label text-grey-500">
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
            className="btn-secondary flex-1"
          >
            Back to Submissions
          </Link>
          {submission.status === "rejected" && (
            <Link
              href="/submit-post"
              className="btn-primary flex-1"
            >
              Submit Again
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
