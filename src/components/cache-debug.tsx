/**
 * Cache Debug Component
 *
 * Example component showing how to use the cache utilities with the query key factory.
 * This can be used for debugging and monitoring cache performance.
 */

import { useCacheUtils } from "@/lib/cache-utils"

export const CacheDebug = () => {
  const { invalidateVideos, invalidateVideo, getCacheStats, clearCache } =
    useCacheUtils()

  const stats = getCacheStats()

  return (
    <div className="fixed bottom-4 right-4 bg-white p-4 rounded-lg shadow-lg border border-gray-200 text-sm">
      <h3 className="font-semibold mb-2">Cache Debug</h3>

      <div className="space-y-2 mb-4">
        <div>Total Queries: {stats.totalQueries}</div>
        <div>Active Queries: {stats.activeQueries}</div>
        <div>Cached Queries: {stats.cachedQueries}</div>
      </div>

      <div className="space-y-2">
        <button
          onClick={invalidateVideos}
          className="w-full px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
        >
          Invalidate All Videos
        </button>

        <button
          onClick={() => invalidateVideo("1")}
          className="w-full px-3 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors"
        >
          Invalidate Video 1
        </button>

        <button
          onClick={clearCache}
          className="w-full px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
        >
          Clear All Cache
        </button>
      </div>
    </div>
  )
}
