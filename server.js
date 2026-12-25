const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');
require('dotenv').config();

const { initializeDatabase, getDb } = require('./db-schema');
const { generateToken, authenticateToken, optionalAuthToken } = require('./auth-middleware');
const { initializeScheduler, getLastScrapeStatus, runScraper } = require('./scheduler');

const app = express();
const PORT = process.env.PORT || 9000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(__dirname));

// Serve index.html for root
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/index.html');
});

// Email configuration
const emailTransporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// AI Chat endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || message.trim().length === 0) {
      return res.json({ response: 'Please ask me something!' });
    }

    // Get all products for context
    const db = getDb();
    const products = db.prepare('SELECT * FROM products LIMIT 10').all();

    const productContext = products.map(p => `${p.name} ($${p.price_regular})`).join(', ');

    // Simple AI response without external API (using mock intelligence)
    const response = generateAIResponse(message, productContext);

    res.json({ response });
  } catch (error) {
    console.error('Chat error:', error);
    res.json({ response: 'Sorry, I encountered an error. Please try again.' });
  }
});

function generateAIResponse(userMessage, productContext) {
  const lowerMessage = userMessage.toLowerCase();

  // Price objections - OVERCOME & CLOSE
  if (lowerMessage.includes('price') || lowerMessage.includes('cost')) {
    return 'BLINGFLEX Slim is $29.99 (usually $34.99 - 14% off). That\'s $0.42/serving for organic cold-milled nutrition. Subscribe & Save cuts it to $23.99/month. Literally pays for itself in results. Ready to order?';
  }

  // Benefits - SELL THE RESULTS
  if (lowerMessage.includes('ingredient') || lowerMessage.includes('what') || lowerMessage.includes('contain')) {
    return '100% organic cold-milled: flax, hemp, pumpkin, chia. 8g protein/serving. ZERO grit. Mixes in 30 seconds. Customers see visible results (muscle, weight loss, energy) in 2-4 weeks. This is what 2,500+ 5-star reviews are built on. Get started today?';
  }

  // Remove barriers
  if (lowerMessage.includes('shipping') || lowerMessage.includes('ship') || lowerMessage.includes('delivery')) {
    return 'FREE shipping on orders over $50 - ships TODAY. 30-day money-back guarantee = zero risk. Your only decision: Slim ($29.99) or Bodybuilder ($45.99). Which fits your goals?';
  }

  // Quality proof
  if (lowerMessage.includes('taste') || lowerMessage.includes('flavor') || lowerMessage.includes('quality')) {
    return 'BLINGFLEX is smooth, clean, tastes nothing like cardboard. 4.8/5 stars from 2,500+ verified buyers. Mixes into smoothies, yogurt, pancakes perfectly. Try it risk-free - money back in 30 days if you hate it.';
  }

  // Conversion
  if (lowerMessage.includes('subscribe') || lowerMessage.includes('save') || lowerMessage.includes('discount')) {
    return 'Subscribe & Save = 20% off Slim ($23.99/mo) or 25% off Bodybuilder ($34.49/mo). That\'s $240-$414/YEAR in savings. Cancel anytime. This is the smart buyer move. Subscribe now?';
  }

  if (lowerMessage.includes('protein')) {
    return '8g plant-based protein per 2 tbsp. Builds muscle. Keeps you full. Boosts energy. Customers see visible results in 3-4 weeks. That\'s why we have 2,500+ rave reviews. Ready to join them?';
  }

  if (lowerMessage.includes('review') || lowerMessage.includes('rating') || lowerMessage.includes('proof')) {
    return '4.8/5 stars, 2,500+ verified reviews. These are real people seeing real changes. See it yourself - 30-day guarantee = zero risk. Order now?';
  }

  if (lowerMessage.includes('guarantee') || lowerMessage.includes('refund') || lowerMessage.includes('risk')) {
    return '30-day 100% money-back guarantee. If BLINGFLEX doesn\'t blow you away, full refund, no questions. Zero risk, all reward. Ready to order?';
  }

  // Urgency
  if (lowerMessage.includes('maybe') || lowerMessage.includes('think') || lowerMessage.includes('later')) {
    return 'Smart to research. But results take time. Athletes who ordered 30 days ago are seeing changes. Best time to start was 30 days ago. Second best is NOW. Add to Cart - your 30-day guarantee covers you.';
  }

  // Greeting
  if (lowerMessage.includes('hi') || lowerMessage.includes('hello') || lowerMessage.includes('hey')) {
    return 'Hey! 👋 BLINGFLEX is the only cold-milled seed meal athletes actually enjoy. 8g protein. Zero grit. 4.8/5 stars. 30-day guarantee. What question gets you ordered today?';
  }

  // Default - QUALIFY
  return 'Real talk: are you building muscle, losing weight, or boosting nutrition? That helps me recommend YOUR ideal BLINGFLEX edition. Everything comes with 30-day guarantee.';
}

