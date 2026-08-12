"use client";

import { X } from "lucide-react";
import { useEffect, useState } from "react";

type AlertVariant = "success" | "error" | "warning" | "info";

interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children: React.ReactNode;
  onClose?: () => void;
  autoClose?: boolean;
  autoCloseDelay?: number;
  className?: string;
}

export function Alert({
  variant = "info",
  title,
  children,
  onClose,
  autoClose = false,
  autoCloseDelay = 5000,
  className = "",
}: AlertProps) {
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
    success: {
      container: "alert alert--success",
      icon: "alert__icon alert__icon--success",
    },
    error: {
      container: "alert alert--error",
      icon: "alert__icon alert__icon--error",
    },
    warning: {
      container: "alert alert--warning",
      icon: "alert__icon alert__icon--warning",
    },
    info: {
      container: "alert alert--info",
      icon: "alert__icon alert__icon--info",
    },
  };

  const styles = variantStyles[variant];

  return (
    <div className={`${styles.container} ${className}`}>
      <div className="alert__content">
        {title && <div className="alert__title">{title}</div>}
        <div className="alert__message">{children}</div>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={handleClose}
          className="alert__close"
          aria-label="Close alert"
        >
          <X size={18} />
        </button>
      )}
    </div>
  );
}
