# React Query Advanced Caching Documentation

## Overview

This document outlines comprehensive React Query caching strategies to optimize performance, improve user experience, and provide offline functionality for the vidIQ Optimize application. The caching strategies focus on intelligent data management, background synchronization, and seamless user interactions.

## Current State Analysis

### Existing Implementation

- **Basic Setup**: Default React Query configuration
- **Query Keys**: Simple string-based keys (`["videos"]`, `["video", id]`)
- **Caching**: Default 5-minute stale time, 30-minute garbage collection
- **No Persistence**: Cache lost on page refresh
- **No Prefetching**: Data fetched only when needed

### Performance Gaps Identified

- **Unnecessary API Calls**: Data refetched on every component mount
- **Slow Modal Opening**: Video details fetched after user clicks
- **No Offline Support**: App unusable without network
- **Poor Background Sync**: No automatic data updates
- **Inefficient Retry Logic**: Default retry behavior

## Advanced Caching Strategies

### 1. Optimized Query Client Configuration

**What this means**: This is like setting up smart rules for how your app should handle data. Instead of using React Query's basic settings, we configure it to be much smarter about when to fetch data, how long to keep it, and what to do when things go wrong.

#### Implementation

```typescript
// src/lib/query-client.ts
import { QueryClient } from "@tanstack/react-query"

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Cache Configuration
      staleTime: 5 * 60 * 1000, // 5 minutes - data stays fresh
      gcTime: 30 * 60 * 1000, // 30 minutes - garbage collection

      // Retry Strategy
      retry: 3, // Retry failed requests 3 times
      retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),

      // Refetch Behavior
      refetchOnWindowFocus: false, // Don't refetch on window focus
      refetchOnMount: true, // Refetch when component mounts
      refetchOnReconnect: true, // Refetch when network reconnects

      // Background Updates
      refetchInterval: 10 * 60 * 1000, // Background refetch every 10 minutes
      refetchIntervalInBackground: true, // Continue in background
    },
    mutations: {
      retry: 1, // Retry mutations once
      retryDelay: 1000, // 1 second delay
    },
  },
})
```

#### Benefits

- **Reduced Network Requests**: Smart caching prevents unnecessary API calls
- **Better Error Handling**: Exponential backoff retry strategy
- **Background Sync**: Automatic data updates without user interaction
- **Performance Optimization**: Prevents refetch on window focus

### 2. Query Key Factory Pattern

**What this means**: Think of this as creating a filing system for your data. Instead of randomly naming your data storage (like "videos" or "video123"), we create a consistent, organized system that prevents mistakes and makes it easy to find and manage your cached data.

#### Implementation

```typescript
// src/lib/query-keys.ts
export const queryKeys = {
  videos: {
    all: ["videos"] as const,
    lists: () => [...queryKeys.videos.all, "list"] as const,
    list: (filters: Record<string, unknown>) =>
      [...queryKeys.videos.lists(), { filters }] as const,
  },
  video: {
    all: ["video"] as const,
    detail: (id: string) => [...queryKeys.video.all, "detail", id] as const,
  },
} as const
```

#### Benefits

- **Type Safety**: TypeScript support for query keys
- **Consistency**: Prevents typos and key mismatches
- **Maintainability**: Centralized key management
- **Scalability**: Easy to extend for new query types

### 3. Enhanced Hooks with Advanced Caching

**What this means**: This is like upgrading your data-fetching functions to be much smarter. Instead of just asking for data when you need it, these enhanced hooks know how long to keep data fresh, when to update it in the background, and how to handle errors gracefully.

#### Videos Hook Enhancement

```typescript
// src/hooks/use-videos.ts
import { useQuery } from "@tanstack/react-query"
import { queryKeys } from "@/lib/query-keys"

export const useVideos = () => {
  return useQuery({
    queryKey: queryKeys.videos.lists(),
    queryFn: fetchVideos,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
    refetchInterval: 10 * 60 * 1000, // Background refetch every 10 minutes
    refetchIntervalInBackground: true,
    retry: (failureCount, error) => {
      // Don't retry on 4xx errors
      if (error.status >= 400 && error.status < 500) return false
      return failureCount < 3
    },
  })
}
```

#### Video Detail Hook Enhancement

```typescript
// src/hooks/use-video.ts
export const useVideo = (id: string) => {
  return useQuery({
    queryKey: queryKeys.video.detail(id),
    queryFn: () => fetchVideo(id),
    enabled: !!id,
    staleTime: 10 * 60 * 1000, // 10 minutes (longer for individual videos)
    gcTime: 60 * 60 * 1000, // 1 hour
    retry: (failureCount, error) => {
      // Don't retry 404 errors
      if (error.message.includes("404")) return false
      return failureCount < 3
    },
  })
}
```

### 4. Intelligent Prefetching Strategy

