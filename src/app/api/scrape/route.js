import { NextResponse } from 'next/server';
import { comparePrices, mockPriceComparison, formatPriceComparison } from '../../../lib/scraper.js';
import { getProductById } from '../../../lib/utils.js';

export async function POST(request) {
  try {
    const body = await request.json();
    const { productId, productName, useMock = true } = body;

    if (!productId && !productName) {
      return NextResponse.json(
        { error: 'Product ID or name is required' },
        { status: 400 }
      );
    }

    let product = null;
    let searchName = productName;
    let ourPrice = 0;

    // If productId is provided, get product details
    if (productId) {
      product = getProductById(productId);
      if (!product) {
        return NextResponse.json(
          { error: 'Product not found' },
          { status: 404 }
        );
      }
      searchName = product.name;
      ourPrice = product.price;
    }

    // Use mock comparison for demo purposes (real scraping might be blocked)
    let comparison;
    if (useMock) {
      comparison = mockPriceComparison(searchName, ourPrice);
    } else {
      // Real scraping (might fail due to anti-bot measures)
      comparison = await comparePrices(searchName);
    }

    // Format the comparison for chat display
    const formattedComparison = formatPriceComparison(comparison, ourPrice);

    return NextResponse.json({
      success: true,
      product: product ? {
        id: product.id,
        name: product.name,
        price: ourPrice
      } : null,
      comparison,
      formattedMessage: formattedComparison
    });

  } catch (error) {
    console.error('Price comparison API error:', error);
    return NextResponse.json(
      { error: 'Failed to compare prices', details: error.message },
      { status: 500 }
    );
  }
}

// GET endpoint for simple price comparison
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('productId');
    const productName = searchParams.get('productName');
    const useMock = searchParams.get('mock') !== 'false';

    if (!productId && !productName) {
      return NextResponse.json(
        { error: 'Product ID or name is required' },
        { status: 400 }
      );
    }

    let product = null;
    let searchName = productName;
    let ourPrice = 0;

    if (productId) {
      product = getProductById(productId);
      if (product) {
        searchName = product.name;
        ourPrice = product.price;
      }
    }

    let comparison;
    if (useMock) {
      comparison = mockPriceComparison(searchName, ourPrice);
    } else {
      comparison = await comparePrices(searchName);
    }

    const formattedComparison = formatPriceComparison(comparison, ourPrice);

    return NextResponse.json({
      success: true,
      product: product ? {
        id: product.id,
        name: product.name,
        price: ourPrice
      } : null,
      comparison,
      formattedMessage: formattedComparison
    });

  } catch (error) {
    console.error('Price comparison GET error:', error);
    return NextResponse.json(
      { error: 'Failed to compare prices', details: error.message },
      { status: 500 }
    );
  }
}