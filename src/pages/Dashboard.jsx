import { ENTITIES } from '../data/seed';
import { useApp } from '../context/AppContext';
import { isStaff } from '../utils/helpers';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import PageHeader from '../components/common/PageHeader';

export default function Dashboard() {
  const { data, users, name, updateRow, reload, user, notify } = useApp();
  const keys = Object.keys(ENTITIES);
  const counts = keys.map((k) => [k, data[k].length]);
  const max = Math.max(...counts.map((c) => c[1]));
  const pending = keys.flatMap((k) => data[k].filter((r) => r.status === 'pending').map((r) => ({ ...r, entity: k })));
  const decide = (r, status) => { updateRow(r.entity, r.id, { status }); notify(status); };
  return (
    <>
      <PageHeader icon="📊" title="Dashboard" subtitle="Overview of master data and approvals">
        <Button variant="ghost" onClick={reload}>↻ Refresh</Button>
      </PageHeader>
      <div className="kpis">
        <div><b>{counts.reduce((a, c) => a + c[1], 0)}</b>Total records</div><div><b>{pending.length}</b>Pending</div>
        <div><b>{users.length}</b>Users</div><div><b>{data.villages.length}</b>Villages</div>
      </div>
      <h3>Records by type</h3>
      <div className="bars">{counts.map(([k, n]) => <div key={k}><span>{ENTITIES[k].icon} {k}</span><i style={{ width: `${(n / max) * 100}%` }} /><b>{n}</b></div>)}</div>
      <h3>Pending approvals</h3>
      {pending.length === 0 && <p className="muted">All clear 🎉</p>}
      {pending.map((r) => isStaff(user) && (
        <div className="row-item" key={r.id}><span className="ic">{ENTITIES[r.entity].icon}</span><div><b>{name(r)}</b><small>{r.entity} · {r.village}</small></div>
          <Badge tone="orange">pending</Badge><Button className="sm" onClick={() => decide(r, 'approved')}>✓</Button><Button variant="danger" className="sm" onClick={() => decide(r, 'rejected')}>✕</Button></div>))}
    </>
  );
}
