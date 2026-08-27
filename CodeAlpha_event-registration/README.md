# CodeAlpha Task 2 — Event Registration System

A backend API for managing events and user registrations with JWT authentication and admin panel support.

## Tech Stack

- **Runtime:** Node.js + Express.js
- **Database:** MongoDB (via Mongoose)
- **Auth:** JWT + bcryptjs

## Setup & Run

```bash
# 1. Enter directory
cd task2-event-registration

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

Server starts at `http://localhost:5001`

## API Endpoints

### Auth
| Method | Endpoint           | Description         | Auth |
|--------|--------------------|---------------------|------|
| POST   | /api/auth/register | Register a user     | No   |
| POST   | /api/auth/login    | Login, get token    | No   |

### Events
| Method | Endpoint         | Description         | Auth       |
|--------|------------------|---------------------|------------|
| GET    | /api/events      | List all events     | No         |
| GET    | /api/events/:id  | Event details       | No         |
| POST   | /api/events      | Create event        | Admin only |
| PUT    | /api/events/:id  | Update event        | Admin only |
| DELETE | /api/events/:id  | Delete event        | Admin only |

### Registrations
| Method | Endpoint                        | Description            | Auth     |
|--------|---------------------------------|------------------------|----------|
| POST   | /api/registrations              | Register for event     | Required |
| GET    | /api/registrations/my           | My registrations       | Required |
| PATCH  | /api/registrations/:id/cancel   | Cancel registration    | Required |

## Testing with cURL

**1. Register an admin user:**
```bash
curl -X POST http://localhost:5001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Admin User","email":"admin@test.com","password":"password123","role":"admin"}'
```
Save the `token` from the response.

**2. Register a regular user:**
```bash
curl -X POST http://localhost:5001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@test.com","password":"password123"}'
```

**3. Create an event (as admin):**
```bash
curl -X POST http://localhost:5001/api/events \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <ADMIN_TOKEN>" \
  -d '{
    "title":"Tech Meetup 2026",
    "description":"A meetup for developers",
    "date":"2026-10-15T18:00:00Z",
    "location":"Mumbai, India",
    "maxAttendees":100,
    "category":"Technology"
  }'
```

**4. List events:**
```bash
curl http://localhost:5001/api/events
```

**5. Register for an event (as user):**
```bash
curl -X POST http://localhost:5001/api/registrations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <USER_TOKEN>" \
  -d '{"eventId":"<EVENT_ID>"}'
```

**6. View my registrations:**
```bash
curl http://localhost:5001/api/registrations/my \
  -H "Authorization: Bearer <USER_TOKEN>"
```

**7. Cancel registration:**
```bash
curl -X PATCH http://localhost:5001/api/registrations/<REGISTRATION_ID>/cancel \
  -H "Authorization: Bearer <USER_TOKEN>"
```

## Project Structure

```
task2-event-registration/
├── server.js
├── models/
│   ├── User.js
│   ├── Event.js
│   └── Registration.js
├── routes/
│   ├── authRoutes.js
│   ├── eventRoutes.js
│   └── registrationRoutes.js
├── middleware/
│   └── auth.js
├── .env.example
└── package.json
```