**What this means**: This is like having a smart assistant that predicts what you'll need next and gets it ready before you even ask. When you hover over a video card, it starts loading the video details in the background, so when you click to open the modal, it appears instantly instead of showing a loading spinner.

#### Implementation

```typescript
// src/hooks/use-video-prefetch.ts
import { useQueryClient } from "@tanstack/react-query"
import { queryKeys } from "@/lib/query-keys"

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
      staleTime: 10 * 60 * 1000,
    })
  }

  const prefetchVisibleVideos = async (videoIds: string[]) => {
    // Prefetch multiple videos in parallel
    const prefetchPromises = videoIds.map(id => prefetchVideo(id))
    await Promise.allSettled(prefetchPromises)
  }

  return { prefetchVideo, prefetchVisibleVideos }
}
```

#### Usage in Components

```typescript
// src/components/video-card.tsx
import { useVideoPrefetch } from "@/hooks/use-video-prefetch"

export const VideoCard = memo(function VideoCard({ video }: VideoCardProps) {
  const { prefetchVideo } = useVideoPrefetch()

  const handleMouseEnter = () => {
    // Prefetch on hover for instant modal opening
    prefetchVideo(video.id)
  }

  return (
    <Link
      to={`/videos/${video.id}`}
      className="group cursor-pointer block"
      onMouseEnter={handleMouseEnter}
    >
      {/* Card content */}
    </Link>
  )
})
```

### 5. Cache Persistence (Offline Support)

**What this means**: This is like saving your work automatically so you don't lose it. Instead of losing all your cached data when you refresh the page or close the browser, we save it to your computer's storage. This means the app can work even when you're offline, showing the last data you loaded.

#### Implementation

```typescript
// src/lib/cache-persistence.ts
import { persistQueryClient } from "@tanstack/react-query-persist-client-core"
import { createSyncStoragePersister } from "@tanstack/query-sync-storage-persister"

const localStoragePersister = createSyncStoragePersister({
  storage: window.localStorage,
  key: "vidiq-cache",
  serialize: data => JSON.stringify(data),
  deserialize: data => JSON.parse(data),
})

// Persist cache to localStorage
export const setupCachePersistence = (queryClient: QueryClient) => {
  persistQueryClient({
    queryClient,
    persister: localStoragePersister,
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
    buster: "v1.0.0", // Cache version for invalidation
  })
}
```

#### Integration

```typescript
// src/main.tsx
import { setupCachePersistence } from "@/lib/cache-persistence"

const queryClient = new QueryClient({
  // ... configuration
})

// Setup persistence
setupCachePersistence(queryClient)
```

### 6. Optimistic Updates

**What this means**: This is like being optimistic about user actions - we assume they'll succeed and update the UI immediately, even before the server confirms it. If you "like" a video, the heart fills up instantly. If the server says "no" later, we can undo it, but most of the time it works and feels much more responsive.

#### Implementation

```typescript
// src/hooks/use-video-optimistic.ts
import { useQueryClient } from "@tanstack/react-query"
import { queryKeys } from "@/lib/query-keys"

export const useVideoOptimistic = () => {
  const queryClient = useQueryClient()

  const updateVideoOptimistically = (id: string, updates: Partial<Video>) => {
    // Update cache immediately
    queryClient.setQueryData(queryKeys.video.detail(id), (old: Video) => ({
      ...old,
      ...updates,
    }))

    // Update videos list cache
    queryClient.setQueryData(queryKeys.videos.lists(), (old: Video[]) =>
      old?.map(video => (video.id === id ? { ...video, ...updates } : video))
    )
  }

  const rollbackVideoUpdate = (id: string) => {
    // Invalidate to refetch original data
    queryClient.invalidateQueries({ queryKey: queryKeys.video.detail(id) })
  }

  return { updateVideoOptimistically, rollbackVideoUpdate }
}
```

### 7. Background Sync Strategy

**What this means**: This is like having a helpful assistant that keeps your data fresh without bothering you. When you switch back to the app or reconnect to the internet, it automatically checks for new data and updates what you're seeing, but only if you're actually looking at it. It's smart enough not to waste battery or data when you're not using the app.

#### Implementation

```typescript
// src/hooks/use-background-sync.ts
import { useEffect } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { queryKeys } from "@/lib/query-keys"

export const useBackgroundSync = () => {
  const queryClient = useQueryClient()

  useEffect(() => {
    // Sync when app becomes visible
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.videos.all,
          refetchType: "active", // Only refetch active queries
        })
      }
    }

    // Sync when network reconnects
    const handleOnline = () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.videos.all,
        refetchType: "active",
      })
    }

    document.addEventListener("visibilitychange", handleVisibilityChange)
    window.addEventListener("online", handleOnline)

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange)
      window.removeEventListener("online", handleOnline)
    }
  }, [queryClient])
}
```

