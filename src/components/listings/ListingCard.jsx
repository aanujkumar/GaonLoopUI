import { useApp } from '../../context/AppContext';
import { tone } from '../../utils/helpers';
import Badge from '../common/Badge';
import SmartImg from '../common/SmartImg';

export default function ListingCard({ row, onOpen }) {
  const { name, saved, toggleSave, t } = useApp();
  const on = saved.includes(row.id);
  return (
    <article className="lcard" tabIndex={0} onClick={() => onOpen(row)} onKeyDown={(e) => e.key === 'Enter' && onOpen(row)}>
      <SmartImg src={row.img} alt={name(row)} />
      <div className="lbody">
        <div className="lrow"><h3>{name(row)}</h3>{row.tag && <Badge tone={tone(row.tag)}>{row.tag}</Badge>}</div>
        <p>📍 {row.village}{row.rating != null && <> · ⭐ {row.rating}{row.reviews != null && ` (${row.reviews})`}</>}</p><small>{row.detail}</small>
      </div>
      <button className={`save ${on ? 'on' : ''}`} aria-label={t('save')} onClick={(e) => { e.stopPropagation(); toggleSave(row.id); }}>{on ? '★' : '☆'}</button>
    </article>
  );
}
