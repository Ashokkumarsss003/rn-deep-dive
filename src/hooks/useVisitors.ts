import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { listVisitors } from '../db/visitorRepository';
import { Visitor } from '../types/visitor';

type LoadMode = 'silent' | 'refresh';

export function useVisitors(search: string) {
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [loading, setLoading] = useState(true);       // first load only: avoids flicker on later reloads
  const [refreshing, setRefreshing] = useState(false); // pull-to-refresh
  const [error, setError] = useState(false);
  const requestId = useRef(0);                         // ignore results of outdated queries

  const load = useCallback(async (mode: LoadMode = 'silent') => {
    const id = ++requestId.current;
    if (mode === 'refresh') setRefreshing(true);
    try {
      const rows = await listVisitors(search);
      if (id !== requestId.current) return;
      setVisitors(rows);
      setError(false);
    } catch (e) {
      if (id !== requestId.current) return;
      console.error('listVisitors failed', e);
      setError(true);
    } finally {
      if (id === requestId.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, [search]);

  // Runs on focus AND whenever `search` changes (load changes identity).
  // This also refreshes the list after returning from Add / Edit / Delete.
  useFocusEffect(
    useCallback(() => {
      load('silent');
      return () => { requestId.current++; }; // drop in-flight results after blur/unmount
    }, [load]),
  );

  const reload = useCallback(() => load('refresh'), [load]);

  return { visitors, loading, refreshing, error, reload };
}