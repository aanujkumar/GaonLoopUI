import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, API_URL } from '../../api';
import { useApp } from '../../context/AppContext';
import { isStaff } from '../../utils/helpers';
import useCatalog from '../../hooks/useCatalog';
import { waShare } from '../../utils/whatsapp';
import Avatar from '../common/Avatar';
import Badge from '../common/Badge';
import Button from '../common/Button';
import ReportButton from '../common/ReportButton';
import VerifiedBadges from '../common/VerifiedBadges';
import { useConfirm } from '../common/ConfirmDialog';

const media = (u) => (u.startsWith('/uploads/') ? `${API_URL}${u}` : u);
const ago = (d) => { const s = (Date.now() - new Date(d).getTime()) / 1000; return s < 60 ? 'now' : s < 3600 ? `${Math.floor(s / 60)}m` : s < 86400 ? `${Math.floor(s / 3600)}h` : new Date(d).toLocaleDateString(); };

export default function PostCard({ post, onChanged, onEdit, full = false }) {
  const { user, notify, tr, lang } = useApp();
  const cat = useCatalog();
  const nav = useNavigate();
  const [p, setP] = useState(post);
  const [confirm, dialog] = useConfirm();
  const [cm, setCm] = useState('');
  const need = () => { if (!user) { notify(tr('Please login first', 'पहले लॉगिन करें')); nav('/login'); return false; } return true; };
  const toggle = async (what) => { if (!need()) return; try { const r = await api(`/posts/${p.id}/${what}`, { method: 'POST' }); setP(what === 'like' ? { ...p, liked: r.liked, likes: r.likes } : { ...p, saved: r.saved }); } catch (e) { notify(e.message); } };
  const remove = async () => { if (!(await confirm(tr('Delete this post?', 'यह पोस्ट हटाएँ?'), { yes: tr('Delete', 'हटाएँ') }))) return; try { await api(`/posts/${p.id}`, { method: 'DELETE' }); notify(tr('Deleted', 'हटाया')); onChanged?.(); if (full) nav('/feed'); } catch (e) { notify(e.message); } };
  const hide = async () => { try { await api(`/admin/posts/${p.id}/status`, { method: 'PATCH', body: { status: p.status === 'hidden' ? 'published' : 'hidden' } }); onChanged?.(); } catch (e) { notify(e.message); } };
  const url = `${window.location.origin}/feed/${p.id}`;
  const share = () => { try { navigator.clipboard.writeText(url); } catch { /* ignore */ } notify(tr('Link copied', 'लिंक कॉपी हुआ')); };
  const addComment = async (e) => { e.preventDefault(); if (!need()) return; try { await api(`/posts/${p.id}/comments`, { method: 'POST', body: { body: cm } }); setCm(''); onChanged?.(); setP({ ...p, comments: p.comments + 1 }); } catch (er) { notify(er.message); } };
  const delComment = async (id) => { try { await api(`/comments/${id}`, { method: 'DELETE' }); onChanged?.(); } catch (e) { notify(e.message); } };
  const kind = cat?.postKinds?.[p.kind];
  return (
    <article className={`post ${p.status === 'hidden' ? 'hidden' : ''}`}>
      <header><Avatar name={p.author.name} photoUrl={p.author.photoUrl} size={40} />
        <div><b><Link to={`/user/${p.author.id}`}>{p.author.name}</Link></b> <VerifiedBadges badges={p.author.badges} />
          <small>{p.village && `📍 ${p.village} · `}{ago(p.createdAt)}</small></div>
        <Badge tone={{ announcement: 'orange', news: 'blue', event: 'green', lostfound: 'red' }[p.kind] || 'gray'}>{kind ? (lang === 'hi' ? kind.hi : kind.en) : p.kind}</Badge>
        {p.status === 'hidden' && <Badge tone="red">hidden</Badge>}</header>
      {p.title && <h3><Link to={`/feed/${p.id}`}>{p.title}</Link></h3>}
      {p.kind === 'event' && p.eventDate && <p className="muted">📅 {new Date(p.eventDate).toLocaleString()}</p>}
      <p className="post-body">{p.body}</p>
      {p.media.length > 0 && <div className="post-media">{p.media.map((m) => m.type === 'video' ? <video key={m.url} src={media(m.url)} controls preload="metadata" /> : <a key={m.url} href={media(m.url)} target="_blank" rel="noreferrer"><img src={media(m.url)} alt="" loading="lazy" /></a>)}</div>}
      <div className="post-actions">
        <button className={p.liked ? 'on' : ''} onClick={() => toggle('like')}>{p.liked ? '❤️' : '🤍'} {p.likes}</button>
        <Link to={`/feed/${p.id}`}>💬 {p.comments}</Link>
        <button className={p.saved ? 'on' : ''} onClick={() => toggle('save')}>{p.saved ? '★' : '☆'} {tr('Save', 'सहेजें')}</button>
        <a target="_blank" rel="noreferrer" href={waShare(`${p.title || p.body.slice(0, 80)} - GaonLoop\n${url}`)}>↗ WhatsApp</a>
        <button onClick={share}>🔗</button>
        {p.mine && <button onClick={() => onEdit?.(p)}>✎ {tr('Edit', 'बदलें')}</button>}
        {(p.mine || isStaff(user)) && <button onClick={remove}>🗑</button>}
        {isStaff(user) && <button onClick={hide}>{p.status === 'hidden' ? tr('Restore', 'वापस') : tr('Hide', 'छुपाएँ')}</button>}
        {!p.mine && <ReportButton targetType="post" targetId={p.id} className="linkish" label={tr('Report', 'रिपोर्ट')} />}
      </div>
      {full && (
        <section className="comments">
          {(p.commentList || []).map((c) => <div key={c.id} className="cm"><Avatar name={c.name} photoUrl={c.photoUrl} size={28} /><div><b><Link to={`/user/${c.userId}`}>{c.name}</Link></b> <small style={{ display: 'inline' }}>{ago(c.createdAt)}</small><p>{c.body}</p></div>
            {(c.mine || p.mine || isStaff(user)) && <button className="linkish" onClick={() => delComment(c.id)}>🗑</button>}{!c.mine && <ReportButton targetType="comment" targetId={c.id} className="linkish" label="🚩" />}</div>)}
          <form className="inline-form" onSubmit={addComment}><input maxLength={500} placeholder={tr('Write a comment…', 'कमेंट लिखें…')} value={cm} onChange={(e) => setCm(e.target.value)} /><Button type="submit" className="sm" disabled={cm.trim().length < 2}>{tr('Post', 'भेजें')}</Button></form>
        </section>)}
      {dialog}
    </article>
  );
}
