import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { useApp } from '../context/AppContext';
import useCatalog from '../hooks/useCatalog';
import PageHeader from '../components/common/PageHeader';
import EmptyState from '../components/common/EmptyState';
import Pagination from '../components/common/Pagination';
import Skeleton from '../components/common/Skeleton';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import ImageUploader from '../components/common/ImageUploader';
import SmartImg from '../components/common/SmartImg';
import MapEmbed from '../components/common/MapEmbed';
import { useConfirm } from '../components/common/ConfirmDialog';

const STATUS = { submitted: ['gray', 'Submitted', 'जमा'], under_review: ['blue', 'Under Review', 'समीक्षा में'], in_progress: ['orange', 'In Progress', 'काम जारी'], resolved: ['green', 'Resolved', 'हल हुआ'], rejected: ['red', 'Rejected', 'अस्वीकृत'] };
export const StatusBadge = ({ s }) => { const { lang } = useApp(); const [t, en, hi] = STATUS[s] || ['gray', s, s]; return <Badge tone={t}>{lang === 'hi' ? hi : en}</Badge>; };
const Disclaimer = () => { const { tr } = useApp(); return <div className="note">ℹ️ {tr('GaonLoop does not send complaints to any government office. Our team and the village representative track them here. For urgent matters contact your Gram Panchayat or the official helpline.', 'गाँवलूप शिकायतें किसी सरकारी दफ्तर को नहीं भेजता। हमारी टीम और ग्राम प्रतिनिधि यहीं ट्रैक करते हैं। जरूरी मामलों में ग्राम पंचायत या सरकारी हेल्पलाइन से संपर्क करें।')}</div>; };

function NewComplaint({ onClose, onSaved }) {
  const { user, data, notify, tr, lang } = useApp();
  const cat = useCatalog();
  const [f, setF] = useState({ category: '', village: user?.village || '', title: '', description: '', locationText: '', lat: '', lng: '' });
  const [images, setImages] = useState([]);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const here = () => navigator.geolocation ? navigator.geolocation.getCurrentPosition((p) => setF((x) => ({ ...x, lat: p.coords.latitude.toFixed(6), lng: p.coords.longitude.toFixed(6) })), () => notify(tr('Could not get location', 'लोकेशन नहीं मिली')), { timeout: 10000 }) : notify(tr('Location not supported', 'लोकेशन उपलब्ध नहीं'));
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    if (!f.category) return setErr(tr('Choose the problem type', 'समस्या का प्रकार चुनें'));
    if (f.village.trim().length < 3) return setErr(tr('Choose the village', 'गाँव चुनें'));
    if (f.title.trim().length < 5) return setErr(tr('Write a short title (5+ letters)', 'छोटा शीर्षक लिखें'));
    if (f.description.trim().length < 10) return setErr(tr('Describe the problem (10+ letters)', 'समस्या बताएँ (10+ अक्षर)'));
    setBusy(true);
    try { const r = await api('/complaints', { method: 'POST', body: { ...f, images } }); notify(`${tr('Submitted', 'जमा हुई')} ${r.ref} ✓`); onSaved(r.id); } catch (er) { setErr(er.message); }
    setBusy(false);
  };
  return (
    <Modal title={tr('Report a village problem', 'गाँव की समस्या बताएँ')} onClose={onClose}>
      <form className="form" onSubmit={submit} noValidate>
        <Disclaimer />
        <div className="two">
          <label>{tr('Problem type', 'समस्या का प्रकार')} *<select value={f.category} onChange={set('category')}><option value="">-</option>{cat && Object.entries(cat.complaintCategories).map(([k, v]) => <option key={k} value={k}>{lang === 'hi' ? v.hi : v.en}</option>)}</select></label>
          <label>{tr('Village', 'गाँव')} *<input list="vl4" value={f.village} onChange={set('village')} /><datalist id="vl4">{data.villages.map((v) => <option key={v.id} value={v.name} />)}</datalist></label>
        </div>
        <label>{tr('Title', 'शीर्षक')} *<input maxLength={200} value={f.title} onChange={set('title')} /></label>
        <label>{tr('Description', 'विवरण')} *<textarea rows={4} maxLength={2000} value={f.description} onChange={set('description')} /></label>
        <label>{tr('Where exactly? (landmark / street)', 'ठीक कहाँ? (निशानी / गली)')}<input maxLength={300} value={f.locationText} onChange={set('locationText')} /></label>
        <div className="two"><label>Latitude<input inputMode="decimal" value={f.lat} onChange={set('lat')} /></label><label>Longitude<input inputMode="decimal" value={f.lng} onChange={set('lng')} /></label></div>
        <Button variant="ghost" type="button" className="sm" onClick={here}>📍 {tr('Use my current location', 'मेरी मौजूदा लोकेशन')}</Button>
        <ImageUploader value={images} onChange={setImages} max={4} />
        {err && <span className="err">{err}</span>}
        <div className="form-actions"><Button variant="ghost" type="button" onClick={onClose}>{tr('Cancel', 'रद्द करें')}</Button><Button type="submit" disabled={busy}>{tr('Submit', 'जमा करें')}</Button></div>
      </form>
    </Modal>
  );
}

