# StyleHub - Full Stack E-Commerce Website

A modern full stack e-commerce platform built with Spring Boot and React.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React, HTML, CSS, JavaScript |
| Backend | Spring Boot, Java |
| Database | MySQL |
| Authentication | JWT (JSON Web Tokens) |
| Security | Spring Security, BCrypt |

## Features

- User Registration & Login with JWT Authentication
- Browse Products with Search and Category Filters
- Product Detail Page with Size Selector
- Shopping Cart (persisted in localStorage)
- Order Placement & Order History
- Admin Panel - Manage Products, Categories, Orders
- Fully Responsive Design
- Role Based Access (Admin / User)

## Project Structure

```
StyleHub/
├── backend/          → Spring Boot REST API (port 8080)
└── frontend/         → React Application (port 3000)
```

## Getting Started

### Prerequisites
- Java 21+
- Node.js 18+
- MySQL 8+

### 1. Database Setup
Create a MySQL database:
```sql
CREATE DATABASE stylehub_db;
```

### 2. Backend Setup
```bash
cd backend
# Update src/main/resources/application.properties with your MySQL password
.\mvnw.cmd spring-boot:run
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm start
```

### 4. Access the App
- Frontend: http://localhost:3000
- Backend API: http://localhost:8080/api

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login user |
| GET | /api/products | Get all products |
| GET | /api/products/{id} | Get product by id |
| GET | /api/categories | Get all categories |
| POST | /api/orders | Place an order |
| GET | /api/orders/my-orders | Get user orders |

## Admin Access
To make a user admin, run this SQL:
```sql
UPDATE users SET role = 'ROLE_ADMIN' WHERE email = 'your@email.com';
```
Then logout and login again.
