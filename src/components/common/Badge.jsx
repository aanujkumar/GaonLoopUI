export default function Badge({ tone = 'green', children }) {
  return <span className={`badge ${tone}`}>{children}</span>;
}
