import { useEffect, useState } from 'react';
import { api } from '../api';

// Vocabularies (categories, price units, states...) from GET /api/catalog. Fetched once and cached. Returns null while loading.
let cache = null, pending = null;
export default function useCatalog() {
  const [c, setC] = useState(cache);
  useEffect(() => {
    if (cache) return;
    pending = pending || api('/catalog').then((x) => (cache = x));
    pending.then(setC).catch(() => { pending = null; });
  }, []);
  return c;
}
// Category tables that apply to each listing type
export const taxonomyFor = (c, type) => (!c ? {} : ({ directory: c.serviceCategories, agriculture: c.serviceCategories, help: c.serviceCategories,
  marketplace: c.sellCategories, health: c.directoryCategories, education: c.directoryCategories }[type] || {}));
export const catLabel = (tax, key, lang) => (tax?.[key] ? (lang === 'hi' ? tax[key].hi : tax[key].en) : key);
