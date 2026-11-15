"use client";

import { useState } from "react";
import toast from "react-hot-toast";

export function SignOutButton() {
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleSignOut(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSigningOut) return;

    setIsSigningOut(true);

    try {
      const response = await fetch('/api/admin/logout', {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
        },
      });

      if (response.ok) {
        toast.success("Signed out successfully");
        // Using window.location.href ensures client-side cache and in-memory auth states are completely wiped
        setTimeout(() => {
          window.location.href = '/admin/login';
        }, 300);
      } else {
        const data = await response.json().catch(() => ({}));
        toast.error(data.error || "Failed to sign out");
        setIsSigningOut(false);
      }
    } catch {
      toast.error("Failed to sign out");
      setIsSigningOut(false);
    }
  }

  return (
    <form onSubmit={handleSignOut} action="/api/admin/logout" method="POST">
      <button 
        type="submit" 
        className="admin-btn admin-btn--ghost admin-btn--sm"
        disabled={isSigningOut}
      >
        {isSigningOut ? "Signing out…" : "Sign out"}
      </button>
    </form>
  );
}
