# BLINGFLEX E-Commerce Platform 2.0

**Shopify + Amazon-style full e-commerce platform for BLINGFLEX premium seed nutrition.**

Production ready with:
- ✅ User authentication (JWT)
- ✅ Product catalog with search/filtering
- ✅ Shopping cart (session-based + user sync)
- ✅ Multi-step checkout
- ✅ Order management & history
- ✅ Reviews & ratings
- ✅ Modern responsive UI (EZ Shopper-inspired)
- ✅ Email notifications
- ✅ Admin endpoints

---

## Quick Start

### 1. Install Dependencies

```bash
cd /path/to/blingflex-rebuild
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env` and update:

```bash
cp .env.example .env
```

**Edit `.env`:**
```
PORT=9000
JWT_SECRET=your-secret-key-change-in-production
ADMIN_KEY=your-admin-key-change-in-production
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
API_BASE_URL=http://localhost:9000
```

**For Gmail:**
- Enable 2FA on your Gmail account
- Create an [App Password](https://myaccount.google.com/apppasswords)
- Use the app password in `.env`

### 3. Run Server

```bash
npm start          # Production
npm run dev        # Development (with nodemon)
```

Server starts at `http://localhost:9000`

### 4. Open Frontend

Open `index.html` in a browser:

```bash
open index.html    # Mac
# or navigate to it directly in your browser
```

**Note:** Update `API_BASE` in `index.html` if running on a different port/domain.

---

## API Endpoints

### Authentication
- `POST /api/auth/signup` — Create account
- `POST /api/auth/login` — Log in
- `GET /api/user/profile` — Get profile (requires JWT)
- `PUT /api/user/profile` — Update profile (requires JWT)

### Products
- `GET /api/products` — List products (pagination)
- `GET /api/products/search?q=...` — Search products
- `GET /api/products/:id` — Get product details

### Cart
- `POST /api/cart/init` — Initialize cart session
- `GET /api/cart/:sessionId` — Get cart
- `POST /api/cart/:sessionId/add` — Add item
- `POST /api/cart/:sessionId/remove` — Remove item

### Orders
- `POST /api/checkout` — Create order
- `GET /api/orders` — Get user orders (requires JWT)
- `GET /api/orders/:orderId` — Get order details (requires JWT)

### Reviews
- `GET /api/reviews?productId=...` — Get reviews
- `POST /api/reviews` — Submit review

### Admin
- `GET /api/admin/orders?adminKey=...` — List all orders

---

## Database

SQLite database automatically initializes on server start.

**Tables:**
- `users` — User accounts with password hashes
- `user_addresses` — Shipping addresses
- `products` — Product catalog
- `categories` — Product categories
- `orders` — Customer orders
- `order_items` — Order line items
- `reviews` — Product reviews
- `carts` — Shopping carts (session-based)

---

## Deployment to Production

### 1. Build Assets

```bash
# Frontend is already built (index.html)
# No build step needed
```

### 2. Deploy to Server

**SSH to 18.221.9.110:**

```bash
ssh -i ~/Downloads/LightsailDefaultKey-us-east-2.pem ubuntu@18.221.9.110
```

**Or use scp to copy files:**

```bash
scp -i ~/Downloads/LightsailDefaultKey-us-east-2.pem -r ./blingflex-rebuild ubuntu@18.221.9.110:~/blingflex-rebuild
```

### 3. Install & Run on Server

```bash
cd ~/blingflex-rebuild
npm install
cp .env.example .env
# Edit .env with production values
npm start &  # Run in background
```

### 4. Configure Web Server (Caddy)

Update Caddy config to route to Node.js:

```
blingflex.com {
  reverse_proxy localhost:9000
}
```

Reload Caddy:

```bash
caddy reload
```

### 5. Test

```
curl https://blingflex.com/api/health
# Should return: {"status":"ok"}
```

---

## Features Implemented

### Frontend (index.html)
- ✅ Modern responsive design (mobile-first)
- ✅ Purple accent color (#7C3AED)
- ✅ All 11 pages with smooth navigation
- ✅ User authentication flow
- ✅ Product browsing & search
- ✅ Shopping cart (persistent)
- ✅ Multi-step checkout
- ✅ Order confirmation
- ✅ User account dashboard
- ✅ Order history & tracking
- ✅ Review submission & display

### Backend (server.js)
- ✅ Express.js API server
- ✅ JWT authentication
- ✅ Password hashing (bcryptjs)
- ✅ Email notifications (Nodemailer)
- ✅ Product CRUD operations
- ✅ Cart management
- ✅ Order processing
- ✅ Review system
- ✅ Admin endpoints
- ✅ Error handling
- ✅ CORS enabled

### Database (db-schema.js)
- ✅ SQLite3 with auto-initialization
- ✅ User management
- ✅ Product catalog
- ✅ Order tracking
- ✅ Review storage
- ✅ Shopping carts (session-based)

---

## Next Steps (Phases 3-10)

1. **Phase 3: Advanced Auth** — Email verification, password reset
2. **Phase 4: Product Admin** — Admin dashboard for adding/editing products
3. **Phase 5: Payment Integration** — Stripe integration (UI ready)
4. **Phase 6: Order Fulfillment** — Shipping, tracking, refunds
5. **Phase 7: Analytics** — Sales reports, top products
6. **Phase 8: Mobile App** — React Native or Flutter version
7. **Phase 9: Marketing** — Email campaigns, affiliate links
8. **Phase 10: Scale** — CDN, caching, database optimization

---

## Support

**Issues?**
- Check `.env` configuration
- Verify port is not in use: `lsof -i :9000`
- Check server logs for errors
- Inspect browser console for frontend errors

**Questions?**
- Backend: See `server.js` comments
- Frontend: Check `index.html` JavaScript
- Database: See `db-schema.js` schema

---

**Last Updated:** 2026-12-14  
**Version:** 2.0.0  
**Status:** Production Ready

Made with 💜 for BLINGFLEX
