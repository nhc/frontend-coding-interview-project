import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import userEvent from "@testing-library/user-event"
import { VideoModal } from "../video-modal"
import type { Video } from "@/types/api"

// Mock lucide-react icons
vi.mock("lucide-react", () => ({
  X: ({ size, className }: { size: number; className: string }) => (
    <div data-testid="close-icon" className={className} data-size={size}>
      ×
    </div>
  ),
}))

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  })

  return ({ children }: { children: React.ReactNode }) => {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )
  }
}

const mockVideo: Video = {
  id: "1",
  title: "Test Video Title",
  description:
    "This is a test video description that explains what the video is about.",
  thumbnail: "https://example.com/thumbnail.jpg",
  duration: 125, // 2:05
  views: 1500,
  publishedAt: "2024-01-01T00:00:00Z",
  tags: ["test", "video", "example"],
}

const renderVideoModal = (videoId: string, onClose: vi.Mock) => {
  return render(<VideoModal videoId={videoId} onClose={onClose} />, {
    wrapper: createWrapper(),
  })
}

describe("VideoModal component", () => {
  const mockOnClose = vi.fn()

  beforeEach(() => {
    mockOnClose.mockClear()

    // Mock document.body.style
    Object.defineProperty(document.body, "style", {
      value: {},
      writable: true,
    })
  })

  afterEach(() => {
    vi.resetAllMocks()
  })

  it("should handle ESC key press", () => {
    renderVideoModal("1", mockOnClose)

    fireEvent.keyDown(document, { key: "Escape" })

    expect(mockOnClose).toHaveBeenCalledTimes(1)
  })

  it("should not handle other key presses", () => {
    renderVideoModal("1", mockOnClose)

    fireEvent.keyDown(document, { key: "Enter" })
    fireEvent.keyDown(document, { key: "Space" })

    expect(mockOnClose).not.toHaveBeenCalled()
  })

  it("should set body overflow to hidden when mounted", () => {
    renderVideoModal("1", mockOnClose)

    expect(document.body.style.overflow).toBe("hidden")
  })

  it("should restore body overflow when unmounted", () => {
    const { unmount } = renderVideoModal("1", mockOnClose)

    expect(document.body.style.overflow).toBe("hidden")

    unmount()

    expect(document.body.style.overflow).toBe("unset")
  })

  it("should render with correct props", () => {
    const { container } = renderVideoModal("test-video-id", mockOnClose)

    // Should render the modal container
    expect(container.firstChild).toBeInTheDocument()
  })

  it("should call onClose when provided", () => {
    const customOnClose = vi.fn()
    renderVideoModal("1", customOnClose)

    fireEvent.keyDown(document, { key: "Escape" })

    expect(customOnClose).toHaveBeenCalledTimes(1)
  })
})
