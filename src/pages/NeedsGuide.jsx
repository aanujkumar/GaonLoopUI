import { useState } from 'react';
import { Link } from 'react-router-dom';
import { NEEDS } from '../data/needs';
import { useApp } from '../context/AppContext';
import PageHeader from '../components/common/PageHeader';
import EmptyState from '../components/common/EmptyState';

function ActionButton({ a, lang }) {
  const label = lang === 'hi' ? a.hi : a.en;
  if (a.type === 'tel') return <a className="btn saffron sm" href={`tel:${a.val}`}>📞 {label}</a>;
  if (a.type === 'ext') return <a className="btn ghost sm" href={a.val} target="_blank" rel="noreferrer">↗ {label}</a>;
  return <Link className="btn primary sm" to={a.val}>{label} →</Link>;
}

// "I need X" guide: each everyday need points to the quickest solution
export default function NeedsGuide() {
  const { lang, tr } = useApp();
  const [q, setQ] = useState('');
  const list = NEEDS.filter((n) => `${n.en} ${n.hi} ${n.dEn}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="wrap">
      <PageHeader icon="🧭" title={tr('What do you need?', 'आपको क्या चाहिए?')} subtitle={tr('Pick your need and get the quickest solution', 'अपनी जरूरत चुनें, सबसे तेज़ समाधान पाएँ')} />
      <input className="filter" aria-label="filter" placeholder={tr('Search: doctor, job, tractor...', 'खोजें: डॉक्टर, नौकरी, ट्रैक्टर...')} value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="needs-grid">{list.map((n) => (
        <article key={n.id} className="need-card" style={{ borderTopColor: n.color }}>
          <span className="need-ic" style={{ background: n.color }}>{n.icon}</span>
          <h3>{lang === 'hi' ? n.hi : n.en}</h3><p>{lang === 'hi' ? n.dHi : n.dEn}</p>
          <div className="form-actions wrap">{n.actions.map((a) => <ActionButton key={a.val} a={a} lang={lang} />)}</div>
        </article>))}</div>
      {!list.length && <EmptyState><Link className="btn primary" to="/help?new=1">{tr('Post your need', 'अपनी जरूरत पोस्ट करें')}</Link></EmptyState>}
      <section className="card-box wide privacy">
        <h3>🔒 {tr('How your data stays private', 'आपका डेटा कैसे सुरक्षित रहता है')}</h3>
        <ul>
          <li>{tr('Your phone number is never shown to the public. Guests see no contact numbers.', 'आपका फोन नंबर सबको नहीं दिखता। बिना लॉगिन कोई नंबर नहीं दिखता।')}</li>
          <li>{tr('For jobs, help and marketplace posts, a number is shown only to people you accept.', 'नौकरी, मदद और खरीद-बिक्री पोस्ट में नंबर सिर्फ उन्हें दिखता है जिन्हें आप मंजूर करें।')}</li>
          <li>{tr('Pending and rejected posts are visible only to you and the admin team.', 'लंबित और अस्वीकृत पोस्ट सिर्फ आपको और एडमिन टीम को दिखती हैं।')}</li>
          <li>{tr('Inbox, saved items and notifications are private to your account.', 'इनबॉक्स, सेव की हुई चीजें और सूचनाएँ सिर्फ आपके अकाउंट में दिखती हैं।')}</li>
        </ul>
      </section>
    </div>
  );
}
