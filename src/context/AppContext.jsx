import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { ENTITIES } from '../data/seed';
import { dict } from '../i18n';
import { api, setToken, getToken } from '../api';

const Ctx = createContext(null);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const emptyData = () => Object.fromEntries(Object.keys(ENTITIES).map((k) => [k, []]));

export function AppProvider({ children }) {
  const [lang, setLang] = useState(() => load('gl_lang', 'hi'));
  const [theme, setTheme] = useState(() => load('gl_theme', 'light'));
  const [data, setData] = useState(emptyData);
  const [users, setUsers] = useState([]);
  const [user, setUser] = useState(null);
  const [saved, setSaved] = useState([]);
  const [toast, setToast] = useState('');
  const [apiError, setApiError] = useState('');
  const [notes, setNotes] = useState({ items: [], unread: 0 });
  const lastUnread = useRef(0);

  useEffect(() => { localStorage.setItem('gl_lang', JSON.stringify(lang)); document.documentElement.lang = lang; }, [lang]);
  useEffect(() => { localStorage.setItem('gl_theme', JSON.stringify(theme)); document.documentElement.dataset.theme = theme; }, [theme]);

  const notify = useCallback((m) => { setToast(m); setTimeout(() => setToast(''), 2600); }, []);
  const t = (k) => dict[k]?.[lang] ?? k;
  const tr = (en, hi) => (lang === 'hi' ? hi : en);
  const name = (r) => (lang === 'hi' && r.nameHi ? r.nameHi : r.name);
  // Runs an API action; shows the error as a toast and returns null on failure
  const run = async (fn) => { try { return await fn(); } catch (e) { notify(e.message); return null; } };

  const reload = useCallback(async () => {
    try {
      const rows = await api('/listings');
      const d = emptyData();
      rows.forEach((r) => d[r.type]?.push(r));
      setData(d); setApiError('');
    } catch (e) { setApiError(e.message); }
  }, []);

  useEffect(() => { if (getToken()) api('/auth/me').then(setUser).catch(() => setToken(null)); }, []);
  useEffect(() => {
    reload();
    if (!user) { setSaved([]); setUsers([]); return; }
    api('/saved').then(setSaved).catch(() => {});
    if (user.role === 'admin') api('/users').then(setUsers).catch(() => {});
  }, [user?.id, user?.role, reload]); // eslint-disable-line

  // ---- notifications (polled every 30s while logged in) ----
  const loadNotes = useCallback(async () => {
    try {
      const r = await api('/notifications');
      if (r.unread > lastUnread.current) notify(`🔔 ${r.items[0]?.title || 'New notification'}`);
      lastUnread.current = r.unread; setNotes(r);
    } catch { /* offline */ }
  }, [notify]);
  useEffect(() => {
    if (!user) { setNotes({ items: [], unread: 0 }); lastUnread.current = 0; return undefined; }
    loadNotes();
    const id = setInterval(loadNotes, 30000);
    return () => clearInterval(id);
  }, [user?.id, loadNotes]); // eslint-disable-line
  const markRead = async (id) => { await run(() => api('/notifications/read', { method: 'POST', body: { id: id ?? null } })); loadNotes(); };

  // ---- master data CRUD (server decides status: staff = approved, others = pending) ----
  const addRow = (entity, row) => run(async () => {
    const r = await api('/listings', { method: 'POST', body: { ...row, type: entity } });
    setData((d) => ({ ...d, [entity]: [r, ...d[entity]] }));
    return r;
  });
  const updateRow = (entity, id, patch) => run(async () => {
    const r = await api(`/listings/${id}`, { method: 'PUT', body: patch });
    setData((d) => ({ ...d, [entity]: d[entity].map((x) => (x.id === id ? r : x)) }));
    return r;
  });
  const removeRow = (entity, id) => run(async () => {
    await api(`/listings/${id}`, { method: 'DELETE' });
    setData((d) => ({ ...d, [entity]: d[entity].filter((x) => x.id !== id) }));
    return true;
  });

  // ---- auth ----
  const startSession = ({ token, user: u }) => { setToken(token); setUser(u); return u; };
  const login = async (email, password) => startSession(await api('/auth/login', { method: 'POST', body: { email, password } }));
  const signup = async (f) => startSession(await api('/auth/signup', { method: 'POST', body: f }));
  const logout = () => { setToken(null); setUser(null); notify(t('logout')); };
  const updateUser = async (patch) => setUser(await api('/auth/me', { method: 'PUT', body: patch }));
  const refreshUser = async () => setUser(await api('/auth/me')); // reload profile after photo / verification / privacy changes

  // ---- saved + admin users ----
  const toggleSave = (id) => {
    if (!user) return notify('Please login first');
    return run(async () => setSaved(await api(`/saved/${id}`, { method: 'POST' })));
  };
  const changeRole = (id, role) => run(async () => {
    await api(`/users/${id}/role`, { method: 'PATCH', body: { role } });
    setUsers((u) => u.map((x) => (x.id === id ? { ...x, role } : x))); notify('Role updated');
  });
  const removeUser = (id) => run(async () => { await api(`/users/${id}`, { method: 'DELETE' }); setUsers((u) => u.filter((x) => x.id !== id)); });

  return (
    <Ctx.Provider value={{ lang, setLang, theme, setTheme, t, tr, name, data, notes, markRead, addRow, updateRow, removeRow, reload, users, changeRole, removeUser,
      user, login, signup, logout, updateUser, refreshUser, saved, toggleSave, toast, notify, apiError }}>
      {children}
    </Ctx.Provider>
  );
}
export const useApp = () => useContext(Ctx);
