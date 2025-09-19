/**
 * Cache Utilities
 *
 * Centralized utilities for cache management using the query key factory.
 * This provides a consistent API for invalidating, prefetching, and managing cache.
 */

import { useQueryClient } from "@tanstack/react-query"
import { queryKeys } from "@/lib/query-keys"
import { queryClient } from "@/lib/query-client"
import type { Video } from "@/types/api"

// Hook for cache utilities
export const useCacheUtils = () => {
  const queryClient = useQueryClient()

  return {
    // Invalidate all video-related queries
    invalidateVideos: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.videos.all })
    },

    // Invalidate specific video
    invalidateVideo: (id: string) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.video.detail(id) })
    },

    // Prefetch video details
    prefetchVideo: async (id: string) => {
      await queryClient.prefetchQuery({
        queryKey: queryKeys.video.detail(id),
        queryFn: async () => {
          const response = await fetch(
            `${import.meta.env.VITE_API_URL}/api/videos/${id}`
          )
          if (!response.ok) throw new Error("Failed to fetch video")
          const data = await response.json()
          return data.data
        },
        staleTime: 10 * 60 * 1000, // 10 minutes
      })
    },

    // Set video data optimistically
    setVideoData: (id: string, data: Video) => {
      queryClient.setQueryData(queryKeys.video.detail(id), data)
    },

    // Get cached video data
    getVideoData: (id: string) => {
      return queryClient.getQueryData(queryKeys.video.detail(id))
    },

    // Clear all cache
    clearCache: () => {
      queryClient.clear()
    },

    // Get cache statistics
    getCacheStats: () => {
      const cache = queryClient.getQueryCache()
      return {
        totalQueries: cache.getAll().length,
        activeQueries: cache
          .getAll()
          .filter(query => query.state.status === "pending").length,
        cachedQueries: cache.getAll().filter(query => query.state.data).length,
      }
    },
  }
}

// Standalone cache utilities (for use outside React components)
export const cacheUtils = {
  // These use the global queryClient instance from our optimized configuration

  invalidateVideos: () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.videos.all })
  },

  invalidateVideo: (id: string) => {
    queryClient.invalidateQueries({ queryKey: queryKeys.video.detail(id) })
  },

  prefetchVideo: async (id: string) => {
    await queryClient.prefetchQuery({
      queryKey: queryKeys.video.detail(id),
      queryFn: async () => {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/api/videos/${id}`
        )
        if (!response.ok) throw new Error("Failed to fetch video")
        const data = await response.json()
        return data.data
      },
      staleTime: 10 * 60 * 1000,
    })
  },

  // Get cache statistics
  getCacheStats: () => {
    const cache = queryClient.getQueryCache()
    return {
      totalQueries: cache.getAll().length,
      activeQueries: cache
        .getAll()
        .filter(query => query.state.status === "pending").length,
      cachedQueries: cache.getAll().filter(query => query.state.data).length,
    }
  },
}
