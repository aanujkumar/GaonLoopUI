import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { isStaff } from '../utils/helpers';
import PageHeader from '../components/common/PageHeader';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import ProfilePanels from '../components/profile/ProfilePanels';

export default function Profile() {
  const { user, updateUser, notify, logout, t, tr } = useApp();
  const [f, setF] = useState({ name: user?.name || '', village: user?.village || '', phone: user?.phone || '', waOptIn: !!user?.waOptIn });
  const [err, setErr] = useState('');
  if (!user) return <Navigate to="/login" replace />;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const save = async (e) => {
    e.preventDefault(); setErr('');
    if (f.name.trim().length < 3) return setErr(t('required'));
    try { await updateUser(f); notify(`${t('done')} ✓`); } catch (er) { setErr(er.message); }
  };
  return (
    <div className="wrap">
      <PageHeader icon="👤" title={user.name} subtitle={user.email}><Badge tone="orange">{user.role}</Badge></PageHeader>
      <form className="form card-box" onSubmit={save} noValidate>
        <label>{tr('Name', 'नाम')}<input value={f.name} onChange={set('name')} /></label>
        <label>{tr('Village', 'गाँव')}<input value={f.village} onChange={set('village')} /></label>
        <label>{tr('Mobile number', 'मोबाइल नंबर')}<input inputMode="tel" value={f.phone} onChange={set('phone')} placeholder="+91 98xxxxxxxx" /></label>
        <label className="check"><input type="checkbox" checked={f.waOptIn} onChange={(e) => setF({ ...f, waOptIn: e.target.checked })} />
          💬 {tr('Send me alerts on WhatsApp (approvals, requests, replies)', 'WhatsApp पर सूचना भेजें (मंजूरी, अनुरोध, जवाब)')}</label>
        <small>🔒 {tr('Your number is not shown to others unless you accept their request.', 'आपका नंबर तब तक किसी को नहीं दिखता जब तक आप अनुरोध मंजूर न करें।')}</small>
        {err && <span className="err">{err}</span>}
        <div className="form-actions wrap"><Button type="submit">{t('submit')}</Button>
          <Link className="btn ghost" to="/inbox">{tr('Inbox', 'इनबॉक्स')}</Link><Link className="btn ghost" to="/my-requests">{t('requests')}</Link><Link className="btn ghost" to="/saved">{t('saved')}</Link>
          {isStaff(user) && <Link className="btn saffron" to="/admin">{t('admin')}</Link>}
          <Button variant="ghost" type="button" onClick={logout}>{t('logout')}</Button></div>
      </form>
      <div className="form-actions wrap"><Link className="btn saffron" to="/my-activity">📋 {tr('My Activity', 'मेरी गतिविधि')}</Link></div>
      <ProfilePanels />
    </div>
  );
}
