import { useState, useEffect, memo } from "react"
import { useWindowVirtualizer } from "@tanstack/react-virtual"
import { VideoCard } from "@/components/video-card"
import { VideoGridSkeleton } from "@/components/video-card-skeleton"
import type { Video } from "@/types/api"

interface VideoGridProps {
  videos: Video[]
  isLoading: boolean
  error: Error | null
}

export const VideoGrid = memo(function VideoGrid({
  videos,
  isLoading,
  error,
}: VideoGridProps) {
  const [columnsCount, setColumnsCount] = useState(4)

  // Calculate number of columns based on screen size
  const getColumnsCount = () => {
    if (typeof window === "undefined") return 4 // SSR fallback
    const width = window.innerWidth
    if (width >= 1280) return 4 // xl
    if (width >= 1024) return 3 // lg
    if (width >= 640) return 2 // sm
    return 1 // base
  }

  // Update columns count on window resize
  useEffect(() => {
    const updateColumns = () => {
      setColumnsCount(getColumnsCount())
    }

    updateColumns() // Set initial value
    window.addEventListener("resize", updateColumns)

    return () => window.removeEventListener("resize", updateColumns)
  }, [])

  const rowsCount = Math.ceil(videos.length / columnsCount)

  const rowVirtualizer = useWindowVirtualizer({
    count: rowsCount,
    estimateSize: () => 320, // Estimated height of each row (card height + gap)
    overscan: 2, // Render 2 extra rows above and below visible area
    measureElement: (element: Element | null) => {
      return element?.getBoundingClientRect().height ?? 320
    },
  })

  // Recalculate when columns change
  useEffect(() => {
    rowVirtualizer.measure()
  }, [columnsCount, rowVirtualizer])
  if (isLoading) return <VideoGridSkeleton count={50} />

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="w-20 h-20 bg-gradient-to-br from-red-100 to-pink-100 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
          <div className="w-10 h-10 text-red-500">⚠️</div>
        </div>
        <h3 className="text-2xl font-bold text-gray-900 mb-3">
          Failed to load videos
        </h3>
        <p className="text-gray-600 text-center max-w-md leading-relaxed">
          Something went wrong while loading the videos. Please try refreshing
          the page or check your connection.
        </p>
        <div className="mt-6 px-4 py-2 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-700">{error.message}</p>
        </div>
      </div>
    )
  }

  if (!videos || videos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="w-20 h-20 bg-gradient-to-br from-gray-100 to-blue-100 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
          <div className="w-10 h-10 text-gray-400">📹</div>
        </div>
        <h3 className="text-2xl font-bold text-gray-900 mb-3">
          No videos available
        </h3>
        <p className="text-gray-600 text-center max-w-md leading-relaxed">
          There are no videos to display at the moment.
        </p>
      </div>
    )
  }

  return (
    <div
      style={{
        height: `${rowVirtualizer.getTotalSize()}px`,
        width: "100%",
        position: "relative",
      }}
    >
      {rowVirtualizer.getVirtualItems().map(virtualRow => {
        const startIndex = virtualRow.index * columnsCount
        const endIndex = Math.min(startIndex + columnsCount, videos.length)
        const rowVideos = videos.slice(startIndex, endIndex)

        return (
          <div
            key={virtualRow.key}
            data-index={virtualRow.index}
            ref={rowVirtualizer.measureElement}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: `${virtualRow.size}px`,
              transform: `translateY(${virtualRow.start}px)`,
            }}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 p-1 h-full">
              {rowVideos.map((video, index) => (
                <div
                  key={video.id}
                  className="animate-in fade-in-0 slide-in-from-bottom-4"
                  style={{
                    animationDelay: `${Math.min((startIndex + index) * 50, 500)}ms`,
                    animationFillMode: "both",
                  }}
                >
                  <VideoCard video={video} />
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
})
