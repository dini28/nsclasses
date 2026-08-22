import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { Badge, PageHeader, Panel } from "@/components/ui";
import { DataTable } from "@/components/data-table";
import { CsvImport, EnrollForm, UserForm, DeleteUserButton } from "@/components/admin-forms";

export default async function AdminStudents() {
  await requireRole(["admin"]);
  const { students, courses } = await readDb((db) => ({
    students: db.users.filter((u) => u.role === "student"),
    courses: db.courses.map((c) => ({ id: c.id, title: c.title })),
  }));
  return (
    <div>
      <PageHeader title="Students" description="Scan the roster, then create, import, or enrol." />

      <div className="mb-10">
        <h2 className="font-semibold mb-4">Roster</h2>
        <DataTable
          searchable
          headers={[
            { key: "name", label: "Name", sortable: true },
            { key: "email", label: "Email" },
            { key: "active", label: "Status" },
            { key: "del", label: "" },
          ]}
          rows={students.map((r) => ({
            id: r.id,
            searchText: `${r.name} ${r.email}`,
            sortValues: { name: r.name },
            cells: [
              <Link key="n" href={`/admin/students/${r.id}`} className="font-medium hover:text-primary">
                {r.name}
              </Link>,
              r.email,
              <Badge key="a" tone={r.active ? "success" : "neutral"}>
                {r.active ? "Active" : "Inactive"}
              </Badge>,
              <DeleteUserButton key="d" id={r.id} />,
            ],
            mobile: (
              <div className="space-y-2">
                <Link href={`/admin/students/${r.id}`} className="font-medium hover:text-primary block">
                  {r.name}
                </Link>
                <p className="text-sm text-muted">{r.email}</p>
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={r.active ? "success" : "neutral"}>{r.active ? "Active" : "Inactive"}</Badge>
                  <DeleteUserButton id={r.id} />
                </div>
              </div>
            ),
          }))}
        />
      </div>

      <details className="rounded-[10px] border border-line bg-bg open:shadow-[var(--shadow)]">
        <summary className="cursor-pointer list-none px-5 py-4 font-semibold flex items-center justify-between gap-3">
          Create, import, and enrol
          <span className="text-sm font-normal text-muted">Tools</span>
        </summary>
        <div className="border-t border-line px-5 py-6 grid gap-8 lg:grid-cols-2">
          <Panel className="border-0 shadow-none p-0">
            <h3 className="mb-3 font-semibold">New student</h3>
            <UserForm roleDefault="student" />
          </Panel>
          <div className="space-y-6">
            <Panel className="border-0 shadow-none p-0">
              <CsvImport />
            </Panel>
            <Panel className="border-0 shadow-none p-0">
              <EnrollForm students={students.map((s) => ({ id: s.id, name: s.name }))} courses={courses} />
            </Panel>
          </div>
        </div>
      </details>
    </div>
  );
}
