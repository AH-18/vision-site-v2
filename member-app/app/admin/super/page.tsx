"use client";

import Icon from "@/components/Icon";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Admin = {
  id: string;
  username: string;
  email: string;
  isStaff: boolean;
  isSuperAdmin: boolean;
  adminRoles: string[];
  createdAt: string;
};

export default function SuperAdminPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    roles: {
      submissions: false,
      videos: false,
    },
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [adminsLoading, setAdminsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRoles, setEditRoles] = useState<{ submissions: boolean; videos: boolean }>({
    submissions: false,
    videos: false,
  });
  const [rowError, setRowError] = useState<{ id: string; message: string } | null>(null);

  const fetchAdmins = async () => {
    setAdminsLoading(true);
    try {
      const response = await fetch("/api/admin/manage-admins");
      const data = await response.json();
      if (response.ok) {
        setAdmins(data.admins || []);
      }
    } catch (err) {
      console.error("Error fetching admins:", err);
    } finally {
      setAdminsLoading(false);
    }
  };

  // Check if user is super admin
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    if (status === "authenticated") {
      // Verify super admin status via API call
      const checkSuperAdmin = async () => {
        try {
          const response = await fetch("/api/admin/check-super-admin");
          const data = await response.json();
          if (data.isSuperAdmin) {
            setIsSuperAdmin(true);
            fetchAdmins();
          } else {
            router.push("/"); // Redirect if not super admin
          }
        } catch (error) {
          console.error("Error checking super admin status:", error);
          router.push("/");
        } finally {
          setIsLoading(false);
        }
      };
      checkSuperAdmin();
    }
  }, [status, router]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleRoleChange = (role: "submissions" | "videos") => {
    setFormData((prev) => ({
      ...prev,
      roles: {
        ...prev.roles,
        [role]: !prev.roles[role],
      },
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    // Validate that at least one role is selected
    if (!formData.roles.submissions && !formData.roles.videos) {
      setError("Please select at least one role");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/admin/create-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: formData.username,
          email: formData.email,
          password: formData.password,
          roles: Object.keys(formData.roles)
            .filter((key) => formData.roles[key as keyof typeof formData.roles])
            .map((key) => (key === "submissions" ? "SUBMISSIONS" : "VIDEOS")),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to create admin");
        return;
      }

      setMessage(`Admin "${formData.username}" created successfully!`);
      setFormData({
        username: "",
        email: "",
        password: "",
        roles: { submissions: false, videos: false },
      });
      setShowForm(false);
      fetchAdmins();
    } catch (err) {
      setError("Error creating admin. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const startEditing = (admin: Admin) => {
    setEditingId(admin.id);
    setRowError(null);
    setEditRoles({
      submissions: admin.adminRoles.includes("SUBMISSIONS"),
      videos: admin.adminRoles.includes("VIDEOS"),
    });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setRowError(null);
  };

  const saveRoles = async (id: string) => {
    const roles = [
      ...(editRoles.submissions ? ["SUBMISSIONS"] : []),
      ...(editRoles.videos ? ["VIDEOS"] : []),
    ];

    if (roles.length === 0) {
      setRowError({ id, message: "Select at least one role" });
      return;
    }

    try {
      const response = await fetch(`/api/admin/manage-admins/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roles }),
      });
      const data = await response.json();
      if (!response.ok) {
        setRowError({ id, message: data.error || "Failed to update admin" });
        return;
      }
      setEditingId(null);
      setRowError(null);
      fetchAdmins();
    } catch (err) {
      setRowError({ id, message: "Error updating admin" });
      console.error(err);
    }
  };

  const deleteAdmin = async (id: string, username: string) => {
    if (!confirm(`Delete admin "${username}"? This cannot be undone.`)) return;

    try {
      const response = await fetch(`/api/admin/manage-admins/${id}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) {
        setRowError({ id, message: data.error || "Failed to delete admin" });
        return;
      }
      fetchAdmins();
    } catch (err) {
      setRowError({ id, message: "Error deleting admin" });
      console.error(err);
    }
  };

  return (
    <main className="min-h-screen text-grey-100 pt-24 pb-20">
      {isLoading ? (
        <div className="max-w-6xl mx-auto px-6 text-center">
          <p className="text-grey-400">Loading...</p>
        </div>
      ) : !isSuperAdmin ? (
        <div className="max-w-6xl mx-auto px-6 text-center">
          <p className="text-red-400 text-lg font-semibold">Access Denied</p>
          <p className="text-grey-400 mt-2">You don't have permission to access this page.</p>
        </div>
      ) : (
        <div className="max-w-6xl mx-auto px-6">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center justify-between gap-4 mb-2">
            <h1 className="text-2xl font-display">Super Admin</h1>
            <Link
              href="/admin/review"
              className="shrink-0 text-sm text-gold hover:text-gold/80 transition-colors"
            >
              ← Back to Review
            </Link>
          </div>
          <p className="text-grey-400">Manage admin users and their permissions</p>
        </div>

        {/* Create Admin Button */}
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="btn-primary mb-8"
          >
            + Create New Admin
          </button>
        )}

        {/* Create Admin Form */}
        {showForm && (
          <div className="panel p-8 mb-12">
            <h2 className="text-xl font-display mb-6">Create New Admin User</h2>

            {error && (
              <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-2xl">
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            {message && (
              <div className="mb-6 p-4 bg-green-500/10 border border-green-500/30 rounded-2xl">
                <p className="text-green-400 text-sm">{message}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Username */}
              <div>
                <label className="block text-sm font-medium text-grey-300 mb-2">
                  Username
                </label>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleInputChange}
                  placeholder="admin_username"
                  required
                  className="field w-full"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-grey-300 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="admin@vision.com"
                  required
                  className="field w-full"
                />
              </div>

              {/* Temporary Password */}
              <div>
                <label className="block text-sm font-medium text-grey-300 mb-2">
                  Temporary Password
                </label>
                <input
                  type="text"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Generate or enter password"
                  required
                  className="field w-full"
                />
              </div>

              {/* Role Selection */}
              <div>
                <label className="block text-sm font-medium text-grey-300 mb-4">
                  Admin Roles (select one or both)
                </label>
                <div className="space-y-3">
                  <label className="flex items-center gap-3 cursor-pointer p-3 bg-grey-800 border border-grey-700 rounded-2xl hover:border-gold/50 transition-colors">
                    <input
                      type="checkbox"
                      checked={formData.roles.submissions}
                      onChange={() => handleRoleChange("submissions")}
                      className="w-4 h-4 cursor-pointer accent-gold"
                    />
                    <div>
                      <p className="font-medium text-grey-100"><Icon name="clipboard" size={16} className="mr-1.5 align-[-0.15em] text-gold" />User Submissions</p>
                      <p className="text-xs text-grey-400">Review and approve/reject user submissions</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer p-3 bg-grey-800 border border-grey-700 rounded-2xl hover:border-gold/50 transition-colors">
                    <input
                      type="checkbox"
                      checked={formData.roles.videos}
                      onChange={() => handleRoleChange("videos")}
                      className="w-4 h-4 cursor-pointer accent-gold"
                    />
                    <div>
                      <p className="font-medium text-grey-100"><Icon name="film" size={16} className="mr-1.5 align-[-0.15em] text-gold" />Videos Filtration</p>
                      <p className="text-xs text-grey-400">Filter and curate video content</p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Form Buttons */}
              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary flex-1"
                >
                  {loading ? "Creating..." : "Create Admin"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Existing Admins List */}
        <div className="mb-12">
          <h2 className="text-xl font-display mb-6">Existing Admins</h2>

          {adminsLoading ? (
            <p className="text-grey-400">Loading admins...</p>
          ) : admins.length === 0 ? (
            <p className="text-grey-400">No admins created yet.</p>
          ) : (
            <div className="space-y-4">
              {admins.map((admin) => (
                <div
                  key={admin.id}
                  className="panel p-6"
                >
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-grey-100">{admin.username}</p>
                        {admin.isSuperAdmin && (
                          <span className="label uppercase tracking-wide px-2 py-0.5 rounded-full bg-gold/20 text-gold border border-gold/40">
                            Super Admin
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-grey-400">{admin.email}</p>
                    </div>

                    {!admin.isSuperAdmin && editingId !== admin.id && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => startEditing(admin)}
                          className="btn-secondary btn-sm"
                        >
                          Edit Roles
                        </button>
                        <button
                          onClick={() => deleteAdmin(admin.id, admin.username)}
                          className="px-4 py-1.5 text-sm bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-full font-bold transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>

                  {rowError?.id === admin.id && (
                    <p className="mt-3 text-sm text-red-400">{rowError.message}</p>
                  )}

                  {editingId === admin.id ? (
                    <div className="mt-4 space-y-3">
                      <label className="flex items-center gap-3 cursor-pointer p-3 bg-grey-800 border border-grey-700 rounded-2xl hover:border-gold/50 transition-colors">
                        <input
                          type="checkbox"
                          checked={editRoles.submissions}
                          onChange={() =>
                            setEditRoles((prev) => ({ ...prev, submissions: !prev.submissions }))
                          }
                          className="w-4 h-4 cursor-pointer accent-gold"
                        />
                        <p className="font-medium text-grey-100"><Icon name="clipboard" size={16} className="mr-1.5 align-[-0.15em] text-gold" />User Submissions</p>
                      </label>
                      <label className="flex items-center gap-3 cursor-pointer p-3 bg-grey-800 border border-grey-700 rounded-2xl hover:border-gold/50 transition-colors">
                        <input
                          type="checkbox"
                          checked={editRoles.videos}
                          onChange={() =>
                            setEditRoles((prev) => ({ ...prev, videos: !prev.videos }))
                          }
                          className="w-4 h-4 cursor-pointer accent-gold"
                        />
                        <p className="font-medium text-grey-100"><Icon name="film" size={16} className="mr-1.5 align-[-0.15em] text-gold" />Videos Filtration</p>
                      </label>
                      <div className="flex gap-3 pt-2">
                        <button
                          onClick={() => saveRoles(admin.id)}
                          className="btn-primary btn-sm"
                        >
                          Save
                        </button>
                        <button
                          onClick={cancelEditing}
                          className="btn-secondary btn-sm"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3 flex gap-2 flex-wrap">
                      {admin.adminRoles.length === 0 && !admin.isSuperAdmin && (
                        <span className="text-xs text-grey-500">No roles assigned</span>
                      )}
                      {admin.adminRoles.includes("SUBMISSIONS") && (
                        <span className="text-xs px-2 py-1 rounded-full bg-grey-800 border border-grey-700 text-grey-300">
                          <Icon name="clipboard" size={16} className="mr-1.5 align-[-0.15em] text-gold" />Submissions
                        </span>
                      )}
                      {admin.adminRoles.includes("VIDEOS") && (
                        <span className="text-xs px-2 py-1 rounded-full bg-grey-800 border border-grey-700 text-grey-300">
                          <Icon name="film" size={16} className="mr-1.5 align-[-0.15em] text-gold" />Videos
                        </span>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Info Box */}
        <div className="panel p-6">
          <h3 className="text-base font-display mb-3">About Admin Roles</h3>
          <div className="space-y-3 text-sm text-grey-400">
            <p>
              <span className="text-gold font-medium"><Icon name="clipboard" size={16} className="mr-1.5 align-[-0.15em] text-gold" />User Submissions:</span> Admins can review, approve, or reject user post submissions with optional rejection reasons.
            </p>
            <p>
              <span className="text-gold font-medium"><Icon name="film" size={16} className="mr-1.5 align-[-0.15em] text-gold" />Videos Filtration:</span> Admins can filter, curate, and manage video content in the platform library.
            </p>
            <p className="pt-2 text-xs text-grey-500">
              Note: Admins can have one or both roles. All admin accounts must be created by a Super Admin.
            </p>
          </div>
        </div>
        </div>
      )}
    </main>
  );
}
