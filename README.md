# 🛒 StoreFleet — Instant Product Delivery API

StoreFleet is a **Node.js + Express + MongoDB** backend project that powers an **instant delivery platform** (similar to Blinkit or Zepto) for products like groceries, electronics, and mobile devices.
This backend handles **user registration, product listing, order management**, and **automated email notifications** using **Nodemailer**.

Built with a clean **MVC-like architecture**, this REST API is ready to serve as the backbone for a real-time delivery application.

---

## 🚀 Features

### 👤 User Module

- User registration and login with **JWT authentication**.
- Password hashing using **bcrypt**.
- Automatic **welcome email** upon successful signup.

### 🛍️ Product Module

- Product CRUD operations (Create, Read, Update, Delete).
- Price, rating, and category-based filtering.
- Pagination and sorting for optimized listing retrieval.

### 📦 Order Module

- Secure order creation and tracking.
- **Auto-decrement stock** upon new order.
- Generates **auto-incrementing Order Number** (e.g. `SF2025-0001`).
- Sends confirmation emails to customers via **Nodemailer**.

### 💌 Email Notifications

- Sends emails for:

  - New user signup
  - Order placement
  - Password reset (if implemented)

- Configured using **Nodemailer + Gmail SMTP**.

### ⚙️ General Features

- Environment-based configuration using `.env`.
- Centralized error handling with a custom middleware.
- Structured logging using middleware.
- Follows **RESTful API** design principles.
- **Postman** used for API testing and validation.

---

## 🧱 Project Architecture (MVC Inspired)

```
NODE-CAPSTONEPROJECT-STOREFLEET-MAIN/
│
├── backend/
│   ├── config/
│   │   ├── db.js                    # MongoDB connection setup
│   │   └── uat.env                  # Environment variables
│   ├── middlewares/
│   │   ├── auth.js                  # Authentication & Authorization
│   │   ├── errorHandlerMiddleware.js
│   │   └── loggerMiddleware.js
│
├── src/
│   ├── order/
│   │   ├── controllers/             # Order business logic
│   │   ├── model/                   # Order schema + counter schema
│   │   └── routes/                  # Order API endpoints
│   ├── product/
│   │   ├── controllers/             # Product CRUD logic
│   │   ├── model/                   # Product schema
│   │   └── routes/                  # Product routes
│   ├── user/
│   │   ├── controller/              # User authentication logic
│   │   ├── models/                  # User schema
│   │   └── routes/                  # User routes
│   └── utils/
│       ├── emails/                  # Nodemailer templates & config
│       ├── errorHandler.js
│       └── sendToken.js
│
├── app.js                           # Express app configuration
├── server.js                        # Server start file
├── .env                             # Environment file
├── package.json                     # Dependencies and scripts
└── Product_Requirement_Document_storeFleet/
```

---

## ⚙️ Tech Stack

| Layer                  | Technology                |
| ---------------------- | ------------------------- |
| **Runtime**            | Node.js                   |
| **Framework**          | Express.js                |
| **Database**           | MongoDB with Mongoose ODM |
| **Authentication**     | JWT + bcrypt              |
| **Mail Service**       | Nodemailer                |
| **Environment Config** | dotenv                    |
| **Testing Tool**       | Postman                   |
| **Logging**            | Custom logger middleware  |

---

## 🔌 API Endpoints Overview

| Module      | Method | Endpoint                           | Description                     |
| ----------- | ------ | ---------------------------------- | ------------------------------- |
| **User**    | POST   | `/api/storefleet/user/signup`      | Register a new user             |
|             | POST   | `/api/storefleet/user/login`       | User login and token generation |
|             | GET    | `/api/storefleet/user/details`     | Fetch logged-in user info       |
| **Product** | GET    | `/api/storefleet/product/products` | Get all products (with filters) |
|             | POST   | `/api/storefleet/product/new`      | Create new product              |
|             | PUT    | `/api/storefleet/product/:id`      | Update product details          |
| **Order**   | POST   | `/api/storefleet/order/new`        | Place a new order               |
|             | PUT    | `/api/storefleet/order/status`     | Update order status             |
|             | GET    | `/api/storefleet/order/:id`        | Get order details by ID         |

---

## 🧩 Environment Variables

Create a `.env` file in your root or `/backend/config` directory and define the following keys:

```
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/storefleet
JWT_Secret=your_secret_key
JWT_Expire=5d
SMPT_SERVICE=gmail
STORFLEET_SMPT_MAIL=yourprofessionalaccount@gmail.com
STORFLEET_SMPT_MAIL_PASSWORD=your_professional_account_password
STORFLEET_MAIL= yourprofessionalaccount@gmail.com

```

> 💡 For Gmail SMTP, enable “App Passwords” from your Google Account settings.

---

## ⚙️ Run Locally

### Prerequisites

- Node.js v16+
- MongoDB running locally or cloud (Atlas)

### Installation Steps

```bash
# Clone the repository
git clone https://github.com/kanishk-469/StoreFleet-Instant-Product-Delivery-API.git

# Navigate into folder
cd StoreFleet-Instant-Product-Delivery-API

# Install dependencies
npm install
```

### Run the Server

```bash
npm start
```

Server runs on:
👉 `http://localhost:3000`

---

## 🧠 Key Highlights

- Organized folder structure following **MVC principles**.
- Handles errors gracefully at both route and app levels.
- Dynamic and maintainable **email templates** for notifications.
- Configurable auto-increment **Order Number Generator**.
- Database integration through **Mongoose ODM**.
- Modular and scalable — easy to attach frontend (React/Next.js).

---

## 🧭 Future Enhancements

- Integrate payment gateways (Stripe / Razorpay).
- Add admin dashboard for analytics and product management.
- Enable push notifications for order status updates.
- Implement delivery partner management module.

---

## 👨‍💻 Author

**Kanishka Singh**
💌 [LinkedIn](https://www.linkedin.com/in/kanishka-singh-14291157/) | 🧑‍💻 [GitHub](https://github.com/kanishk-469)

---

💡 _“Delivering convenience, one instant order at a time.”_
