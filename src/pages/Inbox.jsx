import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { api } from '../api';
import { useApp } from '../context/AppContext';
import { waLink } from '../utils/whatsapp';
import PageHeader from '../components/common/PageHeader';
import EmptyState from '../components/common/EmptyState';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';

const TONE = { pending: 'orange', accepted: 'green', declined: 'red' };

// Contact requests. Received: people who applied / want to help / are interested in my listings. Sent: my own requests.
export default function Inbox() {
  const { user, notify, tr } = useApp();
  const [box, setBox] = useState('received');
  const [rows, setRows] = useState([]);
  const load = useCallback(() => api(`/responses?box=${box}`).then(setRows).catch((e) => notify(e.message)), [box, notify]);
  useEffect(() => { if (user) load(); }, [user, load]);
  if (!user) return <Navigate to="/login" replace />;
  const decide = async (id, status) => { try { await api(`/responses/${id}`, { method: 'PATCH', body: { status } }); notify(status === 'accepted' ? tr('Accepted. Their contact is shared with you; yours is now unlocked for them.', 'मंजूर। अब उन्हें आपका संपर्क दिखेगा।') : tr('Declined', 'मना किया')); load(); } catch (e) { notify(e.message); } };
  return (
    <div className="wrap">
      <PageHeader icon="📥" title={tr('Inbox', 'इनबॉक्स')} subtitle={tr('Only you can see these. Contacts are shared only after you accept.', 'ये सिर्फ आपको दिखते हैं। आपके मंजूर करने पर ही संपर्क साझा होता है।')} />
      <div className="chips">{['received', 'sent'].map((b) => <button key={b} className={`chip ${box === b ? 'on' : ''}`} onClick={() => setBox(b)}>{b === 'received' ? tr('Received', 'मिले अनुरोध') : tr('Sent', 'भेजे अनुरोध')}</button>)}</div>
      {!rows.length && <EmptyState />}
      <div className="inbox">{rows.map((r) => (
        <div className="card-box wide" key={r.id}>
          <div className="lrow"><b><Link to={`/listing/${r.listingId}`}>{r.listingName}</Link></b><Badge tone={TONE[r.status]}>{r.status}</Badge></div>
          {box === 'received' ? <>
            <p>👤 {r.name} · 📱 {r.mobile}</p>{r.message && <p className="muted">“{r.message}”</p>}
            <div className="form-actions wrap">
              <a className="btn ghost sm" href={`tel:${r.mobile}`}>📞</a>
              <a className="btn wa sm" target="_blank" rel="noreferrer" href={waLink(r.mobile, `Namaste ${r.name}, regarding "${r.listingName}" on GaonLoop`)}>💬 WhatsApp</a>
              {r.status === 'pending' && <><Button className="sm" onClick={() => decide(r.id, 'accepted')}>✓ {tr('Accept', 'मंजूर')}</Button><Button variant="danger" className="sm" onClick={() => decide(r.id, 'declined')}>✕</Button></>}
            </div></> : <>
            {r.message && <p className="muted">“{r.message}”</p>}
            {r.status === 'accepted' && r.contactPhone && <div className="form-actions wrap"><a className="btn saffron sm" href={`tel:${r.contactPhone}`}>📞 {r.contactPhone}</a>
              <a className="btn wa sm" target="_blank" rel="noreferrer" href={waLink(r.contactPhone, `Namaste, about "${r.listingName}" on GaonLoop`)}>💬 WhatsApp</a></div>}
            {r.status === 'accepted' && !r.contactPhone && <small>{tr('Accepted. The owner has not added a number yet.', 'मंजूर। मालिक ने अभी नंबर नहीं जोड़ा।')}</small>}</>}
        </div>))}</div>
    </div>
  );
}
