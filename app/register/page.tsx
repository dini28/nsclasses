import Image from "next/image";
import Link from "next/link";
import { PublicChrome } from "@/components/public-chrome";
import { RegisterForm } from "@/components/auth-forms";
import { readDb } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  const site = await readDb((db) => db.site);

  return (
    <PublicChrome>
      <div className="grid min-h-[calc(100dvh-4rem)] lg:grid-cols-2">
        <section className="relative hidden overflow-hidden lg:block">
          <Image
            src="/images/campus-corridor.png"
            alt="Quiet corridor at the academy"
            fill
            priority
            className="object-cover"
            sizes="50vw"
          />
          <div className="absolute inset-0 bg-[linear-gradient(160deg,oklch(0.18_0.03_330/0.72)_0%,oklch(0.18_0.03_330/0.88)_100%)]" aria-hidden />
          <div className="relative flex h-full flex-col justify-end p-10 xl:p-14">
            <p className="text-[clamp(2rem,3vw,2.75rem)] font-semibold leading-[1.05] tracking-tight text-white">
              {site.academyName}
            </p>
            <p className="mt-4 max-w-[30ch] text-base leading-relaxed text-white/78">
              Apply as a student. An admin still places you on a course before the desk fills in.
            </p>
          </div>
        </section>

        <section className="flex items-center bg-bg px-4 py-12 sm:px-8 lg:px-12 xl:px-16">
          <div className="mx-auto w-full max-w-md">
            <p className="text-sm font-medium text-primary lg:hidden">{site.academyName}</p>
            <h1 className="mt-2 text-[clamp(1.75rem,3vw,2.25rem)] font-semibold tracking-tight lg:mt-0">
              Apply as a student
            </h1>
            <p className="mt-2 text-sm text-muted">
              Already on a course?{" "}
              <Link href="/login" className="font-medium text-accent hover:underline">
                Sign in
              </Link>
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              After you apply, your desk stays empty until an admin enrols you. That is intentional.
            </p>
            <div className="mt-8">
              <RegisterForm />
            </div>
          </div>
        </section>
      </div>
    </PublicChrome>
  );
}
