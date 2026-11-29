// Read-only stars (supports decimals) and a tappable 1-5 input
export function Stars({ value = 0, size = 16 }) {
  const pct = Math.max(0, Math.min(5, Number(value) || 0)) * 20;
  return (
    <span className="stars" style={{ fontSize: size }} role="img" aria-label={`${value} out of 5`}>
      <span className="stars-bg">★★★★★</span><span className="stars-fg" style={{ width: `${pct}%` }}>★★★★★</span>
    </span>
  );
}
export function StarInput({ value = 0, onChange, label }) {
  return (
    <div className="star-input" role="radiogroup" aria-label={label}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button type="button" key={n} role="radio" aria-checked={value === n} aria-label={`${n}`} className={n <= value ? 'on' : ''} onClick={() => onChange(value === n && label !== 'overall' ? 0 : n)}>★</button>
      ))}
    </div>
  );
}
