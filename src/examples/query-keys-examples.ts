/**
 * Query Keys Factory Examples
 *
 * This file demonstrates how to use the query key factory pattern
 * and shows the benefits of type-safe, consistent query key management.
 */

import { queryKeys } from "@/lib/query-keys"

// Example 1: Basic usage
export const basicExamples = () => {
  // Videos list query key
  const videosListKey = queryKeys.videos.lists()
  // Result: ["videos", "list"]

  // Individual video detail key
  const videoDetailKey = queryKeys.video.detail("123")
  // Result: ["video", "detail", "123"]

  // Videos with filters (future feature)
  const filteredVideosKey = queryKeys.videos.list({
    category: "tech",
    sort: "newest",
  })
  // Result: ["videos", "list", { filters: { category: "tech", sort: "newest" } }]

  return { videosListKey, videoDetailKey, filteredVideosKey }
}

// Example 2: Type safety benefits
export const typeSafetyExamples = () => {
  // ✅ This works - TypeScript knows the structure
  const validKey = queryKeys.video.detail("123")

  // ❌ This would cause a TypeScript error
  // const invalidKey = queryKeys.video.detail(123) // Error: string expected

  // ✅ Autocomplete works
  const videosKey = queryKeys.videos.lists() // IDE suggests available methods

  // ✅ Refactoring is safe - if we change the key structure,
  // TypeScript will catch all places that need updating

  return { validKey, videosKey }
}

// Example 3: Cache invalidation patterns
export const invalidationExamples = () => {
  // Invalidate all video-related queries
  const invalidateAllVideos = () => {
    // This would invalidate all queries starting with ["videos"]
    // Including: ["videos", "list"], ["videos", "detail", "123"], etc.
    return queryKeys.videos.all
  }

  // Invalidate specific video
  const invalidateSpecificVideo = (id: string) => {
    return queryKeys.video.detail(id)
  }

  // Invalidate all videos in a list
  const invalidateVideosList = () => {
    return queryKeys.videos.lists()
  }

  return { invalidateAllVideos, invalidateSpecificVideo, invalidateVideosList }
}

// Example 4: Future extensibility
export const extensibilityExamples = () => {
  // Easy to add new query types
  const futureQueryKeys = {
    // User-related queries
    user: {
      all: ["user"] as const,
      profile: () => [...queryKeys.videos.all, "profile"] as const, // Reusing pattern
      preferences: () => [...queryKeys.videos.all, "preferences"] as const,
    },

    // Search queries
    search: {
      all: ["search"] as const,
      videos: (query: string) =>
        [...queryKeys.videos.all, "search", query] as const,
    },
  }

  // The pattern is consistent and predictable
  return futureQueryKeys
}

// Example 5: Testing benefits
export const testingExamples = () => {
  // Easy to mock and test
  const mockQueryKey = queryKeys.video.detail("test-id")

  // Consistent structure makes testing predictable
  const expectedStructure = ["video", "detail", "test-id"]

  // Can easily create test data
  const testVideoId = "test-video-123"
  const testQueryKey = queryKeys.video.detail(testVideoId)

  return { mockQueryKey, expectedStructure, testQueryKey }
}

// Example 6: Performance benefits
export const performanceExamples = () => {
  // Query keys are created once and reused
  const videoId = "123"
  const queryKey = queryKeys.video.detail(videoId)

  // React Query can efficiently compare these keys
  // because they have consistent structure

  // Background refetching becomes easier
  const backgroundRefetchKey = queryKeys.videos.lists()

  return { queryKey, backgroundRefetchKey }
}
