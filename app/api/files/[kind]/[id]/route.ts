import { NextRequest } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { getSession } from "@/lib/auth";
import { readDb, uploadRoot } from "@/lib/store";
import { canSeeCourse } from "@/lib/rbac";

export async function GET(
  _req: NextRequest,
  ctx: { params: Promise<{ kind: string; id: string }> },
) {
  const session = await getSession();
  if (!session) return new Response("Sign in required.", { status: 401 });
  const { kind, id } = await ctx.params;
  const db = await readDb((d) => d);

  if (kind === "material") {
    const mat = db.materials.find((m) => m.id === id);
    if (!mat) return new Response("Not found.", { status: 404 });
    if (!canSeeCourse(db, session.userId, session.role, mat.courseId) && session.role !== "admin") {
      return new Response("Not allowed.", { status: 403 });
    }
    if (mat.diskPath) {
      try {
        const abs = path.join(uploadRoot, mat.diskPath);
        const buf = await fs.readFile(abs);
        return new Response(buf, {
          headers: {
            "Content-Type": mat.mime,
            "Content-Disposition": `attachment; filename="${mat.fileName}"`,
          },
        });
      } catch {
        if (mat.body) {
          return new Response(mat.body, {
            headers: {
              "Content-Type": "text/markdown; charset=utf-8",
              "Content-Disposition": `attachment; filename="${mat.fileName}"`,
            },
          });
        }
        return new Response("Material content unavailable.", { status: 404 });
      }
    }
    return new Response(mat.body || "", {
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Content-Disposition": `attachment; filename="${mat.fileName}"`,
      },
    });
  }

  if (kind === "submission") {
    const [subId, fileIdx] = id.split("__");
    const sub = db.submissions.find((s) => s.id === subId);
    if (!sub) return new Response("Not found.", { status: 404 });
    const asg = db.assignments.find((a) => a.id === sub.assignmentId);
    if (!asg) return new Response("Not found.", { status: 404 });
    const allowed =
      session.role === "admin" ||
      sub.studentId === session.userId ||
      (session.role === "teacher" && canSeeCourse(db, session.userId, session.role, asg.courseId));
    if (!allowed) return new Response("Not allowed.", { status: 403 });
    const file = sub.files[Number(fileIdx) || 0];
    if (!file) return new Response("Not found.", { status: 404 });
    try {
      const buf = await fs.readFile(path.join(uploadRoot, file.diskPath));
      return new Response(buf, {
        headers: {
          "Content-Type": file.mime,
          "Content-Disposition": `attachment; filename="${file.name}"`,
        },
      });
    } catch {
      return new Response("Uploaded file unavailable.", { status: 404 });
    }
  }

  return new Response("Not found.", { status: 404 });
}
