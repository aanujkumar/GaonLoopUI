import { API_URL } from '../../api';
export default function Avatar({ name = '?', photoUrl, size = 40 }) {
  const style = { width: size, height: size, fontSize: size * 0.42 };
  return photoUrl
    ? <img className="avatar" style={style} src={photoUrl.startsWith('/uploads/') ? `${API_URL}${photoUrl}` : photoUrl} alt={name} loading="lazy" />
    : <span className="avatar ph" style={style} aria-hidden="true">{(name || '?').trim().charAt(0).toUpperCase()}</span>;
}
