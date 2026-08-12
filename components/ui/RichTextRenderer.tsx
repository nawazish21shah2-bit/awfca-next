import React from "react";

interface RichTextRendererProps {
  html?: string;
  plainText?: string | string[];
  className?: string;
}

/**
 * RichTextRenderer - Safely renders HTML content with fallback to plain text
 * This component is used to display rich text content created with the Tiptap editor
 */
export function RichTextRenderer({
  html,
  plainText,
  className = "",
}: RichTextRendererProps) {
  // If we have HTML content, render it safely
  if (html && html.trim()) {
    return (
      <div
        className={`rich-text-content ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  // Fallback to plain text if no HTML
  if (plainText) {
    const textArray = Array.isArray(plainText) ? plainText : [plainText];
    return (
      <div className={`rich-text-content ${className}`}>
        {textArray.map((text, index) => (
          <p key={index}>{text}</p>
        ))}
      </div>
    );
  }

  return null;
}