// ============ AUTH ENDPOINTS ============

// Signup
app.post('/api/auth/signup', (req, res) => {
  const { email, password, name } = req.body;

  if (!email || !password || !name) {
    return res.status(400).json({ error: 'Email, password, and name required' });
  }

  const userId = uuidv4();
  const passwordHash = bcrypt.hashSync(password, 10);

  const db = getDb();
  db.run(
    'INSERT INTO users (id, email, password_hash, name) VALUES (?, ?, ?, ?)',
    [userId, email, passwordHash, name],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          return res.status(400).json({ error: 'Email already registered' });
        }
        return res.status(500).json({ error: 'Database error' });
      }

      const token = generateToken(userId, email);
      res.status(201).json({
        userId,
        email,
        name,
        token
      });
    }
  );
});

// Login
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  const db = getDb();
  db.get(
    'SELECT * FROM users WHERE email = ?',
    [email],
    (err, user) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (!user || !bcrypt.compareSync(password, user.password_hash)) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }

      const token = generateToken(user.id, user.email);
      res.json({
        userId: user.id,
        email: user.email,
        name: user.name,
        token
      });
    }
  );
});

// Get user profile
app.get('/api/user/profile', authenticateToken, (req, res) => {
  const db = getDb();
  db.get(
    'SELECT id, email, name, created_at FROM users WHERE id = ?',
    [req.user.userId],
    (err, user) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json(user);
    }
  );
});

// Update user profile
app.put('/api/user/profile', authenticateToken, (req, res) => {
  const { name } = req.body;
  const db = getDb();

  db.run(
    'UPDATE users SET name = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    [name, req.user.userId],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      res.json({ success: true });
    }
  );
});

// ============ PRODUCT ENDPOINTS ============

// Get all products with pagination
app.get('/api/products', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = 20;
  const offset = (page - 1) * limit;
  const category = req.query.category;
  const sortBy = req.query.sort || 'created_at';

  let query = 'SELECT * FROM products';
  let params = [];

  if (category) {
    query += ' WHERE category_id = ?';
    params.push(category);
  }

  query += ` ORDER BY ${sanitizeSortBy(sortBy)} DESC LIMIT ${limit} OFFSET ${offset}`;

  const db = getDb();
  db.all(query, params, (err, products) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    res.json({
      products,
      page,
      limit
    });
  });
});

// Search products
app.get('/api/products/search', (req, res) => {
  const { q, category, minPrice, maxPrice } = req.query;

  let query = 'SELECT * FROM products WHERE 1=1';
  let params = [];

  if (q) {
    query += ' AND (name LIKE ? OR description LIKE ?)';
    params.push(`%${q}%`, `%${q}%`);
  }

  if (category) {
    query += ' AND category_id = ?';
    params.push(category);
  }

  if (minPrice) {
    query += ' AND price_regular >= ?';
    params.push(parseFloat(minPrice));
  }

  if (maxPrice) {
    query += ' AND price_regular <= ?';
    params.push(parseFloat(maxPrice));
  }

  query += ' ORDER BY created_at DESC';

  const db = getDb();
  db.all(query, params, (err, products) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    res.json({ products });
  });
});

// Get single product
app.get('/api/products/:id', (req, res) => {
  const db = getDb();
  db.get(
    'SELECT * FROM products WHERE id = ?',
    [req.params.id],
    (err, product) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }

      // Get reviews
      db.all(
        'SELECT id, rating, text, customer_name, helpful_count, created_at FROM reviews WHERE product_id = ? AND status = ? ORDER BY created_at DESC',
        [req.params.id, 'approved'],
        (err, reviews) => {
          product.reviews = reviews || [];
          res.json(product);
        }
      );
    }
  );
});

// ============ CART ENDPOINTS ============

// Initialize cart
app.post('/api/cart/init', (req, res) => {
  const sessionId = uuidv4();
  const db = getDb();

  db.run(
    'INSERT INTO carts (session_id, items) VALUES (?, ?)',
    [sessionId, JSON.stringify([])],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      res.json({ sessionId });
    }
  );
});

