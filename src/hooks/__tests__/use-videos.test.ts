import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { renderHook, waitFor } from "@testing-library/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import React from "react"
import { useVideos } from "../use-videos"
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

describe("useVideos hook", () => {
  beforeEach(() => {
    mockFetch.mockClear()
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.resetAllMocks()
  })

  it("should fetch videos successfully", async () => {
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

    const mockResponse: ApiResponse<Video[]> = {
      success: true,
      data: mockVideos,
      timestamp: "2024-01-15T12:00:00Z",
    }

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    })

    const { result } = renderHook(() => useVideos(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    expect(result.current.data).toEqual(mockVideos)
    expect(result.current.isLoading).toBe(false)
    expect(result.current.error).toBe(null)
    expect(mockFetch).toHaveBeenCalledWith("http://localhost:3001/api/videos")
  })

  it("should handle empty data response", async () => {
    const mockResponse: ApiResponse<Video[]> = {
      success: true,
      data: [],
      timestamp: "2024-01-15T12:00:00Z",
    }

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    })

    const { result } = renderHook(() => useVideos(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    expect(result.current.data).toEqual([])
    expect(result.current.isLoading).toBe(false)
    expect(result.current.error).toBe(null)
  })

  it("should handle fetch error", async () => {
    mockFetch.mockRejectedValueOnce(new Error("Network error"))

    const { result } = renderHook(() => useVideos(), {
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
      status: 500,
      statusText: "Internal Server Error",
    })

    const { result } = renderHook(() => useVideos(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isError).toBe(true)
    })

    expect(result.current.data).toBeUndefined()
    expect(result.current.isLoading).toBe(false)
    expect(result.current.error).toBeDefined()
    expect(result.current.error?.message).toBe("Failed to fetch videos")
  })

  it("should handle malformed JSON response", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => {
        throw new Error("Invalid JSON")
      },
    })

    const { result } = renderHook(() => useVideos(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isError).toBe(true)
    })

    expect(result.current.data).toBeUndefined()
    expect(result.current.isLoading).toBe(false)
    expect(result.current.error).toBeDefined()
  })

  it("should initialize with loading state", () => {
    const { result } = renderHook(() => useVideos(), {
      wrapper: createWrapper(),
    })

    // Should start in loading state
    expect(result.current.isLoading).toBe(true)
    expect(result.current.data).toBeUndefined()
    expect(result.current.error).toBe(null)
  })

  it("should handle undefined data in response", async () => {
    const mockResponse: ApiResponse<Video[]> = {
      success: true,
      data: undefined,
      timestamp: "2024-01-15T12:00:00Z",
    }

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    })

    const { result } = renderHook(() => useVideos(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true)
    })

    expect(result.current.data).toEqual([])
  })
})
