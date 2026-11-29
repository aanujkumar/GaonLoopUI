import { useState } from 'react';
import { api } from '../../api';
import { useApp } from '../../context/AppContext';
import SmartImg from './SmartImg';

// Multiple images (uses the existing POST /api/upload: JPG/PNG/WEBP/GIF, 3 MB each). value = array of "/uploads/..." paths.
export default function ImageUploader({ value = [], onChange, max = 6, label }) {
  const { notify, tr } = useApp();
  const [busy, setBusy] = useState(false);
  const pick = async (e) => {
    const files = [...e.target.files].slice(0, max - value.length);
    e.target.value = '';
    if (!files.length) return;
    setBusy(true);
    const urls = [];
    for (const file of files) {
      if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type) || file.size > 3 * 1024 * 1024) { notify(tr('Only JPG, PNG, WEBP or GIF up to 3 MB', 'सिर्फ JPG, PNG, WEBP या GIF (3 MB तक)')); continue; }
      const fd = new FormData(); fd.append('image', file);
      try { urls.push((await api('/upload', { method: 'POST', form: fd })).url); } catch (er) { notify(er.message); }
    }
    onChange([...value, ...urls]); setBusy(false);
  };
  return (
    <div className="img-uploader">
      <b className="small">{label || tr('Photos', 'फोटो')} ({value.length}/{max})</b>
      <div className="thumbs">
        {value.map((u) => (
          <div key={u} className="thumb-box"><SmartImg src={u} alt="" /><button type="button" aria-label="remove" onClick={() => onChange(value.filter((x) => x !== u))}>✕</button></div>
        ))}
        {value.length < max && <label className="thumb-add">{busy ? '…' : '＋'}<input type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" onChange={pick} disabled={busy} hidden /></label>}
      </div>
    </div>
  );
}
