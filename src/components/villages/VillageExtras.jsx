import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, API_URL } from '../../api';
import { useApp } from '../../context/AppContext';
import useCatalog, { catLabel } from '../../hooks/useCatalog';
import Badge from '../common/Badge';
import Button from '../common/Button';
import MapEmbed from '../common/MapEmbed';
import Modal from '../common/Modal';
import Skeleton from '../common/Skeleton';
import VerifiedBadges from '../common/VerifiedBadges';
import { useConfirm } from '../common/ConfirmDialog';
import SmartImg from '../common/SmartImg';
import ListingDetail from '../listings/ListingDetail';

const imgUrl = (u) => (u.startsWith('/uploads/') ? `${API_URL}${u}` : u);
const CORR = ['name', 'state', 'district', 'tehsil', 'pincode', 'population', 'location', 'about', 'other'];

// Sections added to the existing village page: details, verification, map, gallery, nearby villages, directory, claim, corrections
export default function VillageExtras({ villageId }) {
  const { user, notify, tr, lang, reload } = useApp();
  const cat = useCatalog();
  const nav = useNavigate();
  const [confirm, dialog] = useConfirm();
  const [v, setV] = useState(null);
  const [dir, setDir] = useState([]);
  const [modal, setModal] = useState(null); // 'claim' | 'correct' | 'edit'
  const [f, setF] = useState({});
  const [open, setOpen] = useState(null);
  const staff = ['admin', 'moderator'].includes(user?.role);
  const load = useCallback(() => {
    api(`/villages/${villageId}/info`).then(setV).catch(() => setV({ error: true }));
    api(`/villages/${villageId}/directory`).then(setDir).catch(() => {});
  }, [villageId]);
  useEffect(() => { load(); }, [load, user?.id]);
  if (!v) return <Skeleton rows={2} />;
  if (v.error) return null;
  const need = (fn) => (...a) => { if (!user) { notify(tr('Please login first', 'पहले लॉगिन करें')); nav('/login'); return undefined; } return fn(...a); };
  const call = async (fn, ok) => { try { await fn(); notify(ok); setModal(null); load(); } catch (e) { notify(e.message); } };
  const upload = need(async (e) => {
    const file = e.target.files[0]; e.target.value = '';
    if (!file) return;
    if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type) || file.size > 3 * 1024 * 1024) return notify(tr('Only JPG, PNG, WEBP or GIF up to 3 MB', 'सिर्फ JPG, PNG, WEBP या GIF (3 MB तक)'));
    const fd = new FormData(); fd.append('image', file); fd.append('caption', '');
    call(async () => { const r = await api(`/villages/${villageId}/photos`, { method: 'POST', form: fd }); notify(r.status === 'approved' ? tr('Photo added ✓', 'फोटो जुड़ी ✓') : tr('Photo sent for approval ✓', 'फोटो मंजूरी के लिए भेजी ✓')); }, '');
  });
  const verify = () => call(() => api(`/villages/${villageId}/verify`, { method: 'PATCH', body: { verified: !v.verified } }), tr('Updated ✓', 'अपडेट हुआ ✓'));
  const delPhoto = async (p) => { if (await confirm(tr('Delete this photo?', 'यह फोटो हटाएँ?'))) call(() => api(`/villages/photos/${p.id}`, { method: 'DELETE' }), tr('Deleted', 'हटाया')); };
  // group directory by category
  const groups = dir.reduce((a, x) => { const k = x.category || `type:${x.type}`; (a[k] = a[k] || []).push(x); return a; }, {});
  const groupLabel = (k) => (k.startsWith('type:') ? { directory: tr('Shops & services', 'दुकान व सेवाएँ'), health: tr('Health', 'स्वास्थ्य'), education: tr('Education', 'शिक्षा') }[k.slice(5)] : catLabel(cat?.directoryCategories?.[k] ? cat.directoryCategories : cat?.serviceCategories, k, lang));

  return (
    <div className="village-x">
      <div className="card-box wide">
        <div className="lrow"><h3>{tr('Village details', 'गाँव की जानकारी')}</h3>
          <span className="vbadges">{v.verified ? <Badge tone="green">✔ {tr('Verified village', 'सत्यापित गाँव')}</Badge> : <Badge tone="gray">{tr('Not verified yet', 'अभी सत्यापित नहीं')}</Badge>}
            {v.hasRepresentative && <Badge tone="blue">🏛️ {tr('Has representative', 'प्रतिनिधि मौजूद')}</Badge>}{v.status !== 'approved' && <Badge tone="orange">{v.status}</Badge>}</span></div>
        {v.hasInfo ? <p>📍 {[v.tehsil, v.district, v.state].filter(Boolean).join(', ')}{v.pincode && ` · ${v.pincode}`}{v.population != null && ` · 👥 ${v.population.toLocaleString('en-IN')}`}</p> : <small>{tr('State, district and tehsil are not recorded yet. Suggest a correction to add them.', 'राज्य, जिला, तहसील दर्ज नहीं हैं। सुझाव देकर जोड़ें।')}</small>}
        {v.about && <p>{v.about}</p>}
        <small>🕒 {tr('Last updated', 'आखिरी अपडेट')}: {new Date(v.updatedAt).toLocaleDateString()}</small>
        <div className="form-actions wrap">
          <Button variant="ghost" className="sm" onClick={need(() => { setF({ field: 'other', suggestion: '' }); setModal('correct'); })}>✏️ {tr('Suggest a correction', 'सुधार सुझाएँ')}</Button>
          {!v.hasRepresentative && !v.myClaim && <Button variant="ghost" className="sm" onClick={need(() => { setF({ message: '' }); setModal('claim'); })}>🏛️ {tr('Claim this village', 'इस गाँव पर दावा करें')}</Button>}
          {v.myClaim && <Badge tone={v.myClaim === 'approved' ? 'green' : v.myClaim === 'pending' ? 'orange' : 'red'}>{tr('Your claim', 'आपका दावा')}: {v.myClaim}</Badge>}
          {v.canManage && <Button className="sm" onClick={() => { setF({ state: v.state, district: v.district, tehsil: v.tehsil, pincode: v.pincode, population: v.population ?? '', about: v.about, lat: v.lat ?? '', lng: v.lng ?? '' }); setModal('edit'); }}>🛠️ {tr('Edit details', 'जानकारी बदलें')}</Button>}
          {staff && <Button variant="saffron" className="sm" onClick={verify}>{v.verified ? tr('Remove verification', 'सत्यापन हटाएँ') : `✔ ${tr('Verify village', 'गाँव सत्यापित करें')}`}</Button>}
        </div>
      </div>

      {v.lat != null && <div className="card-box wide"><h3>🗺️ {tr('Location', 'लोकेशन')}</h3><MapEmbed lat={v.lat} lng={v.lng} />
        <a className="btn ghost sm" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${v.lat},${v.lng}`}>{tr('Open in Maps', 'मैप में खोलें')}</a></div>}

      <div className="card-box wide">
        <div className="lrow"><h3>📸 {tr('Gallery', 'फोटो गैलरी')}</h3><label className="btn ghost sm">＋ {tr('Add photo', 'फोटो जोड़ें')}<input type="file" hidden accept="image/jpeg,image/png,image/webp,image/gif" onChange={upload} /></label></div>
        {v.photos.length ? <div className="gallery">{v.photos.map((p) => <div className="g-item" key={p.id}><a href={imgUrl(p.url)} target="_blank" rel="noreferrer"><SmartImg src={p.url} alt={p.caption || ''} /></a>
          {p.status === 'pending' && <Badge tone="orange">pending</Badge>}{(v.canManage || user?.name === p.uploader) && <button className="g-del" aria-label="delete" onClick={() => delPhoto(p)}>🗑</button>}</div>)}</div>
          : <small>{tr('No photos yet.', 'अभी कोई फोटो नहीं।')}</small>}
      </div>

      <div className="card-box wide"><h3>🧭 {tr('Nearby villages', 'आसपास के गाँव')}</h3>
        {v.nearby.length ? <><small>{v.nearbyBasis === 'distance' ? tr('Within 50 km', '50 किमी के भीतर') : tr('Same district', 'उसी जिले के')}</small>
          <div className="chips">{v.nearby.map((n) => <Link key={n.id} className="chip" to={`/village/${n.id}`}>{n.name}{n.distanceKm != null && ` · ${Math.round(n.distanceKm * 10) / 10} km`}</Link>)}</div></>
          : <small>{tr('No nearby villages found (needs map location or district).', 'आसपास के गाँव नहीं मिले (लोकेशन या जिला चाहिए)।')}</small>}</div>

      <div className="card-box wide"><div className="lrow"><h3>🏪 {tr('Village directory', 'गाँव निर्देशिका')}</h3><Link className="btn ghost sm" to={`/feed?village=${encodeURIComponent(v.name)}`}>📰 {tr('Village feed', 'गाँव फ़ीड')} ({v.counts.posts})</Link></div>
        {!dir.length && <small>{tr('Panchayat, schools, clinics, shops and services appear here once added and approved.', 'पंचायत, स्कूल, क्लिनिक, दुकानें आदि मंजूरी के बाद यहाँ दिखेंगे।')}</small>}
        {Object.entries(groups).map(([k, rows]) => (
          <div key={k} className="dir-group"><b>{groupLabel(k)}</b>
            {rows.map((r) => <button key={r.id} className="dir-row" onClick={() => setOpen(r)}><span>{lang === 'hi' && r.nameHi ? r.nameHi : r.name}</span>
              {r.verified ? <Badge tone="green">✔ {tr('Verified', 'सत्यापित')}</Badge> : <Badge tone="gray">{tr('Unverified', 'असत्यापित')}</Badge>}<small>{tr('Updated', 'अपडेट')} {new Date(r.updatedAt).toLocaleDateString()}</small></button>)}</div>))}
      </div>
      <div className="form-actions wrap"><Link className="btn ghost" to={`/complaints?village=${encodeURIComponent(v.name)}`}>🚧 {tr('Village problems', 'गाँव की समस्याएँ')} ({v.counts.complaints})</Link></div>

      {modal === 'claim' && <Modal title={tr('Claim this village', 'इस गाँव पर दावा')} onClose={() => setModal(null)}><form className="form" onSubmit={(e) => { e.preventDefault(); call(() => api(`/villages/${villageId}/claims`, { method: 'POST', body: f }), tr('Claim sent ✓', 'दावा भेजा ✓')); }}>
        <label>{tr('Who are you? (sarpanch, ward member, teacher...)', 'आप कौन हैं? (सरपंच, वार्ड सदस्य, शिक्षक...)')}<textarea rows={3} maxLength={500} value={f.message} onChange={(e) => setF({ message: e.target.value })} /></label>
        <small>{tr('Staff review each claim. An approved representative can edit village details and post announcements.', 'स्टाफ हर दावा जाँचता है। मंजूर प्रतिनिधि जानकारी बदल और घोषणा कर सकता है।')}</small>
        <div className="form-actions"><Button type="submit">{tr('Send claim', 'दावा भेजें')}</Button></div></form></Modal>}
      {modal === 'correct' && <Modal title={tr('Suggest a correction', 'सुधार सुझाएँ')} onClose={() => setModal(null)}><form className="form" onSubmit={(e) => { e.preventDefault(); call(() => api(`/villages/${villageId}/corrections`, { method: 'POST', body: f }), tr('Thanks, sent to our team ✓', 'धन्यवाद, टीम को भेजा ✓')); }}>
        <label>{tr('What is wrong?', 'क्या गलत है?')}<select value={f.field} onChange={(e) => setF({ ...f, field: e.target.value })}>{CORR.map((k) => <option key={k}>{k}</option>)}</select></label>
        <label>{tr('Correct information', 'सही जानकारी')}<textarea rows={3} maxLength={500} value={f.suggestion} onChange={(e) => setF({ ...f, suggestion: e.target.value })} /></label>
        <div className="form-actions"><Button type="submit">{tr('Send', 'भेजें')}</Button></div></form></Modal>}
      {modal === 'edit' && <Modal title={tr('Edit village details', 'गाँव की जानकारी बदलें')} onClose={() => setModal(null)}><form className="form" onSubmit={(e) => { e.preventDefault(); call(() => api(`/villages/${villageId}/info`, { method: 'PUT', body: f }).then(reload), tr('Saved ✓', 'सहेजा ✓')); }}>
        <label>{tr('State', 'राज्य')}<select value={f.state || ''} onChange={(e) => setF({ ...f, state: e.target.value })}><option value="">-</option>{(cat?.states || []).map((s) => <option key={s}>{s}</option>)}</select></label>
        <div className="two"><label>{tr('District', 'जिला')}<input value={f.district || ''} onChange={(e) => setF({ ...f, district: e.target.value })} /></label><label>{tr('Tehsil', 'तहसील')}<input value={f.tehsil || ''} onChange={(e) => setF({ ...f, tehsil: e.target.value })} /></label></div>
        <div className="two"><label>{tr('Pincode', 'पिनकोड')}<input maxLength={6} value={f.pincode || ''} onChange={(e) => setF({ ...f, pincode: e.target.value.replace(/\D/g, '') })} /></label><label>{tr('Population', 'आबादी')}<input inputMode="numeric" value={f.population} onChange={(e) => setF({ ...f, population: e.target.value.replace(/\D/g, '') })} /></label></div>
        <div className="two"><label>Latitude<input inputMode="decimal" value={f.lat} onChange={(e) => setF({ ...f, lat: e.target.value })} /></label><label>Longitude<input inputMode="decimal" value={f.lng} onChange={(e) => setF({ ...f, lng: e.target.value })} /></label></div>
        <label>{tr('About', 'परिचय')}<textarea rows={3} maxLength={2000} value={f.about || ''} onChange={(e) => setF({ ...f, about: e.target.value })} /></label>
        <div className="form-actions"><Button type="submit">{tr('Save', 'सहेजें')}</Button></div></form></Modal>}
      {open && <ListingDetail row={open} onClose={() => setOpen(null)} />}
      {dialog}
    </div>
  );
}