### 8. Cache Invalidation Utilities

**What this means**: This is like having a set of tools to manage your data storage. Sometimes you need to clear out old data, refresh specific pieces, or check what's currently stored. These utilities give you easy ways to do all of that - like having a "refresh" button, a "clear cache" button, and a way to see what's currently stored.

#### Implementation

```typescript
// src/lib/cache-utils.ts
import { queryClient } from "@/lib/query-client"
import { queryKeys } from "@/lib/query-keys"

export const cacheUtils = {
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
      staleTime: 10 * 60 * 1000,
    })
  },

  // Set video data optimistically
  setVideoData: (id: string, data: unknown) => {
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
```

## Performance Benefits

### **Network Optimization**

- **Reduced API Calls**: Smart caching prevents unnecessary requests
- **Background Sync**: Data updates without user interruption
- **Intelligent Retry**: Exponential backoff for failed requests
- **Request Deduplication**: Multiple components share same request

### **User Experience Improvements**

- **Instant Loading**: Cached data shows immediately
- **Smooth Transitions**: No loading states for cached content
- **Offline Functionality**: App works without internet connection
- **Predictive Loading**: Prefetching for instant interactions

### **Developer Benefits**

- **Type Safety**: Full TypeScript support for cache operations
- **Debugging**: React Query DevTools integration
- **Consistency**: Centralized query key management
- **Maintainability**: Clean separation of concerns

## Cache Strategy Comparison

| Strategy                   | Use Case           | Benefit                                  | Implementation                  |
| -------------------------- | ------------------ | ---------------------------------------- | ------------------------------- |
| **Stale-While-Revalidate** | Video lists        | Shows cached data, updates in background | `staleTime` + `refetchInterval` |
| **Prefetching**            | Hover interactions | Instant modal opening                    | `prefetchQuery` on hover        |
| **Persistence**            | Offline support    | App works without network                | `persistQueryClient`            |
| **Optimistic Updates**     | User actions       | Immediate UI feedback                    | `setQueryData`                  |
| **Background Sync**        | Data freshness     | Always up-to-date data                   | `invalidateQueries` on events   |

## Implementation Roadmap

### **Phase 1: Core Optimization** (High Priority)

1. **Query Client Configuration**: Set up optimized defaults
2. **Query Key Factory**: Implement consistent key management
3. **Enhanced Hooks**: Add advanced caching to existing hooks

### **Phase 2: User Experience** (Medium Priority)

4. **Intelligent Prefetching**: Implement hover-based prefetching
5. **Background Sync**: Add automatic data updates
6. **Cache Persistence**: Enable offline support

### **Phase 3: Advanced Features** (Lower Priority)

7. **Optimistic Updates**: Add immediate UI feedback
8. **Cache Utilities**: Implement cache management tools
9. **Performance Monitoring**: Add cache hit rate tracking

## Dependencies Required

### **Core Dependencies**

```json
{
  "@tanstack/react-query": "^5.81.5", // Already installed
  "@tanstack/react-query-persist-client-core": "^5.0.0",
  "@tanstack/query-sync-storage-persister": "^5.0.0"
}
```

### **Development Dependencies**

```json
{
  "@tanstack/react-query-devtools": "^5.0.0"
}
```

## Monitoring and Debugging

### **React Query DevTools**

```typescript
// src/main.tsx
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'

// Add to development build
{process.env.NODE_ENV === 'development' && <ReactQueryDevtools />}
```

### **Cache Statistics**

```typescript
// Monitor cache performance
const stats = cacheUtils.getCacheStats()
console.log("Cache Stats:", stats)
```

### **Performance Metrics**

- **Cache Hit Rate**: Percentage of requests served from cache
- **Network Requests**: Total API calls made
- **Load Times**: Time to display cached vs fresh data
- **Memory Usage**: Cache size and garbage collection

## Best Practices

### **Query Key Management**

- Use consistent key factory pattern
- Include all dependencies in query keys
- Use TypeScript for type safety
- Keep keys hierarchical and predictable

### **Cache Configuration**

- Set appropriate stale times based on data freshness needs
- Use longer GC times for frequently accessed data
- Implement smart retry logic for different error types
- Configure background refetching for critical data

### **Performance Optimization**

- Prefetch data on user interactions
- Use optimistic updates for immediate feedback
- Implement cache persistence for offline support
- Monitor and optimize cache hit rates

## Conclusion

The advanced React Query caching strategies provide a comprehensive solution for optimizing data fetching, improving user experience, and enabling offline functionality. The implementation focuses on intelligent caching, background synchronization, and seamless user interactions while maintaining code maintainability and type safety.

These optimizations will significantly improve the application's performance, especially as it scales with more videos and user interactions. The modular approach allows for incremental implementation and easy maintenance of caching strategies.
