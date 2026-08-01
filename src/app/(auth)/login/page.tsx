"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Field } from "@/components/ui/Field";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const nextUrl = params.get("next");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: form.get("email"),
        password: form.get("password"),
      }),
    });
    const json = await res.json();

    if (!res.ok) {
      setError(json.message || "Could not sign you in");
      setLoading(false);
      return;
    }

    // Middleware re-checks the role, so this is a hint not a security boundary.
    router.push(nextUrl || json.data.redirectTo);
    router.refresh();
  }

  return (
    <div className="card p-8">
      <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-bold text-navy-900">
        Welcome back
      </h1>
      <p className="mt-2 text-sm text-steel-500">
        Sign in to track your inquiries and quotes.
      </p>

      <form onSubmit={onSubmit} className="mt-7 space-y-4">
        <Field
          label="Email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@company.com"
        />
        <Field
          label="Password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          placeholder="••••••••"
        />

        {error && (
          <p className="rounded-lg bg-flame-600/10 px-4 py-3 text-sm text-flame-600">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg flame-gradient px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
        >
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-steel-500">
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="font-semibold text-flame-600 hover:underline">
          Create one
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="card h-96 animate-pulse" />}>
      <LoginForm />
    </Suspense>
  );
}
