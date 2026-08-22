import { requireRole } from "@/lib/auth";
import { changePassword, updateProfile } from "@/lib/actions-student";
import { PageHeader } from "@/components/ui";
import { ProfileForms } from "@/components/student-forms";

export default async function ProfilePage() {
  const { user } = await requireRole(["student"]);
  return (
    <div>
      <PageHeader title="Profile" description="Name, phone, bio, and password." />
      <ProfileForms
        name={user.name}
        phone={user.phone}
        bio={user.bio}
        update={updateProfile}
        changePw={changePassword}
      />
    </div>
  );
}
