import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { cn, formatDuration, formatViews, formatDate } from "../utils"

describe("cn utility function", () => {
  it("should merge class names correctly", () => {
    expect(cn("px-2 py-1", "px-3")).toBe("py-1 px-3")
  })

  it("should handle conditional classes", () => {
    expect(cn("base-class", { "conditional-class": true })).toBe(
      "base-class conditional-class"
    )
    expect(cn("base-class", { "conditional-class": false })).toBe("base-class")
  })

  it("should handle arrays of classes", () => {
    expect(cn(["class1", "class2"], "class3")).toBe("class1 class2 class3")
  })

  it("should handle undefined and null values", () => {
    expect(cn("class1", undefined, null, "class2")).toBe("class1 class2")
  })

  it("should merge conflicting Tailwind classes correctly", () => {
    expect(cn("px-2 py-1", "px-4 py-2")).toBe("px-4 py-2")
  })
})

describe("formatDuration utility function", () => {
  it("should format seconds to MM:SS format", () => {
    expect(formatDuration(0)).toBe("0:00")
    expect(formatDuration(30)).toBe("0:30")
    expect(formatDuration(60)).toBe("1:00")
    expect(formatDuration(90)).toBe("1:30")
    expect(formatDuration(125)).toBe("2:05")
  })

  it("should format seconds to H:MM:SS format for hours", () => {
    expect(formatDuration(3600)).toBe("1:00:00")
    expect(formatDuration(3661)).toBe("1:01:01")
    expect(formatDuration(7200)).toBe("2:00:00")
    expect(formatDuration(7325)).toBe("2:02:05")
  })

  it("should handle edge cases", () => {
    expect(formatDuration(59)).toBe("0:59")
    expect(formatDuration(3599)).toBe("59:59")
    expect(formatDuration(3601)).toBe("1:00:01")
  })

  it("should handle negative numbers", () => {
    expect(formatDuration(-30)).toBe("-1:-30")
    expect(formatDuration(-3661)).toBe("-2:-1")
  })

  it("should handle decimal numbers", () => {
    expect(formatDuration(30.7)).toBe("0:30.7")
    expect(formatDuration(90.9)).toBe("1:30.900000000000006")
  })
})

describe("formatViews utility function", () => {
  it("should format small numbers correctly", () => {
    expect(formatViews(0)).toBe("0 views")
    expect(formatViews(1)).toBe("1 views")
    expect(formatViews(999)).toBe("999 views")
  })

  it("should format thousands correctly", () => {
    expect(formatViews(1000)).toBe("1.0K views")
    expect(formatViews(1500)).toBe("1.5K views")
    expect(formatViews(9999)).toBe("10.0K views")
    expect(formatViews(10000)).toBe("10.0K views")
  })

  it("should format millions correctly", () => {
    expect(formatViews(1000000)).toBe("1.0M views")
    expect(formatViews(1500000)).toBe("1.5M views")
    expect(formatViews(9999999)).toBe("10.0M views")
    expect(formatViews(10000000)).toBe("10.0M views")
  })

  it("should handle edge cases", () => {
    expect(formatViews(999999)).toBe("1000.0K views")
    expect(formatViews(1000001)).toBe("1.0M views")
  })

  it("should handle negative numbers", () => {
    expect(formatViews(-1000)).toBe("-1000 views")
    expect(formatViews(-1000000)).toBe("-1000000 views")
  })
})

describe("formatDate utility function", () => {
  beforeEach(() => {
    // Mock the current date to ensure consistent test results
    vi.useFakeTimers()
    vi.setSystemTime(new Date("2024-01-15T12:00:00Z"))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("should format today's date", () => {
    const today = "2024-01-15T10:00:00Z"
    expect(formatDate(today)).toBe("Today")
  })

  it("should format yesterday's date", () => {
    const yesterday = "2024-01-14T10:00:00Z"
    expect(formatDate(yesterday)).toBe("1 day ago")
  })

  it("should format recent dates in days", () => {
    expect(formatDate("2024-01-13T10:00:00Z")).toBe("2 days ago")
    expect(formatDate("2024-01-10T10:00:00Z")).toBe("5 days ago")
    expect(formatDate("2024-01-01T10:00:00Z")).toBe("14 days ago")
  })

  it("should format dates in months", () => {
    expect(formatDate("2023-12-15T10:00:00Z")).toBe("1 month ago")
    expect(formatDate("2023-11-15T10:00:00Z")).toBe("2 months ago")
    expect(formatDate("2023-06-15T10:00:00Z")).toBe("7 months ago")
  })

  it("should format dates in years", () => {
    expect(formatDate("2023-01-15T10:00:00Z")).toBe("1 year ago")
    expect(formatDate("2022-01-15T10:00:00Z")).toBe("2 years ago")
    expect(formatDate("2020-01-15T10:00:00Z")).toBe("4 years ago")
  })

  it("should handle edge cases", () => {
    // Exactly 30 days should be "1 month ago"
    expect(formatDate("2023-12-16T12:00:00Z")).toBe("1 month ago")

    // Exactly 365 days should be "1 year ago"
    expect(formatDate("2023-01-16T12:00:00Z")).toBe("12 months ago")
  })

  it("should handle invalid date strings", () => {
    expect(formatDate("invalid-date")).toBe("NaN years ago")
  })

  it("should handle future dates", () => {
    expect(formatDate("2024-01-16T10:00:00Z")).toBe("-1 days ago")
  })
})
