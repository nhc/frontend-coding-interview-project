/**
 * Optimized Query Client Configuration
 *
 * This provides advanced caching strategies and performance optimizations
 * for React Query, including intelligent retry logic and background sync.
 */

import { QueryClient } from "@tanstack/react-query"

// Cache configuration constants
export const CACHE_CONFIG = {
  // Stale times (how long data stays fresh)
  VIDEOS_STALE_TIME: 5 * 60 * 1000, // 5 minutes
  VIDEO_DETAILS_STALE_TIME: 10 * 60 * 1000, // 10 minutes

  // Garbage collection times (how long data stays in cache)
  VIDEOS_GC_TIME: 30 * 60 * 1000, // 30 minutes
  VIDEO_DETAILS_GC_TIME: 60 * 60 * 1000, // 1 hour

  // Retry configuration
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // 1 second

  // Background refetch intervals
  BACKGROUND_REFETCH_INTERVAL: 10 * 60 * 1000, // 10 minutes
} as const

// Create optimized QueryClient with advanced caching
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Global defaults
      staleTime: CACHE_CONFIG.VIDEOS_STALE_TIME,
      gcTime: CACHE_CONFIG.VIDEOS_GC_TIME,
      retry: CACHE_CONFIG.RETRY_ATTEMPTS,
      retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),

      // Refetch behavior
      refetchOnWindowFocus: false, // Don't refetch on window focus
      refetchOnMount: true, // Refetch when component mounts
      refetchOnReconnect: true, // Refetch when network reconnects

      // Background updates
      refetchInterval: CACHE_CONFIG.BACKGROUND_REFETCH_INTERVAL,
      refetchIntervalInBackground: true, // Continue in background
    },
    mutations: {
      retry: 1, // Retry mutations once
      retryDelay: CACHE_CONFIG.RETRY_DELAY,
    },
  },
})
