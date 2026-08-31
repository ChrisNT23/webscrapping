import { useState } from 'react';

const SearchForm = ({ onSearch, loading }) => {
  const [category, setCategory] = useState('');
  const [city, setCity] = useState('Quito');
  const [limit, setLimit] = useState(25);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (category.trim() && city.trim()) {
      onSearch(category, city, limit);
    }
  };

  return (
    <form className="search-form" onSubmit={handleSubmit}>
      <div className="form-row">
        <div className="form-group">
          <label htmlFor="category">Categoría:</label>
          <input
            type="text"
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Ej: restaurantes, hoteles, farmacias"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="city">Ciudad:</label>
          <input
            type="text"
            id="city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Ej: Quito, Guayaquil, Cuenca"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="limit">Resultados:</label>
          <select
            id="limit"
            value={limit}
            onChange={(e) => setLimit(parseInt(e.target.value, 10))}
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Buscando...' : 'Buscar Empresas'}
        </button>
      </div>
    </form>
  );
};

export default SearchForm;
