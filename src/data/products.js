// Product catalogue data
export const products = [
  {
    id: 'p001',
    name: 'Premium Wireless Headphones',
    category: 'Electronics',
    price: 299.99,
    originalPrice: 399.99,
    description: 'High-quality wireless headphones with noise cancellation and 30-hour battery life.',
    features: [
      'Active Noise Cancellation',
      '30-hour battery life',
      'Premium sound quality',
      'Comfortable over-ear design',
      'Quick charge - 5 min for 2 hours'
    ],
    images: ['/images/headphones-1.jpg', '/images/headphones-2.jpg'],
    inStock: true,
    stockCount: 25,
    rating: 4.8,
    reviews: 342,
    tags: ['wireless', 'premium', 'noise-cancelling']
  },
  {
    id: 'p002',
    name: 'Smart Fitness Tracker',
    category: 'Wearables',
    price: 199.99,
    originalPrice: 249.99,
    description: 'Advanced fitness tracker with heart rate monitoring, GPS, and 7-day battery life.',
    features: [
      'Heart rate monitoring',
      'Built-in GPS',
      '7-day battery life',
      'Water resistant (50m)',
      'Sleep tracking',
      'Multiple sport modes'
    ],
    images: ['/images/fitness-tracker-1.jpg', '/images/fitness-tracker-2.jpg'],
    inStock: true,
    stockCount: 18,
    rating: 4.6,
    reviews: 156,
    tags: ['fitness', 'health', 'gps', 'waterproof']
  },
  {
    id: 'p003',
    name: 'Organic Coffee Blend',
    category: 'Food & Beverages',
    price: 24.99,
    originalPrice: 29.99,
    description: 'Premium organic coffee blend sourced from sustainable farms. Rich, smooth taste.',
    features: [
      '100% Organic certified',
      'Fair trade sourced',
      'Medium roast',
      'Whole bean or ground',
      'Resealable packaging'
    ],
    images: ['/images/coffee-1.jpg', '/images/coffee-2.jpg'],
    inStock: true,
    stockCount: 50,
    rating: 4.9,
    reviews: 89,
    tags: ['organic', 'coffee', 'fair-trade', 'premium']
  },
  {
    id: 'p004',
    name: 'Ergonomic Office Chair',
    category: 'Furniture',
    price: 449.99,
    originalPrice: 599.99,
    description: 'Professional ergonomic office chair with lumbar support and adjustable features.',
    features: [
      'Ergonomic design',
      'Lumbar support',
      'Height adjustable',
      'Breathable mesh back',
      '360-degree swivel',
      'Weight capacity: 300lbs'
    ],
    images: ['/images/chair-1.jpg', '/images/chair-2.jpg'],
    inStock: true,
    stockCount: 8,
    rating: 4.7,
    reviews: 234,
    tags: ['ergonomic', 'office', 'chair', 'lumbar-support']
  },
  {
    id: 'p005',
    name: 'Wireless Charging Pad',
    category: 'Electronics',
    price: 39.99,
    originalPrice: 49.99,
    description: 'Fast wireless charging pad compatible with all Qi-enabled devices.',
    features: [
      'Qi wireless charging',
      'Fast charging (15W)',
      'LED indicator',
      'Non-slip surface',
      'Overcharge protection',
      'Universal compatibility'
    ],
    images: ['/images/charger-1.jpg', '/images/charger-2.jpg'],
    inStock: true,
    stockCount: 35,
    rating: 4.4,
    reviews: 78,
    tags: ['wireless', 'charging', 'qi', 'fast-charge']
  }
];

// Competitor websites for price comparison
export const competitorSites = [
  {
    name: 'Amazon',
    baseUrl: 'https://www.amazon.com',
    searchUrl: 'https://www.amazon.com/s?k=',
    priceSelector: '.a-price-whole',
    titleSelector: '[data-component-type="s-search-result"] h2 a span'
  },
  {
    name: 'Best Buy',
    baseUrl: 'https://www.bestbuy.com',
    searchUrl: 'https://www.bestbuy.com/site/searchpage.jsp?st=',
    priceSelector: '.pricing-current-price',
    titleSelector: '.sku-title a'
  },
  {
    name: 'Walmart',
    baseUrl: 'https://www.walmart.com',
    searchUrl: 'https://www.walmart.com/search?q=',
    priceSelector: '[data-automation-id="product-price"]',
    titleSelector: '[data-automation-id="product-title"]'
  }
];

// Company information
export const companyInfo = {
  name: 'TechMart Pro',
  description: 'Your trusted partner for premium electronics, gadgets, and lifestyle products.',
  address: '123 Tech Street, Innovation City, TC 12345',
  phone: '+1 (555) 123-4567',
  email: 'support@techmartpro.com',
  website: 'https://www.techmartpro.com',
  workingHours: 'Monday - Friday: 9:00 AM - 6:00 PM (EST)',
  supportHours: '24/7 Chat Support Available',
  
  policies: {
    shipping: {
      freeShippingThreshold: 50,
      standardDelivery: '3-5 business days',
      expressDelivery: '1-2 business days',
      internationalShipping: 'Available to select countries'
    },
    returns: {
      returnWindow: '30 days',
      condition: 'Items must be in original condition',
      process: 'Contact support for return authorization'
    },
    warranty: {
      electronics: '1 year manufacturer warranty',
      accessories: '6 months warranty',
      extendedWarranty: 'Available for purchase'
    }
  },
  
  faq: [
    {
      question: 'What payment methods do you accept?',
      answer: 'We accept all major credit cards, debit cards, UPI, net banking, and digital wallets through our secure Razorpay payment gateway.'
    },
    {
      question: 'How long does shipping take?',
      answer: 'Standard shipping takes 3-5 business days. Express shipping (1-2 days) is available for an additional fee. Free shipping on orders over $50.'
    },
    {
      question: 'Can I track my order?',
      answer: 'Yes! Once your order ships, you\'ll receive a tracking number via email and SMS. You can track your package in real-time.'
    },
    {
      question: 'What is your return policy?',
      answer: 'We offer a 30-day return policy. Items must be in original condition with all packaging and accessories included.'
    },
    {
      question: 'Do you offer international shipping?',
      answer: 'Yes, we ship to select international destinations. Shipping costs and delivery times vary by location.'
    }
  ]
};