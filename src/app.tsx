import { Routes, Route } from "react-router-dom"
import { HomePage } from "@/pages/home-page"
import { PerformanceTestPage } from "@/pages/performance-test-page"

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/videos/:id" element={<HomePage />} />
      <Route path="/performance-test" element={<PerformanceTestPage />} />
    </Routes>
  )
}

export default App
