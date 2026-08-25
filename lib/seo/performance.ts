/**
 * Performance optimization utilities for SEO
 */

/**
 * Generate image optimization attributes
 */
export function getImageProps(src: string, alt: string, priority = false) {
  return {
    src,
    alt,
    loading: priority ? ("eager" as const) : ("lazy" as const),
    fetchPriority: priority ? ("high" as const) : ("auto" as const),
  };
}

/**
 * Generate loading strategy for components
 */
export function getLoadingStrategy(priority: "high" | "low" | "auto" = "auto") {
  return {
    loading: priority === "high" ? "eager" : "lazy",
    fetchPriority: priority === "high" ? "high" : "auto",
  };
}

/**
 * Check if element is in viewport for intersection observer
 */
export function createIntersectionObserver(
  callback: IntersectionObserverCallback,
  options?: IntersectionObserverInit
) {
  if (typeof window === "undefined") return null;
  
  return new IntersectionObserver(callback, {
    rootMargin: "50px",
    threshold: 0.1,
    ...options,
  });
}

/**
 * Prefetch critical resources
 */
export function prefetchResource(url: string, as: "script" | "style" | "font" | "image") {
  if (typeof document === "undefined") return;
  
  const link = document.createElement("link");
  link.rel = "prefetch";
  link.href = url;
  link.as = as;
  document.head.appendChild(link);
}

/**
 * Preload critical resources
 */
export function preloadResource(url: string, as: "script" | "style" | "font" | "image") {
  if (typeof document === "undefined") return;
  
  const link = document.createElement("link");
  link.rel = "preload";
  link.href = url;
  link.as = as;
  document.head.appendChild(link);
}
