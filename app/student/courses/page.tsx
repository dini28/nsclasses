import Link from "next/link";
import Image from "next/image";
import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { courseView } from "@/lib/queries";
import { studentCourseIds } from "@/lib/rbac";
import { ButtonLink, EmptyState, PageHeader } from "@/components/ui";

export default async function StudentCourses() {
  const { user } = await requireRole(["student"]);
  const courses = await readDb((db) => studentCourseIds(db, user.id).map((id) => courseView(db, id)!).filter(Boolean));
  return (
    <div>
      <PageHeader title="My courses" description="Subjects, schedule, and teacher for this term." />
      {!courses.length ? (
        <EmptyState
          title="No courses yet"
          body="An admin still needs to enrol you. You can update your profile while you wait."
          action={<ButtonLink href="/student/profile" variant="secondary">Open profile</ButtonLink>}
        />
      ) : (
        <ul className="grid sm:grid-cols-2 gap-5">
          {courses.map((c) => (
            <li key={c.id}>
              <Link href={`/student/courses/${c.id}`} className="block rounded-[10px] border border-line overflow-hidden h-full">
                <div className="relative h-36">
                  <Image src={c.cover} alt={`${c.title} cover`} fill className="object-cover" />
                </div>
                <div className="p-4">
                  <p className="text-sm text-muted">{c.subject?.name} · {c.teacher?.name}</p>
                  <h2 className="font-semibold mt-1">{c.title}</h2>
                  <p className="text-sm text-muted mt-1">{c.scheduleLabel}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
