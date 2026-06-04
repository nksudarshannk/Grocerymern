# 🌿 FreshMart — Full-Stack Online Grocery App

A production-level grocery delivery app (BigBasket/Blinkit clone) built with the **MERN stack** (MongoDB, Express, React, Node.js).

---

## 📁 Project Structure

```
grocery-app/
├── backend/                    # Node.js + Express REST API
│   ├── config/
│   │   └── db.js               # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js   # Register, login, profile
│   │   ├── productController.js# Browse, search, reviews
│   │   ├── cartController.js   # Cart CRUD
│   │   ├── orderController.js  # Place orders, history
│   │   └── adminController.js  # Admin dashboard, management
│   ├── middleware/
│   │   ├── authMiddleware.js   # JWT protect + admin guard
│   │   ├── errorMiddleware.js  # Global error handler
│   │   └── validationMiddleware.js # express-validator rules
│   ├── models/
│   │   ├── User.js             # User schema (bcrypt)
│   │   ├── Product.js          # Product with reviews, inventory
│   │   ├── Cart.js             # Cart with virtuals
│   │   └── Order.js            # Full order lifecycle
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   ├── cartRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── adminRoutes.js
│   │   └── userRoutes.js
│   ├── utils/
│   │   └── seeder.js           # DB seed script (30+ products)
│   ├── uploads/                # Local image storage
│   ├── server.js               # Express entry point
│   ├── .env.example
│   └── package.json
│
└── frontend/                   # React 18 SPA
    └── src/
        ├── api/
        │   ├── axios.js        # Axios instance + interceptors
        │   └── services.js     # All API call functions
        ├── context/
        │   ├── AuthContext.js  # Auth state + JWT
        │   └── CartContext.js  # Cart state management
        ├── components/
        │   └── common/
        │       ├── Navbar.jsx + .css
        │       ├── Footer.jsx + .css
        │       ├── Spinner.jsx
        │       └── ProductCard.jsx + .css
        ├── pages/
        │   ├── HomePage.jsx          # Hero, categories, featured
        │   ├── ProductsPage.jsx      # Browse with filter/search/pagination
        │   ├── ProductDetailPage.jsx # Detail, reviews, related
        │   ├── CartPage.jsx          # Cart management
        │   ├── CheckoutPage.jsx      # Address + payment
        │   ├── OrdersPage.jsx        # Order history
        │   ├── OrderDetailPage.jsx   # Order tracking
        │   ├── ProfilePage.jsx       # Profile, password, addresses
        │   ├── LoginPage.jsx
        │   ├── RegisterPage.jsx
        │   ├── NotFoundPage.jsx
        │   └── admin/
        │       ├── AdminDashboard.jsx    # KPIs, revenue chart
        │       ├── AdminProducts.jsx     # Product list + CRUD
        │       ├── AdminProductForm.jsx  # Create/edit product
        │       ├── AdminOrders.jsx       # Order management
        │       ├── AdminOrderDetail.jsx  # Update order status
        │       └── AdminUsers.jsx        # User management
        ├── App.js              # Routes + protected routes
        ├── index.js
        └── index.css           # Design tokens + global styles
```

---

## 🚀 Quick Start (Local Setup)

### Prerequisites
- Node.js v18+
- MongoDB (local) OR MongoDB Atlas (free cloud)
- npm or yarn

---

### Step 1 — Clone / Set Up Project

```bash
# Create project folder
mkdir grocery-app && cd grocery-app
```

Paste the `backend/` and `frontend/` folders into it.

---

### Step 2 — Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/grocery_app
JWT_SECRET=your_super_secret_key_change_this_min_32_chars
JWT_EXPIRE=30d
CLIENT_URL=http://localhost:3000
```

**Seed the database (creates admin + 30+ products):**
```bash
npm run seed
```

**Start backend:**
```bash
npm run dev     # development (nodemon)
npm start       # production
```

Backend runs at: `http://localhost:5000`

