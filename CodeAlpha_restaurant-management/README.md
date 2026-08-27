# CodeAlpha Task 3 — Restaurant Management System

A backend API for managing restaurant operations including menu, orders, table reservations, inventory tracking with auto-deduction, and reporting (daily sales, stock alerts).

## Tech Stack

- **Runtime:** Node.js + Express.js
- **Database:** MongoDB (via Mongoose)
- **Auth:** JWT + bcryptjs

## Setup & Run

```bash
# 1. Enter directory
cd task3-restaurant-management

# 2. Install dependencies
npm install

# 3. Create .env from example
cp .env.example .env
# Edit MONGO_URI and JWT_SECRET as needed

# 4. Make sure MongoDB is running

# 5. Start server
npm start        # production
npm run dev      # development (auto-reload)
```

Server starts at `http://localhost:5002`

## API Endpoints

### Auth
| Method | Endpoint           | Description       | Auth |
|--------|--------------------|-------------------|------|
| POST   | /api/auth/register | Register staff    | No   |
| POST   | /api/auth/login    | Login, get token  | No   |

### Menu
| Method | Endpoint       | Description            | Auth       |
|--------|----------------|------------------------|------------|
| GET    | /api/menu      | View menu (filter by `?category=`) | No |
| GET    | /api/menu/:id  | Single item details    | No         |
| POST   | /api/menu      | Add menu item          | Admin only |
| PUT    | /api/menu/:id  | Update item            | Admin only |
| DELETE | /api/menu/:id  | Delete item            | Admin only |

### Orders
| Method | Endpoint                  | Description         | Auth     |
|--------|---------------------------|---------------------|----------|
| POST   | /api/orders               | Place an order      | Required |
| GET    | /api/orders               | List orders (filter by `?status=`) | Required |
| PATCH  | /api/orders/:id/status    | Update order status | Required |

### Tables
| Method | Endpoint                  | Description          | Auth       |
|--------|---------------------------|----------------------|------------|
| GET    | /api/tables               | List all tables      | Required   |
| GET    | /api/tables/available     | Available tables (filter by `?capacity=`) | Required |
| POST   | /api/tables               | Create table         | Admin only |
| PATCH  | /api/tables/:id/reserve   | Reserve a table      | Required   |
| PATCH  | /api/tables/:id/free      | Free a table         | Required   |

### Inventory
| Method | Endpoint                      | Description        | Auth       |
|--------|-------------------------------|--------------------|------------|
| GET    | /api/inventory                | List all inventory | Required   |
| GET    | /api/inventory/low-stock      | Low stock items    | Required   |
| POST   | /api/inventory                | Add item           | Admin only |
| PATCH  | /api/inventory/:id/restock    | Restock item       | Admin only |
| PUT    | /api/inventory/:id            | Update item        | Admin only |

### Reports
| Method | Endpoint                   | Description       | Auth       |
|--------|----------------------------|--------------------|------------|
| GET    | /api/reports/daily-sales   | Today's sales      | Admin only |
| GET    | /api/reports/stock-alerts  | Low stock alerts   | Admin only |

## Testing with cURL

**1. Register admin:**
```bash
curl -X POST http://localhost:5002/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Manager","email":"manager@restaurant.com","password":"password123","role":"admin"}'
```

**2. Add inventory items:**
```bash
curl -X POST http://localhost:5002/api/inventory \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{"name":"Chicken","quantity":50,"unit":"kg","minThreshold":10}'

curl -X POST http://localhost:5002/api/inventory \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{"name":"Rice","quantity":100,"unit":"kg","minThreshold":15}'
```

**3. Add menu items (link ingredients for auto-deduction):**
```bash
curl -X POST http://localhost:5002/api/menu \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{
    "name":"Chicken Biryani",
    "description":"Aromatic basmati rice with spiced chicken",
    "price":299,
    "category":"main",
    "ingredients":["Chicken","Rice"]
  }'
```

**4. Create tables:**
```bash
curl -X POST http://localhost:5002/api/tables \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{"number":1,"capacity":4}'

curl -X POST http://localhost:5002/api/tables \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{"number":2,"capacity":6}'
```

**5. Reserve a table:**
```bash
curl -X PATCH http://localhost:5002/api/tables/<TABLE_ID>/reserve \
  -H "Authorization: Bearer <TOKEN>"
```

**6. Place an order (auto-deducts inventory):**
```bash
curl -X POST http://localhost:5002/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{
    "tableId":"<TABLE_ID>",
    "items":[{"menuItemId":"<MENU_ITEM_ID>","quantity":2}],
    "notes":"Extra spicy"
  }'
```

**7. Check daily sales report:**
```bash
curl http://localhost:5002/api/reports/daily-sales \
  -H "Authorization: Bearer <TOKEN>"
```

**8. Check stock alerts:**
```bash
curl http://localhost:5002/api/reports/stock-alerts \
  -H "Authorization: Bearer <TOKEN>"
```

## Key Features

- **Inventory auto-deduction:** When an order is placed, ingredients linked to menu items are automatically deducted from inventory.
- **Low stock alerts:** Returned alongside order responses when any item drops below its threshold.
- **Table management:** Tables auto-switch to "occupied" on order, back to "available" when all orders complete.
- **Daily sales report:** Revenue, order counts, and status breakdown for the current day.

## Project Structure

```
task3-restaurant-management/
├── server.js
├── models/
│   ├── User.js
│   ├── MenuItem.js
│   ├── Order.js
│   ├── Table.js
│   └── Inventory.js
├── routes/
│   ├── authRoutes.js
│   ├── menuRoutes.js
│   ├── orderRoutes.js
│   ├── tableRoutes.js
│   ├── inventoryRoutes.js
│   └── reportRoutes.js
├── middleware/
│   └── auth.js
├── .env.example
└── package.json
```
