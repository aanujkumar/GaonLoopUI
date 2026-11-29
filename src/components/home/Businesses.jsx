import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import Badge from '../common/Badge';
import SmartImg from '../common/SmartImg';
export default function Businesses() {
  const { data, name } = useApp();
  return (
    <section className="panel biz">
      <header className="plain"><h3>👥 Featured Local Businesses</h3><Link to="/directory">सभी देखें →</Link></header>
      <div className="biz-grid">
        {data.directory.filter((b) => b.status === 'approved').slice(0, 3).map((b) => (
          <article key={b.id}><SmartImg src={b.img} alt="" /><b>{name(b)}</b><small>{b.village} · {b.detail}</small><Badge>✔ Verified (demo)</Badge></article>
        ))}
      </div>
    </section>
  );
}
