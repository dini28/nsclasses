import Link from "next/link";
import { PublicChrome } from "@/components/public-chrome";
import { ButtonLink } from "@/components/ui";

export default function NotFound() {
  return (
    <PublicChrome>
      <div className="mx-auto flex min-h-[50dvh] max-w-md flex-col justify-center px-4 py-16">
        <h1 className="text-3xl font-semibold tracking-tight">Page not found</h1>
        <p className="mt-3 text-muted">That URL is not on the academy site. Go back to the public home or your desk.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href="/">Home</ButtonLink>
          <Link href="/login" className="h-10 inline-flex items-center text-sm font-medium">
            Sign in
          </Link>
        </div>
      </div>
    </PublicChrome>
  );
}
