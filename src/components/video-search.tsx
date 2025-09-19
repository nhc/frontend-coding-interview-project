import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import type { Video } from "@/types/api"

type VideoSearchProps = {
  videos: Video[]
  onSearch: (filteredVideos: Video[]) => void
}

export const VideoSearch = ({ videos, onSearch }: VideoSearchProps) => {
  const [query, setQuery] = useState("")

  const handleSearch = () => {
    if (!query.trim()) {
      onSearch(videos)
      return
    }

    const searchTerm = query.toLowerCase()
    const filteredVideos = videos.filter(video => {
      const matchesTitle = video.title.toLowerCase().includes(searchTerm)
      const matchesDescription = video.description
        .toLowerCase()
        .includes(searchTerm)
      const matchesTags = video.tags.some(tag =>
        tag.toLowerCase().includes(searchTerm)
      )

      return matchesTitle || matchesDescription || matchesTags
    })

    onSearch(filteredVideos)
  }

  const handleClear = () => {
    setQuery("")
    onSearch(videos)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    handleSearch()
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">
        Search Videos
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="search-query"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Search videos by title, description, or tags
          </label>
          <Input
            id="search-query"
            type="text"
            placeholder="Search videos..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="w-full"
          />
        </div>

        <div className="flex gap-3">
          <Button type="submit" className="flex-1">
            Search Videos
          </Button>
          <Button type="button" variant="outline" onClick={handleClear}>
            Clear Search
          </Button>
        </div>
      </form>
    </div>
  )
}
