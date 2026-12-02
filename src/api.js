// Tiny fetch wrapper for the Node API. Token is kept in localStorage.
// Normalize the deployment setting so joining it with `/api/...` never creates
// a double slash (which Vercel redirects and can trip browser CORS handling).
export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '');
export const getToken = () => localStorage.getItem('gl_token');
export const setToken = (t) => (t ? localStorage.setItem('gl_token', t) : localStorage.removeItem('gl_token'));

export async function api(path, { method = 'GET', body, form } = {}) {
  const headers = {};
  if (getToken()) headers.Authorization = `Bearer ${getToken()}`;
  if (body) headers['Content-Type'] = 'application/json';
  let res;
  try {
    res = await fetch(`${API_URL}/api${path}`, { method, headers, body: form || (body ? JSON.stringify(body) : undefined) });
  } catch {
    throw new Error(`Cannot reach the server at ${API_URL}. Is the backend running?`);
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || 'Request failed');
  return json;
}
