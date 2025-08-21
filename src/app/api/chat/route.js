import { NextResponse } from 'next/server';
import { 
  searchProducts, 
  getProductById, 
  formatProductForChat, 
  getAllCategories,
  containsProductKeywords,
  containsOrderKeywords,
  extractQuantity,
  extractProductId,
  calculateOrderTotal,
  validateOrderItems,
  generateOrderId,
  formatCurrency
} from '../../../lib/utils.js';
import { mockPriceComparison, formatPriceComparison } from '../../../lib/scraper.js';
import { products, companyInfo } from '../../../data/products.js';

// Simple conversation state management (in production, use a proper session store)
const conversationStates = new Map();

// Helper function to get or create conversation state
const getConversationState = (sessionId) => {
  if (!conversationStates.has(sessionId)) {
    conversationStates.set(sessionId, {
      cart: [],
      currentStep: 'greeting',
      lastProducts: [],
      customerInfo: null,
      context: []
    });
  }
  return conversationStates.get(sessionId);
};

// Main chatbot response logic
const generateChatbotResponse = async (message, sessionId) => {
  const state = getConversationState(sessionId);
  const lowerMessage = message.toLowerCase();

  // Add message to context
  state.context.push({ type: 'user', message, timestamp: Date.now() });

  // Greeting and welcome
  if (state.currentStep === 'greeting' || lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('start')) {
    state.currentStep = 'browsing';
    return {
      message: `👋 Hello! Welcome to **${companyInfo.name}**! 

I'm your personal shopping assistant, and I'm here to help you find the perfect products. Here's what I can do for you:

🛍️ **Browse our catalogue** - I can show you all our amazing products
🔍 **Search products** - Tell me what you're looking for
💰 **Compare prices** - I'll check competitor prices for you  
🛒 **Take your order** - Add items to cart and checkout
💳 **Process payments** - Generate secure Razorpay payment links
📞 **Answer questions** - About products, delivery, company policies

**Our top categories:**
${getAllCategories().map(cat => `• ${cat}`).join('\n')}

What would you like to explore today? You can say things like:
- "Show me all products"
- "I'm looking for headphones"
- "Compare prices for wireless charger"
- "Add premium headphones to cart"`
    };
  }

  // Handle cart operations
  if (lowerMessage.includes('cart') || lowerMessage.includes('add to cart')) {
    if (lowerMessage.includes('show cart') || lowerMessage.includes('view cart')) {
      if (state.cart.length === 0) {
        return { message: '🛒 Your cart is empty. Would you like to browse our products?' };
      }
      
      const cartItems = state.cart.map(item => {
        const product = getProductById(item.productId);
        return `• ${product.name} - Qty: ${item.quantity} - ${formatCurrency(product.price * item.quantity)}`;
      }).join('\n');
      
      const totals = calculateOrderTotal(state.cart);
      
      return {
        message: `🛒 **Your Cart:**\n\n${cartItems}\n\n**Summary:**\nSubtotal: ${formatCurrency(totals.subtotal)}\nTax: ${formatCurrency(totals.tax)}\nShipping: ${formatCurrency(totals.shipping)}\n**Total: ${formatCurrency(totals.total)}**\n\nReady to checkout? Just say "checkout" or "I want to pay"`
      };
    }

    // Add to cart
    const productId = extractProductId(message);
    const quantity = extractQuantity(message);
    
    if (productId) {
      const product = getProductById(productId);
      if (product) {
        // Check if item already in cart
        const existingItem = state.cart.find(item => item.productId === productId);
        if (existingItem) {
          existingItem.quantity += quantity;
        } else {
          state.cart.push({ productId, quantity });
        }
        
        const totals = calculateOrderTotal(state.cart);
        return {
          message: `✅ Added ${quantity}x **${product.name}** to your cart!\n\n🛒 Cart Total: ${formatCurrency(totals.total)}\n\nWould you like to:\n• Continue shopping\n• View cart\n• Proceed to checkout`
        };
      }
    }
    
    // If no specific product ID found, ask for clarification
    if (state.lastProducts.length > 0) {
      const productList = state.lastProducts.map((p, i) => `${i + 1}. ${p.name} (${p.id})`).join('\n');
      return {
        message: `Which product would you like to add to cart? Please specify the product ID or number:\n\n${productList}`
      };
    }
    
    return { message: 'Which product would you like to add to cart? Please search for a product first or specify the product ID.' };
  }

  // Handle checkout
  if (lowerMessage.includes('checkout') || lowerMessage.includes('pay') || lowerMessage.includes('buy now')) {
    if (state.cart.length === 0) {
      return { message: '🛒 Your cart is empty. Please add some products first!' };
    }

    if (!state.customerInfo) {
      state.currentStep = 'collecting_info';
      return {
        message: `🛒 **Ready to checkout!**\n\nTo complete your order, I need some information:\n\n📝 Please provide:\n• Your full name\n• Email address\n• Phone number\n• Shipping address\n\nYou can provide all details in one message like:\n"My name is John Doe, email john@example.com, phone +1234567890, address 123 Main St, City, State 12345"`
      };
    }

    // Create order and payment link
    const orderId = generateOrderId();
    const totals = calculateOrderTotal(state.cart);
    
    // Mock payment link creation
    const paymentId = `pay_${Date.now().toString(36)}`;
    const paymentLink = `https://rzp.io/i/${paymentId}`;
    
    return {
      message: `✅ **Order Created Successfully!**\n\nOrder ID: **${orderId}**\nTotal Amount: **${formatCurrency(totals.total)}**\n\n💳 **Payment Link:** ${paymentLink}\n\n*Click the link above to complete your payment securely through Razorpay*\n\nYour order will be processed once payment is confirmed. You'll receive tracking information via email.\n\n📞 Need help? Contact us at ${companyInfo.phone}`,
      orderId,
      paymentLink,
      amount: totals.total
    };
  }

  // Collect customer information
  if (state.currentStep === 'collecting_info') {
    // Simple extraction of customer info (in production, use more sophisticated parsing)
    const emailMatch = message.match(/[\w.-]+@[\w.-]+\.\w+/);
    const phoneMatch = message.match(/[\+]?[\d\s\-\(\)]{10,}/);
    const nameMatch = message.match(/name is ([^,]+)/i) || message.match(/i'm ([^,]+)/i);
    
    if (emailMatch && (nameMatch || lowerMessage.includes('name'))) {
      state.customerInfo = {
        name: nameMatch ? nameMatch[1].trim() : 'Customer',
        email: emailMatch[0],
        phone: phoneMatch ? phoneMatch[0].replace(/\s/g, '') : '',
        address: message.includes('address') ? message.split('address')[1]?.trim() : ''
      };
      
      state.currentStep = 'checkout_ready';
      return {
        message: `✅ **Information Collected!**\n\nName: ${state.customerInfo.name}\nEmail: ${state.customerInfo.email}\nPhone: ${state.customerInfo.phone}\n\n🛒 Ready to complete your order? Say "checkout" to proceed with payment.`
      };
    }
    
    return {
      message: `I need a bit more information. Please provide:\n• Your full name\n• Email address\n• Phone number (optional)\n\nExample: "My name is John Doe, email john@example.com, phone +1234567890"`
    };
  }

  // Price comparison
  if (lowerMessage.includes('compare price') || lowerMessage.includes('price comparison')) {
    const productId = extractProductId(message);
    let product = null;
    
    if (productId) {
      product = getProductById(productId);
    } else if (state.lastProducts.length > 0) {
      product = state.lastProducts[0]; // Use first product from last search
    }
    
    if (product) {
      const comparison = mockPriceComparison(product.name, product.price);
      const formattedComparison = formatPriceComparison(comparison, product.price);
      
      return { message: formattedComparison };
    }
    
    return { message: 'Which product would you like me to compare prices for? Please search for a product first or specify the product ID.' };
  }

  // Product search
  if (containsProductKeywords(lowerMessage) || lowerMessage.includes('show') || lowerMessage.includes('find')) {
    let searchQuery = '';
    
    // Extract search terms
    if (lowerMessage.includes('show me')) {
      searchQuery = lowerMessage.replace('show me', '').trim();
    } else if (lowerMessage.includes('looking for')) {
      searchQuery = lowerMessage.split('looking for')[1]?.trim() || '';
    } else if (lowerMessage.includes('find')) {
      searchQuery = lowerMessage.replace('find', '').trim();
    } else {
      searchQuery = lowerMessage;
    }
    
    // Handle "all products" or "catalogue"
    if (lowerMessage.includes('all products') || lowerMessage.includes('catalogue') || lowerMessage.includes('catalog')) {
      searchQuery = '';
    }
    
    const results = searchProducts(searchQuery);
    state.lastProducts = results;
    
    if (results.length === 0) {
      return {
        message: `😔 Sorry, I couldn't find any products matching "${searchQuery}". \n\nTry searching for:\n${getAllCategories().map(cat => `• ${cat}`).join('\n')}\n\nOr browse all products by saying "show me all products"`
      };
    }
    
    const productList = results.slice(0, 5).map(product => {
      const formatted = formatProductForChat(product);
      return `🏷️ **${formatted.name}** (${formatted.id})\n💰 ${formatted.price}${formatted.originalPrice ? ` ~~${formatted.originalPrice}~~` : ''}\n⭐ ${formatted.rating}/5 (${formatted.reviews} reviews)\n📝 ${formatted.description}\n${formatted.inStock ? '✅ In Stock' : '❌ Out of Stock'}`;
    }).join('\n\n');
    
    const additionalCount = results.length > 5 ? `\n\n*... and ${results.length - 5} more products*` : '';
    
    return {
      message: `🔍 Found ${results.length} product${results.length > 1 ? 's' : ''} for "${searchQuery}":\n\n${productList}${additionalCount}\n\nTo add any product to cart, say: "Add [product ID] to cart"\nFor price comparison, say: "Compare prices for [product ID]"\nFor more details, ask about a specific product!`
    };
  }

  // Company and policy information
  if (lowerMessage.includes('company') || lowerMessage.includes('about') || lowerMessage.includes('contact')) {
    return {
      message: `ℹ️ **About ${companyInfo.name}**\n\n${companyInfo.description}\n\n📍 **Address:** ${companyInfo.address}\n📞 **Phone:** ${companyInfo.phone}\n📧 **Email:** ${companyInfo.email}\n🌐 **Website:** ${companyInfo.website}\n\n🕒 **Working Hours:** ${companyInfo.workingHours}\n💬 **Support:** ${companyInfo.supportHours}`
    };
  }

  if (lowerMessage.includes('shipping') || lowerMessage.includes('delivery')) {
    const shipping = companyInfo.policies.shipping;
    return {
      message: `🚚 **Shipping Information:**\n\n• **Free shipping** on orders over ${formatCurrency(shipping.freeShippingThreshold)}\n• **Standard delivery:** ${shipping.standardDelivery}\n• **Express delivery:** ${shipping.expressDelivery}\n• **International shipping:** ${shipping.internationalShipping}\n\nNeed help with an existing order? Contact us at ${companyInfo.phone}`
    };
  }

  if (lowerMessage.includes('return') || lowerMessage.includes('refund')) {
    const returns = companyInfo.policies.returns;
    return {
      message: `↩️ **Return Policy:**\n\n• **Return window:** ${returns.returnWindow}\n• **Condition:** ${returns.condition}\n• **Process:** ${returns.process}\n\nTo initiate a return, contact our support team at ${companyInfo.email}`
    };
  }

  if (lowerMessage.includes('warranty')) {
    const warranty = companyInfo.policies.warranty;
    return {
      message: `🛡️ **Warranty Information:**\n\n• **Electronics:** ${warranty.electronics}\n• **Accessories:** ${warranty.accessories}\n• **Extended warranty:** ${warranty.extendedWarranty}\n\nWarranty claims can be processed through our support team.`
    };
  }

  if (lowerMessage.includes('payment') || lowerMessage.includes('pay')) {
    return {
      message: `💳 **Payment Methods:**\n\nWe accept secure payments through **Razorpay**:\n• Credit & Debit Cards\n• UPI (Google Pay, PhonePe, Paytm)\n• Net Banking\n• Digital Wallets\n\n🔒 All payments are encrypted and secure. We don't store your payment information.\n\nReady to make a purchase? Add items to your cart and proceed to checkout!`
    };
  }

  // FAQ responses
  const faqResponse = companyInfo.faq.find(faq => 
    lowerMessage.includes(faq.question.toLowerCase().split(' ')[0]) ||
    faq.question.toLowerCase().includes(lowerMessage.split(' ')[0])
  );
  
  if (faqResponse) {
    return {
      message: `❓ **${faqResponse.question}**\n\n${faqResponse.answer}`
    };
  }

  // Default response
  return {
    message: `I'm here to help! I can assist you with:\n\n🛍️ **Shopping:**\n• "Show me all products"\n• "I'm looking for headphones"\n• "Add product to cart"\n\n💰 **Pricing:**\n• "Compare prices for [product]"\n\n🛒 **Orders:**\n• "View my cart"\n• "Checkout"\n\nℹ️ **Information:**\n• "Shipping policy"\n• "Return policy"\n• "Contact information"\n\nWhat would you like to know about?`
  };
};

export async function POST(request) {
  try {
    const body = await request.json();
    const { message, sessionId = 'default' } = body;

    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    // Generate chatbot response
    const response = await generateChatbotResponse(message, sessionId);
    
    // Add to conversation context
    const state = getConversationState(sessionId);
    state.context.push({ 
      type: 'assistant', 
      message: response.message, 
      timestamp: Date.now() 
    });

    return NextResponse.json({
      success: true,
      response: response.message,
      sessionId,
      cartCount: state.cart.reduce((sum, item) => sum + item.quantity, 0),
      ...(response.orderId && { orderId: response.orderId }),
      ...(response.paymentLink && { paymentLink: response.paymentLink }),
      ...(response.amount && { amount: response.amount })
    });

  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Failed to process message', details: error.message },
      { status: 500 }
    );
  }
}

// Get conversation history
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('sessionId') || 'default';

    const state = getConversationState(sessionId);

    return NextResponse.json({
      success: true,
      sessionId,
      context: state.context,
      cart: state.cart,
      cartCount: state.cart.reduce((sum, item) => sum + item.quantity, 0),
      currentStep: state.currentStep
    });

  } catch (error) {
    console.error('Chat GET API error:', error);
    return NextResponse.json(
      { error: 'Failed to get conversation', details: error.message },
      { status: 500 }
    );
  }
}