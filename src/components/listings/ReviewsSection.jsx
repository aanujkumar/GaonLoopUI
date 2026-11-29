import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../api';
import { useApp } from '../../context/AppContext';
import { isStaff } from '../../utils/helpers';
import { Stars, StarInput } from '../common/StarRating';
import Avatar from '../common/Avatar';
import Badge from '../common/Badge';
import Button from '../common/Button';
import ReportButton from '../common/ReportButton';
import Skeleton from '../common/Skeleton';
import { useConfirm } from '../common/ConfirmDialog';

const SUBS = [['quality', 'Service quality', 'सेवा की गुणवत्ता'], ['behaviour', 'Behaviour', 'व्यवहार'], ['timeliness', 'Timeliness', 'समय की पाबंदी'], ['pricing', 'Pricing', 'कीमत']];

// Ratings summary, distribution, review list and the review form for one listing
export default function ReviewsSection({ listingId, onChanged }) {
  const { user, notify, tr, lang } = useApp();
  const nav = useNavigate();
  const [confirm, dialog] = useConfirm();
  const [d, setD] = useState(null);
  const [form, setForm] = useState(null); // null = closed
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => api(`/listings/${listingId}/reviews`).then(setD).catch((e) => setD({ error: e.message })), [listingId]);
  useEffect(() => { load(); }, [load, user?.id]);

  if (!d) return <Skeleton rows={2} height={60} />;
  if (d.error) return <p className="err">{d.error}</p>;
  const { summary: s, items } = d;
  const openForm = () => setForm({ overall: d.mine?.overall || 0, quality: d.mine?.quality || 0, behaviour: d.mine?.behaviour || 0, timeliness: d.mine?.timeliness || 0, pricing: d.mine?.pricing || 0, body: d.mine?.body || '' });
  const submit = async (e) => {
    e.preventDefault();
    if (!form.overall) return notify(tr('Choose an overall star rating', 'कुल रेटिंग चुनें'));
    setBusy(true);
    try {
      await api(`/listings/${listingId}/reviews`, { method: d.mine ? 'PUT' : 'POST', body: Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v === 0 ? null : v])) });
      notify(tr('Review saved ✓', 'रिव्यू सहेजा गया ✓')); setForm(null); await load(); onChanged?.();
    } catch (er) { notify(er.message); }
    setBusy(false);
  };
  const remove = async () => {
    if (!(await confirm(tr('Delete your review?', 'अपना रिव्यू हटाएँ?'), { yes: tr('Delete', 'हटाएँ'), no: tr('Cancel', 'रद्द करें') }))) return;
    try { await api(`/listings/${listingId}/reviews`, { method: 'DELETE' }); await load(); onChanged?.(); } catch (er) { notify(er.message); }
  };
  const moderate = async (id, status) => { try { await api(`/reviews/${id}/status`, { method: 'PATCH', body: { status } }); load(); } catch (er) { notify(er.message); } };
  const max = Math.max(1, ...Object.values(s.distribution));

  return (
    <section className="reviews" aria-label="reviews">
      <h4>⭐ {tr('Ratings & reviews', 'रेटिंग और रिव्यू')}</h4>
      {s.count > 0 ? (
        <div className="rv-summary">
          <div className="rv-big"><b>{s.overall}</b><Stars value={s.overall} size={18} /><small>{s.count} {tr('reviews', 'रिव्यू')}{s.verifiedCount > 0 && ` · ${s.verifiedCount} ${tr('verified', 'सत्यापित')}`}</small></div>
          <div className="rv-dist">{[5, 4, 3, 2, 1].map((n) => (
            <div key={n}><span>{n}★</span><i><em style={{ width: `${(s.distribution[n] / max) * 100}%` }} /></i><b>{s.distribution[n]}</b></div>))}</div>
          <div className="rv-subs">{SUBS.filter(([k]) => s[k] != null).map(([k, en, hi]) => <div key={k}><span>{lang === 'hi' ? hi : en}</span><Stars value={s[k]} size={13} /> <b>{s[k]}</b></div>)}</div>
        </div>
      ) : <p className="muted">{tr('No reviews yet. Be the first to review.', 'अभी कोई रिव्यू नहीं। पहले आप लिखें।')}</p>}

      {!user && <p><Link to="/login">{tr('Login to write a review', 'रिव्यू लिखने के लिए लॉगिन करें')}</Link></p>}
      {user && d.canReview && !form && <div className="form-actions wrap">
        <Button variant="saffron" onClick={openForm}>{d.mine ? `✏️ ${tr('Edit my review', 'मेरा रिव्यू बदलें')}` : `✍️ ${tr('Write a review', 'रिव्यू लिखें')}`}</Button>
        {d.mine && <Button variant="ghost" onClick={remove}>🗑️ {tr('Delete', 'हटाएँ')}</Button>}</div>}
      {user && !d.canReview && d.reason && <p className="muted small">{d.reason}</p>}

      {form && (
        <form className="form rv-form" onSubmit={submit}>
          <label>{tr('Overall experience', 'कुल अनुभव')} *<StarInput label="overall" value={form.overall} onChange={(v) => setForm({ ...form, overall: v })} /></label>
          <div className="two">{SUBS.map(([k, en, hi]) => <label key={k}>{lang === 'hi' ? hi : en}<StarInput label={k} value={form[k]} onChange={(v) => setForm({ ...form, [k]: v })} /></label>)}</div>
          <label>{tr('Your review (optional)', 'आपका रिव्यू (वैकल्पिक)')}<textarea rows={3} maxLength={1000} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} placeholder={tr('What was good or bad? Be honest and polite.', 'क्या अच्छा या बुरा रहा? सच्चाई और शिष्टता से लिखें।')} /></label>
          <small>ℹ️ {tr('A "Verified interaction" badge is added only if you had a completed booking or the owner accepted your contact request.', '"सत्यापित अनुभव" बैज तभी लगता है जब बुकिंग पूरी हुई हो या मालिक ने आपका अनुरोध मंजूर किया हो।')}</small>
          <div className="form-actions"><Button variant="ghost" type="button" onClick={() => setForm(null)}>{tr('Cancel', 'रद्द करें')}</Button><Button type="submit" disabled={busy}>{tr('Save review', 'रिव्यू सहेजें')}</Button></div>
        </form>
      )}

      <div className="rv-list">{items.map((x) => (
        <article key={x.id} className={`rv ${x.status === 'hidden' ? 'hidden' : ''}`}>
          <div className="rv-head"><Avatar name={x.name} photoUrl={x.photoUrl} size={34} />
            <div><b><Link to={`/user/${x.userId}`}>{x.name}</Link></b> {x.verified && <Badge tone="green">✔ {tr('Verified interaction', 'सत्यापित अनुभव')}</Badge>} {x.status === 'hidden' && <Badge tone="red">hidden</Badge>}
              <small>{new Date(x.createdAt).toLocaleDateString()}</small></div><Stars value={x.overall} /></div>
          {x.body && <p>{x.body}</p>}
          <div className="rv-act">{!x.mine && <ReportButton targetType="review" targetId={x.id} className="linkish" label={tr('Report review', 'रिव्यू रिपोर्ट')} />}
            {isStaff(user) && <button className="linkish" onClick={() => moderate(x.id, x.status === 'hidden' ? 'published' : 'hidden')}>{x.status === 'hidden' ? tr('Restore', 'वापस लाएँ') : tr('Hide', 'छुपाएँ')}</button>}</div>
        </article>))}</div>
      {dialog}
    </section>
  );
}
