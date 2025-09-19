# Performance Test Suite

This performance test suite compares the rendering performance between the virtualized and standard video grid implementations using React's `<Profiler>` component.

## Features

- **Side-by-side comparison** of virtualized vs standard video grids
- **Configurable video count** (100-10,000 videos)
- **Real-time performance metrics** using React Profiler
- **Detailed performance analysis** with render times and efficiency calculations
- **Visual performance summary** with comparison charts

## How to Use

1. Navigate to `/performance-test` in your browser
2. Adjust the video count using the input field (higher counts show more significant differences)
3. Click "Run Performance Test" to measure both implementations
4. View the performance summary and detailed metrics

## Performance Metrics

The test measures:

- **Actual Duration**: Time spent rendering the component tree
- **Base Duration**: Estimated time without optimizations
- **Efficiency**: Percentage improvement from optimizations
- **Render Count**: Number of times each component rendered

## Expected Results

- **Small lists (< 100 videos)**: Minimal performance difference
- **Medium lists (100-1000 videos)**: Virtualized grid shows moderate improvement
- **Large lists (1000+ videos)**: Virtualized grid shows significant performance gains

## Technical Details

- Uses React's `<Profiler>` component as documented in the [React Profiler documentation](https://react.dev/reference/react/Profiler)
- Generates synthetic test data with realistic video properties
- Measures both mount and update phases
- Provides detailed console logging for debugging

## Files

- `src/components/performance-test.tsx` - Main performance test component
- `src/pages/performance-test-page.tsx` - Test page wrapper
- `src/components/video-grid.tsx` - Virtualized implementation
- `src/components/video-grid-standard.tsx` - Standard implementation
