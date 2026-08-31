import { useState, useEffect } from 'react';
import SearchForm from './components/SearchForm';
import StatsCards from './components/StatsCards';
import CompanyTable from './components/CompanyTable';
import { companyApi } from './api/companyApi';
import './styles/app.css';

function App() {
  const [companies, setCompanies] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    withEmail: 0,
    withoutEmail: 0,
    withoutWebsite: 0,
    lastSearch: null
  });
  const [searchStats, setSearchStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    loadCompanies();
    loadStats();
  }, []);

  const loadCompanies = async () => {
    try {
      const response = await companyApi.getAllCompanies();
      if (response.success) {
        setCompanies(response.data);
      }
    } catch (err) {
      console.error('Error cargando empresas:', err);
    }
  };

  const loadStats = async () => {
    try {
      const response = await companyApi.getStats();
      if (response.success) {
        setStats(response.data);
      }
    } catch (err) {
      console.error('Error cargando estadísticas:', err);
    }
  };

  const handleSearch = async (category, city, limit) => {
    setLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      const response = await companyApi.searchCompanies(category, city, limit);

      if (response.success) {
        setCompanies(response.data);
        setSearchStats(response.stats || null);
        await loadStats();
      } else {
        setError(response.message || 'Error en la búsqueda');
      }
    } catch (err) {
      console.error('Error en búsqueda:', err);
      setError('Error al realizar la búsqueda. Por favor intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    setCompanies(companies.filter((company) => company.id !== id));
    await loadStats();
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>🇪🇨 LeadFinder Ecuador</h1>
        <p>Búsqueda gratuita de empresas con OpenStreetMap / Overpass API</p>
      </header>

      <main className="app-main">
        {error && (
          <div className="error-message">
            ⚠️ {error}
            <button onClick={() => setError(null)} className="close-error">✕</button>
          </div>
        )}

        <StatsCards stats={stats} searchStats={searchStats} />

        <div className="search-section">
          <h2>Buscar Empresas</h2>
          <SearchForm onSearch={handleSearch} loading={loading} />
        </div>

        {loading && (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Buscando en OpenStreetMap y extrayendo emails disponibles...</p>
          </div>
        )}

        {!loading && (
          <CompanyTable
            companies={companies}
            onDelete={handleDelete}
            hasSearched={hasSearched}
          />
        )}
      </main>

      <footer className="app-footer">
        <p>LeadFinder Ecuador — Datos públicos de OpenStreetMap y sitios web oficiales</p>
      </footer>
    </div>
  );
}

export default App;
