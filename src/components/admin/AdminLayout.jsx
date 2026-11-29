import { NavLink, Outlet, Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { isStaff } from '../../utils/helpers';
import EmptyState from '../common/EmptyState';

// Guards every /admin route: only admin and moderator roles may enter
export default function AdminLayout() {
  const { user } = useApp();
  if (!isStaff(user)) {
    return <div className="wrap"><EmptyState><p>🔒 Admin / Moderator login required.</p><Link className="btn primary" to="/login">Login</Link></EmptyState></div>;
  }
  return (
    <div className="wrap admin">
      <aside className="side">
        <b>⚙️ Admin Portal</b><small>{user.name} · {user.role}</small>
        <NavLink to="/admin" end>📊 Dashboard</NavLink>
        <NavLink to="/admin/listings">🗂️ Master Data</NavLink>
        <NavLink to="/admin/users">👥 Users & Roles</NavLink>
        <NavLink to="/admin/moderation">🛡️ Moderation</NavLink>
      </aside>
      <section className="admin-main"><Outlet /></section>
    </div>
  );
}
