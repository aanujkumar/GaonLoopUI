import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import { useApp } from '../context/AppContext';
import { ListingBody } from '../components/listings/ListingDetail';

// Shareable page for one listing (WhatsApp links and notifications open this)
export default function ListingPage() {
  const { id } = useParams();
  const { user, tr } = useApp();
  const [row, setRow] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { setRow(null); api(`/listings/${id}`).then(setRow).catch((e) => setErr(e.message)); }, [id, user?.id]);
  return (
    <div className="wrap">
      <p><Link to="/">← {tr('Home', 'होम')}</Link></p>
      {err && <p className="err">{err}</p>}
      {row && <div className="card-box wide"><ListingBody key={`${row.id}-${row.phone}`} row={row} /></div>}
    </div>
  );
}
