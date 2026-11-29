import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
export default function CategoryCard({ cat }) {
  const { lang } = useApp();
  return <Link to={`/${cat.id}`} className="cat" style={{ background: cat.color }}><span>{cat.icon}</span>{lang === 'hi' ? cat.hi : cat.en}</Link>;
}
