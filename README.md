# TechMart Pro - AI Shopping Assistant

A modern e-commerce chatbot powered by Next.js that provides an intelligent shopping experience with product search, price comparison, order management, and secure payments through Razorpay.

## ✨ Features

- 🤖 **AI-Powered Chatbot** - Natural language shopping assistant
- 🛍️ **Product Catalogue** - Comprehensive product management system
- 🔍 **Smart Search** - Intelligent product search and filtering
- 💰 **Price Comparison** - Real-time competitor price analysis
- 🛒 **Order Management** - Complete cart and order processing
- 💳 **Secure Payments** - Razorpay integration for safe transactions
- 📱 **Responsive Design** - Beautiful UI with Tailwind CSS
- ⚡ **Fast Performance** - Built with Next.js 14 and modern web standards

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. **Clone and install dependencies:**
```bash
git clone <your-repo>
cd techmart-pro
npm install
```

2. **Set up environment variables:**
```bash
cp .env.example .env.local
```

Edit `.env.local` with your configuration:
```env
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_secret
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

3. **Run the development server:**
```bash
npm run dev
```

4. **Open your browser:**
Visit [http://localhost:3000](http://localhost:3000) to see the application.

## 🛠️ Technology Stack

- **Frontend:** Next.js 14, React 18, Tailwind CSS
- **Icons:** Lucide React
- **Payments:** Razorpay
- **Web Scraping:** Cheerio, Axios
- **Styling:** Tailwind CSS with custom animations

## 📁 Project Structure

```
src/
├── app/
│   ├── api/              # API routes
│   │   ├── chat/         # Chatbot conversation handler
│   │   ├── products/     # Product management
│   │   ├── orders/       # Order processing
│   │   ├── payment/      # Payment integration
│   │   └── scrape/       # Price comparison
│   ├── globals.css       # Global styles
│   ├── layout.js         # Root layout
│   └── page.jsx          # Home page
├── components/
│   └── ChatBot.jsx       # Main chatbot component
├── data/
│   └── products.js       # Product catalogue & company info
└── lib/
    ├── utils.js          # Utility functions
    └── scraper.js        # Web scraping utilities
```

## 🤖 Chatbot Capabilities

The AI assistant can help customers with:

### Product Operations
- Browse product catalogue
- Search for specific items
- Get product details and recommendations
- Compare prices across competitors

### Shopping Cart
- Add/remove items from cart
- View cart contents and totals
- Calculate shipping and taxes

### Order Management
- Create and process orders
- Collect customer information
- Generate order confirmations

### Payment Processing
- Create secure Razorpay payment links
- Handle payment callbacks
- Process successful transactions

### Customer Support
- Answer FAQs about policies
- Provide shipping information
- Handle returns and warranty queries
- Share company contact details

## 💬 Example Conversations

**Product Search:**
- "Show me all products"
- "I'm looking for wireless headphones"
- "Find fitness trackers under $200"

**Price Comparison:**
- "Compare prices for premium headphones"
- "Check competitor pricing for p001"

**Shopping:**
- "Add premium headphones to cart"
- "Show my cart"
- "I want to checkout"

**Support:**
- "What's your return policy?"
- "How long does shipping take?"
- "What payment methods do you accept?"

## 🔧 API Endpoints

- `POST /api/chat` - Main chatbot conversation
- `GET /api/products` - Product search and retrieval  
- `POST /api/orders` - Order creation and management
- `POST /api/payment` - Payment link generation
- `POST /api/scrape` - Price comparison

## 🎨 Customization

### Adding Products
Edit `src/data/products.js` to add new products to the catalogue.

### Modifying Company Info
Update company details, policies, and FAQs in `src/data/products.js`.

### Styling
Customize the appearance by editing Tailwind classes in components or adding custom CSS to `globals.css`.

### Competitor Sites
Add new price comparison sources in the `competitorSites` array in `src/data/products.js`.

## 🔐 Security Notes

- All payment processing is handled securely through Razorpay
- Sensitive API keys should be stored in environment variables
- Input validation is implemented for all user interactions
- CORS and rate limiting should be configured for production

## 📦 Deployment

### Vercel (Recommended)
```bash
npm run build
# Deploy to Vercel
```

### Docker
```bash
# Build Docker image
docker build -t techmart-pro .

# Run container
docker run -p 3000:3000 techmart-pro
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 📞 Support

For questions or support:
- Email: support@techmartpro.com
- Phone: +1 (555) 123-4567
- Chat: Use the built-in chatbot assistant!

---

**Built with ❤️ using Next.js and AI technology**