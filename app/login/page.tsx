import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { LoginForm } from "@/components/auth-forms";
import { DemoAccounts } from "@/components/demo-accounts";
import { readDb } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const site = await readDb((db) => db.site);

  return (
    <div className="min-h-[100dvh] w-full grid lg:grid-cols-2 bg-bg">
      {/* Left Visual Branding Panel */}
      <section className="relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between p-10 xl:p-14 bg-surface">
        <Image
          src="/images/hero-study-hall.png"
          alt="Students at work in the study hall"
          fill
          priority
          className="object-cover object-[center_40%]"
          sizes="50vw"
        />
        <div
          className="absolute inset-0 bg-[linear-gradient(160deg,oklch(0.18_0.03_330/0.78)_0%,oklch(0.18_0.03_330/0.92)_100%)]"
          aria-hidden
        />

        {/* Top brand header on hero */}
        <div className="relative z-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-white/90 hover:text-white transition-colors group"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-white/20 text-white font-bold text-sm backdrop-blur-xs font-logo">
              {site.academyName.charAt(0) || "N"}
            </span>
            <span className="font-bold text-2xl tracking-wide font-logo">{site.academyName}</span>
          </Link>
        </div>

        {/* Bottom quotation and ethos */}
        <div className="relative z-10">
          <p className="text-[clamp(2rem,3vw,2.75rem)] font-bold leading-[1.1] tracking-wide text-white font-logo">
            {site.academyName}
          </p>
          <p className="mt-4 max-w-[32ch] text-base leading-relaxed text-white/80">
            One unified portal. The desk that opens is tailored specifically to your role as a student, faculty instructor, or administrator.
          </p>
        </div>
      </section>

      {/* Right Authentication Form Panel */}
      <section className="relative flex flex-col justify-between p-6 sm:p-10 lg:p-12 xl:p-16 overflow-y-auto">
        {/* Top return link */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-muted hover:text-ink transition-colors rounded-md py-1 px-1.5 -ml-1.5"
          >
            <ArrowLeft size={16} />
            <span>Return to Academy</span>
          </Link>

          {/* Mobile academy badge */}
          <Link href="/" className="lg:hidden flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-on-primary font-bold text-xs font-logo">
              {site.academyName.charAt(0) || "N"}
            </span>
            <span className="font-bold text-base text-ink font-logo">{site.academyName}</span>
          </Link>
        </div>

        {/* Center Auth Card */}
        <div className="mx-auto w-full max-w-md my-auto py-8">
          <div>
            <h1 className="text-[clamp(1.75rem,3vw,2.25rem)] font-semibold tracking-tight text-ink">
              Sign in to your desk
            </h1>
            <p className="mt-2 text-sm text-muted">
              New student?{" "}
              <Link href="/register" className="font-medium text-primary hover:underline">
                Apply for admission
              </Link>
            </p>
          </div>

          <div className="mt-8">
            <LoginForm next={next} />
          </div>

          <DemoAccounts />
        </div>

        {/* Subtle footer note */}
        <div className="text-center text-xs text-muted pt-6">
          <span>Protected institutional portal &middot; {site.academyName}</span>
        </div>
      </section>
    </div>
  );
}
