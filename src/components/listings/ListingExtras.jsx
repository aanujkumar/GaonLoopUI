import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, API_URL } from '../../api';
import { useApp } from '../../context/AppContext';
import useCatalog, { taxonomyFor, catLabel } from '../../hooks/useCatalog';
import { Stars } from '../common/StarRating';
import Avatar from '../common/Avatar';
import Badge from '../common/Badge';
import Button from '../common/Button';
import SmartImg from '../common/SmartImg';
import VerifiedBadges from '../common/VerifiedBadges';
import ReportButton from '../common/ReportButton';
import { useConfirm } from '../common/ConfirmDialog';
import ReviewsSection from './ReviewsSection';
import BookingModal from './BookingModal';

const AV_TONE = { available: 'green', busy: 'orange', unavailable: 'red', sold: 'gray' };
const REVIEWABLE = ['directory', 'agriculture', 'health', 'education', 'marketplace'];
const BOOKABLE = ['directory', 'agriculture'];

// Everything added by the enhancement: category, price, availability, gallery, owner badges, booking, reviews, report.
// Rendered inside ListingBody, so it shows in the popup and on /listing/:id.
export default function ListingExtras({ row }) {
  const { user, notify, tr, lang } = useApp();
  const cat = useCatalog();
  const nav = useNavigate();
  const [confirm, dialog] = useConfirm();
  const [gallery, setGallery] = useState([]);
  const [book, setBook] = useState(false);
  const [availability, setAvailability] = useState(row.availability);
  const [closed, setClosed] = useState(row.closed);
  useEffect(() => { api(`/listings/${row.id}/details`).then((d) => setGallery(d.images)).catch(() => {}); }, [row.id]);

  if (row.type === 'villages') return null;
  const tax = taxonomyFor(cat, row.type);
  const unit = row.priceUnit ? ` ${row.priceUnit}` : '';
  const canBook = BOOKABLE.includes(row.type) && row.owner && !row.mine && row.bookingMode !== 'contact' && availability !== 'unavailable';
  const setAvail = async (v) => { try { await api(`/listings/${row.id}/availability`, { method: 'PATCH', body: { availability: v } }); setAvailability(v); notify(tr('Updated ✓', 'अपडेट हुआ ✓')); } catch (e) { notify(e.message); } };
  const toggleClosed = async () => {
    if (!closed && !(await confirm(tr('Close this requirement? People will no longer be able to respond.', 'यह जरूरत बंद करें? लोग जवाब नहीं दे पाएँगे।'), { yes: tr('Close', 'बंद करें'), no: tr('Cancel', 'रद्द करें') }))) return;
    try { await api(`/listings/${row.id}/closed`, { method: 'PATCH', body: { closed: !closed } }); setClosed(!closed); } catch (e) { notify(e.message); }
  };
  const hasInfo = row.category || row.price != null || availability || row.condition || row.budget != null || row.neededBy || row.description;

  return (
    <div className="lx">
      {gallery.length > 0 && <div className="gallery">{gallery.map((u) => <a key={u} href={u.startsWith('/uploads/') ? `${API_URL}${u}` : u} target="_blank" rel="noreferrer"><SmartImg src={u} alt="" /></a>)}</div>}
      {hasInfo && (
        <div className="lx-info">
          {row.category && <Badge tone="blue">{catLabel(tax, row.category, lang)}{row.subcategory && ` · ${row.subcategory}`}</Badge>}
          {row.price != null && <Badge tone="green">₹{row.price.toLocaleString('en-IN')}{unit}</Badge>}
          {availability && <Badge tone={AV_TONE[availability] || 'gray'}>{availability}</Badge>}
          {row.condition && <Badge tone="gray">{row.condition}</Badge>}
          {closed && <Badge tone="red">{tr('Closed', 'बंद')}</Badge>}
          {row.budget != null && <Badge tone="orange">{tr('Budget', 'बजट')} ₹{row.budget.toLocaleString('en-IN')}</Badge>}
          {row.neededBy && <Badge tone="blue">📅 {new Date(row.neededBy).toLocaleString()}</Badge>}
          {row.contactPref && <Badge tone="gray">{tr('Prefers', 'पसंद')}: {row.contactPref}</Badge>}
        </div>
      )}
      {row.description && <p className="lx-desc">{row.description}</p>}
      {row.avgRating != null && <p>⭐ <b>{row.avgRating}</b> <Stars value={row.avgRating} size={14} /> <small style={{ display: 'inline' }}>({row.reviewCount} {tr('GaonLoop reviews', 'गाँवलूप रिव्यू')})</small></p>}
      {row.owner && (
        <Link to={`/user/${row.owner.id}`} className="lx-owner"><Avatar name={row.owner.name} photoUrl={row.owner.photoUrl} size={38} />
          <span><b>{row.owner.name}</b><VerifiedBadges badges={row.owner.badges} /></span></Link>
      )}
      <small>🕒 {tr('Last updated', 'आखिरी अपडेट')}: {new Date(row.updatedAt || row.createdAt).toLocaleDateString()}</small>

      <div className="form-actions wrap">
        {canBook && (user ? <Button onClick={() => setBook(true)}>📅 {tr('Book now', 'बुक करें')}</Button> : <Button onClick={() => nav('/login')}>🔒 {tr('Login to book', 'बुक करने के लिए लॉगिन')}</Button>)}
        {BOOKABLE.includes(row.type) && row.bookingMode === 'contact' && <Badge tone="gray">☎️ {tr('Direct contact only', 'सीधे संपर्क करें')}</Badge>}
        {row.mine && BOOKABLE.concat('marketplace').includes(row.type) && (
          <select aria-label="availability" value={availability || ''} onChange={(e) => setAvail(e.target.value)}>
            <option value="" disabled>{tr('Set availability', 'उपलब्धता चुनें')}</option>
            {['available', 'busy', 'unavailable', ...(row.type === 'marketplace' ? ['sold'] : [])].map((v) => <option key={v} value={v}>{v}</option>)}</select>)}
        {(row.mine || ['admin', 'moderator'].includes(user?.role)) && row.type === 'help' && <Button variant="ghost" onClick={toggleClosed}>{closed ? `↩ ${tr('Reopen', 'फिर खोलें')}` : `✓ ${tr('Close requirement', 'जरूरत बंद करें')}`}</Button>}
        {!row.mine && <ReportButton targetType="listing" targetId={row.id} label={tr('Report listing', 'लिस्टिंग रिपोर्ट')} />}
      </div>
      {REVIEWABLE.includes(row.type) && <ReviewsSection listingId={row.id} />}
      {book && <BookingModal listing={row} onClose={() => setBook(false)} />}
      {dialog}
    </div>
  );
}
