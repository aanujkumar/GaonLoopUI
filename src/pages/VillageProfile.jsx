import { Link, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import PageHeader from '../components/common/PageHeader';
import SmartImg from '../components/common/SmartImg';
import ListingCard from '../components/listings/ListingCard';
import ListingDetail from '../components/listings/ListingDetail';
import { useState } from 'react';
import VillageExtras from '../components/villages/VillageExtras';

export default function VillageProfile() {
  const { slug } = useParams();
  const { data, name } = useApp();
  const [open, setOpen] = useState(null);
  const v = data.villages.find((x) => String(x.id) === slug);
  if (!v) return <div className="wrap"><p>Village not found. <Link to="/villages">Back</Link></p></div>;
  const related = ['directory', 'jobs', 'help', 'health', 'education'].flatMap((k) => data[k].filter((r) => r.status === 'approved' && r.village === v.name));
  return (
    <div className="wrap">
      <PageHeader icon="🏡" title={name(v)} subtitle={v.detail} />
      <SmartImg className="village-banner" src={v.img} alt={name(v)} />
      <VillageExtras villageId={v.id} />
      <h2>Services, jobs & help in {v.name}</h2>
      <div className="cards">{related.map((r) => <ListingCard key={r.id} row={r} onOpen={setOpen} />)}</div>
      {!related.length && <p className="muted">No listings yet. Admins can add data from the portal.</p>}
      {open && <ListingDetail entity="x" row={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
