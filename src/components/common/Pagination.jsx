export default function Pagination({ page, pages, total, onPage }) {
  if (pages <= 1) return <p className="muted pager-note">{total} results</p>;
  const nums = [...new Set([1, page - 1, page, page + 1, pages].filter((n) => n >= 1 && n <= pages))].sort((a, b) => a - b);
  return (
    <nav className="pager" aria-label="pagination">
      <button disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="previous">‹</button>
      {nums.map((n, i) => (
        <span key={n}>{i > 0 && n - nums[i - 1] > 1 && <em>…</em>}
          <button className={n === page ? 'on' : ''} aria-current={n === page ? 'page' : undefined} onClick={() => onPage(n)}>{n}</button></span>
      ))}
      <button disabled={page >= pages} onClick={() => onPage(page + 1)} aria-label="next">›</button>
      <small>{total} results</small>
    </nav>
  );
}
