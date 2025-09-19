## 🔑 Powerful TypeScript Patterns (applied to _your_ repo)

### 1. **Branded & Nominal Types**

➡️ Prevent mixing incompatible `string` values that _look_ the same.

```ts
// types/ids.ts
type Brand<K, T> = K & { __brand: T }

export type VideoId = Brand<string, "VideoId">
export type UserId = Brand<string, "UserId">
```

- Ensures a `VideoId` isn’t accidentally passed where a `UserId` is expected.
- Helpful in APIs like `useVideo(id: VideoId)` to avoid silly ID mix‑ups.

📌 **Where in repo**: `useVideo` and `VideoCard` props → enforce _only_ `VideoId`.

---

### 2. **Discriminated Unions for API Responses**

➡️ Eliminate “stringly‑typed” error handling.

```ts
// types/api.ts
type ApiResponse<T> =
  | { status: "success"; data: T }
  | { status: "error"; error: string }

function isError<T>(
  res: ApiResponse<T>
): res is { status: "error"; error: string } {
  return res.status === "error"
}
```

Usage:

```ts
const res: ApiResponse<Video[]> = await fetchVideos()

if (isError(res)) {
  // TS knows res.error exists
} else {
  // TS knows res.data exists
}
```

📌 **Where in repo**: `server/api.ts`, `useVideos`, `useVideo`.
→ Makes **error handling robust & type‑safe**.

---

### 3. **Utility Types for Clean Components**

➡️ Instead of redefining props everywhere, use utilities:

```ts
// VideoCard should inherit props cleanly:
type VideoCardProps = React.ComponentProps<"div"> & {
  video: Video
}
```

- This automatically gives `className`, `id`, etc. without repeating.
- Keeps component props _robust_ while extending with your own.

📌 **Where**: `VideoCard.tsx`, `Button.tsx`.

---

### 4. **Generics for Hooks**

➡️ Custom hooks can be **generic** to avoid repetitive types.

```ts
function useApi<T>(path: string) {
  return useQuery<T>({
    queryKey: [path],
    queryFn: async () => {
      const res = await fetch(`${import.meta.env.VITE_API_URL}${path}`)
      if (!res.ok) throw new Error("Network error")
      return (await res.json()) as T
    },
  })
}

// Using it:
const { data: videos } = useApi<Video[]>("/api/videos")
const { data: video } = useApi<Video>(`/api/videos/${id}`)
```

- Prevents duplicating fetch logic in `useVideo` and `useVideos`.
- Ensures API types flow automatically.

---

### 5. **Mapped Types for Consistency**

➡️ Build strongly‑typed configs from your models.

```ts
// Ensure UI labels always match Video fields
type VideoFieldLabels = {
  [K in keyof Video]: string
}

const VIDEO_LABELS: Partial<VideoFieldLabels> = {
  title: "Video Title",
  views: "View Count",
}
```

- If field names change in `Video`, TS will flag mismatches.

📌 **Where**: For UI components like `VideoModal` when mapping metadata.

---

### 6. **Exhaustive Checking with `never`**

➡️ Great for enums and unions.

```ts
type VideoStatus = "draft" | "published" | "archived"

function getStatusLabel(status: VideoStatus) {
  switch (status) {
    case "draft":
      return "Draft"
    case "published":
      return "Published"
    case "archived":
      return "Archived"
    default:
      const _exhaustive: never = status
      return _exhaustive
  }
}
```

- If someone adds `"deleted"` in the future, TS will catch missing cases.

📌 **Where**: Future features (video status, filtering, etc.).

---

### 7. **Type‑safe Styling Helpers**

➡️ Stop passing arbitrary strings for classNames.

```ts
// Tailwind variants pattern
type ButtonVariant = "primary" | "secondary" | "danger"

const buttonStyles: Record<ButtonVariant, string> = {
  primary: "bg-blue-600 text-white",
  secondary: "bg-gray-200 text-black",
  danger: "bg-red-600 text-white",
}

function Button({ variant = "primary", ...props }: { variant?: ButtonVariant } & React.ComponentProps<"button">) {
  return <button className={buttonStyles[variant]} {...props} />
}
```

- Ensures only valid variants allowed.
- Makes UI **future‑proof & maintainable**.

📌 **Where**: Your `src/components/ui/Button.tsx`.

---

### 🚨 Bonus Power Pattern: **Zod Schemas + Inferred Types**

Use runtime validators like **Zod** + TS inference → ensures _API data always matches types_.

```ts
import { z } from "zod"

const VideoSchema = z.object({
  id: z.string(),
  title: z.string(),
  views: z.number(),
  createdAt: z.string(),
})

type Video = z.infer<typeof VideoSchema>
```

- Gives both **runtime safety** (errors in dev if schema fails) AND **compile‑time types**.
  📌 **Where**: `useVideos`, `useVideo` — validating server responses.
