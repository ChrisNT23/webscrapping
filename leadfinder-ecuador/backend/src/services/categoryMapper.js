// Mapeo de categorías en español a tags de OpenStreetMap
class CategoryMapper {
  constructor() {
    this.categoryMap = {
      restaurantes: [
        { key: 'amenity', value: 'restaurant' },
        { key: 'amenity', value: 'fast_food' },
        { key: 'amenity', value: 'cafe' }
      ],
      restaurante: [
        { key: 'amenity', value: 'restaurant' },
        { key: 'amenity', value: 'fast_food' },
        { key: 'amenity', value: 'cafe' }
      ],
      comida: [
        { key: 'amenity', value: 'restaurant' },
        { key: 'amenity', value: 'fast_food' },
        { key: 'amenity', value: 'cafe' }
      ],
      hoteles: [
        { key: 'tourism', value: 'hotel' },
        { key: 'tourism', value: 'hostel' },
        { key: 'tourism', value: 'guest_house' }
      ],
      hotel: [
        { key: 'tourism', value: 'hotel' },
        { key: 'tourism', value: 'hostel' },
        { key: 'tourism', value: 'guest_house' }
      ],
      farmacias: [
        { key: 'amenity', value: 'pharmacy' },
        { key: 'shop', value: 'chemist' }
      ],
      farmacia: [
        { key: 'amenity', value: 'pharmacy' },
        { key: 'shop', value: 'chemist' }
      ],
      clinicas: [
        { key: 'amenity', value: 'clinic' },
        { key: 'amenity', value: 'hospital' },
        { key: 'healthcare', value: 'clinic' },
        { key: 'healthcare', value: 'hospital' }
      ],
      clinica: [
        { key: 'amenity', value: 'clinic' },
        { key: 'amenity', value: 'hospital' },
        { key: 'healthcare', value: 'clinic' },
        { key: 'healthcare', value: 'hospital' }
      ],
      universidades: [
        { key: 'amenity', value: 'university' },
        { key: 'amenity', value: 'college' }
      ],
      universidad: [
        { key: 'amenity', value: 'university' },
        { key: 'amenity', value: 'college' }
      ],
      colegios: [
        { key: 'amenity', value: 'school' }
      ],
      colegio: [
        { key: 'amenity', value: 'school' }
      ],
      bancos: [
        { key: 'amenity', value: 'bank' }
      ],
      banco: [
        { key: 'amenity', value: 'bank' }
      ],
      supermercados: [
        { key: 'shop', value: 'supermarket' },
        { key: 'shop', value: 'convenience' }
      ],
      supermercado: [
        { key: 'shop', value: 'supermarket' },
        { key: 'shop', value: 'convenience' }
      ],
      ferreterias: [
        { key: 'shop', value: 'hardware' }
      ],
      ferreteria: [
        { key: 'shop', value: 'hardware' }
      ],
      constructoras: [
        { key: 'office', value: 'company' },
        { key: 'office', value: 'construction' },
        { key: 'craft', value: 'builder' },
        { key: 'industrial', value: 'construction' }
      ],
      constructora: [
        { key: 'office', value: 'company' },
        { key: 'office', value: 'construction' },
        { key: 'craft', value: 'builder' },
        { key: 'industrial', value: 'construction' }
      ],
      inmobiliarias: [
        { key: 'office', value: 'estate_agent' }
      ],
      inmobiliaria: [
        { key: 'office', value: 'estate_agent' }
      ],
      abogados: [
        { key: 'office', value: 'lawyer' }
      ],
      abogado: [
        { key: 'office', value: 'lawyer' }
      ],
      contadores: [
        { key: 'office', value: 'accountant' }
      ],
      contador: [
        { key: 'office', value: 'accountant' }
      ],
      consultoras: [
        { key: 'office', value: 'consulting' },
        { key: 'office', value: 'company' }
      ],
      consultora: [
        { key: 'office', value: 'consulting' },
        { key: 'office', value: 'company' }
      ],
      tecnologia: [
        { key: 'shop', value: 'computer' },
        { key: 'office', value: 'it' },
        { key: 'office', value: 'company' }
      ],
      tecnología: [
        { key: 'shop', value: 'computer' },
        { key: 'office', value: 'it' },
        { key: 'office', value: 'company' }
      ]
    };

    this.genericTags = [
      { key: 'office', value: 'company' },
      { key: 'shop', value: '*' },
      { key: 'amenity', value: '*' },
      { key: 'craft', value: '*' }
    ];
  }

  getTags(category) {
    const categoryNormalized = category
      .toLowerCase()
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    if (this.categoryMap[categoryNormalized]) {
      return this.categoryMap[categoryNormalized];
    }

    const categoryLower = category.toLowerCase().trim();
    if (this.categoryMap[categoryLower]) {
      return this.categoryMap[categoryLower];
    }

    return this.genericTags;
  }

  formatTag(tag) {
    if (tag.value === '*') {
      return `${tag.key}=*`;
    }
    return `${tag.key}=${tag.value}`;
  }

  formatTags(tags) {
    return tags.map((tag) => this.formatTag(tag));
  }

  getCategoryName(category) {
    const categoryNormalized = category
      .toLowerCase()
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    if (this.categoryMap[categoryNormalized]) {
      return category.charAt(0).toUpperCase() + category.slice(1);
    }

    const categoryLower = category.toLowerCase().trim();
    if (this.categoryMap[categoryLower]) {
      return category.charAt(0).toUpperCase() + category.slice(1);
    }

    return 'General';
  }

  hasCategory(category) {
    const categoryNormalized = category
      .toLowerCase()
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    const categoryLower = category.toLowerCase().trim();

    return (
      Object.prototype.hasOwnProperty.call(this.categoryMap, categoryNormalized) ||
      Object.prototype.hasOwnProperty.call(this.categoryMap, categoryLower)
    );
  }

  getAllCategories() {
    return Object.keys(this.categoryMap);
  }
}

module.exports = new CategoryMapper();