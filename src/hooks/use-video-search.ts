import { useState, useEffect } from "react"
import type { Video } from "@/types/api"

type SortBy = "publishedAt" | "views" | "duration"
type SortOrder = "asc" | "desc"

export const useVideoSearch = (videos: Video[]) => {
  const [filteredVideos, setFilteredVideos] = useState<Video[]>(videos)
  const [sortBy, setSortBy] = useState<SortBy>("publishedAt")
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc")

  useEffect(() => {
    setFilteredVideos(videos)
  }, [videos])

  const handleSearch = (searchResults: Video[]) => {
    // Apply current sorting to the new search results
    const sortedResults = [...searchResults].sort((a, b) => {
      let aValue: number | string
      let bValue: number | string

      switch (sortBy) {
        case "views":
          aValue = a.views
          bValue = b.views
          break
        case "duration":
          aValue = a.duration
          bValue = b.duration
          break
        case "publishedAt":
        default:
          aValue = new Date(a.publishedAt).getTime()
          bValue = new Date(b.publishedAt).getTime()
          break
      }

      if (sortOrder === "asc") {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0
      }
    })

    setFilteredVideos(sortedResults)
  }

  const handleSort = (newSortBy: string, newSortOrder: "asc" | "desc") => {
    setSortBy(newSortBy as SortBy)
    setSortOrder(newSortOrder)

    const sortedVideos = [...filteredVideos].sort((a, b) => {
      let aValue: number | string
      let bValue: number | string

      switch (newSortBy) {
        case "views":
          aValue = a.views
          bValue = b.views
          break
        case "duration":
          aValue = a.duration
          bValue = b.duration
          break
        case "publishedAt":
        default:
          aValue = new Date(a.publishedAt).getTime()
          bValue = new Date(b.publishedAt).getTime()
          break
      }

      if (newSortOrder === "asc") {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0
      }
    })

    setFilteredVideos(sortedVideos)
  }

  return {
    filteredVideos,
    handleSearch,
    sortBy,
    sortOrder,
    handleSort,
  }
}
