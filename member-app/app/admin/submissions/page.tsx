"use client";

import Icon, { platformIcon } from "@/components/Icon";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Submission = {
  id: string;
  platform: string;
  externalPostId: string | null;
  status: string;
  rejectionReason: string | null;
  postedAt: string;
  user: { id: string; username: string; email: string };
};

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  approved: "bg-green-500/20 text-green-400 border-green-500/30",
  rejected: "bg-red-500/20 text-red-400 border-red-500/30",
};

export default function AdminSubmissionsPage() {
  const router = useRouter();
  const { status } = useSession();
  const [hasAccess, setHasAccess] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [filter, setFilter] = useState<"pending" | "approved" | "rejected" | "all">("pending");
  const [listLoading, setListLoading] = useState(true);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [rowError, setRowError] = useState<{ id: string; message: string } | null>(null);
  const [actingId, setActingId] = useState<string | null>(null);

  const fetchSubmissions = async (status: string) => {
    setListLoading(true);
    try {
      const query = status === "all" ? "" : `?status=${status}`;
      const response = await fetch(`/api/admin/submissions${query}`);
      const data = await response.json();
      if (response.ok) {
        setSubmissions(data.submissions || []);
      }
    } catch (err) {
      console.error("Error fetching submissions:", err);
    } finally {
      setListLoading(false);
    }
  };

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    if (status === "authenticated") {
      const checkAccess = async () => {
        try {
          const response = await fetch("/api/admin/my-access");
          const data = await response.json();
          const canReview = data.isSuperAdmin || data.adminRoles?.includes("SUBMISSIONS");
          if (canReview) {
            setHasAccess(true);
            fetchSubmissions(filter);
          } else {
            router.push("/");
          }
        } catch (err) {
          console.error("Error checking access:", err);
          router.push("/");
        } finally {
          setIsLoading(false);
        }
      };
      checkAccess();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, router]);

  useEffect(() => {
    if (hasAccess) {
      fetchSubmissions(filter);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, hasAccess]);

  const approve = async (id: string) => {
    setActingId(id);
    setRowError(null);
    try {
      const response = await fetch(`/api/admin/submissions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "approved" }),
      });
      const data = await response.json();
      if (!response.ok) {
        setRowError({ id, message: data.error || "Failed to approve submission" });
        return;
      }
      fetchSubmissions(filter);
    } catch (err) {
      setRowError({ id, message: "Error approving submission" });
      console.error(err);
    } finally {
      setActingId(null);
    }
  };

  const startRejecting = (id: string) => {
    setRejectingId(id);
    setRejectionReason("");
    setRowError(null);
  };

  const confirmReject = async (id: string) => {
    setActingId(id);
    setRowError(null);
    try {
      const response = await fetch(`/api/admin/submissions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "rejected", rejectionReason }),
      });
      const data = await response.json();
      if (!response.ok) {
        setRowError({ id, message: data.error || "Failed to reject submission" });
        return;
      }
      setRejectingId(null);
      fetchSubmissions(filter);
    } catch (err) {
      setRowError({ id, message: "Error rejecting submission" });
      console.error(err);
    } finally {
      setActingId(null);
    }
  };

  return (
    <main className="min-h-screen text-grey-100 pt-24 pb-20">
      {isLoading ? (
        <div className="max-w-6xl mx-auto px-6 text-center">
          <p className="text-grey-400">Loading...</p>
        </div>
      ) : !hasAccess ? (
        <div className="max-w-6xl mx-auto px-6 text-center">
          <p className="text-red-400 text-lg font-semibold">Access Denied</p>
          <p className="text-grey-400 mt-2">You don't have permission to access this page.</p>
        </div>
      ) : (
        <div className="max-w-6xl mx-auto px-6">
          <div className="mb-8">
            <div className="flex items-center justify-between gap-4 mb-2">
              <h1 className="text-2xl font-display">Review Submissions</h1>
              <Link href="/" className="shrink-0 text-sm text-gold hover:text-gold/80 transition-colors">
                ← Back Home
              </Link>
            </div>
            <p className="text-grey-400">Approve or reject member post submissions</p>
          </div>

          {/* Filter tabs */}
          <div className="mb-6 flex flex-wrap gap-2">
            {(["pending", "approved", "rejected", "all"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 text-sm rounded-full border transition-colors capitalize ${
                  filter === f
                    ? "border-transparent font-bold text-ink insta-gradient-bg"
                    : "bg-grey-900 text-grey-300 border-grey-700 hover:border-gold/50"
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          {listLoading ? (
            <p className="text-grey-400">Loading submissions...</p>
          ) : submissions.length === 0 ? (
            <p className="text-grey-400">No {filter !== "all" ? filter : ""} submissions.</p>
          ) : (
            <div className="space-y-4">
              {submissions.map((s) => (
                <div key={s.id} className="panel p-6">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Icon name={platformIcon(s.platform)} />
                        <p className="font-semibold text-grey-100">{s.user.username}</p>
                        <span className="text-xs text-grey-500">{s.user.email}</span>
                      </div>
                      {s.externalPostId && (
                        <a
                          href={s.externalPostId}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-gold hover:underline break-all"
                        >
                          {s.externalPostId}
                        </a>
                      )}
                      <p className="text-xs text-grey-500 mt-1">
                        Posted {new Date(s.postedAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                    </div>

                    <span
                      className={`text-xs px-3 py-1 rounded-full border capitalize ${STATUS_STYLES[s.status]}`}
                    >
                      {s.status}
                    </span>
                  </div>

                  {s.status === "rejected" && s.rejectionReason && (
                    <p className="mt-3 text-sm text-red-400">Reason: {s.rejectionReason}</p>
                  )}

                  {rowError?.id === s.id && (
                    <p className="mt-3 text-sm text-red-400">{rowError.message}</p>
                  )}

                  {s.status === "pending" && (
                    <div className="mt-4">
                      {rejectingId === s.id ? (
                        <div className="space-y-3">
                          <input
                            type="text"
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            placeholder="Reason for rejection (optional)"
                            className="field w-full"
                          />
                          <div className="flex gap-3">
                            <button
                              onClick={() => confirmReject(s.id)}
                              disabled={actingId === s.id}
                              className="px-4 py-2 text-sm bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 rounded-full font-bold transition-colors disabled:opacity-50"
                            >
                              {actingId === s.id ? "Rejecting..." : "Confirm Reject"}
                            </button>
                            <button
                              onClick={() => setRejectingId(null)}
                              className="btn-secondary btn-sm"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex gap-3">
                          <button
                            onClick={() => approve(s.id)}
                            disabled={actingId === s.id}
                            className="px-4 py-2 text-sm bg-green-500/20 hover:bg-green-500/30 text-green-400 border border-green-500/30 rounded-full font-bold transition-colors disabled:opacity-50"
                          >
                            {actingId === s.id ? "Approving..." : (
                              <>
                                <Icon name="check" size={15} className="mr-1.5 align-[-0.15em]" />
                                Approve
                              </>
                            )}
                          </button>
                          <button
                            onClick={() => startRejecting(s.id)}
                            className="px-4 py-2 text-sm bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-full font-bold transition-colors"
                          >
                            <Icon name="x" size={15} className="mr-1.5 align-[-0.15em]" />
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </main>
  );
}
