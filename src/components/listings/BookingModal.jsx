import { useState } from 'react';
import { api } from '../../api';
import { useApp } from '../../context/AppContext';
import Modal from '../common/Modal';
import Button from '../common/Button';

const today = () => new Date().toISOString().slice(0, 10);
export default function BookingModal({ listing, onClose, onDone }) {
  const { name, notify, tr } = useApp();
  const [f, setF] = useState({ date: today(), time: '', note: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const send = async (e) => {
    e.preventDefault(); setErr('');
    if (!f.date || f.date < today()) return setErr(tr('Choose today or a future date', 'आज या आगे की तारीख चुनें'));
    setBusy(true);
    try { await api(`/listings/${listing.id}/bookings`, { method: 'POST', body: f }); notify(tr('Booking request sent ✓', 'बुकिंग अनुरोध भेजा ✓')); onDone?.(); onClose(); }
    catch (er) { setErr(er.message); }
    setBusy(false);
  };
  return (
    <Modal title={`${tr('Book', 'बुक करें')}: ${name(listing)}`} onClose={onClose}>
      <form className="form" onSubmit={send} noValidate>
        <div className="two">
          <label>{tr('Date', 'तारीख')} *<input type="date" min={today()} value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></label>
          <label>{tr('Time (optional)', 'समय (वैकल्पिक)')}<input type="time" value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} /></label>
        </div>
        <label>{tr('What do you need? (optional)', 'आपको क्या चाहिए? (वैकल्पिक)')}<textarea rows={3} maxLength={300} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></label>
        <div className="note">ℹ️ {tr('The provider will accept or decline. Your phone number is not shared by booking.', 'प्रदाता मंजूर या मना करेगा। बुकिंग से आपका नंबर साझा नहीं होता।')}</div>
        {err && <span className="err">{err}</span>}
        <div className="form-actions"><Button variant="ghost" type="button" onClick={onClose}>{tr('Cancel', 'रद्द करें')}</Button><Button type="submit" disabled={busy}>{tr('Send request', 'अनुरोध भेजें')}</Button></div>
      </form>
    </Modal>
  );
}
