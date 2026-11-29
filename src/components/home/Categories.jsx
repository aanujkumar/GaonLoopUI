import { CATEGORIES } from '../../data/categories';
import CategoryCard from './CategoryCard';
export default function Categories() {
  return (
    <div className="cats">
      <b>Explore<br />by Category</b>
      {CATEGORIES.map((c) => <CategoryCard key={c.id} cat={c} />)}
    </div>
  );
}
