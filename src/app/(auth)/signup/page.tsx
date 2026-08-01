"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Field } from "@/components/ui/Field";

export default function SignupPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        email: form.get("email"),
        password: form.get("password"),
        phone: form.get("phone"),
        company: form.get("company"),
      }),
    });
    const json = await res.json();

    if (!res.ok) {
      setError(json.message || "Could not create your account");
      setLoading(false);
      return;
    }

    router.push("/account");
    router.refresh();
  }

  return (
    <div className="card p-8">
      <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-bold text-navy-900">
        Create your account
      </h1>
      <p className="mt-2 text-sm text-steel-500">
        Get quotes faster and keep every inquiry in one place.
      </p>

      <form onSubmit={onSubmit} className="mt-7 space-y-4">
        <Field label="Full name" name="name" required autoComplete="name" placeholder="Md. Rahim Uddin" />
        <Field label="Email" name="email" type="email" required autoComplete="email" placeholder="you@company.com" />

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Phone" name="phone" type="tel" autoComplete="tel" placeholder="+8801XXXXXXXXX" />
          <Field label="Company" name="company" autoComplete="organization" placeholder="Optional" />
        </div>

        <Field
          label="Password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          placeholder="••••••••"
          hint="At least 8 characters."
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
          {loading ? "Creating account…" : "Create account"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-steel-500">
        Already registered?{" "}
        <Link href="/login" className="font-semibold text-flame-600 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
