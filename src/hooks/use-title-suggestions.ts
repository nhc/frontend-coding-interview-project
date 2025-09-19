import { useMutation } from "@tanstack/react-query"
import type {
  TitleSuggestionRequest,
  TitleSuggestionResponse,
} from "@/types/api"

const suggestTitles = async (
  request: TitleSuggestionRequest
): Promise<TitleSuggestionResponse> => {
  const response = await fetch(
    "http://localhost:3001/api/videos/suggest-titles",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    }
  )

  if (!response.ok) {
    const errorData = await response.json()
    throw new Error(errorData.message || "Failed to generate title suggestions")
  }

  const data = await response.json()
  return data.data
}

export const useTitleSuggestions = () => {
  return useMutation({
    mutationFn: suggestTitles,
    onError: error => {
      console.error("Title suggestion error:", error)
    },
  })
}
