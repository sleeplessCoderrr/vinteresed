import { createContext, useContext, useState, useCallback, ReactNode, useRef, useEffect } from 'react';

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

interface CacheContextType {
  get: <T>(key: string) => T | undefined;
  set: <T>(key: string, data: T, ttl?: number) => void;
  invalidate: (key: string) => void;
  invalidatePrefix: (prefix: string) => void;
}

const CacheContext = createContext<CacheContextType | undefined>(undefined);

const DEFAULT_TTL = 60000;

export function CacheProvider({ children }: { children: ReactNode }) {
  const cache = useRef<Map<string, CacheEntry<any>>>(new Map());

  const get = useCallback(<T,>(key: string): T | undefined => {
    const entry = cache.current.get(key);
    if (!entry) return undefined;
    
    if (Date.now() - entry.timestamp > DEFAULT_TTL) {
      cache.current.delete(key);
      return undefined;
    }
    
    return entry.data as T;
  }, []);

  const set = useCallback(<T,>(key: string, data: T, _ttl?: number) => {
    cache.current.set(key, {
      data,
      timestamp: Date.now(),
    });
  }, []);

  const invalidate = useCallback((key: string) => {
    cache.current.delete(key);
  }, []);

  const invalidatePrefix = useCallback((prefix: string) => {
    const keys = Array.from(cache.current.keys());
    keys.forEach(key => {
      if (key.startsWith(prefix)) {
        cache.current.delete(key);
      }
    });
  }, []);

  return (
    <CacheContext.Provider value={{ get, set, invalidate, invalidatePrefix }}>
      {children}
    </CacheContext.Provider>
  );
}

export function useCache() {
  const context = useContext(CacheContext);
  if (!context) {
    throw new Error('useCache must be used within a CacheProvider');
  }
  return context;
}

export function useCachedData<T>(
  key: string,
  fetcher: () => Promise<T>,
  options?: { enabled?: boolean; refetchOnMount?: boolean }
) {
  const { get, set } = useCache();
  const [data, setData] = useState<T | undefined>(() => get<T>(key));
  const [loading, setLoading] = useState(!get<T>(key));
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async () => {
    const cached = get<T>(key);
    if (cached && !options?.refetchOnMount) {
      setData(cached);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const result = await fetcher();
      set(key, result);
      setData(result);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  }, [key, fetcher, get, set, options?.refetchOnMount]);

  useEffect(() => {
    if (options?.enabled === false) return;
    fetchData();
  }, [fetchData, options?.enabled]);

  const refetch = useCallback(() => {
    return fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch };
}
