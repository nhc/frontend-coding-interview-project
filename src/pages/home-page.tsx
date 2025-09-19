import { useParams, useNavigate, Link } from "react-router-dom"
import { lazy, Suspense, useCallback } from "react"
import { VideoGrid } from "@/components/video-grid"
import { VideoSearch } from "@/components/video-search"
import { VideoSort } from "@/components/video-sort"
import { useVideos } from "@/hooks/use-videos"
import { useVideoSearch } from "@/hooks/use-video-search"

const VideoModal = lazy(() =>
  import("@/components/video-modal").then(module => ({
    default: module.VideoModal,
  }))
)

export function HomePage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const { data: videos, isLoading, error } = useVideos()
  const { filteredVideos, handleSearch, sortBy, sortOrder, handleSort } =
    useVideoSearch(videos || [])

  const handleCloseModal = useCallback(() => {
    navigate("/")
  }, [navigate])

  return (
    <div className="min-h-svh bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40">
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <img
                src="/vidiq-logo.jpg"
                alt="vidIQ Logo"
                className="w-10 h-10 rounded-xl shadow-lg"
              />
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  vidIQ Optimize
                </h1>
                <p className="text-sm text-gray-600 mt-1">
                  AI-powered video optimization platform
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                to="/performance-test"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                Performance Test
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <VideoSearch videos={videos || []} onSearch={handleSearch} />

        {filteredVideos.length > 0 && (
          <div className="flex justify-between items-center mb-6">
            <p className="text-sm text-gray-600">
              Showing {filteredVideos.length} video
              {filteredVideos.length !== 1 ? "s" : ""}
            </p>
            <VideoSort
              sortBy={sortBy}
              sortOrder={sortOrder}
              onSortChange={handleSort}
            />
          </div>
        )}

        <VideoGrid
          videos={filteredVideos}
          isLoading={isLoading}
          error={error}
        />
      </main>

      {id && (
        <Suspense
          fallback={
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
              <div className="bg-white rounded-lg p-6 shadow-xl">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            </div>
          }
        >
          <VideoModal videoId={id} onClose={handleCloseModal} />
        </Suspense>
      )}
    </div>
  )
}
