"use client";

import { useState, useTransition } from "react";
import { resetAndSeedFaqs, resetAndSeedReports } from "@/lib/cms/actions";

export function ResetSeedButton({ siteId, type }: { siteId: string; type: "faqs" | "reports" }) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);

  function handleClick() {
    if (!confirm(`Are you sure you want to delete all ${type.toUpperCase()} from the database and reseed from static data? This cannot be undone.`)) {
      return;
    }
    
    startTransition(async () => {
      try {
        const response = type === 'faqs' 
          ? await resetAndSeedFaqs(siteId)
          : await resetAndSeedReports(siteId);
        setResult(response);
        // Refresh the page after successful reset
        if (response.success) {
          setTimeout(() => {
            window.location.reload();
          }, 1500);
        }
      } catch (error) {
        console.error("Reset failed:", error);
        setResult({ success: false, message: "Reset failed. Please try again." });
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
          background: '#fef3c7', 
          borderColor: '#d97706', 
          color: '#92400e',
          opacity: pending ? 0.6 : 1
        }}
      >
        {pending ? "Resetting..." : `Reset & Seed ${type === 'faqs' ? 'FAQs' : 'Reports'}`}
      </button>
      
      {result && (
        <div 
          style={{ 
            marginTop: '0.5rem', 
            padding: '0.5rem', 
            background: result.success ? '#d1fae5' : '#fee2e2', 
            border: result.success ? '1px solid #059669' : '1px solid #ef4444', 
            borderRadius: '0.25rem',
            fontSize: '0.85rem'
          }}
        >
          <strong style={{ color: result.success ? '#059669' : '#dc2626' }}>
            {result.message}
          </strong>
        </div>
      )}
    </div>
  );
}