---

### Step 3 — Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install

# Start React app
npm start
```

Frontend runs at: `http://localhost:3000`

---

## 🔑 Demo Credentials

| Role  | Email                    | Password    |
|-------|--------------------------|-------------|
| Admin | admin@freshmart.com      | admin123    |
| User  | priya@example.com        | password123 |
| User  | rahul@example.com        | password123 |

> These are pre-filled in the Login page via "Demo" buttons for easy testing.

---

## 📡 API Documentation

### Auth
| Method | Endpoint              | Access  | Description         |
|--------|-----------------------|---------|---------------------|
| POST   | /api/auth/register    | Public  | Register new user   |
| POST   | /api/auth/login       | Public  | Login, returns JWT  |
| GET    | /api/auth/me          | Private | Get own profile     |
| PUT    | /api/auth/profile     | Private | Update name/phone   |
| PUT    | /api/auth/password    | Private | Change password     |
| POST   | /api/auth/address     | Private | Add address         |
| DELETE | /api/auth/address/:id | Private | Remove address      |

### Products
| Method | Endpoint                    | Access  | Description                     |
|--------|-----------------------------|---------|---------------------------------|
| GET    | /api/products               | Public  | List with filter/search/paginate|
| GET    | /api/products/featured      | Public  | Featured products               |
| GET    | /api/products/categories    | Public  | Category list with counts       |
| GET    | /api/products/:id           | Public  | Single product + related        |
| POST   | /api/products/:id/review    | Private | Add review                      |

### Cart
| Method | Endpoint             | Access  | Description        |
|--------|----------------------|---------|--------------------|
| GET    | /api/cart            | Private | Get cart           |
| POST   | /api/cart            | Private | Add item           |
| PUT    | /api/cart/:productId | Private | Update quantity    |
| DELETE | /api/cart/:productId | Private | Remove item        |
| DELETE | /api/cart            | Private | Clear cart         |

### Orders
| Method | Endpoint              | Access  | Description        |
|--------|-----------------------|---------|--------------------|
| POST   | /api/orders           | Private | Place order        |
| GET    | /api/orders           | Private | My order history   |
| GET    | /api/orders/:id       | Private | Order details      |
| PUT    | /api/orders/:id/cancel| Private | Cancel order       |

### Admin
| Method | Endpoint                        | Access | Description         |
|--------|---------------------------------|--------|---------------------|
| GET    | /api/admin/dashboard            | Admin  | Stats + charts      |
| GET    | /api/admin/products             | Admin  | All products        |
| POST   | /api/admin/products             | Admin  | Create product      |
| PUT    | /api/admin/products/:id         | Admin  | Update product      |
| DELETE | /api/admin/products/:id         | Admin  | Soft delete         |
| PATCH  | /api/admin/products/:id/stock   | Admin  | Update stock        |
| GET    | /api/admin/orders               | Admin  | All orders          |
| GET    | /api/admin/orders/:id           | Admin  | Order details       |
| PUT    | /api/admin/orders/:id/status    | Admin  | Update status       |
| GET    | /api/admin/users                | Admin  | All users           |
| PATCH  | /api/admin/users/:id/toggle     | Admin  | Activate/deactivate |

---

## 🗄️ Database Schema

### User
- name, email (unique), password (hashed), phone, role (user|admin)
- addresses: [{ label, street, city, state, pincode, isDefault }]
- isActive, avatar, timestamps

### Product
- name, description, price, originalPrice, category (12 types)
- brand, unit, stock, lowStockThreshold, tags
- images: [{ url, altText, isPrimary }]
- reviews: [{ user, name, rating, comment }]
- rating (computed), numReviews, isFeatured, isActive

### Cart
- user (ref), items: [{ product, quantity, price, name, image, unit }]
- Virtuals: subtotal, totalItems, deliveryFee, total

