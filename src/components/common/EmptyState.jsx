import { useApp } from '../../context/AppContext';
export default function EmptyState({ children }) {
  const { t } = useApp();
  return <div className="empty"><div>🌾</div><p>{t('none')}</p>{children}</div>;
}
