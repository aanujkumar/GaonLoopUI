import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import useCatalog from '../hooks/useCatalog';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import ImageUploader from '../components/common/ImageUploader';

// Post Your Requirement: stored as a "help" listing (so approval, responses, inbox and privacy all reuse the existing flow)
export default function PostRequirement() {
  const { user, data, addRow, notify, tr, lang } = useApp();
  const cat = useCatalog();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', category: '', village: user?.village || '', description: '', neededBy: '', budget: '', contactPref: 'in-app', phone: '' });
  const [images, setImages] = useState([]);
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  if (!user) return <div className="wrap"><div className="empty"><div>🔒</div><p>{tr('Please login to post a requirement.', 'जरूरत पोस्ट करने के लिए लॉगिन करें।')}</p><Link className="btn primary" to="/login">{tr('Login', 'लॉगिन')}</Link></div></div>;
  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (f.name.trim().length < 5) er.name = tr('Write a short title (5+ letters)', 'छोटा शीर्षक लिखें (5+ अक्षर)');
    if (!f.category) er.category = tr('Choose a category', 'श्रेणी चुनें');
    if (f.description.trim().length < 10) er.description = tr('Describe what you need (10+ letters)', 'अपनी जरूरत लिखें (10+ अक्षर)');
    if (f.village.trim().length < 3) er.village = tr('Choose your village', 'गाँव चुनें');
    if (f.neededBy && new Date(f.neededBy) < new Date()) er.neededBy = tr('Choose a future date and time', 'भविष्य की तारीख व समय चुनें');
    if (f.budget && (Number.isNaN(Number(f.budget)) || Number(f.budget) < 0)) er.budget = tr('Enter a valid amount', 'सही राशि लिखें');
    if (f.contactPref === 'call' || f.contactPref === 'whatsapp') { if (f.phone && !/^[+\d][\d\s-]{6,17}$/.test(f.phone)) er.phone = tr('Enter a valid phone number', 'सही फोन नंबर लिखें'); }
    setErr(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    const r = await addRow('help', { name: f.name.trim(), village: f.village.trim(), detail: f.description.trim().slice(0, 300), tag: 'Open', img: images[0] || 'community', phone: f.phone,
      extra: { category: f.category, description: f.description.trim(), budget: f.budget, neededBy: f.neededBy ? new Date(f.neededBy).toISOString() : '', contactPref: f.contactPref }, images });
    setBusy(false);
    if (r) { notify(tr('Requirement sent for approval ✓', 'जरूरत मंजूरी के लिए भेजी ✓')); nav('/my-activity?tab=requirements'); }
  };
  return (
    <div className="wrap">
      <PageHeader icon="📝" title={tr('Post Your Requirement', 'अपनी जरूरत पोस्ट करें')} subtitle={tr("Can't find a service? Tell us what you need and nearby providers can respond.", 'सेवा नहीं मिली? बताइए आपको क्या चाहिए, आसपास के प्रदाता जवाब देंगे।')} />
      <form className="form card-box wide" onSubmit={submit} noValidate>
        <label>{tr('Title', 'शीर्षक')} *<input value={f.name} onChange={set('name')} placeholder={tr('e.g. Need a tractor for ploughing 3 acres', 'जैसे: 3 एकड़ जुताई के लिए ट्रैक्टर चाहिए')} />{err.name && <span className="err">{err.name}</span>}</label>
        <div className="two">
          <label>{tr('Category', 'श्रेणी')} *<select value={f.category} onChange={set('category')}><option value="">-</option>{cat && Object.entries(cat.serviceCategories).map(([k, v]) => <option key={k} value={k}>{lang === 'hi' ? v.hi : v.en}</option>)}</select>{err.category && <span className="err">{err.category}</span>}</label>
          <label>{tr('Village', 'गाँव')} *<input list="vlist2" value={f.village} onChange={set('village')} /><datalist id="vlist2">{data.villages.map((v) => <option key={v.id} value={v.name} />)}</datalist>{err.village && <span className="err">{err.village}</span>}</label>
        </div>
        <label>{tr('Description', 'विवरण')} *<textarea rows={4} maxLength={2000} value={f.description} onChange={set('description')} />{err.description && <span className="err">{err.description}</span>}</label>
        <div className="two">
          <label>{tr('Required date & time', 'कब चाहिए')}<input type="datetime-local" value={f.neededBy} onChange={set('neededBy')} />{err.neededBy && <span className="err">{err.neededBy}</span>}</label>
          <label>{tr('Budget (₹, optional)', 'बजट (₹, वैकल्पिक)')}<input inputMode="decimal" value={f.budget} onChange={set('budget')} />{err.budget && <span className="err">{err.budget}</span>}</label>
        </div>
        <div className="two">
          <label>{tr('Contact preference', 'संपर्क का तरीका')}<select value={f.contactPref} onChange={set('contactPref')}><option value="in-app">{tr('In the app (inbox)', 'ऐप में (इनबॉक्स)')}</option><option value="call">{tr('Phone call', 'फोन कॉल')}</option><option value="whatsapp">WhatsApp</option></select></label>
          <label>{tr('Phone (optional, shown only to people you accept)', 'फोन (वैकल्पिक, सिर्फ मंजूर लोगों को)')}<input inputMode="tel" value={f.phone} onChange={set('phone')} />{err.phone && <span className="err">{err.phone}</span>}</label>
        </div>
        <ImageUploader value={images} onChange={setImages} max={4} />
        <div className="note">{tr('Your post goes to our team for approval. Responses arrive in your Inbox; your contact stays private until you accept someone.', 'आपकी पोस्ट पहले टीम मंजूर करेगी। जवाब इनबॉक्स में आएँगे; आप जिसे मंजूर करेंगे उसे ही संपर्क दिखेगा।')}</div>
        <div className="form-actions"><Button variant="ghost" type="button" onClick={() => nav(-1)}>{tr('Cancel', 'रद्द करें')}</Button><Button type="submit" disabled={busy}>{tr('Post requirement', 'जरूरत पोस्ट करें')}</Button></div>
      </form>
    </div>
  );
}