// Get cart
app.get('/api/cart/:sessionId', (req, res) => {
  const db = getDb();
  db.get(
    'SELECT * FROM carts WHERE session_id = ?',
    [req.params.sessionId],
    (err, cart) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (!cart) {
        return res.status(404).json({ error: 'Cart not found' });
      }

      const items = JSON.parse(cart.items || '[]');
      res.json({ sessionId: cart.session_id, items });
    }
  );
});

// Add to cart
app.post('/api/cart/:sessionId/add', (req, res) => {
  const { productId, quantity, isSubscription } = req.body;
  const { sessionId } = req.params;
  const db = getDb();

  // First, ensure cart exists
  db.get(
    'SELECT * FROM carts WHERE session_id = ?',
    [sessionId],
    (err, cart) => {
      if (err) return res.status(500).json({ error: 'Database error' });

      // If cart doesn't exist, create it
      if (!cart) {
        db.run(
          'INSERT INTO carts (session_id, items) VALUES (?, ?)',
          [sessionId, JSON.stringify([])],
          (err) => {
            if (err) return res.status(500).json({ error: 'Database error' });
            // Now add the item to the new cart
            addItemToCart();
          }
        );
      } else {
        // Cart exists, add the item
        addItemToCart();
      }
    }
  );

  function addItemToCart() {
    db.get(
      'SELECT * FROM carts WHERE session_id = ?',
      [sessionId],
      (err, cart) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        if (!cart) return res.status(404).json({ error: 'Cart not found' });

        let items = JSON.parse(cart.items || '[]');
        const existingItem = items.find(i => i.productId === productId);

        if (existingItem) {
          existingItem.quantity += quantity;
        } else {
          items.push({ productId, quantity, isSubscription: !!isSubscription });
        }

        db.run(
          'UPDATE carts SET items = ?, updated_at = CURRENT_TIMESTAMP WHERE session_id = ?',
          [JSON.stringify(items), sessionId],
          (err) => {
            if (err) return res.status(500).json({ error: 'Database error' });
            res.json({ items });
          }
        );
      }
    );
  }
});

// Remove from cart
app.post('/api/cart/:sessionId/remove', (req, res) => {
  const { productId } = req.body;
  const db = getDb();

  db.get(
    'SELECT * FROM carts WHERE session_id = ?',
    [req.params.sessionId],
    (err, cart) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (!cart) {
        return res.status(404).json({ error: 'Cart not found' });
      }

      let items = JSON.parse(cart.items || '[]');
      items = items.filter(i => i.productId !== productId);

      db.run(
        'UPDATE carts SET items = ?, updated_at = CURRENT_TIMESTAMP WHERE session_id = ?',
        [JSON.stringify(items), req.params.sessionId],
        function(err) {
          if (err) {
            return res.status(500).json({ error: 'Database error' });
          }

          res.json({ items });
        }
      );
    }
  );
});

// ============ CHECKOUT & ORDERS ============

// Create order
app.post('/api/checkout', optionalAuthToken, (req, res) => {
  const { sessionId, customerEmail, customerName, shippingAddress, items, total } = req.body;

  if (!items || items.length === 0) {
    return res.status(400).json({ error: 'No items in order' });
  }

  const orderId = uuidv4();
  const db = getDb();

  db.run(
    'INSERT INTO orders (id, user_id, customer_email, customer_name, shipping_address, total, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [orderId, req.user?.userId || null, customerEmail, customerName, JSON.stringify(shippingAddress), total, 'pending'],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      let insertedCount = 0;
      items.forEach(item => {
        db.run(
          'INSERT INTO order_items (id, order_id, product_id, quantity, price_at_time) VALUES (?, ?, ?, ?, ?)',
          [uuidv4(), orderId, item.productId, item.quantity, item.price],
          (err) => {
            insertedCount++;
            if (insertedCount === items.length) {
              sendOrderEmail(customerEmail, customerName, orderId, total);

              if (sessionId) {
                db.run(
                  'UPDATE carts SET items = ? WHERE session_id = ?',
                  [JSON.stringify([]), sessionId]
                );
              }

              res.status(201).json({
                orderId,
                status: 'pending',
                total
              });
            }
          }
        );
      });
    }
  );
});

// Get user orders
app.get('/api/orders', authenticateToken, (req, res) => {
  const db = getDb();
  db.all(
    'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
    [req.user.userId],
    (err, orders) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      res.json({ orders });
    }
  );
});

