import { InteractionManager } from 'react-native';

// Debounce function to prevent excessive calls
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(null, args), wait);
  };
};

// Throttle function to limit function calls
export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func.apply(null, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
};

// Run heavy operations after interactions to prevent UI blocking
export const runAfterInteractions = <T>(callback: () => T): Promise<T> => {
  return new Promise((resolve) => {
    InteractionManager.runAfterInteractions(() => {
      resolve(callback());
    });
  });
};

// Chunk processing for large arrays
export const processInChunks = async <T, R>(
  array: T[],
  processor: (item: T) => R,
  chunkSize: number = 50
): Promise<R[]> => {
  const results: R[] = [];
  
  for (let i = 0; i < array.length; i += chunkSize) {
    const chunk = array.slice(i, i + chunkSize);
    const chunkResults = chunk.map(processor);
    results.push(...chunkResults);
    
    // Allow UI to update between chunks
    await new Promise(resolve => setTimeout(resolve, 0));
  }
  
  return results;
};

// Memory-friendly operation wrapper
export const withMemoryOptimization = <T extends (...args: any[]) => any>(
  func: T
): ((...args: Parameters<T>) => ReturnType<T>) => {
  return (...args: Parameters<T>) => {
    // Clear any potential memory leaks before operation
    if (global.gc) {
      global.gc();
    }
    
    const result = func.apply(null, args);
    
    // Optional cleanup after operation
    if (global.gc) {
      setTimeout(() => global.gc(), 1000);
    }
    
    return result;
  };
};