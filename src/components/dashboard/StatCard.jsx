const StatCard = ({ title, value, note, icon: Icon, tone = "sage", loading = false }) => (
  <article
    className={`stat-card${loading ? " stat-card-loading" : ""}`}
    aria-busy={loading}
    aria-label={loading ? `Loading ${title}` : undefined}
  >
    <div className={`stat-icon stat-icon-${tone}`}>
      {loading ? <span className="skeleton-shape skeleton-icon" aria-hidden="true" /> : <Icon size={19} strokeWidth={1.9} />}
    </div>
    {loading ? (
      <div className="stat-copy stat-copy-skeleton" aria-hidden="true">
        <span className="skeleton-shape skeleton-label" />
        <span className="skeleton-shape skeleton-value" />
        <span className="skeleton-shape skeleton-note" />
      </div>
    ) : (
      <div className="stat-copy">
        <span>{title}</span>
        <strong>{value}</strong>
        <small>{note}</small>
      </div>
    )}
  </article>
);

export default StatCard;
