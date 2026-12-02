import NetInfo from '@react-native-async-storage/async-storage';

// Enhanced fetch with retry logic and timeout
export const fetchWithRetry = async (
  url: string, 
  options: RequestInit = {}, 
  maxRetries: number = 3,
  timeoutMs: number = 10000
): Promise<Response> => {
  let lastError: Error;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      // Don't retry on successful responses or client errors (4xx)
      if (response.ok || (response.status >= 400 && response.status < 500)) {
        return response;
      }

      // Server errors (5xx) - retry
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);

    } catch (error) {
      lastError = error as Error;
      
      console.log(`[NetworkUtils] Attempt ${attempt}/${maxRetries} failed:`, error.message);

      // Don't retry on abort errors (timeouts) unless it's the last attempt
      if (error.name === 'AbortError') {
        console.log(`[NetworkUtils] Request timed out after ${timeoutMs}ms`);
      }

      // Wait before retrying (exponential backoff)
      if (attempt < maxRetries) {
        const waitTime = Math.min(1000 * Math.pow(2, attempt - 1), 5000);
        console.log(`[NetworkUtils] Waiting ${waitTime}ms before retry...`);
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
    }
  }

  throw new Error(`Failed after ${maxRetries} attempts. Last error: ${lastError.message}`);
};

// Check network connectivity
export const checkNetworkStatus = async (): Promise<boolean> => {
  try {
    // For Expo/React Native, you'd install @react-native-async-storage/async-storage
    // and use NetInfo, but for now we'll use a simple approach
    const response = await fetch('https://www.google.com', { 
      method: 'HEAD',
      timeout: 5000 
    });
    return response.ok;
  } catch {
    return false;
  }
};

// Optimized fetch for API calls with better error handling
export const apiCall = async (
  url: string,
  options: RequestInit = {},
  retries: number = 2
): Promise<any> => {
  try {
    const response = await fetchWithRetry(url, options, retries, 15000); // 15 second timeout
    
    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('[NetworkUtils] API call failed:', error);
    throw error;
  }
};

// Rate limiter helper
export class RateLimiter {
  private requests: number[] = [];
  private maxRequests: number;
  private timeWindow: number;

  constructor(maxRequests: number = 10, timeWindowMs: number = 60000) {
    this.maxRequests = maxRequests;
    this.timeWindow = timeWindowMs;
  }

  async waitIfNeeded(): Promise<void> {
    const now = Date.now();
    
    // Remove old requests outside the time window
    this.requests = this.requests.filter(time => now - time < this.timeWindow);
    
    if (this.requests.length >= this.maxRequests) {
      const oldestRequest = Math.min(...this.requests);
      const waitTime = this.timeWindow - (now - oldestRequest);
      
      if (waitTime > 0) {
        console.log(`[RateLimiter] Rate limit reached, waiting ${waitTime}ms`);
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
    }
    
    this.requests.push(now);
  }
}