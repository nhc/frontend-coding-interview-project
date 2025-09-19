import "@testing-library/jest-dom"
import { vi } from "vitest"

// Mock environment variables for tests
Object.defineProperty(import.meta, "env", {
  value: {
    VITE_API_URL: "http://localhost:3001",
  },
  writable: true,
})

// Mock fetch globally for tests
global.fetch = vi.fn()

// Mock React Router
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom")
  return {
    ...actual,
    useNavigate: () => vi.fn(),
    useParams: () => ({}),
  }
})
