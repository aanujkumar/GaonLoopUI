import { useState } from 'react';
import { api } from '../../api';
import Button from './Button';

// Search a place on the map and hand the chosen result to the parent form for autofill
export default function MapSearch({ onPick }) {
  const [q, setQ] = useState('');
  const [list, setList] = useState([]);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const search = async () => {
    if (q.trim().length < 3) return setMsg('Type at least 3 letters');
    setBusy(true); setMsg('');
    try {
      const r = await api(`/places/search?q=${encodeURIComponent(q)}`);
      setList(r.results); setMsg(r.results.length ? `Source: ${r.provider}` : 'No places found. Fill the details manually.');
    } catch (e) { setMsg(e.message); }
    setBusy(false);
  };
  return (
    <div className="mapsearch">
      <b>📍 Autofill from map</b>
      <div className="ms-row">
        <input aria-label="map search" placeholder="e.g. Sharma Agro Store Tabar Saharanpur" value={q} onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); search(); } }} />
        <Button type="button" className="sm" onClick={search} disabled={busy}>{busy ? '...' : 'Search'}</Button>
      </div>
      {msg && <small>{msg}</small>}
      {list.map((p) => (
        <button type="button" key={p.placeId} className="ms-item" onClick={() => { onPick(p); setList([]); setMsg('Details filled. You can still edit them.'); }}>
          <b>{p.name}</b><small>{p.address}</small>{p.rating != null && <small>⭐ {p.rating} ({p.reviews})</small>}
        </button>
      ))}
    </div>
  );
}
