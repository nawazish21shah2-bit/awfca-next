"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { AdminNav } from "@/components/admin/AdminNav";

function AdminBrand({
  roleLabel,
  onClick,
}: {
  roleLabel: string;
  onClick: () => void;
}) {
  const searchParams = useSearchParams();
  const site = searchParams.get("site");
  const href = site ? `/admin?site=${encodeURIComponent(site)}` : "/admin";

  const lower = roleLabel.toLowerCase();
  const portalTag = lower.includes("super admin")
    ? "Global Admin Portal"
    : lower.includes("site admin")
    ? "Site Admin Portal"
    : lower.includes("editor")
    ? "Editorial Portal"
    : lower.includes("submissions")
    ? "Inquiries Portal"
    : "Staff Portal";

  return (
    <div className="admin-brand">
      <Link href={href} onClick={onClick}>
        <Image
          src="/images/logo-awfca.png"
          alt="AWFCA"
          width={40}
          height={40}
          className="admin-brand__logo"
          priority
        />
        <span className="admin-brand__text">
          <span className="admin-brand__name">AWFCA</span>
          <span className="admin-brand__tag">{portalTag}</span>
        </span>
      </Link>
    </div>
  );
}

export function AdminShell({
  children,
  isSuperAdmin,
  permissions,
  userLabel,
  roleLabel,
  topbar,
}: {
  children: React.ReactNode;
  isSuperAdmin: boolean;
  permissions: string[];
  userLabel: string;
  roleLabel: string;
  topbar: React.ReactNode;
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const previousPathnameRef = useRef(pathname);

  useEffect(() => {
    if (previousPathnameRef.current !== pathname) {
      setMenuOpen(false);
      previousPathnameRef.current = pathname;
    }
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <div className={`admin-shell${menuOpen ? " is-nav-open" : ""}`}>
      <button
        type="button"
        className="admin-nav-backdrop"
        aria-label="Close menu"
        tabIndex={menuOpen ? 0 : -1}
        onClick={() => setMenuOpen(false)}
      />

      <aside className="admin-sidebar" id="admin-sidebar">
        <div className="admin-sidebar__head">
          <Suspense
            fallback={
              <div className="admin-brand">
                <Link href="/admin">
                  <Image
                    src="/images/logo-awfca.png"
                    alt="AWFCA"
                    width={40}
                    height={40}
                    className="admin-brand__logo"
                    priority
                  />
                  <span className="admin-brand__text">
                    <span className="admin-brand__name">AWFCA</span>
                    <span className="admin-brand__tag">Portal</span>
                  </span>
                </Link>
              </div>
            }
          >
            <AdminBrand roleLabel={roleLabel} onClick={() => setMenuOpen(false)} />
          </Suspense>

          <button
            type="button"
            className="admin-menu-close"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>

        <Suspense fallback={<div className="admin-nav-loading" />}>
          <AdminNav
            isSuperAdmin={isSuperAdmin}
            permissions={permissions}
            roleLabel={roleLabel}
            onNavigate={() => setMenuOpen(false)}
          />
        </Suspense>

        <div className="admin-sidebar-footer">
          <p className="admin-user">{userLabel}</p>
          <p className="admin-user-meta">{roleLabel}</p>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <button
            type="button"
            className="admin-menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="admin-sidebar"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className="admin-menu-toggle__bars" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            <span className="admin-menu-toggle__label">Menu</span>
          </button>
          <div className="admin-topbar__tools">{topbar}</div>
        </header>
        <div className="admin-content">{children}</div>
      </div>
    </div>
  );
}
