"use client";

import React, { useState, useEffect } from "react";

export const CA_SITE_ID = "20dfafde-add6-443e-a92a-c0e1f33354f0";
export const PK_SITE_ID = "f38b2241-ca06-48bb-9579-0750606372cd";

interface TargetSitesSelectorProps {
  initialSiteId: string | null | undefined;
  activeDashboardSiteId?: string;
}

export function TargetSitesSelector({
  initialSiteId,
  activeDashboardSiteId,
}: TargetSitesSelectorProps) {
  // If initialSiteId is null or undefined or empty, it's shared across both sites!
  // If it's CA_SITE_ID, only CA is checked.
  // If it's PK_SITE_ID, only PK is checked.
  const [caChecked, setCaChecked] = useState<boolean>(() => {
    if (initialSiteId === null || initialSiteId === undefined) {
      // If new item, default to active dashboard site unless specified
      if (!initialSiteId && activeDashboardSiteId === PK_SITE_ID) return false;
      return true;
    }
    return initialSiteId === CA_SITE_ID || initialSiteId === null;
  });

  const [pkChecked, setPkChecked] = useState<boolean>(() => {
    if (initialSiteId === null || initialSiteId === undefined) {
      if (!initialSiteId && activeDashboardSiteId === PK_SITE_ID) return true;
      if (!initialSiteId && activeDashboardSiteId === CA_SITE_ID) return false;
      return true;
    }
    return initialSiteId === PK_SITE_ID || initialSiteId === null;
  });

  // Calculate scope and effective site_id
  let effectiveScope = "shared";
  let effectiveSiteId = "";
  let statusText = "Will be shown on BOTH Canada & Pakistan websites";
  let statusBadgeClass = "bg-emerald-50 text-emerald-800 border-emerald-200";

  if (caChecked && pkChecked) {
    effectiveScope = "shared";
    effectiveSiteId = "";
    statusText = "✓ Selected for BOTH Websites (Canada & Pakistan)";
    statusBadgeClass = "bg-emerald-50 text-emerald-800 border-emerald-200";
  } else if (caChecked && !pkChecked) {
    effectiveScope = "site";
    effectiveSiteId = CA_SITE_ID;
    statusText = "🇨🇦 Selected for Canada Website Only";
    statusBadgeClass = "bg-blue-50 text-blue-800 border-blue-200";
  } else if (!caChecked && pkChecked) {
    effectiveScope = "site";
    effectiveSiteId = PK_SITE_ID;
    statusText = "🇵🇰 Selected for Pakistan Website Only";
    statusBadgeClass = "bg-green-50 text-green-800 border-green-200";
  } else {
    // Neither checked - fallback to active or both
    effectiveScope = "shared";
    effectiveSiteId = "";
    statusText = "⚠️ Please select at least one website (defaulting to Both)";
    statusBadgeClass = "bg-amber-50 text-amber-800 border-amber-200";
  }

  return (
    <div className="admin-target-sites-selector space-y-3 p-4 bg-gray-50 rounded-xl border border-gray-200">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
          Target Websites (Multi-Select)
        </span>
        <button
          type="button"
          onClick={() => {
            setCaChecked(true);
            setPkChecked(true);
          }}
          className="text-xs text-primary font-semibold underline hover:text-accent"
        >
          Select Both Websites
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Canada Option */}
        <label className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200 cursor-pointer hover:border-gray-300 transition-colors">
          <input
            type="checkbox"
            checked={caChecked}
            onChange={(e) => setCaChecked(e.target.checked)}
            className="w-4 h-4 rounded text-accent focus:ring-accent"
          />
          <div className="text-xs">
            <span className="font-bold text-gray-900 block">Canada Website</span>
            <span className="text-gray-500">awfca.ca</span>
          </div>
        </label>

        {/* Pakistan Option */}
        <label className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200 cursor-pointer hover:border-gray-300 transition-colors">
          <input
            type="checkbox"
            checked={pkChecked}
            onChange={(e) => setPkChecked(e.target.checked)}
            className="w-4 h-4 rounded text-accent focus:ring-accent"
          />
          <div className="text-xs">
            <span className="font-bold text-gray-900 block">Pakistan Website</span>
            <span className="text-gray-500">arrahmanwelfare.org</span>
          </div>
        </label>
      </div>

      {/* Hidden inputs submitted with the form */}
      <input type="hidden" name="scope" value={effectiveScope} />
      <input type="hidden" name="target_site_id" value={effectiveSiteId} />

      {/* Real-time status badge */}
      <div className={`text-xs p-2.5 rounded-lg border font-medium flex items-center gap-2 ${statusBadgeClass}`}>
        <span>{statusText}</span>
      </div>
    </div>
  );
}
