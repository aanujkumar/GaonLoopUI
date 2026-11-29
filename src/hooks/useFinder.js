import { useEffect, useState } from 'react';
import { api } from '../api';
import { useApp } from '../context/AppContext';

// GET /api/finder with filters. Returns { items, total, pages, loading, error }
export default function useFinder(params) {
  const { user } = useApp();
  const [state, setState] = useState({ items: [], total: 0, pages: 1, loading: true, error: '' });
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null && v !== '0')).toString();
  useEffect(() => {
    let stale = false;
    setState((s) => ({ ...s, loading: true }));
    api(`/finder?${qs}`).then((r) => { if (!stale) setState({ ...r, loading: false, error: '' }); })
      .catch((e) => { if (!stale) setState((s) => ({ ...s, loading: false, error: e.message })); });
    return () => { stale = true; };
  }, [qs, user?.id]);
  return state;
}
