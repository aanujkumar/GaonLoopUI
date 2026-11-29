import { useEffect, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { useApp } from '../context/AppContext';
import PageHeader from '../components/common/PageHeader';
import EmptyState from '../components/common/EmptyState';
import Skeleton from '../components/common/Skeleton';
import Badge from '../components/common/Badge';
import Avatar from '../components/common/Avatar';
import VerifiedBadges from '../components/common/VerifiedBadges';
import { Stars } from '../components/common/StarRating';
import ListingCard from '../components/listings/ListingCard';
import ListingDetail from '../components/listings/ListingDetail';
import PostCard from '../components/feed/PostCard';
import { BookingList } from './Bookings';
import { StatusBadge } from './Complaints';

const SALE_TYPES = ['marketplace'], SERVICE_TYPES = ['directory', 'agriculture'];

function Fetch({ url, children, deps = [] }) {
  const [rows, setRows] = useState(null);
  const load = () => api(url).then((r) => setRows(r.items || r)).catch(() => setRows([]));
  useEffect(() => { setRows(null); load(); }, [url, ...deps]); // eslint-disable-line
  if (!rows) return <Skeleton rows={2} height={80} />;
  return rows.length ? children(rows, load) : <EmptyState />;
}

export default function MyActivity() {
  const { user, data, saved, notes, tr } = useApp();
  const [params, setParams] = useSearchParams();
  const [open, setOpen] = useState(null);
  const [sum, setSum] = useState(null);
  const tab = params.get('tab') || 'overview';
  useEffect(() => { if (user) api('/me/summary').then(setSum).catch(() => {}); }, [user?.id]); // eslint-disable-line
  if (!user) return <Navigate to="/login" replace />;
  const all = Object.values(data).flat();
  const mine = (types) => all.filter((r) => r.mine && types.includes(r.type));
  const cards = (rows) => (rows.length ? <div className="cards">{rows.map((r) => <div key={r.id}><Badge tone={r.status === 'approved' ? 'green' : r.status === 'pending' ? 'orange' : 'red'}>{r.status}</Badge>{r.closed && <Badge tone="red">closed</Badge>}<ListingCard row={r} onOpen={setOpen} /></div>)}</div> : <EmptyState />);
  const TABS = [['overview', '🏠', tr('Overview', 'सारांश')], ['profile', '👤', tr('My Profile', 'मेरी प्रोफ़ाइल')], ['services', '🛠️', tr('My Services', 'मेरी सेवाएँ'), sum?.services], ['listings', '🛒', tr('My Listings', 'मेरी लिस्टिंग'), (sum?.sales ?? 0) + (sum?.otherListings ?? 0)],
    ['bookings', '📅', tr('My Bookings', 'मेरी बुकिंग'), sum?.bookingsPending], ['requirements', '📝', tr('My Requirements', 'मेरी जरूरतें'), sum?.requirements], ['posts', '📰', tr('My Posts', 'मेरी पोस्ट'), sum?.posts],
    ['reviews', '⭐', tr('My Reviews', 'मेरे रिव्यू'), sum?.reviews], ['saved', '★', tr('Saved Items', 'सहेजे गए'), (sum?.savedListings ?? 0) + (sum?.savedPosts ?? 0)], ['complaints', '🚧', tr('My Complaints', 'मेरी शिकायतें'), sum?.complaints],
    ['notifications', '🔔', tr('Notifications', 'सूचनाएँ'), sum?.unread], ['settings', '⚙️', tr('Account Settings', 'खाता सेटिंग')]];
  return (
    <div className="wrap">
      <PageHeader icon={<Avatar name={user.name} photoUrl={user.photoUrl} size={56} />} title={user.name} subtitle={user.email}><VerifiedBadges badges={{ mobile: user.phoneVerified, identity: user.identityVerified, provider: user.providerVerified }} /></PageHeader>
      <div className="chips tabs">{TABS.map(([k, ic, l, n]) => <button key={k} className={`chip ${tab === k ? 'on' : ''}`} onClick={() => setParams({ tab: k })}>{ic} {l}{n > 0 && <i className="count">{n}</i>}</button>)}</div>

      {tab === 'overview' && <>
        {!sum ? <Skeleton rows={1} height={90} /> : <div className="kpis">
          <div><b>{sum.services + sum.sales + sum.otherListings}</b>{tr('Listings', 'लिस्टिंग')}</div><div><b>{sum.bookingsPending}</b>{tr('Booking requests waiting', 'बुकिंग अनुरोध इंतजार में')}</div>
          <div><b>{sum.requestsPending}</b>{tr('Contact requests waiting', 'संपर्क अनुरोध इंतजार में')}</div><div><b>{sum.requirements}</b>{tr('Requirements', 'जरूरतें')}</div><div><b>{sum.posts}</b>{tr('Posts', 'पोस्ट')}</div><div><b>{sum.complaints}</b>{tr('Complaints', 'शिकायतें')}</div></div>}
        <div className="form-actions wrap"><Link className="btn primary" to="/finder">🔎 {tr('Find a service', 'सेवा खोजें')}</Link><Link className="btn saffron" to="/post-requirement">📝 {tr('Post requirement', 'जरूरत पोस्ट करें')}</Link><Link className="btn ghost" to="/inbox">📥 {tr('Inbox', 'इनबॉक्स')}</Link><Link className="btn ghost" to="/complaints">🚧 {tr('Report a problem', 'समस्या बताएँ')}</Link></div></>}

      {tab === 'profile' && <div className="card-box wide"><p><b>{user.name}</b> · {user.email}</p><p>📍 {user.village || '-'} · 📱 {user.phone || '-'}</p><Link className="btn primary" to="/profile">{tr('Edit profile, photo, verification & privacy', 'प्रोफ़ाइल, फोटो, सत्यापन व गोपनीयता बदलें')}</Link> <Link className="btn ghost" to={`/user/${user.id}`}>{tr('View public profile', 'सार्वजनिक प्रोफ़ाइल देखें')}</Link></div>}

      {tab === 'services' && <>
        <div className="form-actions wrap">{(user.providerVerified || ['admin', 'moderator', 'business'].includes(user.role)) ? <>
          <Link className="btn saffron" to="/directory?new=1">＋ {tr('Add a service / shop', 'सेवा / दुकान जोड़ें')}</Link><Link className="btn saffron" to="/agriculture?new=1">＋ {tr('Add machine / farm service', 'मशीन / खेती सेवा जोड़ें')}</Link></>
          : <Link className="btn primary" to="/profile">🛠️ {tr('Become a verified service provider to list services', 'सेवा जोड़ने के लिए सेवा प्रदाता सत्यापन कराएँ')}</Link>}<Link className="btn ghost" to="/bookings">📅 {tr('Booking requests', 'बुकिंग अनुरोध')}</Link></div>
        {cards(mine(SERVICE_TYPES))}
        <h3>{tr('Open requirements matching your services', 'आपकी सेवाओं से मेल खाती खुली जरूरतें')}</h3>
        <Fetch url="/requirements/for-me">{(rows) => <div className="cards">{rows.map((r) => <ListingCard key={r.id} row={r} onOpen={setOpen} />)}</div>}</Fetch></>}

      {tab === 'listings' && cards(mine([...SALE_TYPES, 'jobs', 'problems', 'villages', 'health', 'education', 'community']))}
      {tab === 'bookings' && <><h3>{tr('Sent by me', 'मेरी भेजी')}</h3><BookingList box="sent" /><h3>{tr('For my services', 'मेरी सेवाओं के लिए')}</h3><BookingList box="received" /></>}
      {tab === 'requirements' && <><div className="form-actions wrap"><Link className="btn saffron" to="/post-requirement">＋ {tr('Post a requirement', 'जरूरत पोस्ट करें')}</Link><Link className="btn ghost" to="/inbox">📥 {tr('View responses (Inbox)', 'जवाब देखें (इनबॉक्स)')}</Link></div>{cards(mine(['help']))}</>}
      {tab === 'posts' && <Fetch url="/posts?mine=1&pageSize=30">{(rows, load) => rows.map((p) => <PostCard key={`${p.id}-${p.updatedAt}`} post={p} onChanged={load} />)}</Fetch>}
      {tab === 'reviews' && <Fetch url="/me/reviews">{(rows) => rows.map((r) => <div key={r.id} className="card-box wide"><div className="lrow"><b><Link to={`/listing/${r.listingId}`}>{r.listingName}</Link></b><Stars value={r.overall} /></div>{r.body && <p>{r.body}</p>}<small>{new Date(r.createdAt).toLocaleDateString()} {r.verified && '· ✔ verified'} {r.status === 'hidden' && '· hidden by moderators'}</small></div>)}</Fetch>}
      {tab === 'saved' && <><h3>{tr('Saved listings', 'सहेजी लिस्टिंग')}</h3>{cards(all.filter((r) => saved.includes(r.id)))}<h3>{tr('Saved posts', 'सहेजी पोस्ट')}</h3><Fetch url="/posts?saved=1&pageSize=30">{(rows, load) => rows.map((p) => <PostCard key={`${p.id}-s`} post={p} onChanged={load} />)}</Fetch></>}
      {tab === 'complaints' && <Fetch url="/complaints?mine=1&pageSize=30">{(rows) => rows.map((c) => <Link key={c.id} to={`/complaints/${c.id}`} className="card-box wide complaint-row"><span className="ic">🚧</span><div><div className="lrow"><b>{c.title}</b><StatusBadge s={c.status} /></div><small>{c.ref} · {c.village}</small></div></Link>)}</Fetch>}
      {tab === 'notifications' && <div className="notif">{!notes.items.length && <EmptyState />}{notes.items.slice(0, 15).map((n) => <Link key={n.id} to={n.link || '/notifications'}><div className={`card-box wide ${n.isRead ? '' : 'unread-box'}`}><b>{n.title}</b><small>{n.body}</small></div></Link>)}<Link className="btn ghost" to="/notifications">{tr('Open all notifications', 'सभी सूचनाएँ खोलें')}</Link></div>}
      {tab === 'settings' && <div className="card-box wide"><p>{tr('Name, mobile, WhatsApp alerts, photo, verification, privacy, blocked users and password are all on one page.', 'नाम, मोबाइल, WhatsApp, फोटो, सत्यापन, गोपनीयता, ब्लॉक सूची और पासवर्ड एक ही पेज पर हैं।')}</p><Link className="btn primary" to="/profile">{tr('Open account settings', 'खाता सेटिंग खोलें')}</Link></div>}
      {open && <ListingDetail row={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
