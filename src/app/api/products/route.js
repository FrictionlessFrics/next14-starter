import { NextResponse } from 'next/server';
import { 
  searchProducts, 
  getProductById, 
  getProductsByCategory, 
  getAllCategories,
  formatProductForChat 
} from '../../../lib/utils.js';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');
    const category = searchParams.get('category');
    const id = searchParams.get('id');
    const action = searchParams.get('action');

    // Get single product by ID
    if (id) {
      const product = getProductById(id);
      if (!product) {
        return NextResponse.json(
          { error: 'Product not found' }, 
          { status: 404 }
        );
      }
      return NextResponse.json({ product: formatProductForChat(product) });
    }

    // Get all categories
    if (action === 'categories') {
      const categories = getAllCategories();
      return NextResponse.json({ categories });
    }

    // Search products
    if (query) {
      const filters = {
        category: category || undefined,
        minPrice: searchParams.get('minPrice') ? parseFloat(searchParams.get('minPrice')) : undefined,
        maxPrice: searchParams.get('maxPrice') ? parseFloat(searchParams.get('maxPrice')) : undefined,
        inStock: searchParams.get('inStock') === 'true'
      };

      const results = searchProducts(query, filters);
      const formattedResults = results.map(formatProductForChat);
      
      return NextResponse.json({ 
        products: formattedResults,
        count: formattedResults.length,
        query,
        filters 
      });
    }

    // Get products by category
    if (category) {
      const products = getProductsByCategory(category);
      const formattedProducts = products.map(formatProductForChat);
      
      return NextResponse.json({ 
        products: formattedProducts,
        category,
        count: formattedProducts.length 
      });
    }

    // Default: return all products
    const allProducts = searchProducts(''); // Empty query returns all
    const formattedProducts = allProducts.map(formatProductForChat);
    
    return NextResponse.json({ 
      products: formattedProducts,
      count: formattedProducts.length 
    });

  } catch (error) {
    console.error('Products API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' }, 
      { status: 500 }
    );
  }
}