import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-navy-900 px-6 text-center">
      <p className="font-[family-name:var(--font-playfair)] text-7xl font-bold text-flame-400">
        404
      </p>
      <h1 className="mt-4 text-2xl font-semibold text-white">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-white/60">
        The page you are looking for has been moved or no longer exists.
      </p>
      <Link
        href="/"
        className="mt-8 rounded-full bg-flame-500 px-7 py-3 text-sm font-semibold text-white transition hover:bg-flame-600"
      >
        Back to home
      </Link>
    </main>
  );
}
