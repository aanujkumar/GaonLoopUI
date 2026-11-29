import { useState } from 'react';
import { Link } from 'react-router-dom';
export default function Dropdown({ label, items }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="dd" onMouseLeave={() => setOpen(false)}>
      <button className="nav-link" aria-expanded={open} onClick={() => setOpen(!open)}>{label} ▾</button>
      {open && <div className="dd-menu">{items.map((i) => <Link key={i.to} to={i.to} onClick={() => setOpen(false)}>{i.label}</Link>)}</div>}
    </div>
  );
}
