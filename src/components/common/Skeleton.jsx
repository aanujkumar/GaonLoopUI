export default function Skeleton({ rows = 3, height = 70 }) {
  return <div className="sk-list" aria-busy="true">{Array.from({ length: rows }, (_, i) => <div key={i} className="skeleton" style={{ height }} />)}</div>;
}
