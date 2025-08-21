import { NextResponse } from 'next/server';
import { 
  validateOrderItems, 
  calculateOrderTotal, 
  generateOrderId, 
  getProductById,
  formatCurrency 
} from '../../../lib/utils.js';

// In-memory order storage (in production, use a database)
const orders = new Map();

export async function POST(request) {
  try {
    const body = await request.json();
    const { items, customerInfo, action } = body;

    if (action === 'validate') {
      // Validate order items
      const validation = validateOrderItems(items);
      
      if (!validation.valid) {
        return NextResponse.json({
          success: false,
          errors: validation.errors
        }, { status: 400 });
      }

      // Calculate totals
      const totals = calculateOrderTotal(items);
      
      // Format items with product details
      const formattedItems = items.map(item => {
        const product = getProductById(item.productId);
        return {
          productId: item.productId,
          name: product.name,
          price: product.price,
          quantity: item.quantity,
          subtotal: product.price * item.quantity
        };
      });

      return NextResponse.json({
        success: true,
        items: formattedItems,
        totals,
        itemCount: items.reduce((sum, item) => sum + item.quantity, 0)
      });
    }

    if (action === 'create') {
      // Validate required fields
      if (!customerInfo || !customerInfo.name || !customerInfo.email) {
        return NextResponse.json({
          success: false,
          error: 'Customer name and email are required'
        }, { status: 400 });
      }

      // Validate order items
      const validation = validateOrderItems(items);
      
      if (!validation.valid) {
        return NextResponse.json({
          success: false,
          errors: validation.errors
        }, { status: 400 });
      }

      // Calculate totals
      const totals = calculateOrderTotal(items);
      
      // Generate order ID
      const orderId = generateOrderId();
      
      // Create order object
      const order = {
        id: orderId,
        items: items.map(item => {
          const product = getProductById(item.productId);
          return {
            productId: item.productId,
            name: product.name,
            price: product.price,
            quantity: item.quantity,
            subtotal: product.price * item.quantity
          };
        }),
        customerInfo,
        totals,
        status: 'pending',
        createdAt: new Date().toISOString(),
        paymentStatus: 'pending'
      };

      // Store order (in production, save to database)
      orders.set(orderId, order);

      return NextResponse.json({
        success: true,
        orderId,
        order: {
          id: orderId,
          items: order.items,
          totals: order.totals,
          status: order.status,
          createdAt: order.createdAt
        }
      });
    }

    return NextResponse.json({
      success: false,
      error: 'Invalid action'
    }, { status: 400 });

  } catch (error) {
    console.error('Orders API error:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    );
  }
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get('id');

    if (!orderId) {
      // Return all orders (for admin/testing purposes)
      const allOrders = Array.from(orders.values());
      return NextResponse.json({
        success: true,
        orders: allOrders,
        count: allOrders.length
      });
    }

    // Get specific order
    const order = orders.get(orderId);
    
    if (!order) {
      return NextResponse.json(
        { success: false, error: 'Order not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      order
    });

  } catch (error) {
    console.error('Orders GET API error:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const body = await request.json();
    const { orderId, status, paymentStatus } = body;

    if (!orderId) {
      return NextResponse.json(
        { success: false, error: 'Order ID is required' },
        { status: 400 }
      );
    }

    const order = orders.get(orderId);
    
    if (!order) {
      return NextResponse.json(
        { success: false, error: 'Order not found' },
        { status: 404 }
      );
    }

    // Update order status
    if (status) order.status = status;
    if (paymentStatus) order.paymentStatus = paymentStatus;
    order.updatedAt = new Date().toISOString();

    orders.set(orderId, order);

    return NextResponse.json({
      success: true,
      order
    });

  } catch (error) {
    console.error('Orders PUT API error:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    );
  }
}