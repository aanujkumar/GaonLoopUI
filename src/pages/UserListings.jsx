import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import PageHeader from '../components/common/PageHeader';
import EmptyState from '../components/common/EmptyState';
import ListingCard from '../components/listings/ListingCard';
import ListingDetail from '../components/listings/ListingDetail';
import Badge from '../components/common/Badge';

// mode="mine": rows created by me (with approval status) · mode="saved": rows I starred
export default function UserListings({ mode }) {
  const { data, user, saved, t } = useApp();
  const [open, setOpen] = useState(null);
  if (mode === 'mine' && !user) return <Navigate to="/login" replace />;
  const all = Object.values(data).flat();
  const rows = mode === 'saved' ? all.filter((r) => saved.includes(r.id)) : all.filter((r) => r.mine);
  return (
    <div className="wrap">
      <PageHeader icon={mode === 'saved' ? '★' : '🙋'} title={mode === 'saved' ? t('saved') : t('requests')} />
      {rows.length ? <div className="cards">{rows.map((r) => (
        <div key={r.id}>{mode === 'mine' && <Badge tone={r.status === 'approved' ? 'green' : r.status === 'pending' ? 'orange' : 'red'}>{r.status}</Badge>}
          <ListingCard row={r} onOpen={setOpen} /></div>))}</div> : <EmptyState />}
      {open && <ListingDetail entity="x" row={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