export function ComplaintDetail() {
  const { id } = useParams();
  const { user, notify, tr, lang } = useApp();
  const cat = useCatalog();
  const nav = useNavigate();
  const [c, setC] = useState(null);
  const [err, setErr] = useState('');
  const [upd, setUpd] = useState({ status: '', note: '' });
  const [note, setNote] = useState('');
  const [confirm, dialog] = useConfirm();
  const load = useCallback(() => api(`/complaints/${id}`).then((x) => { setC(x); setUpd({ status: x.status, note: '' }); }).catch((e) => setErr(e.message)), [id]);
  useEffect(() => { load(); }, [load, user?.id]);
  const act = async (fn, ok) => { try { await fn(); notify(ok); load(); } catch (e) { notify(e.message); } };
  if (err) return <div className="wrap"><p className="err">{err}</p></div>;
  if (!c) return <div className="wrap"><Skeleton rows={2} height={140} /></div>;
  const remove = async () => { if (await confirm(tr('Withdraw this complaint?', 'यह शिकायत वापस लें?'), { yes: tr('Withdraw', 'वापस लें') })) act(async () => { await api(`/complaints/${c.id}`, { method: 'DELETE' }); nav('/complaints'); }, tr('Withdrawn', 'वापस ली')); };
  return (
    <div className="wrap">
      <p><Link to="/complaints">← {tr('All problems', 'सभी समस्याएँ')}</Link></p>
      <div className="card-box wide">
        <div className="lrow"><h2>{c.title}</h2><StatusBadge s={c.status} /></div>
        <p><Badge tone="gray">{c.ref}</Badge> <Badge tone="blue">{cat ? (lang === 'hi' ? cat.complaintCategories[c.category]?.hi : cat.complaintCategories[c.category]?.en) : c.category}</Badge> · 📍 {c.village}{c.locationText && ` · ${c.locationText}`}</p>
        <p>{c.description}</p>
        {c.reporter && <small>{tr('Reported by', 'दर्ज करने वाला')}: {c.reporter}</small>}
        {c.images.length > 0 && <div className="gallery">{c.images.map((u) => <SmartImg key={u} src={u} alt="" />)}</div>}
        <MapEmbed lat={c.lat} lng={c.lng} />
        <Disclaimer />
        <h4>{tr('Progress', 'प्रगति')}</h4>
        <ol className="timeline">{c.timeline.map((t, i) => <li key={i}><StatusBadge s={t.status} /> <small style={{ display: 'inline' }}>{new Date(t.createdAt).toLocaleString()} · {t.by}</small>{t.note && <p>{t.note}</p>}</li>)}</ol>
        {c.mine && <form className="inline-form" onSubmit={(e) => { e.preventDefault(); act(async () => { await api(`/complaints/${c.id}/notes`, { method: 'POST', body: { note } }); setNote(''); }, tr('Note added ✓', 'नोट जुड़ा ✓')); }}><input maxLength={500} placeholder={tr('Add a follow-up note…', 'आगे की जानकारी जोड़ें…')} value={note} onChange={(e) => setNote(e.target.value)} /><Button className="sm" type="submit" disabled={note.trim().length < 3}>{tr('Add', 'जोड़ें')}</Button></form>}
        {c.mine && c.status === 'submitted' && <Button variant="ghost" className="sm" onClick={remove}>{tr('Withdraw complaint', 'शिकायत वापस लें')}</Button>}
        {c.canUpdate && (
          <form className="form status-form" onSubmit={(e) => { e.preventDefault(); act(() => api(`/complaints/${c.id}/status`, { method: 'PATCH', body: upd }), tr('Status updated ✓', 'स्थिति बदली ✓')); }}>
            <b>{tr('Update status', 'स्थिति बदलें')}</b>
            <div className="two"><select value={upd.status} onChange={(e) => setUpd({ ...upd, status: e.target.value })}>{Object.keys(STATUS).map((s) => <option key={s} value={s}>{STATUS[s][1]}</option>)}</select>
              <input placeholder={tr('Note for the reporter', 'रिपोर्टर के लिए नोट')} maxLength={500} value={upd.note} onChange={(e) => setUpd({ ...upd, note: e.target.value })} /></div>
            <div><Button type="submit" className="sm">{tr('Save', 'सहेजें')}</Button></div></form>)}
      </div>{dialog}
    </div>
  );
}

