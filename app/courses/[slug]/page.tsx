import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicChrome } from "@/components/public-chrome";
import { readDb } from "@/lib/store";
import { courseView } from "@/lib/queries";
import { ButtonLink } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function CoursePublicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = await readDb((db) => {
    const c = db.courses.find((x) => x.slug === slug && x.published);
    return c ? courseView(db, c.id) : null;
  });
  if (!course) notFound();

  return (
    <PublicChrome>
      <section className="relative isolate min-h-[min(60dvh,28rem)] overflow-hidden">
        <Image
          src={course.cover}
          alt={`${course.title} course cover`}
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div
          className="absolute inset-0 bg-[linear-gradient(180deg,oklch(0.18_0.03_330/0.45)_0%,oklch(0.18_0.03_330/0.88)_100%)]"
          aria-hidden
        />
        <div className="relative mx-auto flex min-h-[min(60dvh,28rem)] max-w-[1120px] flex-col justify-end px-4 pb-10 pt-24 sm:px-6 sm:pb-12">
          <p className="text-sm font-medium text-white/70">{course.subject?.name}</p>
          <h1 className="mt-2 max-w-[18ch] text-[clamp(2rem,4.5vw,3.25rem)] font-semibold leading-[1.08] tracking-tight text-white">
            {course.title}
          </h1>
          <p className="mt-3 max-w-[42ch] text-base leading-relaxed text-white/78 sm:text-lg">{course.publicBlurb}</p>
        </div>
      </section>

      <article className="mx-auto grid max-w-[1120px] gap-12 px-4 py-14 sm:px-6 sm:py-16 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16 lg:py-20">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">About this course</h2>
          <p className="mt-4 max-w-[60ch] text-lg leading-relaxed text-muted">{course.description}</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <ButtonLink href="/register">Apply</ButtonLink>
            <ButtonLink href="/courses" variant="secondary">
              All courses
            </ButtonLink>
          </div>
        </div>

        <aside className="rounded-[10px] border border-line bg-surface p-6 sm:p-8">
          <h2 className="text-lg font-semibold tracking-tight">Details</h2>
          <dl className="mt-6 space-y-0 text-sm">
            {[
              ["Teacher", course.teacher?.name ?? "—"],
              ["Schedule", course.scheduleLabel],
              ["Batch", course.batch?.name ?? "—"],
              ["Subject", course.subject?.name ?? "—"],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 border-b border-line py-3 first:pt-0 last:border-b-0">
                <dt className="text-muted">{label}</dt>
                <dd className="text-right font-medium">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-sm leading-relaxed text-muted">
            Already placed in a batch?{" "}
            <Link href="/login" className="font-medium text-accent hover:underline">
              Sign in
            </Link>{" "}
            to open your desk.
          </p>
        </aside>
      </article>
    </PublicChrome>
  );
}
