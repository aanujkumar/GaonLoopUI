import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ENTITIES } from '../data/seed';
import { useApp } from '../context/AppContext';
import { isStaff } from '../utils/helpers';
import useDebounce from '../hooks/useDebounce';
import useListings from '../hooks/useListings';
import PageHeader from '../components/common/PageHeader';
import EmptyState from '../components/common/EmptyState';
import Pagination from '../components/common/Pagination';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import EntityForm from '../components/common/EntityForm';
import ListingCard from '../components/listings/ListingCard';
import ListingDetail from '../components/listings/ListingDetail';

const SORTS = [['newest', 'Newest', 'नया पहले'], ['oldest', 'Oldest', 'पुराना पहले'], ['name', 'Name A-Z', 'नाम A-Z'], ['rating', 'Top rated', 'अच्छी रेटिंग'], ['reviews', 'Most reviewed', 'ज्यादा रिव्यू']];
const RATED = ['directory', 'health', 'education', 'agriculture']; // types where a rating filter makes sense

// One page renders all 10 listing routes. Search, filters, sorting and paging run on the server (SQL Server).
export default function ListPage({ entity }) {
  const { data, user, addRow, notify, lang, t, tr } = useApp();
  const cfg = ENTITIES[entity];
  const nav = useNavigate();
  const [params, setParams] = useSearchParams();
  const [f, setF] = useState({ q: params.get('q') || '', tag: '', village: '', sort: 'newest', minRating: '0', page: 1, size: 12 });
  const [open, setOpen] = useState(null);
  const [adding, setAdding] = useState(false);
  const dq = useDebounce(f.q);
  const { items, total, pages, loading, error, refresh } = useListings({ type: entity, q: dq, tag: f.tag, village: f.village, sort: f.sort, minRating: f.minRating, page: f.page, pageSize: f.size });
  const change = (patch) => setF({ ...f, ...patch, page: 1 }); // any filter change goes back to page 1
  const dirty = f.q || f.tag || f.village || f.minRating !== '0';

  const wantsNew = params.get('new') === '1';
  const startAdd = () => { if (!user) { notify(tr('Please login first', 'पहले लॉगिन करें')); nav('/login'); return; } setAdding(true); };
  useEffect(() => { if (wantsNew) startAdd(); }, [wantsNew]); // eslint-disable-line
  const closeAdd = () => { setAdding(false); if (wantsNew) setParams({}); };
  const canAdd = cfg.userCanAdd || isStaff(user) || (user?.role === 'business' && entity === 'directory');
  const submit = async (row) => { const r = await addRow(entity, row); if (!r) return; closeAdd(); refresh(); notify(isStaff(user) ? t('done') : t('pending')); };

  return (
    <div className="wrap">
      <PageHeader icon={cfg.icon} title={lang === 'hi' ? cfg.hi : cfg.en} subtitle={`${total} ${tr('listings', 'लिस्टिंग')} · Tabar, Nakur`}>
        {entity === 'villages' && <Link className="btn saffron" to="/village-new">＋ {tr('Add / suggest village', 'गाँव जोड़ें')}</Link>}
        {entity === 'help' && <Link className="btn saffron" to="/post-requirement">📝 {tr('Post your requirement', 'जरूरत पोस्ट करें')}</Link>}
        {canAdd && <Button variant="saffron" onClick={startAdd}>＋ {t('add')}</Button>}
      </PageHeader>
      <div className="filters">
        <input className="filter" aria-label="filter" placeholder={t('search')} value={f.q} onChange={(e) => change({ q: e.target.value })} />
        {entity !== 'villages' && <select aria-label="village" value={f.village} onChange={(e) => change({ village: e.target.value })}>
          <option value="">{tr('All villages', 'सभी गाँव')}</option>{data.villages.map((v) => <option key={v.id} value={v.name}>{v.name}</option>)}</select>}
        {RATED.includes(entity) && <select aria-label="rating" value={f.minRating} onChange={(e) => change({ minRating: e.target.value })}>
          <option value="0">{tr('Any rating', 'कोई भी रेटिंग')}</option>{[4.5, 4, 3].map((n) => <option key={n} value={n}>⭐ {n}+</option>)}</select>}
        <select aria-label="sort" value={f.sort} onChange={(e) => change({ sort: e.target.value })}>{SORTS.map(([k, en, hi]) => <option key={k} value={k}>{lang === 'hi' ? hi : en}</option>)}</select>
        <select aria-label="page size" value={f.size} onChange={(e) => change({ size: Number(e.target.value) })}>{[6, 12, 24].map((n) => <option key={n} value={n}>{n} / {tr('page', 'पेज')}</option>)}</select>
        {dirty && <button className="chip" onClick={() => setF({ ...f, q: '', tag: '', village: '', minRating: '0', page: 1 })}>✕ {tr('Clear', 'हटाएँ')}</button>}
      </div>
      <div className="chips">{['', ...cfg.tags].map((x) => <button key={x} className={`chip ${f.tag === x ? 'on' : ''}`} onClick={() => change({ tag: x })}>{x || tr('All', 'सभी')}</button>)}</div>
      {error && <p className="err">{error}</p>}
      {loading && !items.length ? <div className="cards">{[1, 2, 3].map((n) => <div key={n} className="lcard skeleton" />)}</div>
        : items.length ? <div className={`cards ${loading ? 'busy' : ''}`}>{items.map((r) => <ListingCard key={r.id} row={r} onOpen={setOpen} />)}</div> : <EmptyState />}
      <Pagination page={f.page} pages={pages} total={total} onPage={(page) => { setF({ ...f, page }); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
      {open && <ListingDetail row={open} onClose={() => setOpen(null)} />}
      {adding && <Modal title={`${t('add')}: ${lang === 'hi' ? cfg.hi : cfg.en}`} onClose={closeAdd}><EntityForm entity={entity} staff={isStaff(user)} onSubmit={submit} onCancel={closeAdd} /></Modal>}
    </div>
  );
}
