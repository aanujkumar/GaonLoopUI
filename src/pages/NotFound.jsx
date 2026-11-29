import { Link } from 'react-router-dom';
export default function NotFound() {
  return <div className="wrap empty"><div>🧭</div><h1>404</h1><Link className="btn primary" to="/">Home</Link></div>;
}
