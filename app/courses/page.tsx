import Image from "next/image";
import Link from "next/link";
import { PublicChrome } from "@/components/public-chrome";
import { readDb } from "@/lib/store";
import { courseView } from "@/lib/queries";
import { ButtonLink, EmptyState } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function CoursesPage() {
  const { site, rows } = await readDb((db) => ({
    site: db.site,
    rows: db.courses.filter((c) => c.published).map((c) => courseView(db, c.id)!),
  }));
  const [featured, ...rest] = rows;

  return (
    <PublicChrome>
      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-[1120px] px-4 py-14 sm:px-6 sm:py-16 lg:py-20">
          <p className="text-sm font-medium text-primary">{site.academyName}</p>
          <h1 className="mt-3 max-w-[16ch] text-[clamp(2.25rem,5vw,3.5rem)] font-semibold leading-[1.05] tracking-tight">
            This year&apos;s courses
          </h1>
          <p className="mt-4 max-w-[42ch] text-lg leading-relaxed text-muted">
            Four year-long courses. Enrolment is by batch. Sign in after the academy has placed you.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1120px] px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
        {!featured ? (
          <EmptyState
            title="No courses published yet"
            body="Published courses will list here with schedule and faculty. Apply or contact the academy for placement."
            action={
              <>
                <ButtonLink href="/register">Apply</ButtonLink>
                <ButtonLink href="/contact" variant="secondary">
                  Contact
                </ButtonLink>
              </>
            }
          />
        ) : (
          <>
            <Link
              href={`/courses/${featured.slug}`}
              className="group grid overflow-hidden rounded-[10px] border border-line transition-[border-color,box-shadow] duration-200 hover:border-primary/35 hover:shadow-[var(--shadow)] lg:grid-cols-[1.2fr_1fr]"
            >
              <div className="relative min-h-[15rem] aspect-[16/10] lg:aspect-auto lg:min-h-[24rem]">
                <Image
                  src={featured.cover}
                  alt={`${featured.title} course cover`}
                  fill
                  priority
                  className="object-cover transition-transform duration-200 ease-out group-hover:scale-[1.02]"
                  sizes="(min-width: 1024px) 620px, 100vw"
                />
              </div>
              <div className="flex flex-col justify-end bg-bg p-6 sm:p-8 lg:p-10">
                <p className="text-sm text-muted">
                  {featured.subject?.name}
                  {featured.teacher ? ` · ${featured.teacher.name}` : ""}
                </p>
                <h2 className="mt-3 text-[1.75rem] font-semibold tracking-tight sm:text-[2rem]">{featured.title}</h2>
                <p className="mt-3 max-w-[36ch] leading-relaxed text-muted">{featured.publicBlurb}</p>
                <p className="mt-6 text-sm text-muted">{featured.scheduleLabel}</p>
                <span className="mt-4 text-sm font-medium text-primary">Open course</span>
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
                        <p className="text-sm text-muted">
                          {c.subject?.name}
                          {c.teacher ? ` · ${c.teacher.name}` : ""}
                        </p>
                        <h2 className="mt-2 text-xl font-semibold tracking-tight">{c.title}</h2>
                        <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{c.publicBlurb}</p>
                        <p className="mt-4 text-sm text-muted">{c.scheduleLabel}</p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </>
        )}
      </section>

      <section className="border-t border-line bg-surface">
        <div className="mx-auto flex max-w-[1120px] flex-col gap-6 px-4 py-12 sm:px-6 sm:py-14 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-[36rem]">
            <h2 className="text-2xl font-semibold tracking-tight">Need a place in a batch?</h2>
            <p className="mt-2 leading-relaxed text-muted">
              Apply as a student, or contact us for admissions and fees.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/register">Apply</ButtonLink>
            <ButtonLink href="/contact" variant="secondary">
              Contact
            </ButtonLink>
          </div>
        </div>
      </section>
    </PublicChrome>
  );
}
