# ⚡ Tech Weather Store  
### Backend API Integration & Service Development — Assignment

**Tech Weather Store** is a full-stack web application that provides smart product recommendations based on real-time weather conditions.  
The system integrates external APIs (Weather, News, Currency Exchange), uses a MongoDB database for persistent storage, and implements secure authentication with JWT and role-based access control.

---

## 🚀 Key Features

### 🌦️ Weather-Based Recommendations
- User enters a city name
- Server fetches real-time weather data
- Products are dynamically recommended based on:
  - `hot` → temperature > 30°C
  - `cold` → temperature < 10°C
  - `rain` → rain detected
  - `all` → always visible products

### 🛒 E-Commerce Functionality
- Product listing from MongoDB
- Shopping cart (frontend state)
- Price calculation in USD and local currency
- Quantity management and checkout simulation

### 💱 Currency Conversion
- Currency determined by country code from weather API
- Exchange rates fetched from external API
- Prices automatically converted to local currency

### 📰 Technology News
- Latest technology news fetched from News API
- Displayed dynamically on the homepage

---

## 🔐 Authentication & Authorization

### Security Implementation
- Passwords are securely hashed using **bcrypt**
- Authentication via **JWT (JSON Web Tokens)**
- Tokens passed using `Authorization: Bearer <token>` header

### Role-Based Access Control (RBAC)
- **User**
  - Can view products, weather, news
  - Can add products to cart
- **Admin**
  - Full CRUD access to products
  - Can create, update, delete products
  - Protected routes using middleware

---

## 🧱 Architecture (MVC)

The project follows the **Model–View–Controller (MVC)** architecture:

- **Models** — MongoDB schemas (Mongoose)
- **Controllers** — business logic
- **Routes** — API endpoints
- **Middleware** — authentication, authorization, error handling
- **Views** — frontend HTML/CSS/JS

---

## 📁 Project Structure
/public
index.html
about.html
admin.html
login.html
register.html
style.css
app.js
auth.js
admin.js
common.js

/server
index.js
/controllers
authController.js
productController.js
/middleware
auth.js
/models
User.js
Product.js
/routes
auth.js
products.js
weather.js
news.js
currency.js




---

## 🗃️ Database Design

### Primary Object: Product
Represents store items.

Fields:
- `name`
- `price`
- `description`
- `category`
- `weather`
- `icon`
- `stock`
- `isActive`
- `createdAt`

### Secondary Object: User
Represents authenticated users.

Fields:
- `email`
- `password` (bcrypt hashed)
- `role` (`user` | `admin`)
- `isActive`
- `createdAt`

---

## 📌 API Endpoints

### 🔐 Authentication
| Method | Endpoint | Description |
|------|---------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | User login |
| GET | `/api/auth/me` | Get current user (JWT required) |

### 📦 Products (CRUD)
| Method | Endpoint | Access |
|------|---------|--------|
| GET | `/api/products` | Public |
| GET | `/api/products/:id` | Public |
| POST | `/api/products` | Admin |
| PUT | `/api/products/:id` | Admin |
| DELETE | `/api/products/:id` | Admin |

### 🌦️ Weather
| GET | `/api/weather/:city` |

### 📰 News
| GET | `/api/news?category=technology&pageSize=5` |

### 💱 Currency
| GET | `/api/currency/:from/:to` |

---

## ⚙️ Installation & Setup

### 1️⃣ Install dependencies
```bash
npm install


3️⃣ Run the server
npm start


Open in browser:

http://localhost:3000

🧪 Testing

API endpoints can be tested using:

Postman

Thunder Client

curl

Admin routes require a valid JWT token in headers.

🧯 Common Issues
❌ Error: Identifier already declared

Cause:

Duplicate require() statements in server/index.js

Fix:

Ensure each route is required only once

❌ 401 Unauthorized

Check Authorization: Bearer <token>

Verify JWT_SECRET in .env

✅ Assignment Requirements Checklist

✔ MVC architecture

✔ Two database objects

✔ CRUD operations

✔ bcrypt password hashing

✔ JWT authentication

✔ Role-based access control

✔ External API integration

✔ RESTful API design

✔ GitHub-ready README

👤 Author

Dosmagambetov Rakhat
