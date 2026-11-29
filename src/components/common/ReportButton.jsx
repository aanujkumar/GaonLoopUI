import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api';
import { useApp } from '../../context/AppContext';
import useCatalog from '../../hooks/useCatalog';
import Modal from './Modal';
import Button from './Button';

// Report a user / listing / review / post / comment. One report per person per item (enforced by the server).
export default function ReportButton({ targetType, targetId, label, className = 'btn ghost sm' }) {
  const { user, notify, tr } = useApp();
  const cat = useCatalog();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ reason: 'spam', details: '' });
  const [busy, setBusy] = useState(false);
  const start = () => { if (!user) { notify(tr('Please login first', 'पहले लॉगिन करें')); nav('/login'); return; } setOpen(true); };
  const send = async (e) => {
    e.preventDefault(); setBusy(true);
    try { await api('/reports', { method: 'POST', body: { targetType, targetId, ...f } }); notify(tr('Thanks. Our team will review this.', 'धन्यवाद। हमारी टीम इसे देखेगी।')); setOpen(false); }
    catch (er) { notify(er.message); }
    setBusy(false);
  };
  return (
    <>
      <button type="button" className={className} onClick={start}>🚩 {label || tr('Report', 'रिपोर्ट')}</button>
      {open && (
        <Modal title={tr('Report', 'रिपोर्ट करें')} onClose={() => setOpen(false)}>
          <form className="form" onSubmit={send}>
            <label>{tr('Reason', 'कारण')}<select value={f.reason} onChange={(e) => setF({ ...f, reason: e.target.value })}>{(cat?.reportReasons || ['spam', 'other']).map((x) => <option key={x} value={x}>{x}</option>)}</select></label>
            <label>{tr('Details (optional)', 'विवरण (वैकल्पिक)')}<textarea rows={3} maxLength={500} value={f.details} onChange={(e) => setF({ ...f, details: e.target.value })} /></label>
            <div className="form-actions"><Button variant="ghost" type="button" onClick={() => setOpen(false)}>{tr('Cancel', 'रद्द करें')}</Button><Button type="submit" disabled={busy}>{tr('Send report', 'रिपोर्ट भेजें')}</Button></div>
          </form>
        </Modal>
      )}
    </>
  );
}
