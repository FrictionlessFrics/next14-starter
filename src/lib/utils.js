import { products, companyInfo } from '../data/products.js';

// Product search and filtering utilities
export const searchProducts = (query, filters = {}) => {
  const searchTerm = query.toLowerCase().trim();
  
  let filteredProducts = products.filter(product => {
    const matchesSearch = 
      product.name.toLowerCase().includes(searchTerm) ||
      product.description.toLowerCase().includes(searchTerm) ||
      product.category.toLowerCase().includes(searchTerm) ||
      product.tags.some(tag => tag.toLowerCase().includes(searchTerm)) ||
      product.features.some(feature => feature.toLowerCase().includes(searchTerm));
    
    return matchesSearch;
  });

  // Apply filters
  if (filters.category) {
    filteredProducts = filteredProducts.filter(p => 
      p.category.toLowerCase() === filters.category.toLowerCase()
    );
  }
  
  if (filters.minPrice) {
    filteredProducts = filteredProducts.filter(p => p.price >= filters.minPrice);
  }
  
  if (filters.maxPrice) {
    filteredProducts = filteredProducts.filter(p => p.price <= filters.maxPrice);
  }
  
  if (filters.inStock) {
    filteredProducts = filteredProducts.filter(p => p.inStock);
  }

  return filteredProducts;
};

export const getProductById = (id) => {
  return products.find(product => product.id === id);
};

export const getProductsByCategory = (category) => {
  return products.filter(product => 
    product.category.toLowerCase() === category.toLowerCase()
  );
};

export const getAllCategories = () => {
  return [...new Set(products.map(product => product.category))];
};

// Order management utilities
export const calculateOrderTotal = (items) => {
  const subtotal = items.reduce((total, item) => {
    const product = getProductById(item.productId);
    return total + (product ? product.price * item.quantity : 0);
  }, 0);
  
  const tax = subtotal * 0.08; // 8% tax
  const shipping = subtotal >= companyInfo.policies.shipping.freeShippingThreshold ? 0 : 9.99;
  
  return {
    subtotal: parseFloat(subtotal.toFixed(2)),
    tax: parseFloat(tax.toFixed(2)),
    shipping: parseFloat(shipping.toFixed(2)),
    total: parseFloat((subtotal + tax + shipping).toFixed(2))
  };
};

// Format currency
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount);
};

// Format product for display
export const formatProductForChat = (product) => {
  return {
    id: product.id,
    name: product.name,
    price: formatCurrency(product.price),
    originalPrice: product.originalPrice ? formatCurrency(product.originalPrice) : null,
    description: product.description,
    rating: product.rating,
    reviews: product.reviews,
    inStock: product.inStock,
    stockCount: product.stockCount,
    features: product.features.slice(0, 3), // Show only top 3 features in chat
    category: product.category
  };
};

// Generate product recommendations
export const getRecommendedProducts = (currentProductId, limit = 3) => {
  const currentProduct = getProductById(currentProductId);
  if (!currentProduct) return [];
  
  // Get products from same category, excluding current product
  const sameCategory = products.filter(p => 
    p.id !== currentProductId && 
    p.category === currentProduct.category &&
    p.inStock
  );
  
  // Sort by rating and return top recommendations
  return sameCategory
    .sort((a, b) => b.rating - a.rating)
    .slice(0, limit);
};

// Validate order items
export const validateOrderItems = (items) => {
  const errors = [];
  
  if (!Array.isArray(items) || items.length === 0) {
    errors.push('Order must contain at least one item');
    return { valid: false, errors };
  }
  
  for (const item of items) {
    const product = getProductById(item.productId);
    
    if (!product) {
      errors.push(`Product with ID ${item.productId} not found`);
      continue;
    }
    
    if (!product.inStock) {
      errors.push(`${product.name} is currently out of stock`);
    }
    
    if (item.quantity > product.stockCount) {
      errors.push(`Only ${product.stockCount} units of ${product.name} available`);
    }
    
    if (item.quantity < 1) {
      errors.push(`Invalid quantity for ${product.name}`);
    }
  }
  
  return { valid: errors.length === 0, errors };
};

// Generate order ID
export const generateOrderId = () => {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substr(2, 5);
  return `ORD-${timestamp}-${random}`.toUpperCase();
};

// Check if text contains product-related keywords
export const containsProductKeywords = (text) => {
  const productKeywords = [
    'product', 'item', 'buy', 'purchase', 'price', 'cost', 'available', 
    'stock', 'search', 'find', 'looking for', 'show me', 'recommend',
    'headphones', 'tracker', 'coffee', 'chair', 'charger', 'wireless'
  ];
  
  const lowerText = text.toLowerCase();
  return productKeywords.some(keyword => lowerText.includes(keyword));
};

// Check if text contains order-related keywords
export const containsOrderKeywords = (text) => {
  const orderKeywords = [
    'order', 'cart', 'checkout', 'buy', 'purchase', 'add to cart',
    'quantity', 'total', 'payment', 'pay', 'shipping', 'delivery'
  ];
  
  const lowerText = text.toLowerCase();
  return orderKeywords.some(keyword => lowerText.includes(keyword));
};

// Extract quantity from text
export const extractQuantity = (text) => {
  const quantityMatch = text.match(/(\d+)\s*(piece|pieces|unit|units|qty)?/i);
  return quantityMatch ? parseInt(quantityMatch[1]) : 1;
};

// Extract product ID from text
export const extractProductId = (text) => {
  const idMatch = text.match(/p\d{3}/i);
  return idMatch ? idMatch[0].toLowerCase() : null;
};