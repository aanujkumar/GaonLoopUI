import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
export default function Panel({ title, to, color, children }) {
  const { t } = useApp();
  return (
    <section className="panel">
      <header style={{ background: color }}><h3>{title}</h3><Link to={to}>{t('viewAll')} →</Link></header>
      {children}
    </section>
  );
}
