import { useState, useEffect, useRef } from 'react';

/**
 * 通用数据获取 Hook
 * 先尝试从后端 API 获取，失败时自动降级到本地模拟数据
 *
 * @param {Function} apiFn - API 调用函数（返回 Promise）
 * @param {Function} mockFn - 本地模拟数据函数（同步返回）
 * @param {Array} deps - 依赖数组，变化时重新获取
 */
export function useData(apiFn, mockFn, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState(''); // 'api' | 'mock'
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    let cancelled = false;

    async function fetchData() {
      setLoading(true);
      try {
        const apiData = await apiFn();
        if (!cancelled && mountedRef.current) {
          if (apiData !== null) {
            setData(apiData);
            setSource('api');
          } else {
            // API 失败，降级到模拟数据
            setData(mockFn());
            setSource('mock');
          }
        }
      } catch (err) {
        if (!cancelled && mountedRef.current) {
          console.warn('[useData] fallback to mock:', err);
          setData(mockFn());
          setSource('mock');
        }
      } finally {
        if (!cancelled && mountedRef.current) {
          setLoading(false);
        }
      }
    }

    fetchData();

    return () => {
      cancelled = true;
      mountedRef.current = false;
    };
  }, deps);

  return { data, loading, source };
}
