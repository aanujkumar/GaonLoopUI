export default function PageHeader({ icon, title, subtitle, children }) {
  return (
    <section className="page-header">
      <span className="ph-icon">{icon}</span>
      <div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>
      <div className="ph-actions">{children}</div>
    </section>
  );
}
