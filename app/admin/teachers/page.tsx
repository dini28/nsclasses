import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { PageHeader, Panel, Badge } from "@/components/ui";
import { DataTable } from "@/components/data-table";
import { UserForm, DeleteUserButton } from "@/components/admin-forms";
import { assignTeacher } from "@/lib/actions-admin";

export default async function AdminTeachers() {
  await requireRole(["admin"]);
  const { teachers, courses } = await readDb((db) => ({
    teachers: db.users.filter((u) => u.role === "teacher"),
    courses: db.courses,
  }));
  return (
    <div>
      <PageHeader title="Teachers" description="Create teacher accounts and assign them to courses." />
      <div className="mb-10 grid gap-8 lg:grid-cols-2">
        <Panel>
          <UserForm roleDefault="teacher" />
        </Panel>
        <Panel>
          <h2 className="mb-3 font-semibold">Assign teacher to course</h2>
          <form
            className="flex flex-wrap gap-3"
            action={async (fd) => {
              "use server";
              await assignTeacher(String(fd.get("courseId")), String(fd.get("teacherId")));
            }}
          >
            <select name="courseId" className="h-10 rounded-[8px] border border-line px-2 text-sm">
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
            <select name="teacherId" className="h-10 rounded-[8px] border border-line px-2 text-sm">
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
            <button className="h-10 rounded-[8px] bg-primary px-4 text-sm text-on-primary">Assign</button>
          </form>
        </Panel>
      </div>
      <DataTable
        searchable
        headers={[
          { key: "name", label: "Name", sortable: true },
          { key: "email", label: "Email" },
          { key: "active", label: "Status" },
          { key: "del", label: "" },
        ]}
        rows={teachers.map((r) => ({
          id: r.id,
          searchText: `${r.name} ${r.email}`,
          sortValues: { name: r.name },
          cells: [
            r.name,
            r.email,
            <Badge key="a" tone={r.active ? "success" : "neutral"}>
              {r.active ? "Active" : "Inactive"}
            </Badge>,
            <DeleteUserButton key="d" id={r.id} />,
          ],
        }))}
      />
    </div>
  );
}
