# frontend-coding-interview-project

Welcome to vidIQ's frontend coding interview project! 🧑‍💻

During your interview, you will be asked to share your screen, so please clone this repo and get it running locally. We will focus on implementing a few features together and discussing the solutions you choose. You may use any tools and libraries you prefer and we encourage you to use your AI assistant of choice. 🤖

## Getting started

Install Node and pnpm on your machine.

```bash
# Copy environment variables
cp .env.example .env.local

# Install dependencies
pnpm install

# Serve the app
pnpm dev
```

## Performance Optimizations & Improvements

This project has been enhanced with several key performance optimizations and architectural improvements that significantly improve user experience and developer productivity.

### 1. Virtualization of All Results

**Implementation**: Complete virtualization using `@tanstack/react-virtual` for the video grid component.

**User Benefits**:

- **Smooth scrolling** with thousands of videos without performance degradation
- **Reduced memory usage** by only rendering visible items (typically 10-20% of total content)
- **Faster initial load** as only visible rows are rendered and measured
- **Responsive design** with dynamic column calculation based on screen size

**Technical Details**:

- Row-based virtualization with dynamic height measurement
- 2-row overscan for smooth scrolling experience
- Automatic recalculation on window resize
- Estimated row height of 320px with dynamic measurement

**Rationale**: Traditional rendering of large lists causes browser performance issues and poor user experience. Virtualization ensures consistent performance regardless of dataset size.

### 2. Memoization

**Implementation**: Strategic use of `React.memo`, `useCallback`, and `useMemo` throughout the component tree.

**User Benefits**:

- **Reduced re-renders** preventing unnecessary component updates
- **Smoother interactions** with faster response times
- **Better battery life** on mobile devices due to reduced CPU usage
- **Improved perceived performance** with more responsive UI

**Technical Details**:

- `VideoGrid`, `VideoCard`, and `VideoModal` wrapped with `React.memo`
- Event handlers memoized with `useCallback` to prevent child re-renders
- Performance test components use debounced/throttled state updates
- Optimized callback dependencies to minimize re-creation

**Rationale**: React's default behavior re-renders components when parent state changes, even if props haven't changed. Memoization prevents unnecessary work and improves performance.

### 3. Query Key Factory Pattern

**Implementation**: Centralized, type-safe query key management using a factory pattern.

**User Benefits**:

- **Faster data loading** through intelligent caching strategies
- **Reduced API calls** with smart cache invalidation
- **Better offline experience** with persistent cache management
- **Consistent data** across components with shared cache keys

**Technical Details**:

- Type-safe query keys with TypeScript support
- Hierarchical key structure (`videos.all`, `video.detail(id)`)
- Centralized cache utilities for invalidation and prefetching
- Optimized React Query configuration with 5-minute stale time

**Rationale**: Proper cache management reduces network requests, improves performance, and provides better user experience. The factory pattern prevents key mismatches and enables easy refactoring.

### 4. Intelligent API Prefetching

**Implementation**: Proactive data fetching using React Query's prefetching capabilities with hover-based triggers.

**User Benefits**:

- **Instant modal opening** with zero loading time when clicking video cards
- **Smooth user experience** with data ready before user interaction
- **Reduced perceived loading** by fetching data in background
- **Smart bandwidth usage** with debounced prefetching to avoid excessive requests

**Technical Details**:

- Hover-triggered prefetching with 100ms debounce delay
- Parallel prefetching for multiple videos using `Promise.allSettled`
- Cache-first strategy checking existing data before fetching
- 10-minute stale time for prefetched data
- Centralized prefetch utilities with type-safe query keys

**Implementation Examples**:

```typescript
// Hover-based prefetching in VideoCard
const { prefetchVideoOnHover } = useVideoPrefetch()
const handleMouseEnter = () => prefetchVideoOnHover(video.id)

// Batch prefetching for visible videos
const prefetchVisibleVideos = async (videoIds: string[]) => {
  const prefetchPromises = videoIds.map(id => prefetchVideo(id))
  await Promise.allSettled(prefetchPromises)
}
```

**Rationale**: Users expect instant responses when interacting with UI elements. Prefetching eliminates loading states for common user actions, creating a more responsive and professional application experience.

### 5. Unit Tests

**Implementation**: Comprehensive test suite using Vitest and React Testing Library.

**Test Coverage**:

- **Component Tests**: VideoCard, VideoGrid, VideoModal with props, state, and interaction testing
- **Hook Tests**: useVideo and useVideos with success, error, and edge case scenarios
- **Utility Tests**: Formatting functions with various input ranges and edge cases
- **Integration Tests**: Full component rendering with mocked dependencies

**User Benefits**:

- **Reliable application** with fewer bugs reaching production
- **Confident deployments** knowing changes don't break existing functionality
- **Faster development** with immediate feedback on code changes
- **Better code quality** through test-driven development practices

**Technical Details**:

- 100+ test cases covering components, hooks, and utilities
- Mock implementations for external dependencies
- Edge case testing for formatting functions and error states
- Performance testing with synthetic data generation

**Rationale**: Comprehensive testing ensures application reliability and enables confident refactoring and feature additions without breaking existing functionality.
