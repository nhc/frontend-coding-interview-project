import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import OpenAI from "openai"
import type {
  ApiResponse,
  Video,
  TitleSuggestionRequest,
  TitleSuggestionResponse,
} from "@/types/api"
import { mockVideos } from "./mock-videos"

dotenv.config({ path: ".env.local" })

const app = express()
const PORT = 3001

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

app.use(cors())
app.use(express.json())

app.get("/api/videos", (_req, res) => {
  const response: ApiResponse<Video[]> = {
    success: true,
    data: mockVideos,
    timestamp: new Date().toISOString(),
  }
  res.json(response)
})

app.get("/api/videos/:id", (req, res) => {
  const { id } = req.params
  const video = mockVideos.find(videoObj => videoObj.id === id)

  if (!video) {
    const response: ApiResponse<null> = {
      success: false,
      message: "Video not found",
      timestamp: new Date().toISOString(),
    }
    res.status(404).json(response)
    return
  }

  const response: ApiResponse<Video> = {
    success: true,
    data: video,
    timestamp: new Date().toISOString(),
  }
  res.json(response)
})

app.post("/api/videos/suggest-titles", async (req, res) => {
  try {
    const { title, description, tags }: TitleSuggestionRequest = req.body

    if (!title || !description || !tags) {
      const response: ApiResponse<null> = {
        success: false,
        message:
          "Missing required fields: title, description, and tags are required",
        timestamp: new Date().toISOString(),
      }
      res.status(400).json(response)
      return
    }

    const prompt = `Produce 3 suggested titles for the video item that are:
- Enticing and click-worthy
- Accurate to the content
- Memorable and engaging

Current video details:
Title: "${title}"
Description: "${description}"
Tags: ${tags.join(", ")}

Please provide exactly 3 title suggestions, each on a new line, without numbering or bullet points.`

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content:
            "You are a video title optimization expert. Create compelling, accurate, and memorable video titles that will increase click-through rates while staying true to the content.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      max_tokens: 200,
      temperature: 0.7,
    })

    const suggestedTitles =
      completion.choices[0]?.message?.content
        ?.split("\n")
        .filter(line => line.trim().length > 0)
        .slice(0, 3) || []

    const response: ApiResponse<TitleSuggestionResponse> = {
      success: true,
      data: {
        suggestions: suggestedTitles,
      },
      timestamp: new Date().toISOString(),
    }

    res.json(response)
  } catch (error) {
    console.error("Error generating title suggestions:", error)
    const response: ApiResponse<null> = {
      success: false,
      message: "Failed to generate title suggestions",
      timestamp: new Date().toISOString(),
    }
    res.status(500).json(response)
  }
})

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`)
})
