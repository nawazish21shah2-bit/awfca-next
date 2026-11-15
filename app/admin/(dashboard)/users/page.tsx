import { getStaffSession } from "@/lib/cms/auth";
import { listAllUsers } from "@/lib/cms/user-actions";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminAccessDenied } from "@/components/admin/AdminAccessDenied";
import { UsersList } from "@/components/admin/UsersList";

export default async function UsersPage() {
  const session = await getStaffSession();

  if (
    !session ||
    (!session.isSuperAdmin && !session.permissions?.includes("users.manage"))
  ) {
    return (
      <AdminAccessDenied
        title="Access Denied"
        message="You do not have permission to manage user accounts and staff roles."
      />
    );
  }

  const users = await listAllUsers();

  return (
    <>
      <AdminPageHeader
        title="User Accounts"
        eyebrow="Administration"
        actionHref="/admin/users/new"
        actionLabel="Create account"
        count={users.length}
      />
      <UsersList
        users={users}
        currentUserId={session.user.id}
        isSuperAdmin={session.isSuperAdmin}
      />
    </>
  );
}
