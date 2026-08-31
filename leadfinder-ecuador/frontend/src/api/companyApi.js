import axios from 'axios';

const API_BASE_URL = 'http://localhost:4000/api';

// API para interactuar con el backend
export const companyApi = {
  // Buscar empresas por categoría OSM
  searchCompanies: async (category, city, limit) => {
    const response = await axios.post(`${API_BASE_URL}/companies/search`, {
      category,
      city,
      limit
    });
    return response.data;
  },

  // Prueba hardcodeada de Overpass
  testOverpass: async () => {
    const response = await axios.get(`${API_BASE_URL}/test-overpass`);
    return response.data;
  },

  // Obtener todas las empresas
  getAllCompanies: async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.city) params.append('city', filters.city);
    if (filters.category) params.append('category', filters.category);
    
    const response = await axios.get(`${API_BASE_URL}/companies?${params.toString()}`);
    return response.data;
  },

  // Obtener estadísticas
  getStats: async () => {
    const response = await axios.get(`${API_BASE_URL}/companies/stats`);
    return response.data;
  },

  // Eliminar empresa
  deleteCompany: async (id) => {
    const response = await axios.delete(`${API_BASE_URL}/companies/${id}`);
    return response.data;
  },

  // Exportar a Excel
  exportExcel: async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.city) params.append('city', filters.city);
    if (filters.category) params.append('category', filters.category);
    
    const response = await axios.get(`${API_BASE_URL}/companies/export?${params.toString()}`);
    return response.data;
  },

  // Descargar Excel
  downloadExcel: (filename) => {
    window.open(`${API_BASE_URL}/companies/download/${filename}`, '_blank');
  }
};
