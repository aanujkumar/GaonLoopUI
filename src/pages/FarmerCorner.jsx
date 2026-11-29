import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useApp } from '../context/AppContext';
import { isStaff } from '../utils/helpers';
import PageHeader from '../components/common/PageHeader';
import Skeleton from '../components/common/Skeleton';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import { useConfirm } from '../components/common/ConfirmDialog';

// WMO weather codes (Open-Meteo)
const WX = (c) => (c === 0 ? ['☀️', 'Clear'] : c <= 2 ? ['🌤️', 'Partly cloudy'] : c === 3 ? ['☁️', 'Overcast'] : c <= 48 ? ['🌫️', 'Fog'] : c <= 57 ? ['🌦️', 'Drizzle'] : c <= 67 ? ['🌧️', 'Rain'] : c <= 77 ? ['❄️', 'Snow'] : c <= 82 ? ['🌧️', 'Showers'] : c <= 86 ? ['❄️', 'Snow showers'] : ['⛈️', 'Thunderstorm']);
const LINKS = [['Agmarknet (official mandi prices)', 'https://agmarknet.gov.in'], ['Farmers Portal (Govt. of India)', 'https://farmer.gov.in'], ['ICAR (Indian Council of Agricultural Research)', 'https://icar.org.in'], ['India Meteorological Department', 'https://mausam.imd.gov.in']];

