/**
 * Query Key Factory Pattern
 *
 * This provides a centralized, type-safe way to manage React Query keys.
 * Benefits:
 * - Prevents typos and key mismatches
 * - TypeScript support for autocomplete and type checking
 * - Easy to refactor and maintain
 * - Consistent key structure across the app
 */

export const queryKeys = {
  videos: {
    all: ["videos"] as const,
    lists: () => [...queryKeys.videos.all, "list"] as const,
    list: (filters: Record<string, unknown>) =>
      [...queryKeys.videos.lists(), { filters }] as const,
    detail: (id: string) => [...queryKeys.videos.all, "detail", id] as const,
  },
  video: {
    all: ["video"] as const,
    detail: (id: string) => [...queryKeys.video.all, "detail", id] as const,
    // Future: Add more video-related keys as needed
    // search: (query: string) => [...queryKeys.video.all, "search", query] as const,
    // recommendations: (id: string) => [...queryKeys.video.all, "recommendations", id] as const,
  },
  // Future: Add more entity types as the app grows
  // user: {
  //   all: ["user"] as const,
  //   profile: () => [...queryKeys.user.all, "profile"] as const,
  //   preferences: () => [...queryKeys.user.all, "preferences"] as const,
  // },
} as const

// Type helpers for better TypeScript support
export type QueryKeys = typeof queryKeys
export type VideoQueryKeys = QueryKeys["videos"]
export type VideoDetailQueryKey = ReturnType<VideoQueryKeys["detail"]>
