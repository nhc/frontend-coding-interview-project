### High-Level Functionality Analysis

- **Primary purpose**: A frontend interview project showcasing an AI-branded video optimization app UI. It lists videos from a local Express API and shows details in a modal. Intended for collaborative implementation during an interview.
- **Key features**:
  - **Video listing** with skeleton loading states.
  - **Video detail modal** routed via `/videos/:id` while keeping the grid visible in the background.
  - **Data fetching** via React Query from a local Express server serving mock data.
- **Main workflows**:
  - User visits `/` → grid loads via `useVideos` → user clicks a card → navigates to `/videos/:id` → `VideoModal` opens and fetches that video via `useVideo` → user closes modal → returns to `/`.
- **Stack**:
  - React 19, React Router 7, TanStack React Query 5, Vite 7, Tailwind CSS 4, Radix UI primitives (unused currently), Express 5 (local API), TypeScript 5.8.

### Code Structure & Architecture

- **Structure overview**:
  - `src/main.tsx`: React root, providers, router.
  - `src/app.tsx`: Routes (`/`, `/videos/:id`).
  - `src/pages/home-page.tsx`: Page shell, header, grid, controls modal visibility via route param.
  - `src/components/*`: Presentational components for grid, cards, modal, skeletons; `components/ui/*` contains generic Radix-based UI primitives.
  - `src/hooks/*`: Data-fetching hooks using React Query.
  - `src/types/api.ts`: Shared types for API shapes.
  - `server/api.ts`: Express API serving `mock-videos.ts`.
  - `src/lib/utils.ts`: UI helpers like `formatDuration` and `cn`.
  - Build/config: `vite.config.ts`, `tsconfig*.json`, `eslint.config.js`, `index.html`, `src/index.css`.
- **Pattern**: Monorepo-style single frontend app with a colocated mock backend. Client-side routing + modal pattern; data fetching via React Query; Tailwind-driven styling. This is a single SPA with a small local API, not microservices or MVC.
- **Component interaction**:
  - `HomePage` gets `id` from router params and data from `useVideos`, renders `VideoGrid`. When `id` is truthy, `VideoModal` mounts and calls `useVideo(id)`.
  - `VideoGrid` maps `videos` to `VideoCard` links. `VideoCard` builds a `Link` to `/videos/{id}`.
  - `VideoModal` fetches the video, handles ESC and backdrop click, and toggles `body` overflow.
- **Entry points & flows**:
  - App bootstrap:

```10:18:/Users/neilcharlton/repos/2025/new-job/frontend-coding-interview-project/src/main.tsx
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </BrowserRouter>
  </StrictMode>
)
```

- Routing:

```6:9:/Users/neilcharlton/repos/2025/new-job/frontend-coding-interview-project/src/app.tsx
<Routes>
  <Route path="/" element={<HomePage />} />
  <Route path="/videos/:id" element={<HomePage />} />
</Routes>
```

- **Data flow & state**:
  - Global server state via React Query; no global client state beyond route param.
  - `useVideos` fetches list; `useVideo` fetches single video by id; both rely on `import.meta.env.VITE_API_URL`.

### Code Quality & Issues Assessment

- **Bug: CSS root selector typo disables design tokens**
  - In `src/index.css`, `::root` should be `:root` (single colon). This likely prevents CSS variables from being applied globally.

```44:49:/Users/neilcharlton/repos/2025/new-job/frontend-coding-interview-project/src/index.css
::root {
  --radius: 0.625rem;
  --background: oklch(1 0 0);
  --foreground: oklch(0.145 0 0);
  --card: oklch(1 0 0);
  --card-foreground: oklch(0.145 0 0);
```

- Fix: change `::root` → `:root`.

- **Bug/Config gap: Missing `.env.example` and default API URL**
  - Hooks require `VITE_API_URL`:

```4:8:/Users/neilcharlton/repos/2025/new-job/frontend-coding-interview-project/src/hooks/use-videos.ts
const fetchVideos = async (): Promise<Video[]> => {
  const response = await fetch(`${import.meta.env.VITE_API_URL}/api/videos`)

  if (!response.ok) throw new Error("Failed to fetch videos")
```

- README instructs `cp .env.example .env.local`, but no `.env.example` is present. Without `VITE_API_URL`, fetch will hit `undefined/api/...` and fail. Add `.env.example` with `VITE_API_URL=http://localhost:3001` and consider a code fallback default.

