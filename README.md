# 🧠 OmIntelligence — MERN Stack AI Career Platform

> **Full-stack, company-grade AI career intelligence platform.**
> React + Node.js + Express + MongoDB — built for scale.

---

## 🏗 Architecture

```
OmIntelligence-MERN/
├── client/                     # React 18 + Vite + TailwindCSS
│   └── src/
│       ├── pages/              # 8 full feature pages
│       ├── components/         # Reusable UI + layout
│       ├── context/            # Auth context (JWT)
│       └── utils/              # Axios instance
└── server/                     # Node.js + Express API
    ├── routes/                 # REST API endpoints
    ├── models/                 # Mongoose schemas
    ├── middleware/             # JWT auth guard
    └── utils/                  # NLP engine (TF-IDF)
```

---

## ✨ Features

| Feature | Description |
|---|---|
| **🔐 Auth** | JWT register/login, protected routes, persistent sessions |
| **📄 Resume Analyzer** | PDF upload → TF-IDF match score, ATS score, keyword gap analysis, section breakdown |
| **🔍 Smart Job Matcher** | Live Adzuna + Remotive APIs, AI similarity ranking, location boost |
| **✏️ Resume Builder** | Step-by-step multi-section form with live preview |
| **🤖 Interview Coach** | 60+ questions, 7 categories, rule-based AI feedback, STAR framework |
| **📊 Career Analytics** | Score trend charts, application funnel, status pie chart (Recharts) |
| **📋 Application Tracker** | Full CRUD, status tracking, CSV export, search + filter |
| **⚙️ Settings** | Job preferences, location filters, email SMTP config |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or [MongoDB Atlas](https://cloud.mongodb.com) free tier)

### 1. Clone & Install
```bash
cd OmIntelligence-MERN

# Install root tools
npm install

# Install all dependencies (server + client)
npm run install:all
```

### 2. Configure Environment
```bash
# Copy and edit the server env file
cp server/.env.example server/.env
```

Edit `server/.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/omintelligence   # or your Atlas URI
JWT_SECRET=change_this_to_a_random_32char_string
ADZUNA_APP_ID=b841a9e9
ADZUNA_APP_KEY=a2cb932c2d2c2f9c142f75ee5a9bb7b0
EMAIL_USER=your@gmail.com
EMAIL_PASS=your_app_password
```

### 3. Run in Development
```bash
npm run dev
```
- 🖥 Frontend: **http://localhost:3000**
- 🔌 Backend API: **http://localhost:5000**

### 4. Build for Production
```bash
npm run build          # builds React → client/dist/
npm start              # starts Express server
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login`    | Sign in, get JWT |
| GET  | `/api/auth/me`       | Get current user |
| POST | `/api/resume/analyze` | Analyze PDF vs job desc |
| GET  | `/api/resume/history` | Past analysis history |
| GET  | `/api/jobs/match`    | Fetch + rank live jobs |
| GET  | `/api/applications`  | List applications |
| POST | `/api/applications`  | Create application |
| PUT  | `/api/applications/:id` | Update application |
| DELETE | `/api/applications/:id` | Delete application |
| GET  | `/api/analytics/summary` | Dashboard stats |
| GET  | `/api/interview/questions` | All questions |
| GET  | `/api/interview/random` | Random question |

---

## 🎨 Tech Stack

**Frontend**
- React 18 + Vite
- Tailwind CSS (custom design system)
- Framer Motion (animations)
- Recharts (data visualization)
- React Query (server state)
- React Router v6

**Backend**
- Node.js + Express
- MongoDB + Mongoose
- JSON Web Tokens (auth)
- pdf-parse (PDF text extraction)
- Multer (file uploads)
- Nodemailer (emails)
- Custom TF-IDF NLP engine

---

## ☁️ Deployment

### Render (recommended free tier)
1. Push to GitHub
2. Create **Web Service** → connect repo → set root to `server/` → `npm start`
3. Create **Static Site** → connect repo → root `client/` → build: `npm run build` → publish: `dist/`
4. Add all env vars in Render dashboard

### Docker Compose
```yaml
version: '3.8'
services:
  mongo:
    image: mongo:7
    volumes: [mongo_data:/data/db]
  server:
    build: ./server
    ports: ["5000:5000"]
    environment:
      MONGO_URI: mongodb://mongo:27017/omintelligence
    depends_on: [mongo]
  client:
    build: ./client
    ports: ["3000:80"]
volumes:
  mongo_data:
```

---

## 📄 License
MIT — free to use, modify, and deploy.

*Built with ❤️ · OmIntelligence v2.0*
