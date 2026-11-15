import Link from "next/link";

export function AdminAccessDenied({
  title = "Access Restricted",
  message = "You do not have permission to view or manage this section.",
  returnHref = "/admin",
  returnLabel = "Return to Dashboard",
}: {
  title?: string;
  message?: string;
  returnHref?: string;
  returnLabel?: string;
}) {
  return (
    <div
      className="admin-empty"
      style={{
        margin: "3rem auto",
        maxWidth: "520px",
        padding: "2.5rem 1.5rem",
        textAlign: "center",
      }}
    >
      <div
        style={{
          width: "52px",
          height: "52px",
          borderRadius: "50%",
          background: "#fee2e2",
          color: "#be123c",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "1.5rem",
          marginBottom: "1rem",
        }}
        aria-hidden="true"
      >
        🔒
      </div>
      <p
        className="admin-empty__title"
        style={{
          fontSize: "1.25rem",
          fontWeight: 700,
          color: "var(--admin-navy, #21293b)",
          marginBottom: "0.5rem",
        }}
      >
        {title}
      </p>
      <p
        className="admin-empty__message"
        style={{
          color: "var(--admin-muted, #64748b)",
          marginBottom: "1.5rem",
          lineHeight: 1.5,
          fontSize: "0.92rem",
        }}
      >
        {message}
      </p>
      <div className="admin-empty__action">
        <Link href={returnHref} className="admin-btn admin-btn--primary">
          {returnLabel}
        </Link>
      </div>
    </div>
  );
}
