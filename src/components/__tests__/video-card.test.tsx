import { describe, it, expect, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import { BrowserRouter } from "react-router-dom"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import React from "react"
import { VideoCard } from "../video-card"
import type { Video } from "@/types/api"

// Mock react-router-dom
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom")
  return {
    ...actual,
    Link: ({
      to,
      children,
      className,
    }: {
      to: string
      children: React.ReactNode
      className?: string
    }) => (
      <a href={to} className={className} data-testid="video-link">
        {children}
      </a>
    ),
  }
})

// Test wrapper component
const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  })

  return ({ children }: { children: React.ReactNode }) => {
    return React.createElement(
      QueryClientProvider,
      { client: queryClient },
      children
    )
  }
}

const mockVideo: Video = {
  id: "1",
  title: "Test Video Title",
  description: "Test video description",
  thumbnail: "https://example.com/thumbnail.jpg",
  duration: 125, // 2:05
  views: 1500, // 1.5K views
  publishedAt: "2024-01-01T00:00:00Z",
  tags: ["test", "video", "example"],
}

const renderVideoCard = (video: Video) => {
  const wrapper = createWrapper()
  return render(
    <BrowserRouter>
      <VideoCard video={video} />
    </BrowserRouter>,
    { wrapper }
  )
}

describe("VideoCard component", () => {
  it("should render video information correctly", () => {
    renderVideoCard(mockVideo)

    expect(screen.getByText("Test Video Title")).toBeInTheDocument()
    expect(screen.getByText("1.5K views")).toBeInTheDocument()
    expect(screen.getByText("2:05")).toBeInTheDocument()
    expect(screen.getByAltText("Test Video Title")).toBeInTheDocument()
  })

  it("should render correct link to video page", () => {
    renderVideoCard(mockVideo)

    const link = screen.getByTestId("video-link")
    expect(link).toHaveAttribute("href", "/videos/1")
  })

  it("should render thumbnail image with correct attributes", () => {
    renderVideoCard(mockVideo)

    const image = screen.getByAltText("Test Video Title")
    expect(image).toHaveAttribute("src", "https://example.com/thumbnail.jpg")
    expect(image).toHaveAttribute("alt", "Test Video Title")
  })

  it("should format duration correctly", () => {
    const videoWithHours: Video = {
      ...mockVideo,
      duration: 3661, // 1:01:01
    }

    renderVideoCard(videoWithHours)
    expect(screen.getByText("1:01:01")).toBeInTheDocument()
  })

  it("should format views correctly for different ranges", () => {
    // Test thousands
    const videoWithKViews: Video = {
      ...mockVideo,
      views: 2500,
    }
    renderVideoCard(videoWithKViews)
    expect(screen.getByText("2.5K views")).toBeInTheDocument()

    // Test millions
    const videoWithMViews: Video = {
      ...mockVideo,
      views: 1500000,
    }
    renderVideoCard(videoWithMViews)
    expect(screen.getByText("1.5M views")).toBeInTheDocument()

    // Test small numbers
    const videoWithSmallViews: Video = {
      ...mockVideo,
      views: 500,
    }
    renderVideoCard(videoWithSmallViews)
    expect(screen.getByText("500 views")).toBeInTheDocument()
  })

  it("should format date correctly", () => {
    // Mock current date to ensure consistent test results
    vi.useFakeTimers()
    vi.setSystemTime(new Date("2024-01-15T12:00:00Z"))

    renderVideoCard(mockVideo)

    // The video was published on 2024-01-01, so it should show "14 days ago"
    expect(screen.getByText("14 days ago")).toBeInTheDocument()

    vi.useRealTimers()
  })

  it("should handle long titles", () => {
    const videoWithLongTitle: Video = {
      ...mockVideo,
      title:
        "This is a very long video title that should be truncated with line-clamp-2 class",
    }

    renderVideoCard(videoWithLongTitle)

    const titleElement = screen.getByText(videoWithLongTitle.title)
    expect(titleElement).toBeInTheDocument()
    expect(titleElement).toHaveClass("line-clamp-2")
  })

  it("should render with correct CSS classes", () => {
    renderVideoCard(mockVideo)

    const cardElement = screen.getByTestId("video-link")
    expect(cardElement).toHaveClass("group", "cursor-pointer", "block")
  })

  it("should handle empty tags array", () => {
    const videoWithoutTags: Video = {
      ...mockVideo,
      tags: [],
    }

    renderVideoCard(videoWithoutTags)

    // Should still render the main content
    expect(screen.getByText("Test Video Title")).toBeInTheDocument()
    expect(screen.getByText("1.5K views")).toBeInTheDocument()
  })

  it("should handle video with many tags", () => {
    const videoWithManyTags: Video = {
      ...mockVideo,
      tags: ["tag1", "tag2", "tag3", "tag4", "tag5"],
    }

    renderVideoCard(videoWithManyTags)

    // VideoCard doesn't render tags, so just verify the main content renders
    expect(screen.getByText("Test Video Title")).toBeInTheDocument()
    expect(screen.getByText("1.5K views")).toBeInTheDocument()
  })

  it("should handle edge case duration values", () => {
    // Test zero duration
    const videoWithZeroDuration: Video = {
      ...mockVideo,
      duration: 0,
    }
    renderVideoCard(videoWithZeroDuration)
    expect(screen.getByText("0:00")).toBeInTheDocument()

    // Test very short duration
    const videoWithShortDuration: Video = {
      ...mockVideo,
      duration: 5,
    }
    renderVideoCard(videoWithShortDuration)
    expect(screen.getByText("0:05")).toBeInTheDocument()
  })

  it("should handle edge case view counts", () => {
    // Test zero views
    const videoWithZeroViews: Video = {
      ...mockVideo,
      views: 0,
    }
    renderVideoCard(videoWithZeroViews)
    expect(screen.getByText("0 views")).toBeInTheDocument()

    // Test exactly 1000 views
    const videoWithExactKViews: Video = {
      ...mockVideo,
      views: 1000,
    }
    renderVideoCard(videoWithExactKViews)
    expect(screen.getByText("1.0K views")).toBeInTheDocument()

    // Test exactly 1 million views
    const videoWithExactMViews: Video = {
      ...mockVideo,
      views: 1000000,
    }
    renderVideoCard(videoWithExactMViews)
    expect(screen.getByText("1.0M views")).toBeInTheDocument()
  })
})
