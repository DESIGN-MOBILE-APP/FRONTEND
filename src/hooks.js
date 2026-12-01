// useApi — a tiny data hook: loads on mount + on screen focus, with loading/error/refresh state.
import { useState, useEffect, useCallback, useRef } from 'react';
import { useFocusEffect } from '@react-navigation/native';

export function useApi(fetcher, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const fr = useRef(fetcher);
  fr.current = fetcher;
  const mounted = useRef(true);
  useEffect(() => () => { mounted.current = false; }, []);

  const run = useCallback(async (isRefresh) => {
    if (isRefresh) setRefreshing(true); else setLoading(true);
    try { const d = await fr.current(); if (mounted.current) { setData(d); setError(null); } }
    catch (e) { if (mounted.current) setError(e.message || 'Something went wrong.'); }
    finally { if (mounted.current) { setLoading(false); setRefreshing(false); } }
  }, []); // eslint-disable-line

  useEffect(() => { run(false); }, deps); // eslint-disable-line
  useFocusEffect(useCallback(() => { run(true); }, deps)); // eslint-disable-line

  return { data, loading, error, refreshing, refresh: () => run(true), reload: () => run(false), setData };
}
