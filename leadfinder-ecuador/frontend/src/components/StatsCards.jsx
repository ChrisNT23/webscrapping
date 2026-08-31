const StatsCards = ({ stats, searchStats }) => {
  const formatLastSearch = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-EC', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const totalFound = searchStats?.totalFound ?? stats.total ?? 0;
  const withEmail = searchStats?.withEmail ?? stats.withEmail ?? 0;
  const withoutEmail = searchStats?.withoutEmail ?? stats.withoutEmail ?? 0;
  const withoutWebsite = searchStats?.withoutWebsite ?? stats.withoutWebsite ?? 0;

  return (
    <div className="stats-container">
      <div className="stat-card">
        <div className="stat-icon total">📊</div>
        <div className="stat-info">
          <h3>Total Encontradas</h3>
          <p className="stat-number">{totalFound}</p>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon with-email">✉️</div>
        <div className="stat-info">
          <h3>Con Email</h3>
          <p className="stat-number">{withEmail}</p>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon without-email">📭</div>
        <div className="stat-info">
          <h3>Sin Email</h3>
          <p className="stat-number">{withoutEmail}</p>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon without-website">🌐</div>
        <div className="stat-info">
          <h3>Sin Website</h3>
          <p className="stat-number">{withoutWebsite}</p>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon last-search">🕐</div>
        <div className="stat-info">
          <h3>Última Búsqueda</h3>
          <p className="stat-date">{formatLastSearch(stats.lastSearch)}</p>
        </div>
      </div>
    </div>
  );
};

export default StatsCards;