- **Error handling and UX**
  - `VideoGrid` displays errors with `error.message`; good. Consider surfacing HTTP status.
  - `useVideo` throws with "Failed to fetch video" or server message; modal shows a friendly error and allows closing.

- **Performance**
  - Images lack `loading="lazy"` and `decoding="async"`. Adding them reduces LCP and bandwidth.
  - Skeleton grid default `count=50` may over-render on small devices; consider responsive counts or virtualization for large lists.
  - React Query defaults (no `staleTime`) cause frequent refetches when remounting; acceptable here but can be tuned.

- **Accessibility**
  - `VideoModal` close button has `aria-label`; good. Add `role="dialog"` and `aria-modal="true"` on the modal container for better a11y.

- **Security**
  - API enables wide-open CORS in dev. Acceptable for local use; document constraints for prod.

- **Consistency & style**
  - Some components use `function` declarations (`App`, `VideoGrid`, etc.). Project guidelines may prefer `const` arrow functions for consistency.

### Technical Debt & Improvement Opportunities

- **Refactoring opportunities**
  - Add a small API client wrapper to centralize base URL, timeouts (AbortController), and error normalization.
  - Extract date/view formatting helpers from `VideoCard` into `lib/utils` alongside `formatDuration` for reuse and testability.
  - Convert components to arrow functions for consistency.

- **Env & DX**
  - Provide `.env.example` and validate required envs at startup. Optionally default to `http://localhost:3001` when missing in dev.

- **Tests**
  - Add unit tests for `formatDuration` and formatting helpers.
  - Component tests for `VideoGrid` loading/error/empty states.
  - Integration tests with MSW for `useVideos`/`useVideo` and modal behavior on route change.

- **Dependencies**
  - Stack is current (React 19, Vite 7, Tailwind 4). Keep Express 5 and React Router 7 updated; no deprecated patterns detected.

- **Scalability**
  - Implement pagination or infinite scrolling.
  - Add virtualization (e.g., `react-virtual`) for large lists.
  - Consider image CDN params for responsive sizes.

### File-by-File Notes (selected)

- `src/pages/home-page.tsx`
  - Uses `useParams` to control modal rendering; clean pattern. Consider debouncing route transitions if adding animations.

- `src/components/video-card.tsx`
  - Add `loading="lazy" decoding="async"` to `<img>`.
  - Extract `formatViews` and `formatDate` into `lib/utils` for reuse.

- `src/components/video-modal.tsx`
  - Consider `role="dialog" aria-modal="true"` and returning focus to the trigger link on close for a11y.

- `src/hooks/use-videos.ts` and `src/hooks/use-video.ts`
  - Add a default base URL and small retry/backoff strategy via React Query options if desired. Also consider `staleTime` and `gcTime` for UX.

- `server/api.ts`
  - Dev server:

```10:18:/Users/neilcharlton/repos/2025/new-job/frontend-coding-interview-project/server/api.ts
const PORT = 3001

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
```

- Path alias `@/types/api` works due to tsconfig path mapping. Ensure the runner (tsx) reads `tsconfig.json` (it does in this setup).

- `src/index.css`
  - Tailwind 4 setup is correct, but the `:root` typo should be fixed. Consider scoping CSS variables to align with a design token strategy.

### Actionable Recommendations (prioritized)

1. Fix `:root` typo in `src/index.css` to enable design tokens.
2. Add `.env.example` with `VITE_API_URL=http://localhost:3001` and reference it in README; optionally add a client-side default base URL.
3. Add `loading="lazy" decoding="async"` to images; consider responsive `sizes`.
4. Extract `formatViews` and `formatDate` to `src/lib/utils.ts`; add unit tests.
5. Tweak React Query options: set `staleTime` (e.g., 30–60s) and possibly `retry: 1` for better UX.
6. Improve modal a11y with `role="dialog" aria-modal="true"` and focus management.
7. Consider virtualization for large lists; reduce skeleton count on small screens.
8. Add an API wrapper with base URL, timeout via `AbortController`, and consistent error shapes.

### Appendix: Key References

- Routing and providers: `src/main.tsx`, `src/app.tsx`
- Data fetching hooks: `src/hooks/use-videos.ts`, `src/hooks/use-video.ts`
- UI: `src/components/video-grid.tsx`, `src/components/video-card.tsx`, `src/components/video-modal.tsx`
- API: `server/api.ts`, `server/mock-videos.ts`
- Types: `src/types/api.ts`
- Styles: `src/index.css`
