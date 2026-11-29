import { ROLES } from '../data/seed';
import { useApp } from '../context/AppContext';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import PageHeader from '../components/common/PageHeader';

export default function UsersManager() {
  const { users, user, changeRole, removeUser } = useApp();
  if (user.role !== 'admin') return <p className="note">Only Admin can manage users and roles.</p>;
  return (
    <>
      <PageHeader icon="👥" title="Users & Roles" subtitle="Registered accounts from the database" />
      <div className="table-wrap"><table className="tbl">
        <thead><tr><th>Name</th><th>Email</th><th>Village</th><th>Role</th><th /></tr></thead>
        <tbody>{users.map((u) => (
          <tr key={u.id}><td><b>{u.name}</b></td><td>{u.email}</td><td>{u.village}</td>
            <td><select value={u.role} disabled={u.id === user.id} onChange={(e) => changeRole(u.id, e.target.value)}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select></td>
            <td>{u.id === user.id ? <Badge tone="orange">you</Badge> : <Button variant="danger" className="sm" onClick={() => window.confirm(`Remove ${u.email}?`) && removeUser(u.id)}>🗑</Button>}</td></tr>))}</tbody>
      </table></div>
    </>
  );
}
