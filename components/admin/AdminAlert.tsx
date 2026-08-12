"use client";

import { X } from "lucide-react";
import { useEffect, useState } from "react";

type AlertVariant = "success" | "error" | "warning" | "info";

interface AdminAlertProps {
  variant?: AlertVariant;
  title?: string;
  children: React.ReactNode;
  onClose?: () => void;
  autoClose?: boolean;
  autoCloseDelay?: number;
  className?: string;
}

export function AdminAlert({
  variant = "info",
  title,
  children,
  onClose,
  autoClose = false,
  autoCloseDelay = 5000,
  className = "",
}: AdminAlertProps) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (autoClose) {
      const timer = setTimeout(() => {
        setIsVisible(false);
        onClose?.();
      }, autoCloseDelay);
      return () => clearTimeout(timer);
    }
  }, [autoClose, autoCloseDelay, onClose]);

  const handleClose = () => {
    setIsVisible(false);
    onClose?.();
  };

  if (!isVisible) return null;

  const variantStyles = {
    success: "admin-alert admin-alert--success",
    error: "admin-alert admin-alert--error",
    warning: "admin-alert admin-alert--warning",
    info: "admin-alert admin-alert--info",
  };

  return (
    <div className={`${variantStyles[variant]} ${className}`}>
      <div className="admin-alert__content">
        {title && <div className="admin-alert__title">{title}</div>}
        <div className="admin-alert__message">{children}</div>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={handleClose}
          className="admin-alert__close"
          aria-label="Close alert"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}
