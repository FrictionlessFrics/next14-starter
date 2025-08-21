import axios from 'axios';
import * as cheerio from 'cheerio';
import { competitorSites } from '../data/products.js';

// Simple scraper using axios and cheerio (for basic scraping)
export const scrapePrice = async (productName, siteName) => {
  try {
    const site = competitorSites.find(s => s.name.toLowerCase() === siteName.toLowerCase());
    if (!site) {
      throw new Error(`Site ${siteName} not configured`);
    }

    const searchUrl = site.searchUrl + encodeURIComponent(productName);
    
    // Use a user agent to avoid being blocked
    const response = await axios.get(searchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      },
      timeout: 10000
    });

    const $ = cheerio.load(response.data);
    
    // Extract price and title from the first result
    const firstResult = $(site.titleSelector).first();
    const title = firstResult.text().trim();
    
    const priceElement = $(site.priceSelector).first();
    let price = priceElement.text().trim();
    
    // Clean up price string
    price = price.replace(/[^\d.,]/g, '');
    const numericPrice = parseFloat(price.replace(',', ''));
    
    if (title && !isNaN(numericPrice)) {
      return {
        site: siteName,
        title: title.substring(0, 100), // Limit title length
        price: numericPrice,
        url: searchUrl,
        found: true
      };
    }
    
    return {
      site: siteName,
      found: false,
      error: 'No valid price found'
    };

  } catch (error) {
    console.error(`Scraping error for ${siteName}:`, error.message);
    return {
      site: siteName,
      found: false,
      error: error.message
    };
  }
};

// Compare prices across multiple sites
export const comparePrices = async (productName) => {
  console.log(`Comparing prices for: ${productName}`);
  
  const promises = competitorSites.map(site => 
    scrapePrice(productName, site.name)
  );
  
  try {
    const results = await Promise.allSettled(promises);
    
    const priceComparison = results.map(result => {
      if (result.status === 'fulfilled') {
        return result.value;
      } else {
        return {
          site: 'Unknown',
          found: false,
          error: result.reason?.message || 'Unknown error'
        };
      }
    });
    
    // Filter successful results and sort by price
    const validResults = priceComparison
      .filter(result => result.found && result.price)
      .sort((a, b) => a.price - b.price);
    
    return {
      success: true,
      productName,
      results: priceComparison,
      validResults,
      lowestPrice: validResults.length > 0 ? validResults[0] : null,
      timestamp: new Date().toISOString()
    };
    
  } catch (error) {
    console.error('Price comparison error:', error);
    return {
      success: false,
      productName,
      error: error.message,
      results: [],
      validResults: [],
      timestamp: new Date().toISOString()
    };
  }
};

// Mock price comparison for demo (when real scraping might be blocked)
export const mockPriceComparison = (productName, ourPrice) => {
  const mockResults = [
    {
      site: 'Amazon',
      title: `${productName} - Similar Product`,
      price: ourPrice * 1.1, // 10% higher
      url: 'https://amazon.com/search',
      found: true
    },
    {
      site: 'Best Buy',
      title: `${productName} - Comparable Item`,
      price: ourPrice * 0.95, // 5% lower
      url: 'https://bestbuy.com/search',
      found: true
    },
    {
      site: 'Walmart',
      title: `${productName} - Similar Model`,
      price: ourPrice * 1.05, // 5% higher
      url: 'https://walmart.com/search',
      found: true
    }
  ];
  
  return {
    success: true,
    productName,
    results: mockResults,
    validResults: mockResults,
    lowestPrice: mockResults.sort((a, b) => a.price - b.price)[0],
    timestamp: new Date().toISOString(),
    mock: true
  };
};

// Format price comparison for chat display
export const formatPriceComparison = (comparison, ourPrice) => {
  if (!comparison.success) {
    return `❌ Unable to compare prices: ${comparison.error || 'Unknown error'}`;
  }
  
  const { validResults, lowestPrice } = comparison;
  
  if (validResults.length === 0) {
    return `📊 Price comparison for "${comparison.productName}": No competitor prices found. Our price appears competitive!`;
  }
  
  let message = `📊 **Price Comparison for "${comparison.productName}"**\n\n`;
  message += `🏷️ **Our Price: $${ourPrice.toFixed(2)}**\n\n`;
  message += `**Competitor Prices:**\n`;
  
  validResults.forEach(result => {
    const indicator = result.price < ourPrice ? '🟢' : result.price > ourPrice ? '🔴' : '🟡';
    message += `${indicator} **${result.site}**: $${result.price.toFixed(2)}\n`;
  });
  
  const ourRank = validResults.filter(r => r.price < ourPrice).length + 1;
  const totalCompetitors = validResults.length + 1;
  
  message += `\n📈 **Analysis:**\n`;
  if (ourPrice <= lowestPrice.price) {
    message += `✅ Great news! We have the lowest price!\n`;
  } else {
    const savings = ourPrice - lowestPrice.price;
    message += `💡 Lowest competitor price: $${lowestPrice.price.toFixed(2)} (${lowestPrice.site})\n`;
    message += `💰 You could save $${savings.toFixed(2)} with the lowest option\n`;
  }
  
  message += `📊 Our price ranks ${ourRank} out of ${totalCompetitors} options`;
  
  if (comparison.mock) {
    message += `\n\n*Note: This is a demo comparison with simulated data*`;
  }
  
  return message;
};