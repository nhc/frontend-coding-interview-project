# Testing Strategy Documentation

## Overview

This document outlines the comprehensive testing strategy implemented for the vidIQ Optimize application using Vitest, a modern Vite-native testing framework.

## Testing Framework Choice: Vitest

**Why Vitest?**

Based on the analysis from [vitest.dev](https://vitest.dev), Vitest was chosen for the following reasons:

1. **Vite-Native**: Seamlessly integrates with the existing Vite build system
2. **Jest Compatible**: Familiar API for developers coming from Jest
3. **Fast**: Leverages Vite's speed for test execution
4. **ESM Support**: Native support for ES modules and TypeScript
5. **Smart Watch Mode**: Only reruns tests related to changes
6. **Modern**: Built for modern JavaScript/TypeScript projects

## Test Structure

### 1. Utility Functions Tests (`src/lib/__tests__/utils.test.ts`)

**What's Tested:**

- `cn()` function for class name merging
- `formatDuration()` for time formatting
- `formatViews()` for view count formatting
- `formatDate()` for relative date formatting

**Why These Tests Are Important:**

- **Pure Functions**: Easy to test with predictable inputs/outputs
- **Business Logic**: Core formatting logic that affects user experience
- **Edge Cases**: Handle various input scenarios (negative numbers, edge values)
- **Regression Prevention**: Ensure formatting doesn't break with code changes

**Test Coverage:**

- ✅ Normal cases (standard inputs)
- ✅ Edge cases (zero, negative numbers, large values)
- ✅ Boundary conditions (exactly 1000 views, exactly 30 days)
- ✅ Error handling (invalid inputs)

### 2. Custom Hooks Tests (`src/hooks/__tests__/`)

**What's Tested:**

- `useVideos()` hook for fetching video list (7 tests)
- `useVideo()` hook for fetching single video (10 tests)

**Why These Tests Are Important:**

- **Data Fetching Logic**: Critical business logic for API interactions
- **Error Handling**: Ensure proper error states are handled
- **Loading States**: Verify loading indicators work correctly
- **React Query Integration**: Test caching and state management

**Test Coverage:**

- ✅ Successful data fetching with mock API responses
- ✅ Loading states and initialization behavior
- ✅ Error handling (network errors, API errors, malformed JSON)
- ✅ Empty data handling and undefined responses
- ✅ Conditional fetching (enabled/disabled states for empty IDs)
- ✅ Different video IDs and API endpoint variations
- ✅ Non-OK HTTP responses and error message propagation

### 3. Component Tests (`src/components/__tests__/`)

**What's Tested:**

- `VideoCard` component rendering and behavior
- `VideoGrid` component state management
- `VideoModal` component interactions

**Why These Tests Are Important:**

- **User Interface**: Ensure components render correctly
- **User Interactions**: Test click handlers, keyboard events
- **Props Handling**: Verify components respond to different prop values
- **Accessibility**: Test ARIA labels and keyboard navigation

**Test Coverage:**

- ✅ Component rendering with different props
- ✅ User interactions (clicks, keyboard events)
- ✅ Conditional rendering (loading, error, empty states)
- ✅ CSS class application
- ✅ Event handling

## Test Configuration

### Vitest Setup (`vite.config.ts`)

```typescript
test: {
  globals: true,           // Global test functions (describe, it, expect)
  environment: "jsdom",   // Browser-like environment for DOM testing
  setupFiles: ["./src/test/setup.ts"], // Global test setup
}
```

### Test Setup (`src/test/setup.ts`)

- **Environment Variables**: Mock `VITE_API_URL` for consistent testing
- **Global Mocks**: Mock `fetch` globally for API testing
- **React Router**: Mock router hooks for component testing
- **Jest DOM**: Extended matchers for DOM testing

### Package Scripts

```json
{
  "test": "vitest", // Watch mode for development
  "test:ui": "vitest --ui", // Visual test runner
  "test:run": "vitest run", // Single run for CI
  "test:coverage": "vitest run --coverage" // Coverage reports
}
```

## Testing Best Practices Implemented

### 1. **Arrange-Act-Assert Pattern**

```typescript
it("should format duration correctly", () => {
  // Arrange
  const seconds = 125

  // Act
  const result = formatDuration(seconds)

  // Assert
  expect(result).toBe("2:05")
})
```

### 2. **Descriptive Test Names**

- Clear, specific test descriptions
- Focus on behavior, not implementation
- Include expected outcome in the name

### 3. **Comprehensive Edge Case Testing**

- Zero values, negative numbers
- Boundary conditions (exactly 1000, exactly 30 days)
- Invalid inputs and error states

### 4. **Mocking Strategy**

- Mock external dependencies (fetch, React Router)
- Use `vi.fn()` for function mocks
- Mock at the module level for hooks
- Use `React.createElement` instead of JSX in test files to avoid build issues
- Create QueryClient wrapper components for React Query testing

### 5. **Test Isolation**

- Each test is independent
- Proper setup/teardown with `beforeEach`/`afterEach`
- Clear mock resets between tests

## Areas Covered vs. Not Covered

### ✅ **Well Covered Areas**

1. **Utility Functions**: Comprehensive coverage of all formatting functions (23 tests)
2. **Data Fetching**: Complete testing of API hooks with various scenarios (17 tests)
3. **Component Rendering**: Basic rendering and prop handling (33 tests)
4. **User Interactions**: Click handlers and keyboard events
5. **Error Handling**: Network errors, API errors, and edge cases
6. **Loading States**: Proper loading state management and initialization

### ⚠️ **Areas for Future Enhancement**

1. **Integration Tests**: End-to-end user workflows
2. **Accessibility Testing**: Screen reader compatibility
3. **Performance Testing**: Component rendering performance
4. **Visual Regression**: Screenshot comparisons
5. **Error Boundaries**: React error boundary testing

## Running Tests

### Development

```bash
pnpm test          # Watch mode
pnpm test:ui        # Visual test runner
```

### CI/CD

```bash
pnpm test:run       # Single run
pnpm test:coverage  # With coverage
```

## Test Quality Metrics

- **Total Tests**: 73 tests across 6 test files
- **Coverage**: Comprehensive coverage of critical business logic
- **Speed**: All tests run in under 5 seconds (currently ~4 seconds)
- **Reliability**: Tests are deterministic and not flaky
- **Maintainability**: Tests are easy to understand and modify
- **Test Distribution**:
  - Utility Functions: 23 tests
  - Custom Hooks: 17 tests (7 + 10)
  - Components: 33 tests (12 + 6 + 15)

## Benefits of This Testing Strategy

1. **Confidence**: Developers can refactor with confidence
2. **Documentation**: Tests serve as living documentation
3. **Regression Prevention**: Catch bugs before they reach production
4. **Faster Development**: Immediate feedback on code changes
5. **Better Code Quality**: Writing testable code leads to better architecture

## Future Improvements

1. **Add E2E Tests**: Use Playwright for full user journey testing
2. **Visual Testing**: Add screenshot comparison tests
3. **Performance Testing**: Monitor component rendering performance
4. **Accessibility Testing**: Automated a11y testing with axe-core
5. **API Contract Testing**: Ensure API responses match expected schemas

This testing strategy provides a solid foundation for maintaining code quality and preventing regressions while being practical and maintainable for the development team.