// Get order details
app.get('/api/orders/:orderId', authenticateToken, (req, res) => {
  const db = getDb();
  db.get(
    'SELECT * FROM orders WHERE id = ? AND user_id = ?',
    [req.params.orderId, req.user.userId],
    (err, order) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }

      db.all(
        'SELECT oi.*, p.name, p.image_url FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?',
        [req.params.orderId],
        (err, items) => {
          order.items = items || [];
          res.json(order);
        }
      );
    }
  );
});

// ============ REVIEWS ============

// Get reviews
app.get('/api/reviews', (req, res) => {
  const productId = req.query.productId;
  const db = getDb();

  let query = 'SELECT * FROM reviews WHERE status = ?';
  let params = ['approved'];

  if (productId) {
    query += ' AND product_id = ?';
    params.push(productId);
  }

  query += ' ORDER BY created_at DESC';

  db.all(query, params, (err, reviews) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    res.json({ reviews });
  });
});

// Submit review
app.post('/api/reviews', optionalAuthToken, (req, res) => {
  const { productId, rating, text, customerName, customerEmail } = req.body;

  if (!productId || !rating || !customerEmail) {
    return res.status(400).json({ error: 'Product ID, rating, and email required' });
  }

  const reviewId = uuidv4();
  const db = getDb();

  db.run(
    'INSERT INTO reviews (id, product_id, user_id, rating, text, customer_name, customer_email, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [reviewId, productId, req.user?.userId || null, rating, text, customerName, customerEmail, 'pending'],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      res.status(201).json({ reviewId, status: 'pending' });
    }
  );
});

// ============ AI FEATURES (Smart Mock Mode - No API Key Needed) ============

// AI Search with smart keyword matching
app.post('/api/search/ai', (req, res) => {
  const { query } = req.body;
  if (!query) return res.status(400).json({ error: 'Query required' });

  const db = getDb();
  db.all('SELECT id, name, description, category_id, price_regular, rating_avg FROM products ORDER BY rating_avg DESC', [], (err, products) => {
    if (err) return res.status(500).json({ error: 'Database error' });

    const lowerQuery = query.toLowerCase();
    let targetCategory = null;
    let reasoning = '';

    if (lowerQuery.match(/weight.?loss|lose|slim|diet/)) {
      targetCategory = 'slim-body';
      reasoning = `Perfect! I found products that are ideal for weight loss goals. These are all high-protein, low-calorie options that help you feel full longer while keeping calories in check. The bars are especially great for on-the-go snacking without derailing your progress.`;
    } else if (lowerQuery.match(/muscle|gain|build|strength|mass/)) {
      targetCategory = 'bodybuilder';
      reasoning = `Great! These products are specifically designed for muscle building and strength gains. They're packed with protein, creatine, and other performance-boosting ingredients to support your training and recovery. Perfect for post-workout nutrition.`;
    } else {
      reasoning = `Here are some excellent options matched to your needs. Each product is chosen for quality, taste, and results. Check the ratings and descriptions to find your perfect fit!`;
    }

    let results = products.filter(p =>
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.description.toLowerCase().includes(query.toLowerCase()) ||
      (targetCategory && p.category_id === targetCategory)
    ).slice(0, 3);

    if (results.length === 0) results = products.slice(0, 3);
    res.json({ query, results, reasoning });
  });
});

// Smart Recommendation Engine
app.post('/api/recommend', (req, res) => {
  const { goal, budget, experience, dietary } = req.body;
  if (!goal || !budget || !experience) return res.status(400).json({ error: 'Goal, budget, and experience level required' });

  const db = getDb();
  db.all('SELECT id, name, description, category_id, price_regular, rating_avg FROM products ORDER BY rating_avg DESC', [], (err, products) => {
    if (err) return res.status(500).json({ error: 'Database error' });

    let filtered = products;
    const lowerGoal = goal.toLowerCase();

    if (lowerGoal.includes('weight') && lowerGoal.includes('loss')) {
      filtered = products.filter(p => p.category_id === 'slim-body');
    } else if (lowerGoal.match(/muscle|build|strength|gain/)) {
      filtered = products.filter(p => p.category_id === 'bodybuilder');
    }

    filtered = filtered.filter(p => p.price_regular <= parseInt(budget));
    if (filtered.length === 0) filtered = products.filter(p => p.price_regular <= parseInt(budget));
    if (filtered.length === 0) filtered = products;

    const recommendations = filtered.slice(0, 3).map((p, idx) => ({
      ...p,
      reason: idx === 0 ? `Perfect match for ${goal}. Highest-rated with ${p.rating_avg}/5 stars from ${p.rating_count} customers.`
              : `Excellent choice at $${p.price_regular} with strong ${p.rating_avg}/5 rating`,
      expectedBenefit: lowerGoal.includes('weight') && lowerGoal.includes('loss')
        ? 'Expect to see results in 4-6 weeks with consistent use and proper nutrition'
        : 'Visible muscle improvements and strength gains within 8-12 weeks of training'
    }));

    res.json({ recommendations });
  });
});

