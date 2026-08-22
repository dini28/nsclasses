import Image from "next/image";
import Link from "next/link";
import { PublicChrome } from "@/components/public-chrome";
import { LoginForm } from "@/components/auth-forms";
import { DemoAccounts } from "@/components/demo-accounts";
import { readDb } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const site = await readDb((db) => db.site);

  return (
    <PublicChrome>
      <div className="grid min-h-[calc(100dvh-4rem)] lg:grid-cols-2">
        <section className="relative hidden overflow-hidden lg:block">
          <Image
            src="/images/hero-study-hall.png"
            alt="Students at work in the study hall"
            fill
            priority
            className="object-cover object-[center_40%]"
            sizes="50vw"
          />
          <div className="absolute inset-0 bg-[linear-gradient(160deg,oklch(0.18_0.03_330/0.72)_0%,oklch(0.18_0.03_330/0.88)_100%)]" aria-hidden />
          <div className="relative flex h-full flex-col justify-end p-10 xl:p-14">
            <p className="text-[clamp(2rem,3vw,2.75rem)] font-semibold leading-[1.05] tracking-tight text-white">
              {site.academyName}
            </p>
            <p className="mt-4 max-w-[28ch] text-base leading-relaxed text-white/78">
              One login. The desk that opens depends on whether you study, teach, or run the academy.
            </p>
          </div>
        </section>

        <section className="flex items-center bg-bg px-4 py-12 sm:px-8 lg:px-12 xl:px-16">
          <div className="mx-auto w-full max-w-md">
            <p className="text-sm font-medium text-primary lg:hidden">{site.academyName}</p>
            <h1 className="mt-2 text-[clamp(1.75rem,3vw,2.25rem)] font-semibold tracking-tight lg:mt-0">Sign in</h1>
            <p className="mt-2 text-sm text-muted">
              New student?{" "}
              <Link href="/register" className="font-medium text-accent hover:underline">
                Apply as a student
              </Link>
            </p>

            <div className="mt-8">
              <LoginForm next={next} />
            </div>

            <DemoAccounts />
          </div>
        </section>
      </div>
    </PublicChrome>
  );
}