### Order
- user (ref), items (snapshot), deliveryAddress (snapshot)
- pricing: { subtotal, deliveryFee, couponDiscount, total }
- paymentMethod, paymentStatus, orderStatus
- statusHistory: [{ status, timestamp, note }]
- orderNumber (auto-generated), estimatedDelivery

---

## ✨ Features

### User
- ✅ Register & Login (JWT)
- ✅ Browse 500+ products with search, filter, pagination
- ✅ 12 categories (fruits, vegetables, dairy, snacks, etc.)
- ✅ Product detail with reviews & ratings
- ✅ Add to cart, update quantity, remove items
- ✅ Free delivery on orders ₹499+
- ✅ Checkout with saved/new address
- ✅ 5 payment methods (COD, UPI, card, netbanking, wallet)
- ✅ Order history with live status tracking
- ✅ Cancel orders (placed/confirmed only)
- ✅ Profile management (name, phone, password)
- ✅ Saved delivery addresses

### Admin
- ✅ Dashboard with KPIs, revenue chart, low-stock alerts
- ✅ Add / Edit / Delete products (soft-delete)
- ✅ Manage stock quantity
- ✅ View all orders with filters
- ✅ Update order status with notes
- ✅ View & activate/deactivate users

### Technical
- ✅ JWT authentication with role-based access
- ✅ bcrypt password hashing (12 rounds)
- ✅ Input validation (express-validator)
- ✅ Rate limiting (100 req/15 min)
- ✅ Helmet security headers
- ✅ CORS configured
- ✅ MongoDB text search index
- ✅ Pagination on all list endpoints
- ✅ Axios interceptors with auto token injection
- ✅ Global error handling
- ✅ Protected routes (frontend + backend)
- ✅ Responsive design (mobile + desktop)
- ✅ Toast notifications

---

## 🚢 Production Deployment

### Backend → Railway / Render / DigitalOcean
```bash
# Set environment variables in your hosting panel:
NODE_ENV=production
MONGO_URI=mongodb+srv://...  # MongoDB Atlas
JWT_SECRET=<strong-random-32-char-string>
CLIENT_URL=https://your-frontend.vercel.app
```

### Frontend → Vercel / Netlify
```bash
# In frontend/, create .env.production:
REACT_APP_API_URL=https://your-backend.railway.app/api

npm run build
# Upload the /build folder to Vercel/Netlify
```

### MongoDB → Atlas (Free M0 Tier)
1. Create account at mongodb.com/atlas
2. Create free cluster
3. Add IP whitelist: `0.0.0.0/0`
4. Copy connection string → replace MONGO_URI

---

## 🔧 Production Improvements

1. **Image Upload** — Integrate Cloudinary for product images (replace URL field)
2. **Payment Gateway** — Integrate Razorpay for real payments
3. **Redis Cache** — Cache product listings for faster responses
4. **Email Notifications** — Nodemailer for order confirmation
5. **WebSockets** — Real-time order status with Socket.io
6. **Search** — Elasticsearch for advanced product search
7. **CDN** — CloudFront for static assets
8. **PM2** — Process manager for Node.js in production
9. **Docker** — Containerize backend + frontend
10. **CI/CD** — GitHub Actions for automated deployment

---

## 🧪 Testing

```bash
# Backend — test API with these credentials after seeding:
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@freshmart.com","password":"admin123"}'

# Health check:
curl http://localhost:5000/api/health
```

---

## 📦 Tech Stack

| Layer     | Technology                        |
|-----------|-----------------------------------|
| Frontend  | React 18, React Router v6, Axios  |
| Styling   | Pure CSS with design tokens       |
| State     | Context API (AuthContext, CartContext) |
| Backend   | Node.js, Express.js               |
| Database  | MongoDB with Mongoose ORM         |
| Auth      | JWT + bcryptjs                    |
| Security  | Helmet, CORS, express-rate-limit  |
| Validation| express-validator                 |

---

Built for portfolio purposes. MIT License.
