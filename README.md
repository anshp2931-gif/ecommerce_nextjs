# ShopSphere — Full-Stack Next.js E-Commerce App

A complete full-stack e-commerce web application built with **Next.js App Router**, **TypeScript**, **Tailwind CSS**, **MongoDB + Mongoose**, **Auth.js (NextAuth)**, **Zustand**, **React Hook Form**, and **Zod**.

## Features

### Storefront (User Side)
- Product catalog with server-side pagination, search, sorting, and sidebar filters (category, subcategory, brand, price range)
- Nested category browsing (`/categories/...`)
- Product detail pages with variant selection, quantity selector, related products, and verified-buyer reviews
- Guest cart persisted in `localStorage` (Zustand) with automatic merge & sync into MongoDB upon login
- Wishlist persisted in `localStorage`
- Protected Cash-on-Delivery (COD) checkout with server-side price & stock verification
- Order tracking with status timeline, self-service **Cancel Order** (`PENDING` / `CONFIRMED`), and **Request Return** (`DELIVERED` within 7 days)

### Admin Panel (`/admin`)
- MongoDB aggregation dashboard: 6 order-status cards, 4 revenue ledger cards (**Today, Yesterday, This Week, Last Week**), recent orders, and low-stock alerts
- Controlled order-status management enforcing the server-side state machine
- Product CRUD (React Hook Form + Zod + Server Actions + soft delete when orders exist)
- Users list and review moderation

## Order Status Transition Table

| From | To | Who |
| --- | --- | --- |
| `PENDING` | `CONFIRMED` | `ADMIN` |
| `PENDING` | `REJECTED` | `ADMIN` (reason required) |
| `PENDING` | `CANCELLED` | `USER` or `ADMIN` (reason required) |
| `CONFIRMED` | `SHIPPED` | `ADMIN` |
| `CONFIRMED` | `REJECTED` | `ADMIN` (reason required) |
| `CONFIRMED` | `CANCELLED` | `USER` or `ADMIN` (reason required) |
| `SHIPPED` | `DELIVERED` | `ADMIN` |
| `DELIVERED` | `RETURN_REQUESTED` | `USER` within 7 days (reason required) |
| `RETURN_REQUESTED` | `RETURNED` | `ADMIN` (reason required) |
| `RETURN_REQUESTED` | `RETURN_REJECTED` | `ADMIN` (reason required) |

Stock is automatically restored when an order transitions to `CANCELLED`, `REJECTED`, or `RETURNED`.

## Revenue Rules

- `RevenueEntry` (`type: "SALE"`, `+order.total`) is recorded **only when an order becomes `DELIVERED`**.
- `RevenueEntry` (`type: "REFUND"`, `-order.total`) is recorded **when an order becomes `RETURNED`**.
- Pending, Confirmed, Shipped, Cancelled, and Rejected orders do not count toward revenue.

## State Management (Zustand)

- **Why Zustand for Cart & Wishlist**: Provides a lightweight, zero-Provider global store with `persist` middleware so guest carts and wishlists survive page refreshes in `localStorage`.
- **Cart Sync**: On login, the client pushes guest `localStorage` items to `syncCartAction`, which merges them with the user's MongoDB `Cart` (capping at available stock and dropping inactive items). On logout, local state is cleared while the DB cart remains preserved.
- **Local UI State vs. Server Data**: Form inputs, modals, and selected variants stay in local component state; authoritative product and order data is fetched on the server and revalidated via `revalidatePath()`.

## Setup

1. Copy `.env.example` to `.env.local` and fill in `MONGODB_URI`, `AUTH_SECRET`, and optional Google OAuth keys.
2. Install dependencies & seed the database:
   ```bash
   npm install
   npm run seed
   npm run dev
   ```
3. **Test Admin Credentials**: `admin@shopsphere.com` / `admin123`
