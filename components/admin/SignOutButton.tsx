"use client";

import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

export function SignOutButton() {
  const router = useRouter();

  async function handleSignOut(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    try {
      const response = await fetch('/api/admin/logout', {
        method: 'POST',
      });

      if (response.ok) {
        toast.success("Signed out successfully");
        setTimeout(() => {
          router.push('/admin/login');
          router.refresh();
        }, 500);
      } else {
        toast.error("Failed to sign out");
      }
    } catch (error) {
      toast.error("Failed to sign out");
    }
  }

  return (
    <form onSubmit={handleSignOut}>
      <button type="submit" className="admin-btn admin-btn--ghost admin-btn--sm">
        Sign out
      </button>
    </form>
  );
}
