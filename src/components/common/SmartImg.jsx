import { API_URL } from '../../api';
// src = preset name ("village" -> /images/village.svg) or uploaded path ("/uploads/abc.jpg" served by the API)
export default function SmartImg({ src, alt = '', className = '' }) {
  const url = src?.startsWith('/uploads/') ? `${API_URL}${src}` : `/images/${src || 'field'}.svg`;
  return <img className={className} src={url} alt={alt} loading="lazy"
    onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/images/field.svg'; }} />;
}
