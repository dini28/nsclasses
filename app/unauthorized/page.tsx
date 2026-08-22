import Link from "next/link";
import { PublicChrome } from "@/components/public-chrome";
import { ButtonLink, Notice } from "@/components/ui";

export default async function UnauthorizedPage({
  searchParams,
}: {
  searchParams: Promise<{ need?: string; have?: string; home?: string }>;
}) {
  const { need, have, home } = await searchParams;
  return (
    <PublicChrome>
      <div className="mx-auto flex min-h-[50dvh] max-w-md flex-col justify-center px-4 py-16">
        <h1 className="text-3xl font-semibold tracking-tight">Wrong desk</h1>
        <div className="mt-4">
          <Notice tone="error">
            That page is for {need ?? "another role"}. You are signed in as {have ?? "a different role"}.
          </Notice>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href={home || "/"}>Go to your desk</ButtonLink>
          <Link href="/login" className="h-10 inline-flex items-center text-sm font-medium">
            Switch account
          </Link>
        </div>
      </div>
    </PublicChrome>
  );
}
