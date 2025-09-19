# React Query DevTools Guide

## Overview

React Query DevTools has been successfully installed and configured in the vidIQ Optimize application. This powerful debugging tool provides real-time insights into your React Query cache, queries, and mutations.

## Installation Summary

### **Dependencies Added**

```json
{
  "@tanstack/react-query-devtools": "^5.89.0"
}
```

### **Configuration**

- **File**: `src/main.tsx`
- **Integration**: Added `<ReactQueryDevtools initialIsOpen={false} />`
- **Optimized QueryClient**: Using advanced caching configuration from `src/lib/query-client.ts`

## How to Use DevTools

### **1. Accessing DevTools**

#### **Development Mode**

1. Start the development server: `pnpm run dev`
2. Open your browser to `http://localhost:5173`
3. Look for the **React Query** icon in the bottom-left corner
4. Click the icon to open the DevTools panel

#### **DevTools Panel Features**

- **Query Explorer**: View all active queries and their states
- **Cache Inspector**: Examine cached data and metadata
- **Query Timeline**: See query execution history
- **Network Tab**: Monitor API requests and responses

### **2. Key DevTools Features**

#### **Query States**

- **Fresh**: Data is up-to-date
- **Stale**: Data exists but may be outdated
- **Loading**: Currently fetching data
- **Error**: Query failed with an error
- **Inactive**: Query is not currently being used

#### **Cache Management**

- **View cached data** for each query
- **Inspect query keys** (now using our factory pattern!)
- **Monitor stale times** and garbage collection
- **Track background refetches**

#### **Performance Monitoring**

- **Query execution times**
- **Cache hit/miss ratios**
- **Background sync activity**
- **Memory usage patterns**

### **3. Debugging Common Issues**

#### **Cache Not Working**

1. Check if query keys match exactly
2. Verify stale time configuration
3. Look for query invalidation events
4. Check if data is being garbage collected

#### **Prefetching Issues**

1. Monitor hover events in DevTools
2. Check if prefetch queries are being created
3. Verify query key consistency
4. Look for network request timing

#### **Background Sync Problems**

1. Check refetch interval settings
2. Monitor visibility change events
3. Verify network reconnection handling
4. Look for background refetch activity

### **4. Using with Our Query Key Factory**

#### **Benefits You'll See**

- **Consistent query keys**: All keys follow the same pattern
- **Type safety**: TypeScript errors prevent key mismatches
- **Easy debugging**: Predictable key structure
- **Cache invalidation**: Clear hierarchy for invalidation

#### **Example Query Keys in DevTools**

```
["videos", "list"]           // Videos list query
["video", "detail", "123"]   // Individual video query
```

### **5. Advanced DevTools Features**

#### **Query Inspector**

- **Data**: View the actual cached data
- **Status**: Current query state
- **Observers**: Components using this query
- **Timeline**: Query execution history

#### **Cache Explorer**

- **All Queries**: Complete cache overview
- **Query Details**: Individual query information
- **Cache Statistics**: Performance metrics
- **Memory Usage**: Cache size and efficiency

#### **Network Monitoring**

- **Request/Response**: Full API call details
- **Timing**: Request duration and timing
- **Retry Logic**: Failed request retry attempts
- **Background Requests**: Automatic refetch activity

### **6. Performance Optimization Tips**

#### **Using DevTools Data**

1. **Identify slow queries**: Look for long execution times
2. **Optimize cache settings**: Adjust stale times based on usage
3. **Reduce unnecessary refetches**: Check refetch triggers
4. **Improve prefetching**: Monitor hover-to-click timing

#### **Cache Efficiency**

1. **Monitor cache hit rates**: Higher is better
2. **Check garbage collection**: Ensure proper cleanup
3. **Optimize query keys**: Use consistent patterns
4. **Background sync**: Balance freshness vs performance

### **7. Troubleshooting**

#### **DevTools Not Appearing**

- Ensure you're in development mode (`NODE_ENV=development`)
- Check browser console for errors
- Verify React Query version compatibility
- Try refreshing the page

#### **Performance Issues**

- Use DevTools to identify slow queries
- Check for excessive background refetches
- Monitor memory usage patterns
- Optimize cache configuration

#### **Cache Inconsistencies**

- Use query key factory for consistency
- Check invalidation logic
- Verify stale time settings
- Monitor garbage collection

## Production Considerations

### **DevTools in Production**

- DevTools are **automatically excluded** from production builds
- No performance impact in production
- Safe to leave in codebase

### **Monitoring in Production**

- Use React Query's built-in logging
- Implement custom cache monitoring
- Set up performance tracking
- Monitor API response times

## Next Steps

### **Immediate Benefits**

1. **Real-time debugging** of cache behavior
2. **Performance monitoring** of queries
3. **Easy identification** of optimization opportunities
4. **Visual confirmation** of prefetching working

### **Advanced Usage**

1. **Custom DevTools panels** for specific needs
2. **Integration with other debugging tools**
3. **Performance profiling** and optimization
4. **Cache strategy validation**

## Example DevTools Workflow

### **Debugging Prefetching**

1. Open DevTools
2. Hover over a video card
3. Watch for new query creation in timeline
4. Verify query key matches expected pattern
5. Check if data is cached correctly

### **Monitoring Cache Performance**

1. Navigate through the app
2. Watch cache hit/miss ratios
3. Monitor background refetch activity
4. Check memory usage patterns
5. Optimize based on findings

The React Query DevTools provide invaluable insights into your caching strategy and help ensure optimal performance! 🚀
