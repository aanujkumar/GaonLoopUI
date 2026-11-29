import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import useCatalog, { catLabel } from '../hooks/useCatalog';
import useDebounce from '../hooks/useDebounce';
import useFinder from '../hooks/useFinder';
import PageHeader from '../components/common/PageHeader';
import EmptyState from '../components/common/EmptyState';
import Pagination from '../components/common/Pagination';
import Skeleton from '../components/common/Skeleton';
import Badge from '../components/common/Badge';
import SmartImg from '../components/common/SmartImg';
import { Stars } from '../components/common/StarRating';
import ListingDetail from '../components/listings/ListingDetail';

const AV = { available: 'green', busy: 'orange', unavailable: 'red' };
const INIT = { q: '', category: '', subcategory: '', village: '', minPrice: '', maxPrice: '', minRating: '0', availability: '', verified: '', radius: '', sort: '', page: 1 };

// Service Finder: labour, tractor, JCB, electricians, plumbers, shops... with distance, price, rating, availability and verified-provider filters
export default function ServiceFinder() {
  const { data, notify, tr, lang } = useApp();
  const cat = useCatalog();
  const [sp] = useSearchParams();
  const [f, setF] = useState({ ...INIT, category: sp.get('category') || '', q: sp.get('q') || '' });
  const [loc, setLoc] = useState(null);
  const [open, setOpen] = useState(null);
  const dq = useDebounce(f.q);
  const { items, total, pages, loading, error } = useFinder({ ...f, q: dq, lat: loc?.lat, lng: loc?.lng, radius: loc ? f.radius : '', sort: f.sort || (loc ? 'distance' : 'newest') });
  const change = (p) => setF({ ...f, ...p, page: 1 });
  const subs = cat?.serviceCategories?.[f.category]?.sub || [];
  const locate = () => {
    if (!navigator.geolocation) return notify(tr('Location is not supported on this device', 'इस डिवाइस पर लोकेशन उपलब्ध नहीं'));
    navigator.geolocation.getCurrentPosition((p) => { setLoc({ lat: p.coords.latitude, lng: p.coords.longitude }); setF((x) => ({ ...x, radius: x.radius || '25', page: 1 })); },
      () => notify(tr('Could not get your location. Allow location access or use the village filter.', 'लोकेशन नहीं मिली। अनुमति दें या गाँव फ़िल्टर इस्तेमाल करें।')), { timeout: 10000 });
  };
  const dirty = JSON.stringify({ ...f, page: 1, sort: '' }) !== JSON.stringify(INIT) || loc;
  return (
    <div className="wrap">
      <PageHeader icon="🔎" title={tr('Service Finder', 'सेवा खोजें')} subtitle={tr('Labour, tractor, JCB, electrician, plumber, shops and more', 'मजदूर, ट्रैक्टर, जेसीबी, इलेक्ट्रीशियन, प्लंबर, दुकान और बहुत कुछ')} />
      <div className="chips">
        <button className={`chip ${!f.category ? 'on' : ''}`} onClick={() => change({ category: '', subcategory: '' })}>{tr('All', 'सभी')}</button>
        {cat && Object.entries(cat.serviceCategories).map(([k, v]) => <button key={k} className={`chip ${f.category === k ? 'on' : ''}`} onClick={() => change({ category: k, subcategory: '' })}>{lang === 'hi' ? v.hi : v.en}</button>)}
      </div>
      <div className="filters">
        <input className="filter" aria-label="search" placeholder={tr('Search service, name, village', 'सेवा, नाम, गाँव खोजें')} value={f.q} onChange={(e) => change({ q: e.target.value })} />
        {subs.length > 0 && <select aria-label="subcategory" value={f.subcategory} onChange={(e) => change({ subcategory: e.target.value })}><option value="">{tr('Any type', 'कोई भी प्रकार')}</option>{subs.map((s) => <option key={s}>{s}</option>)}</select>}
        <select aria-label="village" value={f.village} onChange={(e) => change({ village: e.target.value })}><option value="">{tr('All villages', 'सभी गाँव')}</option>{data.villages.map((v) => <option key={v.id} value={v.name}>{v.name}</option>)}</select>
        <select aria-label="availability" value={f.availability} onChange={(e) => change({ availability: e.target.value })}><option value="">{tr('Any availability', 'कोई भी उपलब्धता')}</option>{['available', 'busy', 'unavailable'].map((v) => <option key={v}>{v}</option>)}</select>
        <select aria-label="rating" value={f.minRating} onChange={(e) => change({ minRating: e.target.value })}><option value="0">{tr('Any rating', 'कोई भी रेटिंग')}</option>{[4.5, 4, 3].map((n) => <option key={n} value={n}>⭐ {n}+</option>)}</select>
      </div>
      <div className="filters">
        <input className="filter sm" inputMode="numeric" aria-label="min price" placeholder={tr('Min ₹', 'न्यूनतम ₹')} value={f.minPrice} onChange={(e) => change({ minPrice: e.target.value.replace(/\D/g, '') })} />
        <input className="filter sm" inputMode="numeric" aria-label="max price" placeholder={tr('Max ₹', 'अधिकतम ₹')} value={f.maxPrice} onChange={(e) => change({ maxPrice: e.target.value.replace(/\D/g, '') })} />
        <label className="check pill"><input type="checkbox" checked={!!f.verified} onChange={(e) => change({ verified: e.target.checked ? '1' : '' })} />🛠️ {tr('Verified providers only', 'सिर्फ सत्यापित प्रदाता')}</label>
        <button className={`chip ${loc ? 'on' : ''}`} onClick={loc ? () => { setLoc(null); change({ radius: '' }); } : locate}>📍 {loc ? tr('Using my location', 'मेरी लोकेशन') : tr('Near me', 'मेरे पास')}</button>
        {loc && <select aria-label="distance" value={f.radius} onChange={(e) => change({ radius: e.target.value })}>{[5, 10, 25, 50, 100].map((n) => <option key={n} value={n}>≤ {n} km</option>)}</select>}
        <select aria-label="sort" value={f.sort} onChange={(e) => change({ sort: e.target.value })}><option value="">{tr('Best match', 'सबसे उपयुक्त')}</option>{loc && <option value="distance">{tr('Nearest', 'सबसे नज़दीक')}</option>}
          <option value="rating">{tr('Top rated', 'अच्छी रेटिंग')}</option><option value="price_low">{tr('Price: low to high', 'कीमत: कम से ज्यादा')}</option><option value="price_high">{tr('Price: high to low', 'कीमत: ज्यादा से कम')}</option><option value="updated">{tr('Recently updated', 'हाल में अपडेट')}</option></select>
        {dirty && <button className="chip" onClick={() => { setF(INIT); setLoc(null); }}>✕ {tr('Clear', 'हटाएँ')}</button>}
      </div>
      {error && <p className="err">{error}</p>}
      {loading && !items.length ? <Skeleton rows={3} height={250} /> : items.length ? (
        <div className={`cards ${loading ? 'busy' : ''}`}>{items.map((r) => (
          <article key={r.id} className="lcard" tabIndex={0} onClick={() => setOpen(r)} onKeyDown={(e) => e.key === 'Enter' && setOpen(r)}>
            <SmartImg src={r.img} alt={r.name} />
            <div className="lbody">
              <div className="lrow"><h3>{lang === 'hi' && r.nameHi ? r.nameHi : r.name}</h3>{r.availability && <Badge tone={AV[r.availability] || 'gray'}>{r.availability}</Badge>}</div>
              <p>📍 {r.village}{r.distanceKm != null && ` · ${r.distanceKm} km`}</p>
              <p>{r.category && <Badge tone="blue">{catLabel(cat?.serviceCategories, r.category, lang)}</Badge>} {r.price != null && <Badge tone="green">₹{r.price.toLocaleString('en-IN')}{r.priceUnit && ` ${r.priceUnit}`}</Badge>} {r.owner?.badges?.provider && <Badge tone="orange">🛠️ {tr('Verified', 'सत्यापित')}</Badge>}</p>
              {(r.avgRating ?? r.rating) != null && <p><Stars value={r.avgRating ?? r.rating} size={14} /> <small style={{ display: 'inline' }}>{r.avgRating ?? r.rating} ({r.avgRating != null ? r.reviewCount : r.reviews ?? 0})</small></p>}
              <small>{r.detail}</small>
            </div>
          </article>))}</div>) : <EmptyState />}
      <Pagination page={f.page} pages={pages} total={total} onPage={(page) => { setF({ ...f, page }); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
      {open && <ListingDetail row={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