// Product Intelligence
app.get('/api/product-intelligence/:id', (req, res) => {
  const db = getDb();
  db.get('SELECT * FROM products WHERE id = ?', [req.params.id], (err, product) => {
    if (err || !product) return res.status(404).json({ error: 'Product not found' });

    const intelligence = {
      whoIsThis: product.category_id === 'bodybuilder'
        ? 'Serious athletes and strength trainers looking for maximum muscle growth and performance'
        : product.category_id === 'slim-body'
        ? 'People focused on weight loss and maintaining a lean, fit physique'
        : 'Anyone looking to improve their overall health, energy, and wellness',
      expectedResults: product.category_id === 'bodybuilder'
        ? 'Noticeable muscle gains and strength improvements within 8-12 weeks of consistent training'
        : product.category_id === 'slim-body'
        ? 'Healthy sustainable weight loss of 1-2 lbs per week with proper diet and exercise'
        : 'Improved energy levels and health benefits within 2-4 weeks',
      competitiveSummary: `${product.name} stands out with an impressive ${product.rating_avg}/5 rating from ${product.rating_count} verified customers. Known for high-quality ingredients and proven results.`,
      idealUse: product.category_id === 'bodybuilder'
        ? 'Mix with milk or add to protein shakes immediately post-workout for maximum recovery'
        : product.category_id === 'slim-body'
        ? 'Take with breakfast or as part of your daily smoothie routine for appetite control'
        : 'Mix into smoothies, oatmeal, or yogurt for a nutritious boost any time of day',
      tips: [
        'Best served cold with 8-12 oz of liquid for optimal taste',
        'Store in a cool, dry place for maximum freshness and shelf life',
        'Combine with regular exercise and balanced nutrition for optimal results'
      ]
    };

    res.json({ product, intelligence });
  });
});

// ============ ADMIN ENDPOINTS ============

// Get all orders (admin)
app.get('/api/admin/orders', (req, res) => {
  const adminKey = req.query.adminKey || req.headers['x-admin-key'];

  if (adminKey !== process.env.ADMIN_KEY) {
    return res.status(403).json({ error: 'Invalid admin key' });
  }

  const db = getDb();
  db.all(
    'SELECT * FROM orders ORDER BY created_at DESC',
    (err, orders) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      res.json({ orders });
    }
  );
});

// ============ HELPER FUNCTIONS ============

function sanitizeSortBy(sortBy) {
  const allowed = ['created_at', 'price_regular', 'rating_avg', 'name'];
  return allowed.includes(sortBy) ? sortBy : 'created_at';
}

function sendOrderEmail(email, name, orderId, total) {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: `Order Confirmation #${orderId} - BLINGFLEX`,
    html: `
      <h2>Thank you for your order, ${name}!</h2>
      <p>Order ID: ${orderId}</p>
      <p>Total: $${total.toFixed(2)}</p>
      <p>Your order has been received and is being processed.</p>
      <p>Thank you for shopping at BLINGFLEX!</p>
    `
  };

  emailTransporter.sendMail(mailOptions, (err, info) => {
    if (err) {
      console.error('Email error:', err);
    } else {
      console.log('Email sent:', info.response);
    }
  });
}

// ============ PRICE SCRAPER ENDPOINTS ============

// Get last scraper status
app.get('/api/admin/scraper/status', (req, res) => {
  const status = getLastScrapeStatus();
  res.json(status);
});

// Manually trigger scraper (admin only - optional key check)
app.post('/api/admin/scraper/run', (req, res) => {
  const adminKey = req.headers['x-admin-key'];
  if (adminKey !== process.env.ADMIN_KEY) {
    return res.status(403).json({ error: 'Unauthorized' });
  }

  res.json({ message: 'Scraper started in background', timestamp: new Date().toISOString() });
  runScraper();
});

// ============ START SERVER ============

initializeDatabase().then(() => {
  // Initialize scheduler for periodic price updates
  initializeScheduler();

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`✅ BLINGFLEX server running on port ${PORT}`);
    console.log(`✨ AI Features: Running in Smart Mock Mode (No API Key Required)`);
    console.log(`🤖 Price Scraper: Initialized and scheduled for daily runs`);
  });
}).catch(err => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});

module.exports = app;
