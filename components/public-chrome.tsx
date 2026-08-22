import Link from "next/link";
import { getSession, homeFor } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { PublicHeader } from "./shells";

export async function PublicChrome({ children }: { children: React.ReactNode }) {
  const [site, session] = await Promise.all([readDb((db) => db.site), getSession()]);
  return (
    <div className="min-h-[100dvh] flex flex-col">
      <PublicHeader academy={site.academyName} signedIn={session ? homeFor(session.role) : undefined} />
      <div className="flex-1">{children}</div>
      <footer className="border-t border-line mt-auto">
        <div className="mx-auto max-w-[1120px] px-4 sm:px-6 py-10 grid gap-8 sm:grid-cols-3 text-sm">
          <div>
            <p className="font-semibold">{site.academyName}</p>
            <p className="text-muted mt-2">{site.contactAddress}</p>
          </div>
          <div className="flex flex-col gap-2">
            <Link href="/about">About</Link>
            <Link href="/courses">Courses</Link>
            <Link href="/contact">Contact</Link>
          </div>
          <div className="text-muted">
            <p>{site.contactEmail}</p>
            <p>{site.contactPhone}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
