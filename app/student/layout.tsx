import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { AppShell } from "@/components/shells";

export const dynamic = "force-dynamic";

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireRole(["student"]);
  const [unread, academy] = await readDb((db) => [
    db.notifications.filter((n) => n.userId === user.id && !n.read).length,
    db.site.academyName,
  ]);
  return (
    <AppShell role="student" name={user.name} hue={user.avatarHue} unread={unread} academy={academy}>
      {children}
    </AppShell>
  );
}
