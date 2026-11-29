import { useEffect, useState } from 'react';
import { ENTITIES, IMAGES } from '../../data/seed';
import { useApp } from '../../context/AppContext';
import { api } from '../../api';
import Button from './Button';
import MapSearch from './MapSearch';
import MapEmbed from './MapEmbed';
import SmartImg from './SmartImg';
import ExtraFields, { EXTRA_ENTITIES, emptyExtra, toLocalInput } from '../listings/ExtraFields';

// One form for every master-data type. Map search autofills name, village, phone, rating and reviews (all editable).
export default function EntityForm({ entity, initial, staff, onSubmit, onCancel }) {
  const { t, data, notify } = useApp();
  const cfg = ENTITIES[entity];
  const [f, setF] = useState({ name: '', nameHi: '', village: 'Tabar', detail: '', tag: cfg.tags[0] || '', img: 'village', status: 'approved',
    phone: '', address: '', rating: '', reviews: '', lat: null, lng: null, placeId: '', ...initial });
  const hasExtra = EXTRA_ENTITIES.includes(entity);
  const [extra, setExtra] = useState(() => ({ ...emptyExtra(), ...Object.fromEntries(Object.keys(emptyExtra()).map((k) => [k, initial?.[k] ?? ''])), neededBy: toLocalInput(initial?.neededBy) }));
  const [images, setImages] = useState([]);
  useEffect(() => { if (hasExtra && initial?.id) api(`/listings/${initial.id}/details`).then((d) => setImages(d.images)).catch(() => {}); }, []); // eslint-disable-line
  const [err, setErr] = useState({});
  const [uploading, setUploading] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const fillFromMap = (p) => setF({ ...f, name: p.name || f.name, village: p.village || f.village, phone: p.phone || f.phone, address: p.address,
    rating: p.rating ?? '', reviews: p.reviews ?? '', lat: p.lat, lng: p.lng, placeId: p.placeId });

  const upload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type) || file.size > 3 * 1024 * 1024) return notify('Only JPG, PNG, WEBP or GIF up to 3 MB');
    const fd = new FormData(); fd.append('image', file);
    setUploading(true);
    try { const { url } = await api('/upload', { method: 'POST', form: fd }); setF((x) => ({ ...x, img: url })); notify('Image uploaded ✓'); }
    catch (er) { notify(er.message); }
    setUploading(false);
  };

  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (f.name.trim().length < 3) er.name = t('required');
    if (f.village.trim().length < 3) er.village = t('required');
    if (f.phone && !/^[+\d][\d\s-]{6,17}$/.test(f.phone)) er.phone = 'Enter a valid phone number';
    if (f.rating !== '' && (Number(f.rating) < 0 || Number(f.rating) > 5)) er.rating = 'Rating 0 to 5';
    setErr(er);
    if (!Object.keys(er).length) onSubmit({ ...f, name: f.name.trim(), ...(hasExtra ? { extra: { ...extra, neededBy: extra.neededBy ? new Date(extra.neededBy).toISOString() : '' }, images } : {}) });
  };
  return (
    <form className="form" onSubmit={submit} noValidate>
      <MapSearch onPick={fillFromMap} />
      <MapEmbed lat={f.lat} lng={f.lng} />
      <label>Name (English)<input value={f.name} onChange={set('name')} />{err.name && <span className="err">{err.name}</span>}</label>
      <label>नाम (हिंदी)<input value={f.nameHi} onChange={set('nameHi')} /></label>
      <label>Village / Location<input list="vlist" value={f.village} onChange={set('village')} />
        <datalist id="vlist">{data.villages.map((v) => <option key={v.id} value={v.name} />)}</datalist>{err.village && <span className="err">{err.village}</span>}</label>
      <label>Contact number<input inputMode="tel" value={f.phone} onChange={set('phone')} placeholder="+91 98xxxxxxx" />{err.phone && <span className="err">{err.phone}</span>}</label>
      <label>Address<input value={f.address} onChange={set('address')} /></label>
      <div className="two">
        <label>Rating (0-5)<input inputMode="decimal" value={f.rating ?? ""} onChange={set('rating')} />{err.rating && <span className="err">{err.rating}</span>}</label>
        <label>Reviews count<input inputMode="numeric" value={f.reviews ?? ""} onChange={set('reviews')} /></label>
      </div>
      <label>Details (price, salary, time...)<input value={f.detail} onChange={set('detail')} /></label>
      <label>Tag / Status label<select value={f.tag} onChange={set('tag')}><option value="">-</option>{cfg.tags.map((x) => <option key={x}>{x}</option>)}</select></label>
      <div className="upload">
        <SmartImg src={f.img} alt="preview" />
        <div>
          <label>Upload photo (JPG/PNG/WEBP, max 3 MB)<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={upload} disabled={uploading} /></label>
          <label>or choose a sample<select value={f.img.startsWith('/uploads/') ? '' : f.img} onChange={set('img')}><option value="">(uploaded photo)</option>{IMAGES.map((x) => <option key={x}>{x}</option>)}</select></label>
        </div>
      </div>
      <ExtraFields entity={entity} extra={extra} images={images} onExtra={setExtra} onImages={setImages} />
      {staff && <label>Approval<select value={f.status} onChange={set('status')}><option>approved</option><option>pending</option><option>rejected</option></select></label>}
      {!staff && <div className="note">New posts go to admin for approval before they appear publicly.</div>}
      <div className="form-actions"><Button variant="ghost" type="button" onClick={onCancel}>{t('cancel')}</Button><Button type="submit" disabled={uploading}>{t('submit')}</Button></div>
    </form>
  );
}
