import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';

// Quick links to the community and marketplace features
export default function FeatureStrip() {
  const { tr } = useApp();
  const items = [['/finder', '🔎', tr('Find a service', 'सेवा खोजें')], ['/post-requirement', '📝', tr('Post requirement', 'जरूरत पोस्ट करें')], ['/feed', '📰', tr('Village feed', 'गाँव फ़ीड')],
    ['/complaints', '🚧', tr('Report a problem', 'समस्या बताएँ')], ['/farmer', '🌾', tr('Farmer corner', 'किसान कोना')], ['/my-activity', '📋', tr('My activity', 'मेरी गतिविधि')]];
  return <div className="feature-strip">{items.map(([to, ic, l]) => <Link key={to} to={to}>{ic}<b>{l}</b></Link>)}</div>;
}
