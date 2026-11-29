import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { useApp } from '../context/AppContext';
import useCatalog from '../hooks/useCatalog';
import PageHeader from '../components/common/PageHeader';
import EmptyState from '../components/common/EmptyState';
import Pagination from '../components/common/Pagination';
import Skeleton from '../components/common/Skeleton';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import ImageUploader from '../components/common/ImageUploader';
import PostCard from '../components/feed/PostCard';

function Composer({ initial, onClose, onSaved }) {
  const { user, data, notify, tr, lang } = useApp();
  const cat = useCatalog();
  const [f, setF] = useState({ kind: 'general', village: user?.village || '', title: '', body: '', eventDate: '', ...(initial ? { kind: initial.kind, village: initial.village, title: initial.title, body: initial.body, eventDate: initial.eventDate ? new Date(initial.eventDate).toISOString().slice(0, 16) : '' } : {}) });
  const [images, setImages] = useState((initial?.media || []).filter((m) => m.type === 'image').map((m) => m.url));
  const [video, setVideo] = useState((initial?.media || []).find((m) => m.type === 'video')?.url || '');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const pickVideo = async (e) => {
    const file = e.target.files[0]; e.target.value = '';
    if (!file) return;
    if (!/^video\/(mp4|webm)$/.test(file.type) || file.size > 25 * 1024 * 1024) return notify(tr('Only MP4 or WEBM video up to 25 MB', 'सिर्फ MP4/WEBM वीडियो (25 MB तक)'));
    const fd = new FormData(); fd.append('video', file); setBusy(true);
    try { setVideo((await api('/upload/video', { method: 'POST', form: fd })).url); } catch (er) { notify(er.message); }
    setBusy(false);
  };
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    if (f.body.trim().length < 5) return setErr(tr('Write at least 5 characters', 'कम से कम 5 अक्षर लिखें'));
    if (f.kind === 'event' && !f.eventDate) return setErr(tr('Choose the event date', 'कार्यक्रम की तारीख चुनें'));
    setBusy(true);
    try {
      const body = { ...f, eventDate: f.eventDate ? new Date(f.eventDate).toISOString() : '', media: [...images, ...(video ? [video] : [])].map((url) => ({ url })) };
      await api(initial ? `/posts/${initial.id}` : '/posts', { method: initial ? 'PUT' : 'POST', body });
      notify(tr('Posted ✓', 'पोस्ट हो गई ✓')); onSaved();
    } catch (er) { setErr(er.message); }
    setBusy(false);
  };
  return (
    <Modal title={initial ? tr('Edit post', 'पोस्ट बदलें') : tr('New post', 'नई पोस्ट')} onClose={onClose}>
      <form className="form" onSubmit={submit} noValidate>
        <div className="two">
          <label>{tr('Type', 'प्रकार')}<select value={f.kind} onChange={set('kind')}>{cat && Object.entries(cat.postKinds).map(([k, v]) => <option key={k} value={k}>{lang === 'hi' ? v.hi : v.en}</option>)}</select></label>
          <label>{tr('Village', 'गाँव')}<input list="vl3" value={f.village} onChange={set('village')} /><datalist id="vl3">{data.villages.map((v) => <option key={v.id} value={v.name} />)}</datalist></label>
        </div>
        <label>{tr('Title (optional)', 'शीर्षक (वैकल्पिक)')}<input maxLength={200} value={f.title} onChange={set('title')} /></label>
        {f.kind === 'event' && <label>{tr('Event date & time', 'कार्यक्रम की तारीख व समय')} *<input type="datetime-local" value={f.eventDate} onChange={set('eventDate')} /></label>}
        <label>{tr('What is happening?', 'क्या हो रहा है?')} *<textarea rows={4} maxLength={2000} value={f.body} onChange={set('body')} /></label>
        <ImageUploader value={images} onChange={setImages} max={5} />
        <label className="btn ghost sm">🎥 {video ? tr('Video added ✓ (change)', 'वीडियो जुड़ा ✓ (बदलें)') : tr('Add a short video', 'छोटा वीडियो जोड़ें')}<input type="file" hidden accept="video/mp4,video/webm" onChange={pickVideo} /></label>
        {f.kind === 'announcement' && <small>{tr('Announcements are only for staff and the approved village representative.', 'घोषणाएँ सिर्फ स्टाफ और मंजूर ग्राम प्रतिनिधि कर सकते हैं।')}</small>}
        {err && <span className="err">{err}</span>}
        <div className="form-actions"><Button variant="ghost" type="button" onClick={onClose}>{tr('Cancel', 'रद्द करें')}</Button><Button type="submit" disabled={busy}>{tr('Post', 'पोस्ट करें')}</Button></div>
      </form>
    </Modal>
  );
}

