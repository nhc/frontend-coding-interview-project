import { describe, it, expect, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import { VideoGrid } from "../video-grid"
import type { Video } from "@/types/api"

// Mock VideoCard component
vi.mock("../video-card", () => ({
  VideoCard: ({ video }: { video: Video }) => (
    <div data-testid={`video-card-${video.id}`}>{video.title}</div>
  ),
}))

// Mock VideoGridSkeleton component
vi.mock("../video-card-skeleton", () => ({
  VideoGridSkeleton: ({ count }: { count: number }) => (
    <div data-testid="video-grid-skeleton">Loading {count} videos...</div>
  ),
}))

const mockVideos: Video[] = [
  {
    id: "1",
    title: "Test Video 1",
    description: "Test description 1",
    thumbnail: "https://example.com/thumb1.jpg",
    duration: 120,
    views: 1000,
    publishedAt: "2024-01-01T00:00:00Z",
    tags: ["test", "video"],
  },
  {
    id: "2",
    title: "Test Video 2",
    description: "Test description 2",
    thumbnail: "https://example.com/thumb2.jpg",
    duration: 180,
    views: 2000,
    publishedAt: "2024-01-02T00:00:00Z",
    tags: ["test", "video"],
  },
]

describe("VideoGrid component", () => {
  it("should render loading state", () => {
    render(<VideoGrid videos={[]} isLoading={true} error={null} />)

    expect(screen.getByTestId("video-grid-skeleton")).toBeInTheDocument()
    expect(screen.getByText("Loading 50 videos...")).toBeInTheDocument()
  })

  it("should render error state", () => {
    const error = new Error("Network error")
    render(<VideoGrid videos={[]} isLoading={false} error={error} />)

    expect(screen.getByText("Failed to load videos")).toBeInTheDocument()
    expect(
      screen.getByText(
        "Something went wrong while loading the videos. Please try refreshing the page or check your connection."
      )
    ).toBeInTheDocument()
    expect(screen.getByText("Network error")).toBeInTheDocument()
  })

  it("should render empty state when no videos", () => {
    render(<VideoGrid videos={[]} isLoading={false} error={null} />)

    expect(screen.getByText("No videos available")).toBeInTheDocument()
    expect(
      screen.getByText("There are no videos to display at the moment.")
    ).toBeInTheDocument()
  })

  it("should render videos when data is available", () => {
    render(<VideoGrid videos={mockVideos} isLoading={false} error={null} />)

    expect(screen.getByTestId("video-card-1")).toBeInTheDocument()
    expect(screen.getByTestId("video-card-2")).toBeInTheDocument()
    expect(screen.getByText("Test Video 1")).toBeInTheDocument()
    expect(screen.getByText("Test Video 2")).toBeInTheDocument()
  })

  it("should render correct number of video cards", () => {
    render(<VideoGrid videos={mockVideos} isLoading={false} error={null} />)

    const videoCards = screen.getAllByTestId(/video-card-/)
    expect(videoCards).toHaveLength(2)
  })

  it("should have correct CSS classes for grid layout", () => {
    const { container } = render(
      <VideoGrid videos={mockVideos} isLoading={false} error={null} />
    )

    const gridElement = container.querySelector(".grid")
    expect(gridElement).toHaveClass(
      "grid",
      "grid-cols-1",
      "sm:grid-cols-2",
      "lg:grid-cols-3",
      "xl:grid-cols-4",
      "gap-6",
      "p-1"
    )
  })

  it("should apply animation styles to video cards", () => {
    render(<VideoGrid videos={mockVideos} isLoading={false} error={null} />)

    const firstVideoCard = screen.getByTestId("video-card-1").parentElement
    const secondVideoCard = screen.getByTestId("video-card-2").parentElement

    expect(firstVideoCard).toHaveClass(
      "animate-in",
      "fade-in-0",
      "slide-in-from-bottom-4"
    )
    expect(secondVideoCard).toHaveClass(
      "animate-in",
      "fade-in-0",
      "slide-in-from-bottom-4"
    )

    // Check animation delay styles
    expect(firstVideoCard).toHaveStyle("animation-delay: 0ms")
    expect(secondVideoCard).toHaveStyle("animation-delay: 50ms")
  })

  it("should cap animation delay at 500ms", () => {
    const manyVideos = Array.from({ length: 15 }, (_, i) => ({
      id: `${i + 1}`,
      title: `Test Video ${i + 1}`,
      description: `Test description ${i + 1}`,
      thumbnail: `https://example.com/thumb${i + 1}.jpg`,
      duration: 120,
      views: 1000,
      publishedAt: "2024-01-01T00:00:00Z",
      tags: ["test", "video"],
    }))

    render(<VideoGrid videos={manyVideos} isLoading={false} error={null} />)

    const lastVideoCard = screen.getByTestId("video-card-15").parentElement
    expect(lastVideoCard).toHaveStyle("animation-delay: 500ms")
  })

  it("should handle single video", () => {
    const singleVideo = [mockVideos[0]]
    render(<VideoGrid videos={singleVideo} isLoading={false} error={null} />)

    expect(screen.getByTestId("video-card-1")).toBeInTheDocument()
    expect(screen.queryByTestId("video-card-2")).not.toBeInTheDocument()
  })

  it("should handle many videos", () => {
    const manyVideos = Array.from({ length: 10 }, (_, i) => ({
      id: `${i + 1}`,
      title: `Test Video ${i + 1}`,
      description: `Test description ${i + 1}`,
      thumbnail: `https://example.com/thumb${i + 1}.jpg`,
      duration: 120,
      views: 1000,
      publishedAt: "2024-01-01T00:00:00Z",
      tags: ["test", "video"],
    }))

    render(<VideoGrid videos={manyVideos} isLoading={false} error={null} />)

    const videoCards = screen.getAllByTestId(/video-card-/)
    expect(videoCards).toHaveLength(10)
  })

  it("should not render loading state when not loading", () => {
    render(<VideoGrid videos={mockVideos} isLoading={false} error={null} />)

    expect(screen.queryByTestId("video-grid-skeleton")).not.toBeInTheDocument()
  })

  it("should not render error state when no error", () => {
    render(<VideoGrid videos={mockVideos} isLoading={false} error={null} />)

    expect(screen.queryByText("Failed to load videos")).not.toBeInTheDocument()
  })

  it("should not render empty state when videos exist", () => {
    render(<VideoGrid videos={mockVideos} isLoading={false} error={null} />)

    expect(screen.queryByText("No videos available")).not.toBeInTheDocument()
  })

  it("should prioritize loading state over other states", () => {
    render(
      <VideoGrid
        videos={mockVideos}
        isLoading={true}
        error={new Error("Test error")}
      />
    )

    expect(screen.getByTestId("video-grid-skeleton")).toBeInTheDocument()
    expect(screen.queryByText("Failed to load videos")).not.toBeInTheDocument()
    expect(screen.queryByTestId("video-card-1")).not.toBeInTheDocument()
  })

  it("should prioritize error state over empty state", () => {
    render(
      <VideoGrid
        videos={[]}
        isLoading={false}
        error={new Error("Test error")}
      />
    )

    expect(screen.getByText("Failed to load videos")).toBeInTheDocument()
    expect(screen.queryByText("No videos available")).not.toBeInTheDocument()
  })
})
