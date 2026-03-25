export default function DetailPanel({ title, children }) {
  return (
    <section className="detail-panel">
      <div className="detail-panel-header">
        <h3>{title}</h3>
      </div>
      <div className="detail-panel-body">{children}</div>
    </section>
  );
}