export function FeedPost() {
  const { id } = useParams();
  const { user, tr } = useApp();
  const [p, setP] = useState(null);
  const [err, setErr] = useState('');
  const [edit, setEdit] = useState(null);
  const load = useCallback(() => api(`/posts/${id}`).then(setP).catch((e) => setErr(e.message)), [id]);
  useEffect(() => { load(); }, [load, user?.id]);
  return (
    <div className="wrap feed">
      <p><Link to="/feed">← {tr('Village feed', 'गाँव फ़ीड')}</Link></p>
      {err && <p className="err">{err}</p>}
      {!p && !err && <Skeleton rows={1} height={200} />}
      {p && <PostCard key={`${p.id}-${p.commentList?.length}-${p.updatedAt}`} post={p} full onChanged={load} onEdit={setEdit} />}
      {edit && <Composer initial={edit} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); load(); }} />}
    </div>
  );
}

export default function Feed() {
  const { user, data, notify, tr, lang } = useApp();
  const cat = useCatalog();
  const nav = useNavigate();
  const [params, setParams] = useSearchParams();
  const [f, setF] = useState({ village: params.get('village') || '', kind: '', q: '', mine: '', saved: '', page: 1 });
  const [res, setRes] = useState(null);
  const [compose, setCompose] = useState(null); // null | {} | post
  const load = useCallback(() => {
    const qs = new URLSearchParams(Object.entries(f).filter(([, v]) => v !== '' && v != null)).toString();
    api(`/posts?${qs}`).then(setRes).catch((e) => { notify(e.message); setRes({ items: [], total: 0, pages: 1 }); });
  }, [f, notify]);
  useEffect(() => { setRes(null); load(); }, [load, user?.id]);
  const change = (p) => { setF({ ...f, ...p, page: 1 }); if ('village' in p) setParams(p.village ? { village: p.village } : {}); };
  const start = () => { if (!user) { notify(tr('Please login first', 'पहले लॉगिन करें')); nav('/login'); return; } setCompose({}); };
  return (
    <div className="wrap feed">
      <PageHeader icon="📰" title={tr('Village Feed', 'गाँव फ़ीड')} subtitle={tr('News, events, announcements, lost & found and local updates', 'खबरें, कार्यक्रम, घोषणाएँ, खोया-पाया और स्थानीय अपडेट')}>
        <Button variant="saffron" onClick={start}>✍️ {tr('New post', 'नई पोस्ट')}</Button>
      </PageHeader>
      <div className="filters">
        <input className="filter" aria-label="search" placeholder={tr('Search posts', 'पोस्ट खोजें')} value={f.q} onChange={(e) => change({ q: e.target.value })} />
        <select aria-label="village" value={f.village} onChange={(e) => change({ village: e.target.value })}><option value="">{tr('All villages', 'सभी गाँव')}</option>{data.villages.map((v) => <option key={v.id} value={v.name}>{v.name}</option>)}</select>
        {user && <><button className={`chip ${f.mine ? 'on' : ''}`} onClick={() => change({ mine: f.mine ? '' : '1', saved: '' })}>{tr('My posts', 'मेरी पोस्ट')}</button>
          <button className={`chip ${f.saved ? 'on' : ''}`} onClick={() => change({ saved: f.saved ? '' : '1', mine: '' })}>★ {tr('Saved', 'सहेजे')}</button></>}
      </div>
      <div className="chips"><button className={`chip ${!f.kind ? 'on' : ''}`} onClick={() => change({ kind: '' })}>{tr('All', 'सभी')}</button>
        {cat && Object.entries(cat.postKinds).map(([k, v]) => <button key={k} className={`chip ${f.kind === k ? 'on' : ''}`} onClick={() => change({ kind: k })}>{lang === 'hi' ? v.hi : v.en}</button>)}</div>
      {!res ? <Skeleton rows={3} height={150} /> : !res.items.length ? <EmptyState /> : res.items.map((p) => <PostCard key={`${p.id}-${p.updatedAt}-${p.status}`} post={p} onChanged={load} onEdit={setCompose} />)}
      {res && <Pagination page={f.page} pages={res.pages} total={res.total} onPage={(page) => { setF({ ...f, page }); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />}
      {compose && <Composer initial={compose.id ? compose : null} onClose={() => setCompose(null)} onSaved={() => { setCompose(null); load(); }} />}
    </div>
  );
}
