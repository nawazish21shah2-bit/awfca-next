"use client";

import { useState, useTransition } from "react";
import { cleanDuplicateFaqs, cleanDuplicateReports } from "@/lib/cms/actions";

export function CleanDuplicatesButton({ siteId, type }: { siteId: string; type: "faqs" | "reports" }) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<{ deleted: number; message: string } | null>(null);

  function handleClick() {
    startTransition(async () => {
      try {
        const formData = new FormData();
        formData.append("siteId", siteId);
        const response = type === 'faqs' 
          ? await cleanDuplicateFaqs(formData)
          : await cleanDuplicateReports(formData);
        setResult(response);
        // Refresh the page after successful cleanup
        if (response.deleted > 0) {
          setTimeout(() => {
            window.location.reload();
          }, 1500);
        }
      } catch (error) {
        console.error("Cleanup failed:", error);
        setResult({ deleted: 0, message: "Cleanup failed. Please try again." });
      }
    });
  }

  return (
    <div>
      <button
        onClick={handleClick}
        disabled={pending}
        className="admin-btn admin-btn--ghost admin-btn--sm"
        style={{ 
          background: '#fee2e2', 
          borderColor: '#ef4444', 
          color: '#dc2626',
          opacity: pending ? 0.6 : 1
        }}
      >
        {pending ? "Cleaning..." : `Remove ${type === 'faqs' ? 'FAQ' : 'Report'} Duplicates`}
      </button>
      
      {result && (
        <div 
          style={{ 
            marginTop: '0.5rem', 
            padding: '0.5rem', 
            background: result.deleted > 0 ? '#d1fae5' : '#fee2e2', 
            border: result.deleted > 0 ? '1px solid #059669' : '1px solid #ef4444', 
            borderRadius: '0.25rem',
            fontSize: '0.85rem'
          }}
        >
          <strong style={{ color: result.deleted > 0 ? '#059669' : '#dc2626' }}>
            {result.message}
          </strong>
        </div>
      )}
    </div>
  );
}