function Weather() {
  const { data, tr } = useApp();
  const [place, setPlace] = useState('');
  const [hits, setHits] = useState([]);
  const [loc, setLoc] = useState(null);
  const [wx, setWx] = useState(null);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const fetchWx = async (l) => { setLoc(l); setLoading(true); setErr(''); setWx(null); try { setWx(await api(`/farmer/weather?lat=${l.lat}&lng=${l.lng}`)); } catch (e) { setErr(e.message); } setLoading(false); };
  const search = async (e) => { e.preventDefault(); setErr(''); try { setHits(await api(`/farmer/geocode?q=${encodeURIComponent(place)}`)); if (!hits.length) setErr(''); } catch (er) { setErr(er.message); } };
  const mine = () => navigator.geolocation ? navigator.geolocation.getCurrentPosition((p) => fetchWx({ name: tr('My location', 'मेरी लोकेशन'), lat: p.coords.latitude, lng: p.coords.longitude }), () => setErr(tr('Could not get your location', 'लोकेशन नहीं मिली')), { timeout: 10000 }) : setErr(tr('Location not supported', 'लोकेशन उपलब्ध नहीं'));
  const located = data.villages.filter((v) => v.lat != null);
  useEffect(() => { if (located[0] && !loc) fetchWx({ name: located[0].name, lat: located[0].lat, lng: located[0].lng }); }, [located.length]); // eslint-disable-line
  return (
    <section className="card-box wide">
      <h3>🌦️ {tr('Weather', 'मौसम')}</h3>
      <form className="inline-form" onSubmit={search}><input placeholder={tr('Search village / town', 'गाँव / शहर खोजें')} value={place} onChange={(e) => setPlace(e.target.value)} /><Button className="sm" type="submit" disabled={place.trim().length < 3}>{tr('Search', 'खोजें')}</Button><Button className="sm" variant="ghost" type="button" onClick={mine}>📍</Button></form>
      {located.length > 0 && <div className="chips">{located.map((v) => <button key={v.id} className="chip" onClick={() => fetchWx({ name: v.name, lat: v.lat, lng: v.lng })}>{v.name}</button>)}</div>}
      {hits.length > 0 && <div className="chips">{hits.map((h, i) => <button key={i} className="chip" onClick={() => { fetchWx({ name: `${h.name}${h.admin2 ? `, ${h.admin2}` : ''}`, lat: h.lat, lng: h.lng }); setHits([]); }}>{h.name}{h.admin2 && `, ${h.admin2}`}{h.admin1 && `, ${h.admin1}`}</button>)}</div>}
      {err && <p className="err">{err}</p>}
      {loading && <Skeleton rows={1} height={120} />}
      {!wx && !loading && !err && <small>{tr('Pick a place to see the live forecast.', 'लाइव पूर्वानुमान के लिए जगह चुनें।')}</small>}
      {wx && <>
        <p><b>{loc?.name}</b> · {WX(wx.current.weather_code)[0]} {WX(wx.current.weather_code)[1]} · <b>{wx.current.temperature_2m}{wx.currentUnits?.temperature_2m}</b> · 💧 {wx.current.relative_humidity_2m}% · 💨 {wx.current.wind_speed_10m} {wx.currentUnits?.wind_speed_10m}</p>
        <div className="wx-days">{wx.daily.time.map((d, i) => <div key={d}><small>{new Date(d).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' })}</small><span>{WX(wx.daily.weather_code[i])[0]}</span><b>{Math.round(wx.daily.temperature_2m_max[i])}°</b><small>{Math.round(wx.daily.temperature_2m_min[i])}°</small><small>🌧 {wx.daily.precipitation_probability_max?.[i] ?? '-'}%</small></div>)}</div>
        <small>{tr('Source', 'स्रोत')}: {wx.source}</small></>}
    </section>
  );
}

function Mandi() {
  const { tr } = useApp();
  const [f, setF] = useState({ state: '', district: '', commodity: '' });
  const [res, setRes] = useState(null);
  const [loading, setLoading] = useState(false);
  const go = async (e) => { e?.preventDefault(); setLoading(true); try { setRes(await api(`/farmer/mandi?${new URLSearchParams(Object.entries(f).filter(([, v]) => v.trim())).toString()}`)); } catch (er) { setRes({ error: er.message }); } setLoading(false); };
  useEffect(() => { go(); }, []); // eslint-disable-line
  return (
    <section className="card-box wide">
      <h3>🌾 {tr('Mandi prices', 'मंडी भाव')}</h3>
      <form className="filters" onSubmit={go}>
        <input className="filter" placeholder={tr('State (e.g. Uttar Pradesh)', 'राज्य (जैसे Uttar Pradesh)')} value={f.state} onChange={(e) => setF({ ...f, state: e.target.value })} />
        <input className="filter" placeholder={tr('District', 'जिला')} value={f.district} onChange={(e) => setF({ ...f, district: e.target.value })} />
        <input className="filter" placeholder={tr('Crop (e.g. Wheat)', 'फसल (जैसे Wheat)')} value={f.commodity} onChange={(e) => setF({ ...f, commodity: e.target.value })} />
        <Button type="submit" className="sm">{tr('Show prices', 'भाव देखें')}</Button></form>
      {loading && <Skeleton rows={2} height={40} />}
      {res?.configured === false && <div className="note">{res.message}</div>}
      {res?.error && <p className="err">{res.error}</p>}
      {res?.configured && !res.error && (res.items.length ? <>
        <div className="table-wrap"><table className="tbl"><thead><tr><th>{tr('Crop', 'फसल')}</th><th>{tr('Market', 'मंडी')}</th><th>{tr('Date', 'तारीख')}</th><th>Min</th><th>Max</th><th>Modal</th></tr></thead>
          <tbody>{res.items.map((x, i) => <tr key={i}><td><b>{x.commodity}</b><small>{x.variety}</small></td><td>{x.market}<small>{x.district}, {x.state}</small></td><td>{x.date}</td><td>₹{x.min}</td><td>₹{x.max}</td><td><b>₹{x.modal}</b></td></tr>)}</tbody></table></div>
        <small>{res.source}</small></> : <p className="muted">{tr('No prices found for this search.', 'इस खोज के लिए भाव नहीं मिले।')}</p>)}
    </section>
  );
}

function Content({ kind, title }) {
  const { user, notify, tr } = useApp();
  const [rows, setRows] = useState(null);
  const [form, setForm] = useState(null);
  const [confirm, dialog] = useConfirm();
  const load = () => api(`/farmer/content?kind=${kind}`).then(setRows).catch(() => setRows([]));
  useEffect(() => { load(); }, [kind]); // eslint-disable-line
  const save = async (e) => { e.preventDefault(); try { await api('/farmer/content', { method: 'POST', body: { ...form, kind } }); setForm(null); notify('✓'); load(); } catch (er) { notify(er.message); } };
  const del = async (id) => { if (await confirm(tr('Delete this entry?', 'यह प्रविष्टि हटाएँ?'))) { try { await api(`/farmer/content/${id}`, { method: 'DELETE' }); load(); } catch (er) { notify(er.message); } } };
  return (
    <section className="card-box wide">
      <div className="lrow"><h3>{title}</h3>{isStaff(user) && <Button className="sm" variant="ghost" onClick={() => setForm({ title: '', body: '', crop: '', season: '', sourceName: '', sourceUrl: '' })}>＋ {tr('Add', 'जोड़ें')}</Button>}</div>
      {!rows ? <Skeleton rows={1} height={50} /> : !rows.length && <small>{tr('Nothing added yet. Every entry must name its source (ICAR, KVK, agriculture university...).', 'अभी कुछ नहीं जुड़ा। हर प्रविष्टि में स्रोत का नाम जरूरी है।')}</small>}
      {rows?.map((x) => <article key={x.id} className="fc"><b>{x.title}</b> {x.crop && <Badge tone="green">{x.crop}</Badge>} {x.season && <Badge tone="blue">{x.season}</Badge>}<p>{x.body}</p>
        <small>{tr('Source', 'स्रोत')}: {x.sourceUrl ? <a href={x.sourceUrl} target="_blank" rel="noreferrer noopener">{x.sourceName} ↗</a> : x.sourceName}</small>{isStaff(user) && <button className="linkish" onClick={() => del(x.id)}>🗑</button>}</article>)}
      {form && <form className="form" onSubmit={save}>
        <input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <textarea rows={3} placeholder="Text" maxLength={2000} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
        <div className="two"><input placeholder="Crop (optional)" value={form.crop} onChange={(e) => setForm({ ...form, crop: e.target.value })} /><input placeholder="Season (optional)" value={form.season} onChange={(e) => setForm({ ...form, season: e.target.value })} /></div>
        <div className="two"><input placeholder="Source name *" value={form.sourceName} onChange={(e) => setForm({ ...form, sourceName: e.target.value })} /><input placeholder="Source link (https://…)" value={form.sourceUrl} onChange={(e) => setForm({ ...form, sourceUrl: e.target.value })} /></div>
        <div className="form-actions"><Button variant="ghost" type="button" onClick={() => setForm(null)}>Cancel</Button><Button type="submit">Save</Button></div></form>}
      {dialog}
    </section>
  );
}

export default function FarmerCorner() {
  const { tr } = useApp();
  return (
    <div className="wrap">
      <PageHeader icon="🌾" title={tr('Farmer Corner', 'किसान कोना')} subtitle={tr('Live weather and mandi prices, crop notes, farming tips and machines on rent', 'लाइव मौसम, मंडी भाव, फसल जानकारी, खेती के सुझाव और किराये की मशीनें')} />
      <Weather />
      <Mandi />
      <section className="card-box wide"><h3>🚜 {tr('Agriculture services & equipment', 'कृषि सेवाएँ व उपकरण')}</h3>
        <div className="form-actions wrap"><Link className="btn primary" to="/finder?category=tractor">{tr('Find tractor / machines', 'ट्रैक्टर / मशीन खोजें')}</Link><Link className="btn ghost" to="/agriculture">{tr('Farming & Machines', 'खेती / मशीन')}</Link><Link className="btn ghost" to="/marketplace">{tr('Buy & sell', 'खरीद-बिक्री')}</Link><Link className="btn saffron" to="/post-requirement">{tr('Post a requirement', 'जरूरत पोस्ट करें')}</Link></div></section>
      <Content kind="crop" title={`🌱 ${tr('Crop information', 'फसल जानकारी')}`} />
      <Content kind="tip" title={`💡 ${tr('Farming tips', 'खेती के सुझाव')}`} />
      <section className="card-box wide"><h3>📞 {tr('Official sources & help', 'आधिकारिक स्रोत व मदद')}</h3>
        <p>{tr('Kisan Call Centre (toll free)', 'किसान कॉल सेंटर (टोल फ्री)')}: <a href="tel:18001801551"><b>1800-180-1551</b></a></p>
        <div className="chips">{LINKS.map(([l, u]) => <a key={u} className="chip" href={u} target="_blank" rel="noreferrer noopener">{l} ↗</a>)}</div></section>
    </div>
  );
}
