# Bella Vista 🍽️ Restaurant Management System

A full-stack restaurant management system with a dark-themed React frontend and a Node.js/Express backend backed by MySQL.

---

## Tech Stack

| Layer     | Technology                                   |
|-----------|----------------------------------------------|
| Frontend  | React 18 + Vite + Tailwind CSS + Recharts    |
| Backend   | Node.js + Express.js + MySQL2                |
| Database  | MySQL 8+                                     |
| AI        | Google Gemini API (free at aistudio.google.com) |

---

## Prerequisites

- **Node.js** v18+
- **MySQL** v8+
- **Gemini API key** — get one free at https://aistudio.google.com

---

## Setup

### 1. Database

1. Open **MySQL Workbench** (or any MySQL client)
2. Run the schema file:
   ```
   bella-vista/backend/database/schema.sql
   ```
3. Confirm the `bella_vista` database and all tables are created:
   - `menu_items`
   - `tables`
   - `orders`
   - `order_items`

---

### 2. Backend

```bash
cd backend
npm install
```

Open `backend/.env` and fill in your values:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_root_password
DB_NAME=bella_vista
FRONTEND_URL=http://localhost:5173
GEMINI_API_KEY=your_gemini_api_key
DB_CONNECTION_LIMIT=10
```

Then start the dev server:

```bash
npm run dev
```

✅ Should print: `Bella Vista server running on port 5000`

---

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

✅ Opens at http://localhost:5173

The frontend `.env` should contain:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## Verify API is working

Open your browser and visit:

```
http://localhost:5000/api/dashboard
```

You should see a JSON response with a `stats` object, `recent_orders`, `popular_items`, and `revenue_by_day`.

---

## Features

| Feature | Description |
|---------|-------------|
| 📊 Dashboard | Live stats, weekly revenue bar chart, popular items pie chart, recent orders table |
| 🍽️ Menu Management | Add / edit / delete menu items, toggle availability per item |
| 🪑 Table Management | Visual table grid with status colours (available / occupied / reserved) |
| 📋 Order Management | Full order lifecycle: pending → preparing → served → paid / cancelled |
| ✨ AI Menu Suggestions | Describe what you need, get Gemini-powered menu item suggestions, add directly to your menu |
| 🔔 Toast Notifications | Real-time success / error / info toasts on every action |

---

## Project Structure

```
Restaurant Order Management System/
├── backend/
│   ├── database/
│   │   └── schema.sql              ← Run this first
│   ├── src/
│   │   ├── config/db.js            ← MySQL pool config
│   │   ├── controllers/            ← Business logic per resource
│   │   ├── routes/                 ← Express route definitions
│   │   └── middleware/             ← Error handler, validation
│   ├── .env                        ← DB credentials + API key
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/             ← Shared UI: Badge, Modal, Skeleton, Toast, StatCard…
│   │   ├── pages/                  ← Dashboard, Menu, Tables, Orders, AiMenu
│   │   ├── services/api.js         ← Axios client + all API calls
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env                        ← VITE_API_URL
│   └── package.json
└── README.md
```

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/dashboard` | Live stats, charts data |
| GET | `/api/menu` | All menu items |
| POST | `/api/menu` | Create menu item |
| PUT | `/api/menu/:id` | Update menu item |
| DELETE | `/api/menu/:id` | Delete menu item |
| PATCH | `/api/menu/:id/toggle` | Toggle availability |
| GET | `/api/tables` | All tables |
| POST | `/api/tables` | Create table |
| PUT | `/api/tables/:id` | Update table |
| DELETE | `/api/tables/:id` | Delete table |
| PATCH | `/api/tables/:id/status` | Update table status |
| GET | `/api/orders` | All orders (with items) |
| GET | `/api/orders/:id` | Single order |
| POST | `/api/orders` | Place new order |
| PATCH | `/api/orders/:id/status` | Update order status |
| DELETE | `/api/orders/:id` | Delete order |
| POST | `/api/ai-menu` | Get AI menu suggestions |

---

## Common Issues

| Issue | Fix |
|-------|-----|
| **CORS error** | Make sure the backend is running on port 5000 |
| **DB connection error** | Check `DB_PASSWORD` in `backend/.env` |
| **Dashboard shows zeros** | Add orders with `status = 'paid'` to see revenue stats |
| **AI suggestions fail** | Make sure `GEMINI_API_KEY` is set in `backend/.env` |
| **Frontend can't reach API** | Confirm `VITE_API_URL=http://localhost:5000/api` in `frontend/.env` |
