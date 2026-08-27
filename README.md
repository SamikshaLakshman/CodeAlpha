# CodeAlpha Internship Tasks

Four backend projects built with **Express.js + MongoDB (Mongoose)** as part of the CodeAlpha Backend Development Internship.

---

## Projects

| Task | Name | Port |
|------|------|------|
| 1 | [URL Shortener](./task1-url-shortener) | 5000 |
| 2 | [Event Registration System](./task2-event-registration) | 5001 |
| 3 | [Restaurant Management System](./task3-restaurant-management) | 5002 |
| 4 | [Job Board Platform](./task4-job-board) | 5003 |

---

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB + Mongoose
- **Auth:** JWT (jsonwebtoken + bcryptjs)
- **File Upload:** Multer (Task 4)

---

## Quick Start (any task)

```bash
cd task<N>-<name>
cp .env.example .env      # fill in your MONGO_URI & JWT_SECRET
npm install
npm run dev               # nodemon, or: npm start
```

---

## Task Summaries

### Task 1 — URL Shortener
- Shorten long URLs → 7-character nanoid code
- Click tracking, duplicate detection
- Frontend UI included (`public/index.html`)
- Redirect: `GET /:code`

### Task 2 — Event Registration System
- JWT auth with admin role
- Create/manage events; register/cancel with capacity checks
- Unique registration enforcement per user per event

### Task 3 — Restaurant Management System
- Menu, orders, tables, inventory, and auth
- Auto-deducts inventory on order placement
- Low-stock alerts inline with order response
- Daily sales + stock alert reports (admin)

### Task 4 — Job Board Platform
- Three roles: candidate, employer, admin
- Full-text job search with filters + pagination
- Resume upload (PDF/DOC/DOCX, max 5 MB)
- Application status pipeline: applied → reviewing → shortlisted → interview → offered / rejected
- Admin stats dashboard
