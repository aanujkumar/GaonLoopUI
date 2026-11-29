import { useEffect, useState } from 'react';
import { api } from '../api';
import { useApp } from '../context/AppContext';

// Server-side search with filters, sorting and paging. Returns { items, total, pages, loading, error, refresh }
export default function useListings(params) {
  const { user } = useApp();
  const [state, setState] = useState({ items: [], total: 0, pages: 1, loading: true, error: '' });
  const [tick, setTick] = useState(0);
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null)).toString();
  useEffect(() => {
    let stale = false;
    setState((s) => ({ ...s, loading: true }));
    api(`/listings/search?${qs}`)
      .then((r) => { if (!stale) setState({ ...r, loading: false, error: '' }); })
      .catch((e) => { if (!stale) setState((s) => ({ ...s, loading: false, error: e.message })); });
    return () => { stale = true; };
  }, [qs, tick, user?.id]);
  return { ...state, refresh: () => setTick((x) => x + 1) };
}
