/**
 * Shared Content Security Policy configuration
 * Used by both middleware.ts and next.config.ts to avoid duplication
 */

export function getCSPHeader(): string {
  const cspHeader = `
    default-src 'self';
    script-src 'self' 'unsafe-eval' 'unsafe-inline' https://www.googletagmanager.com https://connect.facebook.net;
    style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
    font-src 'self' https://fonts.gstatic.com;
    img-src 'self' data: blob: https://*.supabase.co https://*.vercel.app https://awfca.ca https://www.facebook.com;
    connect-src 'self' https://*.supabase.co https://www.google-analytics.com https://www.facebook.com https://connect.facebook.net;
    frame-src 'self' https://www.google.com;
    media-src 'self' https://*.supabase.co;
    object-src 'none';
    base-uri 'self';
    form-action 'self' https://www.facebook.com;
    frame-ancestors 'none';
    upgrade-insecure-requests;
  `.replace(/\s{2,}/g, ' ').trim();

  return cspHeader;
}

export function getSecurityHeaders() {
  return {
    "X-Frame-Options": "DENY",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    "Content-Security-Policy": getCSPHeader(),
  };
}
