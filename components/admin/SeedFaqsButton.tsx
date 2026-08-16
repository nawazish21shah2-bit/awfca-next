"use client";

import { useState, useTransition } from "react";
import { seedFaqs } from "@/lib/cms/actions";

export function SeedFaqsButton({ siteId }: { siteId: string }) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);

  function handleClick() {
    if (!confirm("This will delete all existing FAQs and seed fresh data. Continue?")) {
      return;
    }
    
    startTransition(async () => {
      try {
        const response = await seedFaqs(siteId);
        setResult(response);
        if (response.success) {
          setTimeout(() => {
            window.location.reload();
          }, 1500);
        }
      } catch (error) {
        console.error("Seed failed:", error);
        setResult({ success: false, message: "Seed failed. Please try again." });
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
          background: '#d1fae5', 
          borderColor: '#059669', 
          color: '#047857',
          opacity: pending ? 0.6 : 1
        }}
      >
        {pending ? "Seeding..." : "Seed FAQs"}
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