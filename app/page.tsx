import Image from "next/image";
import Link from "next/link";
import { PublicChrome } from "@/components/public-chrome";
import { readDb } from "@/lib/store";
import { ButtonLink, EmptyState } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { site, courses, settings } = await readDb((db) => ({
    site: db.site,
    courses: db.courses.filter((c) => c.published),
    settings: db.settings,
  }));

  const [featured, ...rest] = courses;

  return (
    <PublicChrome>
      <section className="relative isolate min-h-[min(100dvh,52rem)] overflow-hidden">
        <Image
          src="/images/hero-study-hall.png"
          alt="Students working at a long table in late afternoon light"
          fill
          priority
          className="object-cover object-[center_40%]"
          sizes="100vw"
        />
        <div
          className="absolute inset-0 bg-[linear-gradient(105deg,oklch(0.18_0.03_330/0.92)_0%,oklch(0.18_0.03_330/0.72)_42%,oklch(0.18_0.03_330/0.28)_72%,oklch(0.18_0.03_330/0.12)_100%)]"
          aria-hidden
        />
        <div className="relative mx-auto flex min-h-[min(100dvh,52rem)] max-w-[1120px] flex-col justify-end px-4 pb-14 pt-24 sm:px-6 sm:pb-16 lg:justify-center lg:pb-20 lg:pt-20">
          <div className="max-w-[34rem]">
            <p className="text-[clamp(2.25rem,5vw,3.5rem)] font-semibold leading-[1.05] tracking-tight text-white">
              {site.heroEyebrow || site.academyName}
            </p>
            <h1 className="mt-5 text-[clamp(1.5rem,3.2vw,2.125rem)] font-semibold leading-[1.2] tracking-tight text-white/95">
              {site.heroTitle}
            </h1>
            <p className="mt-4 max-w-[36ch] text-base leading-relaxed text-white/78 sm:text-lg">
              {site.heroBody}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/register" variant="inverse">
                Apply as a student
              </ButtonLink>
              <ButtonLink href="/login" variant="on-dark">
                Sign in
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-surface">
        <div className="mx-auto grid max-w-[1120px] gap-10 px-4 py-14 sm:px-6 md:grid-cols-3 md:gap-0 md:py-16">
          {[
            {
              role: "Students",
              copy: "See what is due, open notes, sit quizzes, and track attendance from one desk.",
            },
            {
              role: "Teachers",
              copy: "Publish work, mark submissions, run attendance, and post to your own courses.",
            },
            {
              role: "Admins",
              copy: "Own users, courses, schedules, announcements, and the academy calendar.",
            },
          ].map((item, i) => (
            <div
              key={item.role}
              className={`md:px-8 ${i > 0 ? "border-t border-line pt-8 md:border-t-0 md:border-l md:pt-0" : "md:pl-0"} ${i === 2 ? "md:pr-0" : ""}`}
            >
              <p className="text-sm font-medium text-primary">{item.role}</p>
              <p className="mt-3 max-w-[28ch] text-[1.0625rem] leading-relaxed text-ink">{item.copy}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1120px] px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
        <div className="max-w-[40rem]">
          <h2 className="text-[clamp(1.75rem,3vw,2.25rem)] font-semibold tracking-tight">{settings.brandTagline}</h2>
          <p className="mt-4 text-lg leading-relaxed text-muted">
            Due work, notes from the last class, and the next quiz sit together. Teachers mark the work they set. Admins see the academy, not a spreadsheet export.
          </p>
          <p className="mt-3 text-lg leading-relaxed text-muted">
            Three roles, one login. After sign-in you land on the desk that matches your job.
          </p>
        </div>

        <div className="mt-14 grid items-center gap-8 lg:mt-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div className="relative aspect-[5/4] overflow-hidden rounded-[10px] sm:aspect-[4/3]">
            <Image
              src="/images/faculty-physics.png"
              alt="Faculty at a whiteboard during a physics session"
              fill
              className="object-cover"
              sizes="(min-width: 1024px) 560px, 100vw"
            />
            <span className="pointer-events-none absolute inset-0 outline outline-1 outline-black/10" aria-hidden />
          </div>
          <div>
            <h3 className="text-2xl font-semibold tracking-tight">{site.aboutTitle}</h3>
            <p className="mt-4 max-w-[42ch] leading-relaxed text-muted">{site.aboutBody}</p>
            <Link href="/about" className="mt-6 inline-flex text-sm font-medium text-accent hover:underline">
              About the academy
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-bg">
        <div className="mx-auto max-w-[1120px] px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="text-[clamp(1.75rem,3vw,2.25rem)] font-semibold tracking-tight">This year&apos;s courses</h2>
            <Link href="/courses" className="text-sm font-medium text-accent hover:underline">
              View all courses
            </Link>
          </div>

          {!featured ? (
            <div className="mt-10">
              <EmptyState
                title="No courses published yet"
                body="When the academy publishes this year’s courses, they will appear here. Apply or contact us in the meantime."
                action={
                  <>
                    <ButtonLink href="/register">Apply</ButtonLink>
                    <ButtonLink href="/contact" variant="secondary">
                      Contact
                    </ButtonLink>
                  </>
                }
              />
            </div>
          ) : (
            <>
              <Link
                href={`/courses/${featured.slug}`}
                className="group mt-10 grid overflow-hidden rounded-[10px] border border-line transition-[border-color,box-shadow] duration-200 hover:border-primary/35 hover:shadow-[var(--shadow)] lg:grid-cols-[1.25fr_1fr]"
              >
                <div className="relative min-h-[16rem] aspect-[16/10] lg:aspect-auto lg:min-h-[22rem]">
                  <Image
                    src={featured.cover}
                    alt={`${featured.title} course cover`}
                    fill
                    className="object-cover transition-transform duration-200 ease-out group-hover:scale-[1.02]"
                    sizes="(min-width: 1024px) 620px, 100vw"
                  />
                </div>
                <div className="flex flex-col justify-end bg-surface p-6 sm:p-8 lg:p-10">
                  <p className="text-sm text-muted">{featured.scheduleLabel}</p>
                  <h3 className="mt-3 text-[1.75rem] font-semibold tracking-tight sm:text-[2rem]">{featured.title}</h3>
                  <p className="mt-3 max-w-[36ch] text-muted">{featured.publicBlurb}</p>
                  <span className="mt-6 text-sm font-medium text-primary">Open course</span>
                </div>
              </Link>

              {rest.length ? (
                <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {rest.map((c) => (
                    <li key={c.id}>
                      <Link
                        href={`/courses/${c.slug}`}
                        className="group flex h-full flex-col overflow-hidden rounded-[10px] border border-line transition-[border-color,box-shadow] duration-200 hover:border-primary/35 hover:shadow-[var(--shadow)]"
                      >
                        <div className="relative aspect-[4/3]">
                          <Image
                            src={c.cover}
                            alt={`${c.title} course cover`}
                            fill
                            className="object-cover transition-transform duration-200 ease-out group-hover:scale-[1.02]"
                            sizes="(min-width: 1024px) 340px, (min-width: 640px) 50vw, 100vw"
                          />
                        </div>
                        <div className="flex flex-1 flex-col p-5">
                          <p className="text-sm text-muted">{c.scheduleLabel}</p>
                          <h3 className="mt-2 text-xl font-semibold tracking-tight">{c.title}</h3>
                          <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{c.publicBlurb}</p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </>
          )}
        </div>
      </section>

      <section className="relative isolate overflow-hidden">
        <Image src="/images/campus-corridor.png" alt="" fill className="object-cover" sizes="100vw" />
        <div className="absolute inset-0 bg-[oklch(0.18_0.03_330/0.78)]" aria-hidden />
        <div className="relative mx-auto flex max-w-[1120px] flex-col items-start gap-6 px-4 py-20 sm:px-6 sm:py-24 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-[32rem]">
            <h2 className="text-[clamp(1.75rem,3vw,2.25rem)] font-semibold tracking-tight text-white">
              Need a place in a batch?
            </h2>
            <p className="mt-3 text-base leading-relaxed text-white/78 sm:text-lg">
              Apply as a student, or sign in if the academy already placed you in a batch.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/register" variant="inverse">
              Apply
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
