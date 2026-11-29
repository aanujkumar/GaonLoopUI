import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import PageHeader from '../components/common/PageHeader';
import EmptyState from '../components/common/EmptyState';
import Button from '../components/common/Button';

export default function Notifications() {
  const { user, notes, markRead, tr } = useApp();
  const nav = useNavigate();
  if (!user) return <Navigate to="/login" replace />;
  const open = async (n) => { if (!n.isRead) await markRead(n.id); if (n.link) nav(n.link); };
  return (
    <div className="wrap">
      <PageHeader icon="🔔" title={tr('Notifications', 'सूचनाएँ')} subtitle={`${notes.unread} ${tr('unread', 'अनदेखी')}`}>
        {notes.unread > 0 && <Button variant="saffron" onClick={() => markRead(null)}>{tr('Mark all read', 'सब पढ़ा हुआ करें')}</Button>}
      </PageHeader>
      {!user.waOptIn && <div className="note">💬 {tr('Want alerts on WhatsApp?', 'WhatsApp पर सूचना चाहिए?')} <Link to="/profile">{tr('Add your number in Profile', 'प्रोफ़ाइल में नंबर जोड़ें')}</Link></div>}
      {!notes.items.length && <EmptyState />}
      <div className="notif">{notes.items.map((n) => (
        <button key={n.id} className={n.isRead ? '' : 'unread'} onClick={() => open(n)}>
          <b>{n.title}</b><span>{n.body}</span><small>{new Date(n.createdAt).toLocaleString()}</small></button>))}</div>
    </div>
  );
}
