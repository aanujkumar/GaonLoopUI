import { useState } from 'react';
import { ENTITIES } from '../data/seed';
import { useApp } from '../context/AppContext';
import useDebounce from '../hooks/useDebounce';
import useListings from '../hooks/useListings';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import PageHeader from '../components/common/PageHeader';
import Pagination from '../components/common/Pagination';
import EntityForm from '../components/common/EntityForm';
import SmartImg from '../components/common/SmartImg';

// Master data CRUD for every type, with server-side search, status filter, sort and paging.
// Admin = full control, Moderator = add / edit / approve (no delete)
export default function ListingsManager() {
  const { user, name, addRow, updateRow, removeRow, notify } = useApp();
  const [entity, setEntity] = useState('villages');
  const [f, setF] = useState({ q: '', status: 'all', sort: 'newest', page: 1 });
  const [form, setForm] = useState(null); // null | {} (new) | row (edit)
  const dq = useDebounce(f.q);
  const { items, total, pages, loading, refresh } = useListings({ type: entity, q: dq, status: f.status, sort: f.sort, page: f.page, pageSize: 10 });
  const change = (p) => setF({ ...f, ...p, page: 1 });
  const isAdmin = user.role === 'admin';
  const save = async (v) => { const r = form.id ? await updateRow(entity, form.id, v) : await addRow(entity, v); if (r) { setForm(null); notify('Saved ✓'); refresh(); } };
  const decide = async (r, status) => { if (await updateRow(entity, r.id, { status })) { notify(status); refresh(); } };
  const del = async (r) => { if (window.confirm(`Delete "${r.name}"?`) && (await removeRow(entity, r.id))) { notify('Deleted'); refresh(); } };
  return (
    <>
      <PageHeader icon="🗂️" title="Master Data" subtitle="Add villages, services, jobs, businesses and more">
        <Button variant="saffron" onClick={() => setForm({})}>＋ Add new</Button>
      </PageHeader>
      <div className="chips">{Object.keys(ENTITIES).map((k) => <button key={k} className={`chip ${entity === k ? 'on' : ''}`} onClick={() => { setEntity(k); setF({ ...f, page: 1 }); }}>{ENTITIES[k].icon} {k}</button>)}</div>
      <div className="filters">
        <input className="filter" aria-label="filter" placeholder="Search name, village, details" value={f.q} onChange={(e) => change({ q: e.target.value })} />
        <select aria-label="status" value={f.status} onChange={(e) => change({ status: e.target.value })}>{['all', 'pending', 'approved', 'rejected'].map((s) => <option key={s}>{s}</option>)}</select>
        <select aria-label="sort" value={f.sort} onChange={(e) => change({ sort: e.target.value })}><option value="newest">Newest</option><option value="oldest">Oldest</option><option value="name">Name A-Z</option></select>
      </div>
      <div className={`table-wrap ${loading ? 'busy' : ''}`}><table className="tbl">
        <thead><tr><th /><th>Name</th><th>Village</th><th>Tag</th><th>Contact</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>{items.map((r) => (
          <tr key={r.id}>
            <td><SmartImg className="thumb" src={r.img} alt="" /></td><td><b>{name(r)}</b><small>{r.detail}</small></td><td>{r.village}</td><td>{r.tag}</td><td>{r.phone}</td>
            <td><Badge tone={r.status === 'approved' ? 'green' : r.status === 'pending' ? 'orange' : 'red'}>{r.status}</Badge></td>
            <td className="acts">
              <Button className="sm" onClick={() => decide(r, 'approved')} aria-label="approve">✓</Button>
              <Button variant="danger" className="sm" onClick={() => decide(r, 'rejected')} aria-label="reject">✕</Button>
              <Button variant="ghost" className="sm" onClick={() => setForm(r)} aria-label="edit">✎</Button>
              {isAdmin && <Button variant="ghost" className="sm" onClick={() => del(r)} aria-label="delete">🗑</Button>}
            </td>
          </tr>))}
          {!items.length && !loading && <tr><td colSpan="7" className="muted">No records.</td></tr>}</tbody>
      </table></div>
      <Pagination page={f.page} pages={pages} total={total} onPage={(page) => setF({ ...f, page })} />
      {form && <Modal title={form.id ? 'Edit record' : 'New record'} onClose={() => setForm(null)}><EntityForm entity={entity} initial={form} staff onSubmit={save} onCancel={() => setForm(null)} /></Modal>}
    </>
  );
}
