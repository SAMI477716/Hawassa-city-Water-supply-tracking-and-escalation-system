import { useStaff } from "@/context/StaffContext";
import { PageTitle } from "@/components/common/PageTitle";
import { ROLE_LABELS } from "@/auth/permissions";

export function ProfilePage() {
  const { staffAccount, isClerkEnabled, signOutUser } = useStaff();
  return (
    <>
      <PageTitle
        eyebrow="Account"
        title="Profile"
        body="Your staff identity, role, and branch come from the internal account linked to Clerk. The browser cannot change them."
      />
      <section className="panel">
        <dl>
          <div>
            <dt>Name</dt>
            <dd>{staffAccount?.displayName ?? "—"}</dd>
          </div>
          <div>
            <dt>Role</dt>
            <dd>{ROLE_LABELS[staffAccount?.roleCode ?? ""] ?? staffAccount?.roleCode ?? "—"}</dd>
          </div>
          <div>
            <dt>Branch</dt>
            <dd>{staffAccount?.branchName ?? "System scope"}</dd>
          </div>
        </dl>
        {isClerkEnabled && (
          <button className="button secondary" onClick={() => void signOutUser()}>
            Sign out
          </button>
        )}
      </section>
    </>
  );
}
