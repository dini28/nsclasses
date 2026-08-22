import { getSession, homeFor } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { PublicHeader } from "./shells";
import { PublicFooter } from "./public-footer";

export async function PublicChrome({ children }: { children: React.ReactNode }) {
  const [site, session] = await Promise.all([readDb((db) => db.site), getSession()]);
  return (
    <div className="min-h-[100dvh] flex flex-col">
      <PublicHeader academy={site.academyName} signedIn={session ? homeFor(session.role) : undefined} />
      <main className="flex-1 flex flex-col">{children}</main>
      <PublicFooter
        academy={site.academyName}
        contactAddress={site.contactAddress}
        contactEmail={site.contactEmail}
        contactPhone={site.contactPhone}
      />
    </div>
  );
}
