/* eslint-disable react-hooks/refs, react-hooks/set-state-in-effect */
import { DependencyList, useCallback, useEffect, useRef, useState } from 'react';

export function useAsyncData<T>(loader: () => Promise<T>, dependencies: DependencyList = []) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);
  const loaderRef = useRef(loader);
  loaderRef.current = loader;
  const dependencyKey = JSON.stringify(dependencies);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setData(await loaderRef.current());
    } catch (nextError) {
      setError(nextError);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [dependencyKey, refresh]);

  return { data, loading, error, refresh };
}
