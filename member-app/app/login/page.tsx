"use client";

import { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn, useSession } from "next-auth/react";
import Link from "next/link";

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status } = useSession();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  useEffect(() => {
    // If user is already authenticated, redirect to home
    if (status === "authenticated" && session?.user) {
      router.push("/");
    }
  }, [session, status, router]);

  useEffect(() => {
    // Show success message from sign up redirect
    const msg = searchParams.get("message");
    if (msg) setMessage(msg);
  }, [searchParams]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email: formData.email,
        password: formData.password,
        redirect: false,
      });

      if (!result?.ok) {
        setError("Invalid email or password");
        return;
      }

      // Redirect to home
      router.push("/");
    } catch (err) {
      setError("An error occurred. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Show loading state while checking authentication
  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-grey-950">
        <div className="text-centre">
          <p className="text-grey-400">Loading...</p>
        </div>
      </div>
    );
  }

  // Redirect will happen in useEffect, but show loading
  if (status === "authenticated") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-grey-950">
        <div className="text-centre">
          <p className="text-grey-400">Redirecting...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-grey-950">
      <div className="w-full max-w-md px-6">
        <div className="text-center mb-8">
          <h1 className="font-display text-4xl mb-2">Welcome Back</h1>
          <p className="text-grey-400">Sign in to your Vision account</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {message && (
            <div className="bg-green-500/20 border border-green-500 rounded-lg p-4 text-green-200 text-sm">
              {message}
            </div>
          )}

          {error && (
            <div className="bg-red-500/20 border border-red-500 rounded-lg p-4 text-red-200 text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-grey-300 mb-2">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 rounded-lg bg-grey-900 border border-grey-700 text-white placeholder:text-grey-500 focus:outline-none focus:border-gold"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-grey-300 mb-2">
              Password
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 rounded-lg bg-grey-900 border border-grey-700 text-white placeholder:text-grey-500 focus:outline-none focus:border-gold"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gold/90 hover:bg-gold text-grey-950 font-bold py-2 px-4 rounded-lg transition-colors disabled:opacity-50"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <div className="text-center mt-6">
          <p className="text-grey-400">
            Don't have an account?{" "}
            <Link href="/signup" className="text-gold hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
