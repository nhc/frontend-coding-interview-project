import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { renderHook, waitFor } from "@testing-library/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import React from "react"
import { useVideo } from "../use-video"
import type { Video, ApiResponse } from "@/types/api"

// Mock fetch globally
const mockFetch = vi.fn()
global.fetch = mockFetch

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

describe("useVideo hook", () => {
  beforeEach(() => {
    mockFetch.mockClear()
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.resetAllMocks()
  })

  it("should fetch single video successfully", async () => {
    const mockVideo: Video = {
      id: "1",
      title: "Test Video",
      description: "Test description",
      thumbnail: "https://example.com/thumb.jpg",
      duration: 120,
      views: 1000,
      publishedAt: "2024-01-01T00:00:00Z",
      tags: ["test", "video"],
    }

    const mockResponse: ApiResponse<Video> = {
      success: true,
      data: mockVideo,
      timestamp: "2024-01-15T12:00:00Z",
    }

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    })

    const { result } = renderHook(() => useVideo("1"), {
      wrapper: createWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    expect(result.current.data).toEqual(mockVideo)
    expect(result.current.isLoading).toBe(false)
    expect(result.current.error).toBe(null)
    expect(mockFetch).toHaveBeenCalledWith("http://localhost:3001/api/videos/1")
  })

  it("should handle video not found", async () => {
    const mockResponse: ApiResponse<Video> = {
      success: false,
      message: "Video not found",
      timestamp: "2024-01-15T12:00:00Z",
    }

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    })

    const { result } = renderHook(() => useVideo("nonexistent"), {
      wrapper: createWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isError).toBe(true)
    })

    expect(result.current.data).toBeUndefined()
    expect(result.current.isLoading).toBe(false)
    expect(result.current.error?.message).toBe("Video not found")
  })

  it("should handle fetch error", async () => {
    mockFetch.mockRejectedValueOnce(new Error("Network error"))

    const { result } = renderHook(() => useVideo("1"), {
      wrapper: createWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isError).toBe(true)
    })

    expect(result.current.data).toBeUndefined()
    expect(result.current.isLoading).toBe(false)
    expect(result.current.error).toBeDefined()
  })

  it("should handle non-ok response", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 404,
      statusText: "Not Found",
    })

    const { result } = renderHook(() => useVideo("1"), {
      wrapper: createWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isError).toBe(true)
    })

    expect(result.current.data).toBeUndefined()
    expect(result.current.isLoading).toBe(false)
    expect(result.current.error?.message).toBe("Failed to fetch video")
  })

  it("should handle malformed JSON response", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => {
        throw new Error("Invalid JSON")
      },
    })

    const { result } = renderHook(() => useVideo("1"), {
      wrapper: createWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isError).toBe(true)
    })

    expect(result.current.data).toBeUndefined()
    expect(result.current.isLoading).toBe(false)
    expect(result.current.error).toBeDefined()
  })

  it("should initialize with loading state when id is provided", () => {
    const { result } = renderHook(() => useVideo("1"), {
      wrapper: createWrapper(),
    })

    // Should start in loading state when id is provided
    expect(result.current.isLoading).toBe(true)
    expect(result.current.data).toBeUndefined()
    expect(result.current.error).toBe(null)
  })

  it("should be disabled when id is empty", () => {
    const { result } = renderHook(() => useVideo(""), {
      wrapper: createWrapper(),
    })

    expect(result.current.isLoading).toBe(false)
    expect(result.current.data).toBeUndefined()
    expect(mockFetch).not.toHaveBeenCalled()
  })

  it("should be disabled when id is undefined", () => {
    const { result } = renderHook(
      () => useVideo(undefined as unknown as string),
      {
        wrapper: createWrapper(),
      }
    )

    expect(result.current.isLoading).toBe(false)
    expect(result.current.data).toBeUndefined()
    expect(mockFetch).not.toHaveBeenCalled()
  })

  it("should handle response with undefined data", async () => {
    const mockResponse: ApiResponse<Video> = {
      success: true,
      data: undefined,
      timestamp: "2024-01-15T12:00:00Z",
    }

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    })

    const { result } = renderHook(() => useVideo("1"), {
      wrapper: createWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isError).toBe(true)
    })

    expect(result.current.data).toBeUndefined()
    expect(result.current.error?.message).toBe("Video not found")
  })

  it("should handle different video IDs", async () => {
    const mockVideo: Video = {
      id: "2",
      title: "Different Video",
      description: "Different description",
      thumbnail: "https://example.com/thumb2.jpg",
      duration: 180,
      views: 2000,
      publishedAt: "2024-01-02T00:00:00Z",
      tags: ["different", "video"],
    }

    const mockResponse: ApiResponse<Video> = {
      success: true,
      data: mockVideo,
      timestamp: "2024-01-15T12:00:00Z",
    }

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    })

    const { result } = renderHook(() => useVideo("2"), {
      wrapper: createWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    expect(result.current.data).toEqual(mockVideo)
    expect(mockFetch).toHaveBeenCalledWith("http://localhost:3001/api/videos/2")
  })
})
