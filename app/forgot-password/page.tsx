import { PublicChrome } from "@/components/public-chrome";
import { ForgotForm } from "@/components/auth-forms";

export default function ForgotPage() {
  return (
    <PublicChrome>
      <div className="mx-auto max-w-md px-4 py-16">
        <h1 className="text-3xl font-semibold tracking-tight">Reset password</h1>
        <p className="mt-2 text-muted text-sm">
          This demo does not send email. If the account exists, a reset link appears below. It expires in one hour.
        </p>
        <div className="mt-8">
          <ForgotForm />
        </div>
      </div>
    </PublicChrome>
  );
}
