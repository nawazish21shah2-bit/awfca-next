/**
 * SEO utilities and components
 * Central export point for all SEO-related functionality
 */

export { generatePageMetadata } from "./metadata";
export { 
  getImageProps, 
  getLoadingStrategy, 
  createIntersectionObserver,
  prefetchResource,
  preloadResource
} from "./performance";
