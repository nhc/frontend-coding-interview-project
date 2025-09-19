/**
 * Video Prefetch Hook
 *
 * Provides intelligent prefetching capabilities using the query key factory.
 * This enables instant modal opening by prefetching video details on hover.
 */

import { useQueryClient } from "@tanstack/react-query"
import { queryKeys } from "@/lib/query-keys"

const fetchVideo = async (id: string) => {
  const response = await fetch(
    `${import.meta.env.VITE_API_URL}/api/videos/${id}`
  )

  if (!response.ok) throw new Error("Failed to fetch video")

  const data = await response.json()

  if (!data.success || !data.data) {
    throw new Error(data.message || "Video not found")
  }

  return data.data
}

export const useVideoPrefetch = () => {
  const queryClient = useQueryClient()

  const prefetchVideo = async (id: string) => {
    // Check if already cached
    const cached = queryClient.getQueryData(queryKeys.video.detail(id))
    if (cached) return cached

    // Prefetch in background
    await queryClient.prefetchQuery({
      queryKey: queryKeys.video.detail(id),
      queryFn: () => fetchVideo(id),
      staleTime: 10 * 60 * 1000, // 10 minutes
    })
  }

  const prefetchVisibleVideos = async (videoIds: string[]) => {
    // Prefetch multiple videos in parallel
    const prefetchPromises = videoIds.map(id => prefetchVideo(id))
    await Promise.allSettled(prefetchPromises)
  }

  const prefetchVideoOnHover = (id: string) => {
    // Debounced prefetch to avoid excessive requests
    const timeoutId = setTimeout(() => {
      prefetchVideo(id)
    }, 100) // 100ms delay

    return () => clearTimeout(timeoutId)
  }

  return {
    prefetchVideo,
    prefetchVisibleVideos,
    prefetchVideoOnHover,
  }
}