export default function Complaints() {
  const { user, data, notify, tr, lang } = useApp();
  const cat = useCatalog();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const [f, setF] = useState({ village: params.get('village') || '', category: '', status: '', mine: '', page: 1 });
  const [res, setRes] = useState(null);
  const [adding, setAdding] = useState(false);
  const load = useCallback(() => { const qs = new URLSearchParams(Object.entries(f).filter(([, v]) => v !== '')).toString(); api(`/complaints?${qs}`).then(setRes).catch((e) => { notify(e.message); setRes({ items: [], total: 0, pages: 1, open: 0, resolved: 0 }); }); }, [f, notify]);
  useEffect(() => { setRes(null); load(); }, [load, user?.id]);
  const change = (p) => setF({ ...f, ...p, page: 1 });
  const start = () => { if (!user) { notify(tr('Please login first', 'पहले लॉगिन करें')); nav('/login'); return; } setAdding(true); };
  return (
    <div className="wrap">
      <PageHeader icon="🚧" title={tr('Village Problems', 'गाँव की समस्याएँ')} subtitle={tr('Report roads, water, electricity, drainage, street lights and garbage, and track progress', 'सड़क, पानी, बिजली, नाली, स्ट्रीट लाइट, कूड़ा बताएँ और प्रगति देखें')}>
        <Button variant="saffron" onClick={start}>＋ {tr('Report a problem', 'समस्या बताएँ')}</Button></PageHeader>
      <Disclaimer />
      {res && <div className="kpis"><div><b>{res.open}</b>{tr('Open', 'खुली')}</div><div><b>{res.resolved}</b>{tr('Resolved', 'हल हुईं')}</div></div>}
      <div className="filters">
        <select aria-label="village" value={f.village} onChange={(e) => change({ village: e.target.value })}><option value="">{tr('All villages', 'सभी गाँव')}</option>{data.villages.map((v) => <option key={v.id} value={v.name}>{v.name}</option>)}</select>
        <select aria-label="type" value={f.category} onChange={(e) => change({ category: e.target.value })}><option value="">{tr('All types', 'सभी प्रकार')}</option>{cat && Object.entries(cat.complaintCategories).map(([k, v]) => <option key={k} value={k}>{lang === 'hi' ? v.hi : v.en}</option>)}</select>
        <select aria-label="status" value={f.status} onChange={(e) => change({ status: e.target.value })}><option value="">{tr('Any status', 'कोई भी स्थिति')}</option>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v[1]}</option>)}</select>
        {user && <button className={`chip ${f.mine ? 'on' : ''}`} onClick={() => change({ mine: f.mine ? '' : '1' })}>{tr('My complaints', 'मेरी शिकायतें')}</button>}
      </div>
      {!res ? <Skeleton rows={3} height={90} /> : !res.items.length ? <EmptyState /> : res.items.map((c) => (
        <Link key={c.id} to={`/complaints/${c.id}`} className="card-box wide complaint-row">
          {c.cover ? <SmartImg src={c.cover} alt="" /> : <span className="ic">🚧</span>}
          <div><div className="lrow"><b>{c.title}</b><StatusBadge s={c.status} /></div><small>{c.ref} · 📍 {c.village} · {new Date(c.createdAt).toLocaleDateString()}</small></div></Link>))}
      {res && <Pagination page={f.page} pages={res.pages} total={res.total} onPage={(page) => setF({ ...f, page })} />}
      {adding && <NewComplaint onClose={() => setAdding(false)} onSaved={(id) => { setAdding(false); nav(`/complaints/${id}`); }} />}
    </div>
  );
}
