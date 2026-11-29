import { Link } from 'react-router-dom';
import { NEEDS } from '../../data/needs';
import { useApp } from '../../context/AppContext';

// "What do you need?" quick shortcuts, linked to the full /needs guide
export default function NeedsStrip() {
  const { lang, tr } = useApp();
  return (
    <section className="needs-strip">
      <div className="ns-head"><h2>🧭 {tr('What do you need today?', 'आपको आज क्या चाहिए?')}</h2><Link to="/needs">{tr('All needs', 'सभी जरूरतें')} →</Link></div>
      <div className="ns-grid">
        {NEEDS.slice(0, 8).map((n) => <Link key={n.id} to="/needs" style={{ background: n.color }}><span>{n.icon}</span>{lang === 'hi' ? n.hi : n.en}</Link>)}
      </div>
    </section>
  );
}
