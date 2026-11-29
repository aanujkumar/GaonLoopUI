import { Link, NavLink } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { isStaff } from '../../utils/helpers';
import Dropdown from '../common/Dropdown';

export default function Header() {
  const { t, tr, lang, setLang, theme, setTheme, user, logout, notes } = useApp();
  const services = ['directory', 'agriculture', 'health', 'education'].map((k) => ({ to: `/${k}`, label: t(k === 'directory' ? 'services' : k) }));
  const more = [['needs', '🧭'], ['help', '🙋'], ['community', '🎉'], ['problems', '🚧']].map(([k, i]) => ({ to: `/${k}`, label: `${i} ${k}` }));
  more.push({ to: '/finder', label: `🔎 ${tr('Service Finder', 'सेवा खोजें')}` }, { to: '/feed', label: `📰 ${tr('Village Feed', 'गाँव फ़ीड')}` }, { to: '/post-requirement', label: `📝 ${tr('Post Requirement', 'जरूरत पोस्ट करें')}` },
    { to: '/complaints', label: `📣 ${tr('Report a Problem', 'समस्या बताएँ')}` }, { to: '/farmer', label: `🌾 ${tr('Farmer Corner', 'किसान कोना')}` });
  return (
    <header className="site-header">
      <Link to="/" className="logo"><span className="logo-mark">🏡</span><span>GaonLoop<small>One Network. Every Village. Every Need.</small></span></Link>
      <Link to="/villages" className="pill loc">📍 Tabar, Nakur (UP)</Link>
      <nav className="nav" aria-label="main">
        <NavLink to="/" end className="nav-link">{t('home')}</NavLink>
        <NavLink to="/villages" className="nav-link">{t('villages')}</NavLink>
        <Dropdown label={t('services')} items={services} />
        <NavLink to="/marketplace" className="nav-link">{t('market')}</NavLink>
        <NavLink to="/jobs" className="nav-link">{t('jobs')}</NavLink>
        <Dropdown label={t('more')} items={more} />
      </nav>
      <div className="tools">
        {user && <Link to="/notifications" className="pill bell" aria-label="notifications">🔔{notes.unread > 0 && <i>{notes.unread}</i>}</Link>}
        <button className="pill" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label="theme">{theme === 'dark' ? '🌙' : '☀️'}</button>
        <button className="pill" onClick={() => setLang(lang === 'hi' ? 'en' : 'hi')} aria-label="language">{lang === 'hi' ? 'EN' : 'हिं'}</button>
        {user ? (
          <Dropdown label={`👤 ${user.name.split(' ')[0]}`} items={[
            { to: '/profile', label: t('profile') }, { to: '/my-activity', label: tr('My Activity', 'मेरी गतिविधि') }, { to: '/bookings', label: tr('Bookings', 'बुकिंग') }, { to: '/inbox', label: tr('Inbox', 'इनबॉक्स') }, { to: '/my-requests', label: t('requests') }, { to: '/saved', label: t('saved') },
            ...(isStaff(user) ? [{ to: '/admin', label: t('admin') }] : []),
          ]} />
        ) : <Link to="/login" className="btn primary sm">{t('login')}</Link>}
        {user && <button className="pill" onClick={logout}>⎋</button>}
      </div>
    </header>
  );
}
