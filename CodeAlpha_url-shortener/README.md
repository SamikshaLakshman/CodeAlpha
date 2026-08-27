# CodeAlpha Task 1 — Simple URL Shortener

A backend service that shortens long URLs, stores mappings in MongoDB, and redirects short codes to original URLs. Includes a basic web frontend.

## Tech Stack

- **Runtime:** Node.js + Express.js
- **Database:** MongoDB (via Mongoose)
- **Short ID:** nanoid

## Setup & Run

```bash
# 1. Clone and enter directory
cd task1-url-shortener

# 2. Install dependencies
npm install

# 3. Create .env from example
cp .env.example .env
# Edit .env if your MongoDB runs on a different URI

# 4. Make sure MongoDB is running
# On Mac: brew services start mongodb-community
# On Ubuntu: sudo systemctl start mongod
# Or use MongoDB Atlas (update MONGO_URI in .env)

# 5. Start server
npm start        # production
npm run dev      # development (auto-reload)
```

Server starts at `http://localhost:5000`

## API Endpoints

| Method | Endpoint          | Description              |
|--------|-------------------|--------------------------|
| POST   | /api/url/shorten  | Shorten a long URL       |
| GET    | /api/url/all      | List all shortened URLs  |
| DELETE | /api/url/:code    | Delete a short URL       |
| GET    | /:code            | Redirect to original URL |

## Testing with cURL

**Shorten a URL:**
```bash
curl -X POST http://localhost:5000/api/url/shorten \
  -H "Content-Type: application/json" \
  -d '{"longUrl": "https://www.google.com/search?q=codealpha+internship"}'
```

**List all URLs:**
```bash
curl http://localhost:5000/api/url/all
```

**Test redirect:**
Open `http://localhost:5000/<shortCode>` in your browser.

**Delete a URL:**
```bash
curl -X DELETE http://localhost:5000/api/url/<shortCode>
```

## Frontend

Open `http://localhost:5000` in your browser to use the built-in web UI for shortening URLs.

## Project Structure

```
task1-url-shortener/
├── server.js           # Entry point
├── models/
│   └── Url.js          # URL schema
├── routes/
│   └── urlRoutes.js    # API routes
├── public/
│   └── index.html      # Frontend UI
├── .env.example
└── package.json
```
