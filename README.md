# FoodFlow Web — Modern Food Delivery Storefront & Admin Dashboard

**FoodFlow Web** is a full-featured, responsive food ordering storefront and restaurant management dashboard built with **Next.js**, **React**, and **Tailwind CSS**. It connects directly to the **FoodFlow REST API** (Java 21 & Spring Boot 3+) to provide real-time menu browsing, cart management, order tracking, and full CRUD administration with persistent image uploads.

---

## Key Features

### Customer Storefront
* **Dynamic Menu & Filtering:** Real-time product catalog fetched from PostgreSQL via Spring Boot, supporting category filtering (`Hambúrgueres`, `Pizzas`, `Bebidas`, `Sobremesas`) and instant keyword search.
* **Shopping Cart & Checkout:** Persistent slide-over cart drawer with quantity controls, subtotal calculation, free delivery thresholds, and direct order submission (`POST /api/orders`).
* **Order Tracking:** Dedicated **My Orders** drawer synced with the backend (`GET /api/orders/user/{userId}`) displaying real-time order statuses (`Pendente`, `Em preparo`, `Entregue`, `Cancelado`).
* **Authentication & Profile Management:** Account registration and login (`ROLE_CUSTOMER` and `ROLE_ADMIN`), demo mode fallback, and a customer profile view for delivery details.

### Admin Dashboard
* **Full Menu CRUD:** Create, edit, activate/pause, and delete menu items directly from the UI (`POST`, `PUT`, `DELETE /api/products`).
* **Client-Side Image Optimization:** Custom image uploader using HTML5 `<canvas>` to resize and compress local JPG, PNG, or WebP files before persisting them to the database, with automatic category-based fallback imagery.
* **Safe Product Lifecycle:** Supports toggling product visibility (`active`/`paused`) without breaking historical order integrity.

---

## Tech Stack

* **Framework:** Next.js (App Router) & React
* **Styling:** Tailwind CSS
* **Icons:** Lucide React
* **Language:** TypeScript
* **Backend Integration:** RESTful JSON API (`FoodFlow API` — Spring Boot 3+, PostgreSQL, Flyway)

---

## Project Structure

```text
├── app/
│   ├── globals.css          # Global styles and design tokens
│   ├── layout.tsx           # Root layout and typography setup
│   └── page.tsx             # Entry point rendering FoodFlowApp
├── components/
│   └── foodflow/
│       └── foodflow-app.tsx # Main storefront, drawers, auth, profile, and admin UI
├── lib/
│   └── foodflow-data.ts     # TypeScript types, API service layer, and helpers
└── public/
    └── images/              # Static hero and branding assets
```

---

## Getting Started

### Prerequisites
* **Node.js** 18.17+ (or 20+ LTS)
* **npm**, **pnpm**, or **yarn**
* **FoodFlow Backend API** running locally on `http://localhost:8080` ([foodflow-api](https://github.com/Augustinho9511/foodflow-api))

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Augustinho9511/foodflow-frontend.git
   cd foodflow-frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Create a `.env.local` file in the root directory (optional, defaults to `http://localhost:8080`):
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:8080
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## API Endpoints Consumed

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Authenticate user and retrieve profile/token |
| `POST` | `/api/users` | Register a new customer or admin account |
| `GET` | `/api/products/active` | Fetch active products for the public storefront |
| `GET` | `/api/products` | Fetch all products (including paused) for Admin |
| `POST` | `/api/products` | Create a new menu item with custom image |
| `PUT` | `/api/products/{id}` | Update product details, status, or image |
| `DELETE` | `/api/products/{id}` | Delete or soft-delete a product |
| `POST` | `/api/orders` | Submit a new customer order |
| `GET` | `/api/orders/user/{userId}` | Retrieve order history for a specific user |

---

## Related Repository

* **Backend API:** [foodflow-api](https://github.com/Augustinho9511/foodflow-api) — Built with Java 21, Spring Boot, Spring Data JPA, Flyway, and PostgreSQL.

---


## License

This project was built for educational and portfolio purposes.


## 👨‍💻Author

Developed by **Pedro** 🚀
