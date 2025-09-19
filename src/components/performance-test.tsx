import { useState, useCallback, useRef } from "react"
import { Profiler } from "react"
import { VideoGrid } from "@/components/video-grid"
import { VideoGridStandard } from "@/components/video-grid-standard"
import type { Video } from "@/types/api"

// Generate test data with a large number of videos
const generateTestVideos = (count: number): Video[] => {
  return Array.from({ length: count }, (_, index) => ({
    id: `test-video-${index}`,
    title: `Test Video ${index + 1} - Performance Testing Video with Long Title`,
    description: `This is a test video description for performance testing. Video ${index + 1} contains detailed information about the content.`,
    thumbnail: `https://picsum.photos/320/180?random=${index}`,
    duration: Math.floor(Math.random() * 3600) + 60, // Duration in seconds (1-60 minutes)
    views: Math.floor(Math.random() * 1000000) + 1000,
    publishedAt: new Date(
      Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000
    ).toISOString(),
    tags: [`tag${index % 5}`, `category${index % 3}`, `test`],
  }))
}

interface PerformanceMetrics {
  id: string
  phase: "mount" | "update" | "nested-update"
  actualDuration: number
  baseDuration: number
  startTime: number
  commitTime: number
}

export function PerformanceTest() {
  const [videoCount, setVideoCount] = useState(1000)
  const [metrics, setMetrics] = useState<PerformanceMetrics[]>([])
  const [isRunning, setIsRunning] = useState(false)
  const [currentTest, setCurrentTest] = useState<
    "virtualized" | "standard" | null
  >(null)

  const metricsRef = useRef<PerformanceMetrics[]>([])
  const lastUpdateRef = useRef<number>(0)

  const testVideos = generateTestVideos(videoCount)

  const onRender = useCallback(
    (
      id: string,
      phase: "mount" | "update" | "nested-update",
      actualDuration: number,
      baseDuration: number,
      startTime: number,
      commitTime: number
    ) => {
      const newMetric: PerformanceMetrics = {
        id,
        phase,
        actualDuration,
        baseDuration,
        startTime,
        commitTime,
      }

      // Store in ref to avoid triggering re-renders
      metricsRef.current = [...metricsRef.current, newMetric]

      // Throttle UI updates to prevent infinite loops
      const now = Date.now()
      if (now - lastUpdateRef.current > 100) {
        // Update UI every 100ms max
        setMetrics([...metricsRef.current])
        lastUpdateRef.current = now
      }

      console.log(`Profiler [${id}] ${phase}:`, {
        actualDuration: `${actualDuration.toFixed(2)}ms`,
        baseDuration: `${baseDuration.toFixed(2)}ms`,
        efficiency: `${(((baseDuration - actualDuration) / baseDuration) * 100).toFixed(1)}%`,
      })
    },
    []
  )

  const runPerformanceTest = async () => {
    setIsRunning(true)
    setMetrics([])
    metricsRef.current = []
    lastUpdateRef.current = 0

    // Test virtualized version
    setCurrentTest("virtualized")
    await new Promise(resolve => setTimeout(resolve, 100)) // Small delay to ensure state update

    // Test standard version
    setCurrentTest("standard")
    await new Promise(resolve => setTimeout(resolve, 100))

    setCurrentTest(null)
    setIsRunning(false)
  }

  const clearMetrics = () => {
    setMetrics([])
    metricsRef.current = []
    lastUpdateRef.current = 0
  }

  const getMetricsSummary = () => {
    const virtualizedMetrics = metrics.filter(m => m.id === "VirtualizedGrid")
    const standardMetrics = metrics.filter(m => m.id === "StandardGrid")

    const virtualizedAvg =
      virtualizedMetrics.length > 0
        ? virtualizedMetrics.reduce((sum, m) => sum + m.actualDuration, 0) /
          virtualizedMetrics.length
        : 0

    const standardAvg =
      standardMetrics.length > 0
        ? standardMetrics.reduce((sum, m) => sum + m.actualDuration, 0) /
          standardMetrics.length
        : 0

    return {
      virtualized: {
        count: virtualizedMetrics.length,
        avgDuration: virtualizedAvg,
        totalDuration: virtualizedMetrics.reduce(
          (sum, m) => sum + m.actualDuration,
          0
        ),
      },
      standard: {
        count: standardMetrics.length,
        avgDuration: standardAvg,
        totalDuration: standardMetrics.reduce(
          (sum, m) => sum + m.actualDuration,
          0
        ),
      },
    }
  }

  const summary = getMetricsSummary()

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40 p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-4">
            Performance Test Suite
          </h1>
          <p className="text-gray-600 text-lg">
            Compare performance between virtualized and standard video grid
            implementations
          </p>
        </header>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200/50 p-6 mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            Test Configuration
          </h2>

          <div className="flex items-center space-x-4 mb-6">
            <label className="text-sm font-medium text-gray-700">
              Video Count:
            </label>
            <input
              type="number"
              value={videoCount}
              onChange={e => setVideoCount(parseInt(e.target.value) || 1000)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              min="100"
              max="10000"
              step="100"
            />
            <button
              onClick={runPerformanceTest}
              disabled={isRunning}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isRunning ? "Running Test..." : "Run Performance Test"}
            </button>
            <button
              onClick={clearMetrics}
              className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              Clear Metrics
            </button>
          </div>

          <div className="text-sm text-gray-600">
            <p>
              • Virtualized Grid: Uses TanStack Virtual for efficient rendering
            </p>
            <p>• Standard Grid: Traditional CSS Grid with all items in DOM</p>
            <p>
              • Higher video counts will show more significant performance
              differences
            </p>
          </div>
        </div>

        {summary.virtualized.count > 0 || summary.standard.count > 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200/50 p-6 mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              Performance Summary
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-blue-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-blue-900 mb-2">
                  Virtualized Grid
                </h3>
                <div className="space-y-1 text-sm">
                  <p>
                    <span className="font-medium">Renders:</span>{" "}
                    {summary.virtualized.count}
                  </p>
                  <p>
                    <span className="font-medium">Avg Duration:</span>{" "}
                    {summary.virtualized.avgDuration.toFixed(2)}ms
                  </p>
                  <p>
                    <span className="font-medium">Total Duration:</span>{" "}
                    {summary.virtualized.totalDuration.toFixed(2)}ms
                  </p>
                </div>
              </div>

              <div className="bg-green-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-green-900 mb-2">
                  Standard Grid
                </h3>
                <div className="space-y-1 text-sm">
                  <p>
                    <span className="font-medium">Renders:</span>{" "}
                    {summary.standard.count}
                  </p>
                  <p>
                    <span className="font-medium">Avg Duration:</span>{" "}
                    {summary.standard.avgDuration.toFixed(2)}ms
                  </p>
                  <p>
                    <span className="font-medium">Total Duration:</span>{" "}
                    {summary.standard.totalDuration.toFixed(2)}ms
                  </p>
                </div>
              </div>
            </div>

            {summary.virtualized.avgDuration > 0 &&
              summary.standard.avgDuration > 0 && (
                <div className="mt-4 p-4 bg-yellow-50 rounded-lg">
                  <h4 className="font-semibold text-yellow-900 mb-2">
                    Performance Comparison
                  </h4>
                  <p className="text-sm text-yellow-800">
                    Virtualized is{" "}
                    <span className="font-bold">
                      {summary.standard.avgDuration >
                      summary.virtualized.avgDuration
                        ? `${(summary.standard.avgDuration / summary.virtualized.avgDuration).toFixed(1)}x faster`
                        : `${(summary.virtualized.avgDuration / summary.standard.avgDuration).toFixed(1)}x slower`}
                    </span>{" "}
                    than Standard Grid
                  </p>
                </div>
              )}
          </div>
        ) : null}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200/50 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Virtualized Grid ({videoCount} videos)
              {currentTest === "virtualized" && (
                <span className="ml-2 text-blue-600">● Testing</span>
              )}
            </h2>

            <Profiler id="VirtualizedGrid" onRender={onRender}>
              <div className="h-[600px] overflow-auto border border-gray-200 rounded-lg">
                <VideoGrid videos={testVideos} isLoading={false} error={null} />
              </div>
            </Profiler>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200/50 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Standard Grid ({videoCount} videos)
              {currentTest === "standard" && (
                <span className="ml-2 text-green-600">● Testing</span>
              )}
            </h2>

            <Profiler id="StandardGrid" onRender={onRender}>
              <div className="h-[600px] overflow-auto border border-gray-200 rounded-lg">
                <VideoGridStandard
                  videos={testVideos}
                  isLoading={false}
                  error={null}
                />
              </div>
            </Profiler>
          </div>
        </div>

        {metrics.length > 0 && (
          <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-200/50 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Detailed Metrics
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-2">Component</th>
                    <th className="text-left py-2">Phase</th>
                    <th className="text-left py-2">Actual Duration</th>
                    <th className="text-left py-2">Base Duration</th>
                    <th className="text-left py-2">Efficiency</th>
                  </tr>
                </thead>
                <tbody>
                  {metrics.map((metric, index) => (
                    <tr key={index} className="border-b border-gray-100">
                      <td className="py-2 font-medium">{metric.id}</td>
                      <td className="py-2">{metric.phase}</td>
                      <td className="py-2">
                        {metric.actualDuration.toFixed(2)}ms
                      </td>
                      <td className="py-2">
                        {metric.baseDuration.toFixed(2)}ms
                      </td>
                      <td className="py-2">
                        {(
                          ((metric.baseDuration - metric.actualDuration) /
                            metric.baseDuration) *
                          100
                        ).toFixed(1)}
                        %
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
