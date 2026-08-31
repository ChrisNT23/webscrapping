import { companyApi } from '../api/companyApi';

const CompanyTable = ({ companies, onDelete, hasSearched }) => {
  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de eliminar esta empresa?')) {
      try {
        await companyApi.deleteCompany(id);
        onDelete(id);
      } catch (error) {
        console.error('Error al eliminar empresa:', error);
        alert('Error al eliminar empresa');
      }
    }
  };

  const handleExport = async () => {
    try {
      const result = await companyApi.exportExcel();
      if (result.success) {
        companyApi.downloadExcel(result.data.fileName);
      }
    } catch (error) {
      console.error('Error al exportar:', error);
      alert('Error al exportar Excel');
    }
  };

  const formatRating = (rating) => {
    if (!rating) return 'N/A';
    return `${rating.toFixed(1)} ⭐`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-EC');
  };

  if (!companies || companies.length === 0) {
    return (
      <div className="empty-state">
        <p>
          {hasSearched
            ? 'No se encontraron empresas en OpenStreetMap para esta categoría y ciudad.'
            : 'Realiza una búsqueda por categoría (ej: restaurantes, hoteles, farmacias) para comenzar.'}
        </p>
      </div>
    );
  }

  const withEmailCount = companies.filter((c) => c.emails).length;
  const withoutEmailCount = companies.length - withEmailCount;
  const withoutWebsiteCount = companies.filter((c) => !c.website).length;

  return (
    <div className="table-container">
      <div className="table-header">
        <h2>Resultados ({companies.length})</h2>
        <div className="table-summary">
          <span className="summary-badge with-email">{withEmailCount} con email</span>
          <span className="summary-badge without-email">{withoutEmailCount} sin email</span>
          <span className="summary-badge without-website">{withoutWebsiteCount} sin website</span>
        </div>
        <button className="btn btn-export" onClick={handleExport}>
          📥 Exportar Excel
        </button>
      </div>

      <div className="table-responsive">
        <table className="company-table">
          <thead>
            <tr>
              <th>Empresa</th>
              <th>Categoría</th>
              <th>Ciudad</th>
              <th>Dirección</th>
              <th>Teléfono</th>
              <th>Web</th>
              <th>Emails</th>
              <th>Rating</th>
              <th>Fecha</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {companies.map((company) => (
              <tr key={company.id || company.place_id}>
                <td className="company-name">{company.name}</td>
                <td>{company.category}</td>
                <td>{company.city}</td>
                <td className="address-cell">{company.address}</td>
                <td>{company.phone || 'N/A'}</td>
                <td>
                  {company.website ? (
                    <a
                      href={company.website.startsWith('http') ? company.website : `https://${company.website}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="website-link"
                    >
                      Visitar
                    </a>
                  ) : (
                    <span className="no-website">Sin web</span>
                  )}
                </td>
                <td className="emails-cell">
                  {company.emails ? (
                    <span className="emails-text">{company.emails}</span>
                  ) : (
                    <span className="no-emails">Sin email</span>
                  )}
                </td>
                <td>{formatRating(company.rating)}</td>
                <td>{formatDate(company.created_at)}</td>
                <td>
                  {company.id && (
                    <button
                      className="btn btn-delete"
                      onClick={() => handleDelete(company.id)}
                    >
                      🗑️
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CompanyTable;
