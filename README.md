# U-THINK — AI-Based Personalized Career Guidance & Academic Explorer

**U-THINK** is an all-in-one AI-Based Personalized Career Guidance, academic stream exploration, and counseling platform designed specifically for students across India. It empowers students to discover, evaluate, and navigate secondary streams, diplomas, entrance exams, college options, and long-term career pathways.

---

## ✨ Key Features & Capabilities

- 🎓 **Academic Stream Explorer**: Detailed post-10th stream breakdowns including Science (Math/Bio), Commerce, Arts/Humanities, Polytechnic/Diploma, ITI, Paramedical, and Vocational streams.
- 🎯 **AI Aptitude Assessment**: Interactive diagnostic quiz evaluating analytical, creative, and technical skills to recommend optimal academic streams and specializations.
- 🤖 **Gemini AI Counselor**: Real-time AI counseling modal providing instant advice on entrance exam preparation (JEE, NEET, CUET), stream choices, and career transitions.
- 🗺️ **Dynamic AI Career Roadmaps**: Customized, AI-generated step-by-step career blueprints tailored to individual student profiles and long-term goals.
- 📝 **Entrance Exams Directory & Reminders**: Filterable database of national and state-level entrance exams (Engineering, Medical, Law, Defence, Management, Study Abroad, State PCS, PSCs) with personal exam deadline reminders.
- 🏛️ **College Finder**: Comprehensive listing of Indian colleges and universities filterable by stream, location, NIRF rankings, and course offerings.
- 💼 **Job & Specialization Explorer**: Industry career insights featuring live job roles, salary expectations, required skill matrices, and specialization deep-dives.
- 👤 **Student Dashboard & Profile Onboarding**: Guided multi-step profile setup wizard, saved pathways manager, tracked exams, quiz history, and personal settings.

---

## 🛠️ Technology Stack

### Frontend

- **Framework**: React 19 + Vite 6
- **Language**: TypeScript 5.8
- **Styling**: Tailwind CSS v4 + Autoprefixer
- **Animations**: Motion (Framer Motion v12)
- **Icons**: Lucide React
- **Routing**: React Router v7
- **AI Client**: `@google/genai`

### Backend

- **Runtime**: Node.js (ES Modules)
- **Framework**: Express v4
- **Language**: TypeScript 5.8 (with `tsx` live reload)
- **Database ORM**: Mongoose v8
- **Authentication**: JWT (`jsonwebtoken`) & `bcryptjs`
- **AI Integration**: `@google/genai` (Google Gemini AI API)
- **HTTP Client**: Axios

### Database

- **Database Engine**: MongoDB
- **Data Utilities**: Custom Node.js & Python dataset generation and patch scripts

---

## 📁 Repository Structure

```text
remix_--u-think (1)/
├── frontend/                 ← React + Vite + Tailwind CSS Single-Page App
│   ├── src/
│   │   ├── api/              ← Axios REST client modules (auth, college, exam, roadmap, profile, etc.)
│   │   ├── components/       ← UI Components (Header, ExamsDirectory, CollegeFinder, JobFinder, StreamsList, StudentDashboard, AICounselorModal, etc.)
│   │   ├── contexts/         ← AuthContext & global state providers
│   │   ├── data/             ← Static datasets (career details, stream mapping)
│   │   ├── hooks/            ← Custom React hooks
│   │   ├── pages/            ← Page views (ProfileSetup, Roadmap)
│   │   ├── services/         ← Gemini AI client service integration
│   │   └── types/            ← TypeScript interface definitions
│   ├── index.html
│   ├── vite.config.ts
│   └── package.json
│
├── backend/                  ← Node.js + Express + TypeScript REST API Server
│   ├── src/
│   │   ├── config/           ← MongoDB connection & Gemini AI configuration
│   │   ├── controllers/      ← Auth, profile, college, and job route logic
│   │   ├── middleware/       ← Auth verification & global error handling
│   │   ├── models/           ← Mongoose models (User, CareerPath, Roadmap)
│   │   ├── routes/           ← Express API route endpoints
│   │   ├── services/         ← AI counselor & aptitude evaluation logic
│   │   └── index.ts          ← Express application entry point
│   └── package.json
│
├── database/                 ← MongoDB schemas, seeders & utility scripts
│   ├── models/               ← Mongoose schemas (User, QuizResult, SavedPathway, TrackedExam, Reminder)
│   ├── seeds/                ← Seed data scripts (seedExams.js)
│   ├── scripts/              ← Exam patch, degree generator & maintenance scripts (.js, .cjs, .py)
│   ├── initDB.js             ← Database initialization script
│   └── README.MD             ← Database documentation
│
├── package.json              ← Monorepo workspace configuration & runner scripts
└── requirements.txt          ← Comprehensive workspace dependency snapshot
```

---

## ⚙️ Environment Configuration

Before running the application, configure your environment files:

### 1. Backend (`backend/.env`)

Create a `.env` file in the `backend/` directory:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/u-think
JWT_SECRET=your_jwt_secret_key_here
GEMINI_API_KEY=your_gemini_api_key_here
```

### 2. Frontend (`frontend/.env`)

Create a `.env` file in the `frontend/` directory:

```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```

---

## 🚀 Quick Start & Installation

### 1. Install Dependencies

From the workspace root directory:

```bash
# Install root dependencies
npm install

# Install frontend dependencies
cd frontend && npm install

# Install backend dependencies
cd ../backend && npm install
```

### 2. Initialize Database & Seed Data

Ensure MongoDB is running locally or provide a valid `MONGODB_URI`, then run:

```bash
# From workspace root
npm run seed
npm run init:db
```

### 3. Start Development Servers

Run both frontend and backend concurrently from the workspace root:

```bash
npm run dev
```

- **Frontend Application**: [http://localhost:3000](http://localhost:3000) (or [http://localhost:5173](http://localhost:5173))
- **Backend API Server**: [http://localhost:5000](http://localhost:5000)
- **API Health Check**: [http://localhost:5000/api/health](http://localhost:5000/api/health)

---

## 🔌 API Endpoints Summary

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Server health check & status |
| `POST` | `/api/auth/register` | Register a new student account |
| `POST` | `/api/auth/login` | Authenticate user & get JWT token |
| `GET` | `/api/auth/me` | Fetch currently authenticated user |
| `GET` / `PUT` | `/api/profile` | View or update student profile details |
| `POST` | `/api/aptitude/evaluate` | Evaluate aptitude test answers via AI |
| `POST` | `/api/ai/counselor` | Interactive query to AI Career Counselor |
| `POST` | `/api/roadmap/generate` | Generate personalized career roadmap |
| `GET` | `/api/exams` | Search & filter entrance exams |
| `POST` | `/api/exams/track` | Save or untrack entrance exam |
| `GET` | `/api/reminders` | Fetch exam deadline reminders |
| `GET` | `/api/colleges` | Search & filter college directory |
| `GET` | `/api/jobs` | Search industry career roles & insights |

---

## 📄 Dependency Snapshot

All project dependencies for root, backend, and frontend are frozen in [requirements.txt](file:///c:/Users/dhara/OneDrive/Desktop/remix_--u-think%20%281%29/requirements.txt).

---

Built for empowering students in India with verified educational pathways and AI-Based Personalized Career Guidance.

