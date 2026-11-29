import { useApp } from '../../context/AppContext';
import Badge from './Badge';

// The three verification types are separate badges and are never merged into one.
export default function VerifiedBadges({ badges }) {
  const { tr } = useApp();
  if (!badges) return null;
  return (
    <span className="vbadges">
      {badges.mobile && <Badge tone="green">📱 {tr('Mobile Verified', 'मोबाइल सत्यापित')}</Badge>}
      {badges.identity && <Badge tone="blue">🪪 {tr('Identity Verified', 'पहचान सत्यापित')}</Badge>}
      {badges.provider && <Badge tone="orange">🛠️ {tr('Service Provider Verified', 'सेवा प्रदाता सत्यापित')}</Badge>}
    </span>
  );
}
