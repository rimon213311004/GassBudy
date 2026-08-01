import Logo from "@/components/ui/Logo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel — hidden on mobile so the form gets the full viewport */}
      <div className="relative hidden overflow-hidden bg-navy-800 p-12 lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden
          className="absolute -right-32 -top-32 h-[28rem] w-[28rem] rounded-full flame-gradient opacity-30 blur-3xl"
        />
        <div
          aria-hidden
          className="absolute -bottom-40 -left-24 h-[24rem] w-[24rem] rounded-full bg-navy-600 opacity-40 blur-3xl"
        />

        <Logo variant="light" width={190} className="relative z-10" />

        <div className="relative z-10 max-w-md">
          <h2 className="font-[family-name:var(--font-playfair)] text-4xl leading-tight font-bold text-white">
            Powering Possibilities, Energizing Futures
          </h2>
          <p className="mt-4 text-steel-200/80">
            Complete LPG, CNG &amp; SNG gas systems — reticulation, industrial and
            domestic installation, products and consulting across Bangladesh.
          </p>
        </div>

        <p className="relative z-10 text-sm text-steel-200/50">
          © {new Date().getFullYear()} Gas Buddy BD. All rights reserved.
        </p>
      </div>

      <div className="flex items-center justify-center bg-steel-100 px-5 py-12 sm:px-8">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
