import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { markNotificationsRead } from "@/lib/actions-student";
import { fmtDateTime } from "@/lib/format";
import { Button, EmptyState, PageHeader } from "@/components/ui";

export default async function NotificationsPage() {
  const { user } = await requireRole(["student"]);
  const rows = await readDb((db) =>
    db.notifications.filter((n) => n.userId === user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  );
  return (
    <div>
      <PageHeader
        title="Notifications"
        description="Assignments, grades, quizzes, sessions, and announcements."
        actions={
          <form action={markNotificationsRead}>
            <Button type="submit" variant="secondary">
              Mark all read
            </Button>
          </form>
        }
      />
      {!rows.length ? (
        <EmptyState title="Inbox is clear" body="When something is due, graded, or announced, it will land here with a link." />
      ) : (
        <ul className="space-y-2">
          {rows.map((n) => (
            <li key={n.id} className={`rounded-[10px] border border-line p-4 ${n.read ? "" : "bg-surface"}`}>
              <Link href={n.href} className="font-medium hover:text-primary">
                {n.title}
              </Link>
              <p className="text-sm text-muted mt-1">{n.body}</p>
              <p className="text-xs text-muted mt-2">{fmtDateTime(n.createdAt)}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
