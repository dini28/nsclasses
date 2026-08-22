import { PublicChrome } from "@/components/public-chrome";
import { ResetForm } from "@/components/auth-forms";
import { Notice } from "@/components/ui";

export default async function ResetPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <PublicChrome>
      <div className="mx-auto max-w-md px-4 py-16">
        <h1 className="text-3xl font-semibold tracking-tight">Choose a new password</h1>
        <div className="mt-8">
          {token ? <ResetForm token={token} /> : <Notice tone="error">Missing reset token. Request a new link.</Notice>}
        </div>
      </div>
    </PublicChrome>
  );
}
