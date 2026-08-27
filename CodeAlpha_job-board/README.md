# CodeAlpha Task 4 — Job Board Platform

A backend API for a job board with employer/candidate roles, job search with filters, resume uploads, application tracking, and admin panel with statistics.

## Tech Stack

- **Runtime:** Node.js + Express.js
- **Database:** MongoDB (via Mongoose)
- **Auth:** JWT + bcryptjs
- **File Upload:** Multer (PDF/DOC/DOCX, max 5MB)

## Setup & Run

```bash
# 1. Enter directory
cd task4-job-board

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

Server starts at `http://localhost:5003`

## API Endpoints

### Auth
| Method | Endpoint                 | Description          | Auth     |
|--------|--------------------------|----------------------|----------|
| POST   | /api/auth/register       | Register user        | No       |
| POST   | /api/auth/login          | Login, get token     | No       |
| POST   | /api/auth/upload-resume  | Upload resume file   | Required |
| GET    | /api/auth/profile        | Get my profile       | Required |

### Jobs
| Method | Endpoint              | Description                 | Auth         |
|--------|-----------------------|-----------------------------|--------------|
| GET    | /api/jobs             | Search/list jobs (public)   | No           |
| GET    | /api/jobs/:id         | Job details                 | No           |
| POST   | /api/jobs             | Post a job                  | Employer     |
| PUT    | /api/jobs/:id         | Update job                  | Employer     |
| DELETE | /api/jobs/:id         | Delete job                  | Employer     |
| GET    | /api/jobs/employer/my | My posted jobs              | Employer     |

**Search query params:** `?search=`, `?location=`, `?type=`, `?skills=`, `?page=`, `?limit=`

### Applications
| Method | Endpoint                          | Description              | Auth      |
|--------|-----------------------------------|--------------------------|-----------|
| POST   | /api/applications                 | Apply for job            | Candidate |
| GET    | /api/applications/my              | My applications          | Candidate |
| GET    | /api/applications/job/:jobId      | Applications for a job   | Employer  |
| PATCH  | /api/applications/:id/status      | Update app status        | Employer  |
| PATCH  | /api/applications/:id/withdraw    | Withdraw application     | Candidate |

### Admin
| Method | Endpoint            | Description          | Auth       |
|--------|---------------------|----------------------|------------|
| GET    | /api/admin/stats    | Platform statistics  | Admin only |
| GET    | /api/admin/users    | List all users       | Admin only |
| DELETE | /api/admin/users/:id| Delete a user        | Admin only |

## Testing with cURL

**1. Register an employer:**
```bash
curl -X POST http://localhost:5003/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name":"Jane Smith",
    "email":"jane@techcorp.com",
    "password":"password123",
    "role":"employer",
    "company":"TechCorp"
  }'
```

**2. Register a candidate:**
```bash
curl -X POST http://localhost:5003/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name":"John Doe",
    "email":"john@mail.com",
    "password":"password123",
    "role":"candidate",
    "skills":["JavaScript","Node.js","React"],
    "bio":"Full-stack developer with 2 years experience"
  }'
```

**3. Post a job (as employer):**
```bash
curl -X POST http://localhost:5003/api/jobs \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <EMPLOYER_TOKEN>" \
  -d '{
    "title":"Backend Developer",
    "description":"Build REST APIs with Node.js",
    "company":"TechCorp",
    "location":"Remote",
    "type":"full-time",
    "salary":{"min":60000,"max":90000,"currency":"USD"},
    "skills":["Node.js","MongoDB","Express"],
    "experience":"1-3 years",
    "deadline":"2026-12-31"
  }'
```

**4. Search jobs with filters:**
```bash
# Text search
curl "http://localhost:5003/api/jobs?search=backend"

# Filter by location and type
curl "http://localhost:5003/api/jobs?location=remote&type=full-time"

# Filter by skills
curl "http://localhost:5003/api/jobs?skills=Node.js,React"

# Pagination
curl "http://localhost:5003/api/jobs?page=1&limit=5"
```

**5. Upload resume (as candidate):**
```bash
curl -X POST http://localhost:5003/api/auth/upload-resume \
  -H "Authorization: Bearer <CANDIDATE_TOKEN>" \
  -F "resume=@/path/to/resume.pdf"
```

**6. Apply for a job:**
```bash
curl -X POST http://localhost:5003/api/applications \
  -H "Authorization: Bearer <CANDIDATE_TOKEN>" \
  -F "jobId=<JOB_ID>" \
  -F "coverLetter=I am very interested in this role." \
  -F "resume=@/path/to/resume.pdf"
```

**7. View my applications (candidate):**
```bash
curl http://localhost:5003/api/applications/my \
  -H "Authorization: Bearer <CANDIDATE_TOKEN>"
```

**8. View applications for a job (employer):**
```bash
curl http://localhost:5003/api/applications/job/<JOB_ID> \
  -H "Authorization: Bearer <EMPLOYER_TOKEN>"
```

**9. Update application status (employer):**
```bash
curl -X PATCH http://localhost:5003/api/applications/<APP_ID>/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <EMPLOYER_TOKEN>" \
  -d '{"status":"shortlisted"}'
```

**10. Register admin and view stats:**
```bash
curl -X POST http://localhost:5003/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Admin","email":"admin@platform.com","password":"password123","role":"admin"}'

curl http://localhost:5003/api/admin/stats \
  -H "Authorization: Bearer <ADMIN_TOKEN>"
```

## Application Status Flow

```
applied → reviewing → shortlisted → interview → offered
                                              → rejected
candidate can: withdrawn (at any stage)
```

## Project Structure

```
task4-job-board/
├── server.js
├── models/
│   ├── User.js
│   ├── Job.js
│   └── Application.js
├── routes/
│   ├── authRoutes.js
│   ├── jobRoutes.js
│   ├── applicationRoutes.js
│   └── adminRoutes.js
├── middleware/
│   ├── auth.js
│   └── upload.js
├── uploads/            # Resume uploads stored here
├── .env.example
└── package.json
```
