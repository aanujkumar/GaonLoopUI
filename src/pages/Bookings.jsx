import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { api } from '../api';
import { useApp } from '../context/AppContext';
import PageHeader from '../components/common/PageHeader';
import EmptyState from '../components/common/EmptyState';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Skeleton from '../components/common/Skeleton';
import { useConfirm } from '../components/common/ConfirmDialog';

const TONE = { pending: 'orange', accepted: 'green', rejected: 'red', cancelled: 'gray', completed: 'blue' };
const STATUSES = ['', 'pending', 'accepted', 'rejected', 'cancelled', 'completed'];

export function BookingList({ box }) {
  const { notify, tr } = useApp();
  const [status, setStatus] = useState('');
  const [rows, setRows] = useState(null);
  const [confirm, dialog] = useConfirm();
  const load = useCallback(() => api(`/bookings?box=${box}&status=${status}`).then(setRows).catch((e) => { notify(e.message); setRows([]); }), [box, status, notify]);
  useEffect(() => { setRows(null); load(); }, [load]);
  const act = async (b, to, msg) => {
    if (msg && !(await confirm(msg, { yes: tr('Yes', 'हाँ'), no: tr('No', 'नहीं') }))) return;
    try { await api(`/bookings/${b.id}`, { method: 'PATCH', body: { status: to } }); notify(tr('Updated ✓', 'अपडेट हुआ ✓')); load(); } catch (e) { notify(e.message); }
  };
  return (
    <>
      <div className="chips">{STATUSES.map((s) => <button key={s} className={`chip ${status === s ? 'on' : ''}`} onClick={() => setStatus(s)}>{s || tr('All', 'सभी')}</button>)}</div>
      {!rows ? <Skeleton rows={3} height={90} /> : !rows.length ? <EmptyState /> : rows.map((b) => (
        <div className="card-box wide" key={b.id}>
          <div className="lrow"><b><Link to={`/listing/${b.listingId}`}>{b.listingName}</Link></b><Badge tone={TONE[b.status]}>{b.status}</Badge></div>
          <p>📅 {String(b.date).slice(0, 10)}{b.time && ` · ${b.time}`} · 👤 <Link to={`/user/${b.otherId}`}>{b.otherName}</Link></p>
          {b.note && <p className="muted">“{b.note}”</p>}
          <div className="form-actions wrap">
            {box === 'received' && b.status === 'pending' && <><Button className="sm" onClick={() => act(b, 'accepted')}>✓ {tr('Accept', 'मंजूर')}</Button><Button className="sm" variant="danger" onClick={() => act(b, 'rejected', tr('Decline this booking?', 'यह बुकिंग मना करें?'))}>✕ {tr('Decline', 'मना करें')}</Button></>}
            {box === 'received' && b.status === 'accepted' && <Button className="sm" onClick={() => act(b, 'completed', tr('Mark this job as completed?', 'काम पूरा हुआ मानें?'))}>🎉 {tr('Mark completed', 'पूरा हुआ')}</Button>}
            {['pending', 'accepted'].includes(b.status) && <Button className="sm" variant="ghost" onClick={() => act(b, 'cancelled', tr('Cancel this booking?', 'बुकिंग रद्द करें?'))}>{tr('Cancel booking', 'बुकिंग रद्द')}</Button>}
            {box === 'sent' && b.status === 'completed' && <Link className="btn saffron sm" to={`/listing/${b.listingId}`}>⭐ {tr('Review this service', 'रिव्यू दें')}</Link>}
          </div>
        </div>))}
      {dialog}
    </>
  );
}

export default function Bookings() {
  const { user, tr } = useApp();
  const [box, setBox] = useState('sent');
  if (!user) return <Navigate to="/login" replace />;
  return (
    <div className="wrap">
      <PageHeader icon="📅" title={tr('Bookings', 'बुकिंग')} subtitle={tr('Requests you sent and requests for your services', 'आपके भेजे और आपकी सेवाओं के अनुरोध')} />
      <div className="chips">{[['sent', tr('My bookings', 'मेरी बुकिंग')], ['received', tr('For my services', 'मेरी सेवाओं के लिए')]].map(([k, l]) => <button key={k} className={`chip ${box === k ? 'on' : ''}`} onClick={() => setBox(k)}>{l}</button>)}</div>
      <BookingList key={box} box={box} />
    </div>
  );
}
