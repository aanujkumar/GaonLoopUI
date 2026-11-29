import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useApp } from '../context/AppContext';
import useDebounce from '../hooks/useDebounce';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import MapSearch from '../components/common/MapSearch';
import MapEmbed from '../components/common/MapEmbed';

// Add a new village: State > District > Tehsil > Village, with duplicate prevention. New villages wait for staff approval.
export default function AddVillage() {
  const { user, notify, tr, reload } = useApp();
  const nav = useNavigate();
  const [meta, setMeta] = useState({ states: [], places: [] });
  const [f, setF] = useState({ name: '', nameHi: '', state: '', district: '', tehsil: '', pincode: '', population: '', about: '', lat: null, lng: null });
  const [dup, setDup] = useState({ duplicates: [], similar: [] });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const dn = useDebounce(f.name);
  useEffect(() => { api('/villages/meta').then(setMeta).catch(() => {}); }, []);
  useEffect(() => {
    if (dn.trim().length < 3) return setDup({ duplicates: [], similar: [] });
    const qs = new URLSearchParams({ name: dn, state: f.state, district: f.district, tehsil: f.tehsil }).toString();
    api(`/villages/check?${qs}`).then(setDup).catch(() => {});
  }, [dn, f.state, f.district, f.tehsil]);
  if (!user) return <div className="wrap"><div className="empty"><div>🔒</div><p>{tr('Please login to add a village.', 'गाँव जोड़ने के लिए लॉगिन करें।')}</p><Link className="btn primary" to="/login">{tr('Login', 'लॉगिन')}</Link></div></div>;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const districts = [...new Set(meta.places.filter((p) => p.state === f.state).map((p) => p.district).filter(Boolean))];
  const tehsils = [...new Set(meta.places.filter((p) => p.state === f.state && p.district === f.district).map((p) => p.tehsil).filter(Boolean))];
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    if (dup.duplicates.length) return setErr(tr('This village already exists. Please open it instead.', 'यह गाँव पहले से है। उसे खोलें।'));
    setBusy(true);
    try { const r = await api('/villages', { method: 'POST', body: f }); notify(r.status === 'approved' ? tr('Village added ✓', 'गाँव जुड़ गया ✓') : tr('Village sent for approval ✓', 'गाँव मंजूरी के लिए भेजा ✓')); reload(); nav(r.status === 'approved' ? `/village/${r.id}` : '/villages'); }
    catch (er) { setErr(er.message); }
    setBusy(false);
  };
  return (
    <div className="wrap">
      <PageHeader icon="➕" title={tr('Add a village', 'नया गाँव जोड़ें')} subtitle={tr('Search first so the same village is not added twice', 'पहले खोजें ताकि एक गाँव दो बार न जुड़े')} />
      <form className="form card-box wide" onSubmit={submit} noValidate>
        <div className="two">
          <label>{tr('State', 'राज्य')} *<select value={f.state} onChange={(e) => setF({ ...f, state: e.target.value, district: '', tehsil: '' })}><option value="">-</option>{meta.states.map((s) => <option key={s}>{s}</option>)}</select></label>
          <label>{tr('District', 'जिला')} *<input list="dl" value={f.district} onChange={(e) => setF({ ...f, district: e.target.value, tehsil: '' })} /><datalist id="dl">{districts.map((d) => <option key={d} value={d} />)}</datalist></label>
        </div>
        <div className="two">
          <label>{tr('Tehsil', 'तहसील')} *<input list="tl" value={f.tehsil} onChange={set('tehsil')} /><datalist id="tl">{tehsils.map((d) => <option key={d} value={d} />)}</datalist></label>
          <label>{tr('Pincode', 'पिनकोड')}<input inputMode="numeric" maxLength={6} value={f.pincode} onChange={(e) => setF({ ...f, pincode: e.target.value.replace(/\D/g, '') })} /></label>
        </div>
        <label>{tr('Village name', 'गाँव का नाम')} *<input value={f.name} onChange={set('name')} /></label>
        {dup.duplicates.length > 0 && <div className="note err-note">⚠️ {tr('Already exists', 'पहले से मौजूद')}: {dup.duplicates.map((d) => <Link key={d.id} to={`/village/${d.id}`}>{d.name}{d.district && `, ${d.district}`} {d.status === 'pending' && '(pending)'}</Link>)}</div>}
        {!dup.duplicates.length && dup.similar.length > 0 && <div className="note">{tr('Similar villages', 'मिलते-जुलते गाँव')}: {dup.similar.map((d) => <Link key={d.id} to={`/village/${d.id}`}>{d.name} </Link>)}</div>}
        <label>नाम (हिंदी)<input value={f.nameHi} onChange={set('nameHi')} /></label>
        <label>{tr('Population (approx.)', 'आबादी (अनुमान)')}<input inputMode="numeric" value={f.population} onChange={(e) => setF({ ...f, population: e.target.value.replace(/\D/g, '') })} /></label>
        <label>{tr('About the village', 'गाँव के बारे में')}<textarea rows={3} maxLength={2000} value={f.about} onChange={set('about')} /></label>
        <MapSearch onPick={(p) => setF({ ...f, lat: p.lat, lng: p.lng, name: f.name || p.name, pincode: f.pincode })} />
        <MapEmbed lat={f.lat} lng={f.lng} />
        {err && <span className="err">{err}</span>}
        <div className="note">{tr('New villages are checked by our team before they appear for everyone.', 'नए गाँव सबको दिखने से पहले हमारी टीम जाँचती है।')}</div>
        <div className="form-actions"><Button variant="ghost" type="button" onClick={() => nav(-1)}>{tr('Cancel', 'रद्द करें')}</Button><Button type="submit" disabled={busy || dup.duplicates.length > 0}>{tr('Add village', 'गाँव जोड़ें')}</Button></div>
      </form>
    </div>
  );
}
