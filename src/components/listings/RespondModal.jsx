import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { api } from '../../api';
import Modal from '../common/Modal';
import Button from '../common/Button';

export const RESPOND_LABEL = { jobs: ['Apply', 'आवेदन करें'], help: ['I can help', 'मैं मदद कर सकता हूँ'], marketplace: ['I am interested', 'मुझे चाहिए'], problems: ['I can help', 'मैं मदद कर सकता हूँ'] };

// Sends a contact request. Your mobile goes only to the listing owner; theirs is unlocked only if they accept.
export default function RespondModal({ listing, onClose, onSent }) {
  const { user, name, notify, tr, lang } = useApp();
  const [f, setF] = useState({ n: user?.name || '', m: (user?.phone || '').replace(/\D/g, '').slice(-10), msg: '' });
  const [err, setErr] = useState('');
  const label = (RESPOND_LABEL[listing.type] || ['Contact', 'संपर्क करें'])[lang === 'hi' ? 1 : 0];
  const send = async (e) => {
    e.preventDefault();
    if (f.n.trim().length < 3 || !/^\d{10}$/.test(f.m)) return setErr(tr('Enter your name and a 10 digit mobile number', 'नाम और 10 अंकों का मोबाइल नंबर लिखें'));
    try { await api(`/listings/${listing.id}/respond`, { method: 'POST', body: { name: f.n, mobile: f.m, message: f.msg } }); notify(tr('Request sent ✓', 'अनुरोध भेज दिया ✓')); onSent?.(); onClose(); }
    catch (er) { setErr(er.message); }
  };
  return (
    <Modal title={`${label}: ${name(listing)}`} onClose={onClose}>
      {!user ? <p><Link className="btn primary" to="/login">{tr('Login to continue', 'आगे बढ़ने के लिए लॉगिन करें')}</Link></p> : (
        <form className="form" onSubmit={send} noValidate>
          <div className="note">🔒 {tr('Your mobile is shared only with the owner of this listing.', 'आपका मोबाइल सिर्फ इस लिस्टिंग के मालिक को दिखेगा।')}</div>
          <label>{tr('Name', 'नाम')}<input value={f.n} onChange={(e) => setF({ ...f, n: e.target.value })} /></label>
          <label>{tr('Mobile', 'मोबाइल')}<input inputMode="numeric" maxLength={10} value={f.m} onChange={(e) => setF({ ...f, m: e.target.value.replace(/\D/g, '') })} /></label>
          <label>{tr('Message (optional)', 'संदेश (वैकल्पिक)')}<input maxLength={300} value={f.msg} onChange={(e) => setF({ ...f, msg: e.target.value })} /></label>
          {err && <span className="err">{err}</span>}
          <div className="form-actions"><Button type="submit">{label}</Button></div>
        </form>)}
    </Modal>
  );
}
