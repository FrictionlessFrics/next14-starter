import { NextResponse } from 'next/server';

// Note: In production, these should be environment variables
const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || 'rzp_test_your_key_id';
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || 'your_key_secret';

// Mock Razorpay integration for demo purposes
// In production, you would use the actual Razorpay SDK
export async function POST(request) {
  try {
    const body = await request.json();
    const { orderId, amount, customerInfo, action } = body;

    if (action === 'create_payment_link') {
      // Validate required fields
      if (!orderId || !amount || !customerInfo) {
        return NextResponse.json({
          success: false,
          error: 'Order ID, amount, and customer info are required'
        }, { status: 400 });
      }

      // In production, you would create a real Razorpay payment link here
      // For demo purposes, we'll create a mock payment link
      const paymentId = `pay_${Date.now().toString(36)}${Math.random().toString(36).substr(2, 5)}`;
      
      const mockPaymentLink = {
        id: paymentId,
        short_url: `https://rzp.io/i/${paymentId}`,
        amount: Math.round(amount * 100), // Razorpay expects amount in paise
        currency: 'INR',
        description: `Payment for Order ${orderId}`,
        customer: {
          name: customerInfo.name,
          email: customerInfo.email,
          contact: customerInfo.phone || ''
        },
        notes: {
          order_id: orderId
        },
        callback_url: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/payment/callback`,
        callback_method: 'get',
        expire_by: Math.floor(Date.now() / 1000) + (24 * 60 * 60), // 24 hours from now
        reference_id: orderId,
        status: 'created',
        created_at: Math.floor(Date.now() / 1000)
      };

      return NextResponse.json({
        success: true,
        paymentLink: mockPaymentLink,
        message: 'Payment link created successfully'
      });
    }

    if (action === 'verify_payment') {
      const { paymentId, signature } = body;
      
      // In production, you would verify the payment signature here
      // For demo purposes, we'll mock the verification
      const isValid = paymentId && signature;
      
      return NextResponse.json({
        success: true,
        verified: isValid,
        paymentId,
        status: isValid ? 'paid' : 'failed'
      });
    }

    if (action === 'get_payment_status') {
      const { paymentId } = body;
      
      if (!paymentId) {
        return NextResponse.json({
          success: false,
          error: 'Payment ID is required'
        }, { status: 400 });
      }

      // Mock payment status check
      const mockPaymentStatus = {
        id: paymentId,
        status: 'created', // In real scenario: created, authorized, captured, refunded, failed
        amount: body.amount || 100000, // Amount in paise
        currency: 'INR',
        created_at: Math.floor(Date.now() / 1000),
        method: 'card' // card, netbanking, wallet, upi, etc.
      };

      return NextResponse.json({
        success: true,
        payment: mockPaymentStatus
      });
    }

    return NextResponse.json({
      success: false,
      error: 'Invalid action'
    }, { status: 400 });

  } catch (error) {
    console.error('Payment API error:', error);
    return NextResponse.json(
      { error: 'Payment processing failed', details: error.message },
      { status: 500 }
    );
  }
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');
    const paymentId = searchParams.get('paymentId');

    if (action === 'callback') {
      // Handle payment callback from Razorpay
      const razorpayPaymentId = searchParams.get('razorpay_payment_id');
      const razorpaySignature = searchParams.get('razorpay_signature');
      const orderId = searchParams.get('order_id');

      // In production, verify the signature here
      const paymentSuccess = razorpayPaymentId && razorpaySignature;

      // Redirect to success/failure page
      const redirectUrl = paymentSuccess 
        ? `/payment/success?orderId=${orderId}&paymentId=${razorpayPaymentId}`
        : `/payment/failure?orderId=${orderId}`;

      return NextResponse.redirect(new URL(redirectUrl, request.url));
    }

    if (action === 'status' && paymentId) {
      // Get payment status
      const mockStatus = {
        id: paymentId,
        status: 'created',
        amount: 100000,
        currency: 'INR'
      };

      return NextResponse.json({
        success: true,
        payment: mockStatus
      });
    }

    return NextResponse.json({
      success: false,
      error: 'Invalid request'
    }, { status: 400 });

  } catch (error) {
    console.error('Payment GET API error:', error);
    return NextResponse.json(
      { error: 'Payment processing failed', details: error.message },
      { status: 500 }
    );
  }
}