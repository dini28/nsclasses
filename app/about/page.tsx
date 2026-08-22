import Image from "next/image";
import { PublicChrome } from "@/components/public-chrome";
import { readDb } from "@/lib/store";
import { ButtonLink } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const site = await readDb((db) => db.site);

  return (
    <PublicChrome>
      <section className="relative isolate min-h-[min(72dvh,36rem)] overflow-hidden">
        <Image
          src="/images/faculty-physics.png"
          alt="Physics faculty at a whiteboard"
          fill
          priority
          className="object-cover object-[center_30%]"
          sizes="100vw"
        />
        <div
          className="absolute inset-0 bg-[linear-gradient(105deg,oklch(0.18_0.03_330/0.92)_0%,oklch(0.18_0.03_330/0.7)_48%,oklch(0.18_0.03_330/0.25)_100%)]"
          aria-hidden
        />
        <div className="relative mx-auto flex min-h-[min(72dvh,36rem)] max-w-[1120px] flex-col justify-end px-4 pb-12 pt-24 sm:px-6 sm:pb-16 lg:justify-center">
          <div className="max-w-[34rem]">
            <p className="text-sm font-medium text-white/70">{site.academyName}</p>
            <h1 className="mt-3 text-[clamp(2rem,4.5vw,3.25rem)] font-semibold leading-[1.08] tracking-tight text-white">
              {site.aboutTitle}
            </h1>
            <p className="mt-4 max-w-[40ch] text-base leading-relaxed text-white/78 sm:text-lg">
              Class 12 science, taught in rooms small enough that the person who sets the work still marks it.
            </p>
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-surface">
        <div className="mx-auto grid max-w-[1120px] gap-8 px-4 py-12 sm:px-6 sm:grid-cols-3 sm:gap-0 sm:py-14">
          {[
            { label: "Subjects", value: "4" },
            { label: "Track", value: "Class 12 science" },
            { label: "Place", value: "New Delhi" },
          ].map((item, i) => (
            <div
              key={item.label}
              className={`sm:px-8 ${i > 0 ? "border-t border-line pt-6 sm:border-t-0 sm:border-l sm:pt-0" : "sm:pl-0"}`}
            >
              <p className="text-sm text-muted">{item.label}</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight">{item.value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1120px] px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
        <div className="grid items-start gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <div>
            <h2 className="text-[clamp(1.5rem,2.8vw,2rem)] font-semibold tracking-tight">How the academy runs</h2>
            <p className="mt-5 max-w-[58ch] text-lg leading-relaxed text-muted whitespace-pre-wrap">{site.aboutBody}</p>
          </div>
          <div className="space-y-8 border-t border-line pt-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
            {[
              {
                title: "Four subjects",
                body: "Physics, chemistry, mathematics, and biology. Each has one teacher and a clear weekly rhythm.",
              },
              {
                title: "Batch placement",
                body: "Students join a morning or afternoon batch. The public site explains the courses; enrolment is handled by the academy.",
              },
              {
                title: "One login",
                body: "Students, teachers, and admins share the same sign-in. The desk you see depends on your role.",
              },
            ].map((item) => (
              <div key={item.title}>
                <h3 className="text-lg font-semibold tracking-tight">{item.title}</h3>
                <p className="mt-2 max-w-[34ch] leading-relaxed text-muted">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative isolate overflow-hidden">
        <Image src="/images/campus-corridor.png" alt="" fill className="object-cover" sizes="100vw" />
        <div className="absolute inset-0 bg-[oklch(0.18_0.03_330/0.78)]" aria-hidden />
        <div className="relative mx-auto flex max-w-[1120px] flex-col items-start gap-6 px-4 py-16 sm:px-6 sm:py-20 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-[30rem]">
            <h2 className="text-[clamp(1.5rem,3vw,2rem)] font-semibold tracking-tight text-white">
              See this year&apos;s courses
            </h2>
            <p className="mt-3 text-white/78 leading-relaxed">
              Browse the published courses, or contact us if you need admissions help.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/courses" variant="inverse">
              Courses
            </ButtonLink>
            <ButtonLink href="/contact" variant="on-dark">
              Contact
            </ButtonLink>
          </div>
        </div>
      </section>
    </PublicChrome>
  );
}
