import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { tone } from '../../utils/helpers';
import { waLink, waShare } from '../../utils/whatsapp';
import Modal from '../common/Modal';
import Badge from '../common/Badge';
import Button from '../common/Button';
import SmartImg from '../common/SmartImg';
import MapEmbed from '../common/MapEmbed';
import RespondModal, { RESPOND_LABEL } from './RespondModal';
import ListingExtras from './ListingExtras';

// Full listing view with the privacy-aware contact block (used in a popup and on /listing/:id)
export function ListingBody({ row }) {
  const { name, notify, t, tr, lang, saved, toggleSave } = useApp();
  const nav = useNavigate();
  const [resp, setResp] = useState(row.myResponse);
  const [ask, setAsk] = useState(false);
  const url = `${window.location.origin}/listing/${row.id}`;
  const label = (RESPOND_LABEL[row.type] || ['Contact', 'संपर्क करें'])[lang === 'hi' ? 1 : 0];
  const copy = () => { try { navigator.clipboard.writeText(url); } catch { /* ignore */ } notify(tr('Link copied', 'लिंक कॉपी हुआ')); };
  const mapLink = row.lat != null ? `https://www.google.com/maps/search/?api=1&query=${row.lat},${row.lng}` : null;
  return (
    <>
      <SmartImg className="detail-img" src={row.img} alt={name(row)} />
      <h3>{name(row)} {row.tag && <Badge tone={tone(row.tag)}>{row.tag}</Badge>} {row.status !== 'approved' && <Badge tone="orange">{row.status}</Badge>}</h3>
      <p>📍 {row.village} · {row.detail}</p>
      {row.rating != null && <p>⭐ {row.rating} {row.reviews != null && `(${row.reviews} ${tr('reviews', 'रिव्यू')})`}</p>}
      {row.address && <small>{row.address}</small>}
      <MapEmbed lat={row.lat} lng={row.lng} />
      <div className="form-actions wrap">
        {row.type === 'villages' && <Button onClick={() => nav(`/village/${row.id}`)}>🏡 {tr('Open profile', 'प्रोफ़ाइल')}</Button>}
        {row.phone && <>
          <a className="btn saffron" href={`tel:${row.phone}`}>📞 {row.phone}</a>
          <a className="btn wa" target="_blank" rel="noreferrer" href={waLink(row.phone, `Namaste, I saw "${row.name}" on GaonLoop.`)}>💬 WhatsApp</a></>}
        {row.phoneLocked === 'login' && <Link className="btn ghost" to="/login">🔒 {tr('Login to see contact', 'संपर्क देखने के लिए लॉगिन')}</Link>}
        {row.phoneLocked === 'request' && !resp && <Button variant="saffron" onClick={() => setAsk(true)}>🤝 {label}</Button>}
        {resp === 'pending' && <Badge tone="orange">⏳ {tr('Request sent. Waiting for the owner', 'अनुरोध भेजा गया, मालिक के जवाब का इंतजार')}</Badge>}
        {resp === 'accepted' && !row.phone && <Link className="btn primary" to={`/listing/${row.id}`}>✅ {tr('Accepted: open to see contact', 'मंजूर: संपर्क देखें')}</Link>}
        {resp === 'declined' && <Badge tone="red">{tr('Owner declined', 'मालिक ने मना किया')}</Badge>}
        {row.mine && <Badge tone="green">{tr('Your listing', 'आपकी लिस्टिंग')}</Badge>}
        {mapLink && <a className="btn ghost" href={mapLink} target="_blank" rel="noreferrer">🗺️ Map</a>}
        <Button variant="ghost" onClick={() => toggleSave(row.id)}>{saved.includes(row.id) ? '★' : '☆'} {t('save')}</Button>
        <a className="btn ghost" target="_blank" rel="noreferrer" href={waShare(`${row.name} (${row.village}) - GaonLoop\n${url}`)}>↗ WhatsApp {tr('share', 'शेयर')}</a>
        <Button variant="ghost" onClick={copy}>🔗</Button>
      </div>
      {row.phoneLocked === 'request' && <p className="muted small">🔒 {tr('Contact is private. Send a request and the owner decides who sees it.', 'संपर्क निजी है। अनुरोध भेजें, मालिक तय करेगा कि किसे दिखे।')}</p>}
      <ListingExtras row={row} />
      {ask && <RespondModal listing={row} onClose={() => setAsk(false)} onSent={() => setResp('pending')} />}
    </>
  );
}

export default function ListingDetail({ row, onClose }) {
  return <Modal onClose={onClose}><ListingBody row={row} /></Modal>;
}
