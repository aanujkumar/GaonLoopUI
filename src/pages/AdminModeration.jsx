import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, API_URL, getToken } from '../api';
import { useApp } from '../context/AppContext';
import PageHeader from '../components/common/PageHeader';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import Skeleton from '../components/common/Skeleton';
import SmartImg from '../components/common/SmartImg';

// Staff queue: verification requests, reports, village photos / corrections / claims
export default function AdminModeration() {
  const { user, notify } = useApp();
  const [tab, setTab] = useState('verifications');
  const [rows, setRows] = useState(null);
  const [vq, setVq] = useState(null);
  const [note, setNote] = useState({});
  const load = useCallback(() => {
    setRows(null);
    if (tab === 'verifications') api('/admin/verifications?status=pending').then(setRows).catch((e) => { notify(e.message); setRows([]); });
    else if (tab === 'reports') api('/admin/reports?status=open').then(setRows).catch((e) => { notify(e.message); setRows([]); });
    else api('/admin/village-queue').then((q) => { setVq(q); setRows([]); }).catch((e) => { notify(e.message); setRows([]); });
  }, [tab, notify]);
  useEffect(() => { load(); }, [load]);
  const run = async (fn) => { try { await fn(); notify('✓'); load(); } catch (e) { notify(e.message); } };
  // Identity documents need the auth header, so they are fetched and opened as a blob
  const openDoc = async (id) => {
    try {
      const res = await fetch(`${API_URL}/api/admin/verifications/${id}/document`, { headers: { Authorization: `Bearer ${getToken()}` } });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Cannot open the document');
      window.open(URL.createObjectURL(await res.blob()), '_blank', 'noopener');
    } catch (e) { notify(e.message); }
  };
  return (
    <>
      <PageHeader icon="🛡️" title="Moderation" subtitle="Verification requests, reports and village submissions" />
      <div className="chips">{[['verifications', 'Verifications'], ['reports', 'Reports'], ['villages', 'Villages']].map(([k, l]) => <button key={k} className={`chip ${tab === k ? 'on' : ''}`} onClick={() => setTab(k)}>{l}</button>)}</div>
      {!rows && <Skeleton rows={3} height={80} />}
      {tab === 'verifications' && rows && (!rows.length ? <EmptyState /> : rows.map((v) => (
        <div className="card-box wide" key={v.id}>
          <div className="lrow"><b>{v.name} <small style={{ display: 'inline' }}>{v.email}</small></b><Badge tone={v.kind === 'identity' ? 'blue' : 'orange'}>{v.kind}</Badge></div>
          <p>{v.docType && `${v.docType} · `}{v.village}</p>{v.note && <p className="muted">“{v.note}”</p>}
          <div className="form-actions wrap">{v.hasDoc && (v.kind !== 'identity' || user.role === 'admin') && <Button variant="ghost" className="sm" onClick={() => openDoc(v.id)}>📄 View document</Button>}
            <input className="filter sm" placeholder="Note (optional)" value={note[v.id] || ''} onChange={(e) => setNote({ ...note, [v.id]: e.target.value })} />
            <Button className="sm" onClick={() => run(() => api(`/admin/verifications/${v.id}`, { method: 'PATCH', body: { status: 'approved', note: note[v.id] } }))}>✓ Approve</Button>
            <Button variant="danger" className="sm" onClick={() => run(() => api(`/admin/verifications/${v.id}`, { method: 'PATCH', body: { status: 'rejected', note: note[v.id] } }))}>✕ Reject</Button></div>
        </div>)))}
      {tab === 'reports' && rows && (!rows.length ? <EmptyState /> : rows.map((r) => (
        <div className="card-box wide" key={r.id}>
          <div className="lrow"><b>{r.targetType} #{r.targetId}</b><Badge tone="red">{r.reason}</Badge></div>
          <p>{r.preview || <i>(removed)</i>}</p>{r.details && <p className="muted">“{r.details}”</p>}<small>by {r.reporter} · {new Date(r.createdAt).toLocaleString()}</small>
          <div className="form-actions wrap">
            {r.targetType === 'listing' && <Link className="btn ghost sm" to={`/listing/${r.targetId}`}>Open listing</Link>}{r.targetType === 'user' && <Link className="btn ghost sm" to={`/user/${r.targetId}`}>Open profile</Link>}{r.targetType === 'post' && <Link className="btn ghost sm" to={`/feed/${r.targetId}`}>Open post</Link>}
            {['review', 'post', 'comment'].includes(r.targetType) && <Button variant="danger" className="sm" onClick={() => run(() => api(`/admin/reports/${r.id}`, { method: 'PATCH', body: { action: 'hide' } }))}>Hide content</Button>}
            <Button variant="ghost" className="sm" onClick={() => run(() => api(`/admin/reports/${r.id}`, { method: 'PATCH', body: { action: 'dismiss' } }))}>Dismiss</Button></div>
        </div>)))}
      {tab === 'villages' && vq && rows && <>
        <h3>Photos ({vq.photos.length})</h3>{vq.photos.map((p) => <div className="card-box wide complaint-row" key={p.id}><SmartImg src={p.url} alt="" /><div><b>{p.village}</b><small>by {p.uploader}</small></div>
          <Button className="sm" onClick={() => run(() => api(`/admin/village-photos/${p.id}`, { method: 'PATCH', body: { status: 'approved' } }))}>✓</Button><Button variant="danger" className="sm" onClick={() => run(() => api(`/admin/village-photos/${p.id}`, { method: 'PATCH', body: { status: 'rejected' } }))}>✕</Button></div>)}
        <h3>Corrections ({vq.corrections.length})</h3>{vq.corrections.map((c) => <div className="card-box wide" key={c.id}><b><Link to={`/village/${c.villageId}`}>{c.village}</Link> · {c.field}</b><p>{c.suggestion}</p><small>by {c.by}</small>
          <div className="form-actions wrap"><Button className="sm" onClick={() => run(() => api(`/admin/village-corrections/${c.id}`, { method: 'PATCH', body: { status: 'approved' } }))}>✓ Accept (then edit the village)</Button><Button variant="danger" className="sm" onClick={() => run(() => api(`/admin/village-corrections/${c.id}`, { method: 'PATCH', body: { status: 'rejected' } }))}>✕</Button></div></div>)}
        <h3>Claims ({vq.claims.length})</h3>{vq.claims.map((c) => <div className="card-box wide" key={c.id}><b><Link to={`/village/${c.villageId}`}>{c.village}</Link> · {c.by}</b> <small style={{ display: 'inline' }}>{c.email}</small><p>{c.message}</p>
          <div className="form-actions wrap"><Button className="sm" onClick={() => run(() => api(`/admin/village-claims/${c.id}`, { method: 'PATCH', body: { status: 'approved' } }))}>✓ Approve as representative</Button><Button variant="danger" className="sm" onClick={() => run(() => api(`/admin/village-claims/${c.id}`, { method: 'PATCH', body: { status: 'rejected' } }))}>✕</Button></div></div>)}
        <small>New villages and village listings are approved in Master Data. Verify a village from its own page.</small></>}
    </>
  );
}
