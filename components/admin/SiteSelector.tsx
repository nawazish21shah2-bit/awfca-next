"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import type { Site } from "@/lib/cms/types";

export function SiteSelector({ sites }: { sites: Site[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentParam = searchParams.get("site");

  // Determine current site with persistence
  const current =
    currentParam ??
    (typeof window !== "undefined" ? localStorage.getItem("admin_site_id") : null) ??
    sites.find((s) => s.code === "ca")?.id ??
    sites[0]?.id ??
    "";

  // When site is selected, persist in cookie + localStorage and sync URL
  const handleSiteChange = (newSiteId: string) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("admin_site_id", newSiteId);
      document.cookie = `admin_site_id=${newSiteId}; path=/; max-age=31536000; SameSite=Lax`;
    }
    const params = new URLSearchParams(searchParams.toString());
    params.set("site", newSiteId);
    router.push(`${pathname}?${params.toString()}`);
  };

  // If URL has no site param, sync it once on mount from persisted value
  useEffect(() => {
    if (!currentParam && current) {
      const params = new URLSearchParams(searchParams.toString());
      params.set("site", current);
      router.replace(`${pathname}?${params.toString()}`);
    }
  }, [currentParam, current, pathname, router, searchParams]);

  return (
    <label className="admin-site-selector">
      <span>Site</span>
      <select
        value={current}
        onChange={(e) => handleSiteChange(e.target.value)}
      >
        {sites.map((site) => (
          <option key={site.id} value={site.id}>
            {site.name} ({site.code.toUpperCase()})
            {!site.is_active ? " — inactive" : ""}
          </option>
        ))}
      </select>
    </label>
  );
}

