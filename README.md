# FreshMart — Grocery Store Management System

A full-stack admin panel for managing an online grocery store, built with **ASP.NET Core 8 Web API** and **React + TypeScript**.

## Features

- **Dashboard** — Revenue stats, recent orders, low-stock alerts
- **Products** — Full CRUD with SKU, pricing, categories, and stock tracking
- **Categories** — Organize products into grocery departments
- **Orders** — Create orders, update status, automatic stock deduction/restoration
- **Customers** — Customer account management
- **Inventory** — Stock monitoring with reorder-level alerts
- **Authentication** — JWT-based admin login

## Tech Stack

| Layer    | Technology                                      |
|----------|-------------------------------------------------|
| Backend  | ASP.NET Core 8, Entity Framework Core, SQLite   |
| Frontend | React 19, TypeScript, Vite, React Router      |
| Auth     | JWT Bearer tokens, BCrypt password hashing      |

## Prerequisites

- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [Node.js 18+](https://nodejs.org/)

## Getting Started

### 1. Start the Backend

```bash
cd backend/GroceryStore.API
dotnet restore
dotnet run
```

The API runs at **http://localhost:5000**. Swagger UI is available at `/swagger`.

### 2. Start the Frontend

```bash
cd frontend/grocery-admin
npm install
npm run dev
```

The admin panel runs at **http://localhost:5173**.

### 3. Login

| Field    | Value      |
|----------|------------|
| Username | `admin`    |
| Password | `admin123` |

## Project Structure

```
├── backend/
│   └── GroceryStore.API/
│       ├── Controllers/     # REST API endpoints
│       ├── Data/            # DbContext & seed data
│       ├── DTOs/            # Request/response models
│       ├── Models/          # Entity models
│       └── Services/        # Business logic
├── frontend/
│   └── grocery-admin/
│       └── src/
│           ├── components/  # Layout, Modal, StatusBadge
│           ├── context/     # Auth context
│           ├── pages/       # Dashboard, Products, etc.
│           ├── services/    # API client
│           └── types/       # TypeScript interfaces
└── GroceryStore.sln
```

## API Endpoints

| Method | Endpoint                    | Description              |
|--------|-----------------------------|--------------------------|
| POST   | `/api/auth/login`           | Admin login              |
| GET    | `/api/dashboard/stats`      | Dashboard statistics     |
| GET    | `/api/categories`           | List categories          |
| GET    | `/api/products`             | List products (filterable)|
| GET    | `/api/customers`            | List customers           |
| GET    | `/api/orders`               | List orders (filterable) |
| POST   | `/api/orders`               | Create new order         |
| PATCH  | `/api/orders/{id}/status`   | Update order status      |
| PATCH  | `/api/products/{id}/stock`  | Update stock quantity    |

All endpoints except `/api/auth/login` require a JWT token in the `Authorization: Bearer <token>` header.

## Seed Data

The database is automatically seeded on first run with:

- 6 product categories
- 9 sample grocery products
- 3 customers
- 3 sample orders
- 1 admin user

Database file: `backend/GroceryStore.API/grocery.db` (SQLite, created automatically).
