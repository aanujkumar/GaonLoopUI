import { useApp } from '../../context/AppContext';
import { tone } from '../../utils/helpers';
import Badge from '../common/Badge';
import SmartImg from '../common/SmartImg';
// Compact list row used inside home panels (jobs, help requests)
export default function RowItem({ row, action }) {
  const { name } = useApp();
  return (
    <div className="row-item">
      <SmartImg src={row.img} alt="" />
      <div><b>{name(row)}</b><small>{row.village} · {row.detail}</small></div>
      {action || (row.tag && <Badge tone={tone(row.tag)}>{row.tag}</Badge>)}
    </div>
  );
}
