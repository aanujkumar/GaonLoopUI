import { NavLink } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
export default function BottomNav() {
  const { t } = useApp();
  const items = [['/', '🏠', 'home'], ['/villages', '🔍', 'explore'], ['/help', '🙋', 'requests'], ['/marketplace', '🛒', 'market'], ['/community', '🔔', 'community'], ['/profile', '👤', 'profile']];
  return (
    <nav className="bottom-nav" aria-label="bottom">
      {items.map(([to, icon, k]) => <NavLink key={to} to={to} end={to === '/'}><span>{icon}</span>{t(k)}</NavLink>)}
    </nav>
  );
}
