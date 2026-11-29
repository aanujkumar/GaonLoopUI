import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { useApp } from '../context/AppContext';
import Avatar from '../components/common/Avatar';
import Button from '../components/common/Button';
import VerifiedBadges from '../components/common/VerifiedBadges';
import ReportButton from '../components/common/ReportButton';
import Skeleton from '../components/common/Skeleton';
import { useConfirm } from '../components/common/ConfirmDialog';

// Public profile of a seller / provider / villager. Shows only what the person allows.
export default function PublicProfile() {
  const { id } = useParams();
  const { user, notify, tr } = useApp();
  const nav = useNavigate();
  const [p, setP] = useState(null);
  const [err, setErr] = useState('');
  const [confirm, dialog] = useConfirm();
  const load = () => api(`/users/${id}/public`).then(setP).catch((e) => setErr(e.message));
  useEffect(() => { setP(null); load(); }, [id, user?.id]); // eslint-disable-line
  const block = async () => {
    if (!user) return nav('/login');
    if (!(await confirm(tr('Block this person? They cannot contact, book or comment on your posts, and you will not see their posts.', 'इन्हें ब्लॉक करें? ये आपसे संपर्क, बुकिंग या कमेंट नहीं कर पाएँगे।'), { yes: tr('Block', 'ब्लॉक') }))) return;
    try { await api(`/blocks/${id}`, { method: 'POST' }); notify(tr('Blocked', 'ब्लॉक किया')); load(); } catch (e) { notify(e.message); }
  };
  const unblock = async () => { try { await api(`/blocks/${id}`, { method: 'DELETE' }); load(); } catch (e) { notify(e.message); } };
  if (err) return <div className="wrap"><p className="err">{err}</p></div>;
  if (!p) return <div className="wrap"><Skeleton rows={2} height={120} /></div>;
  const self = user?.id === p.id;
  return (
    <div className="wrap">
      <div className="card-box wide pub-profile">
        <Avatar name={p.name} photoUrl={p.photoUrl} size={96} />
        <div>
          <h2>{p.name}</h2>
          {p.private ? <p className="muted">🔒 {tr('This profile is private.', 'यह प्रोफ़ाइल निजी है।')}</p> : <>
            <VerifiedBadges badges={p.badges} />
            {p.village && <p>📍 {p.village}</p>}
            {p.bio && <p>{p.bio}</p>}
            <small>{tr('Member since', 'सदस्य')} {new Date(p.memberSince).toLocaleDateString()} · {p.listings} {tr('listings', 'लिस्टिंग')} · {p.reviews} {tr('reviews written', 'रिव्यू')}</small></>}
          <div className="form-actions wrap">
            {self ? <Link className="btn ghost" to="/profile">{tr('Edit my profile', 'प्रोफ़ाइल बदलें')}</Link> : <>
              <ReportButton targetType="user" targetId={p.id} label={tr('Report user', 'यूज़र रिपोर्ट')} />
              {p.blockedByMe ? <Button variant="ghost" className="sm" onClick={unblock}>{tr('Unblock', 'अनब्लॉक')}</Button> : <Button variant="ghost" className="sm" onClick={block}>🚫 {tr('Block', 'ब्लॉक')}</Button>}</>}
          </div>
        </div>
      </div>{dialog}
    </div>
  );
}
