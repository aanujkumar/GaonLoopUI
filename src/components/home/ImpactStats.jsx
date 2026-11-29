const STATS = [['👥', '25K+', 'जुड़े लोग'], ['🏠', '50+', 'गाँव'], ['🛒', '1K+', 'सेवाएँ'], ['⭐', '4.8/5', 'समुदाय का विश्वास']];
export default function ImpactStats() {
  return (
    <section className="impact">
      <div className="impact-grid">{STATS.map(([i, n, l]) => <div key={l}><span>{i}</span><b>{n}</b>{l}</div>)}</div>
      <small className="muted">Illustrative demo data</small>
    </section>
  );
}
