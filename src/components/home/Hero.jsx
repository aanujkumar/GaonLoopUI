import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import SmartImg from '../common/SmartImg';

export default function Hero() {
  const { t } = useApp();
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const go = (e) => { e.preventDefault(); nav(`/directory?q=${encodeURIComponent(q)}`); };
  return (
    <section className="hero">
      <SmartImg className="hero-bg" src="hero" alt="" />
      <div className="hero-shade" />
      <div className="bubble">मेरा गाँव ❤️<br />मेरा GaonLoop</div>
      <div className="hero-in">
        <span className="chip-badge">✿ Digital Gaon Initiative</span>
        <h1>गाँव जुड़ेगा,<em>हर जरूरत पूरी होगी।</em></h1>
        <p>Discover local services, find opportunities and connect with nearby villages.</p>
        <form className="searchbar" onSubmit={go} role="search">
          <input aria-label="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('search')} />
          <button className="btn primary">🔍 {t('go')}</button>
        </form>
        <div className="hero-cta">
          <Link className="btn saffron" to="/villages">👥 {t('exploreVillages')} →</Link>
          <Link className="btn outline" to="/help?new=1">{t('postNeed')} +</Link>
        </div>
      </div>
    </section>
  );
}
