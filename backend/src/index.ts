import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';

// Routes
import healthRoutes from './routes/healthRoutes.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import quizRoutes from './routes/quizRoutes.js';
import pathwayRoutes from './routes/pathwayRoutes.js';
import examRoutes from './routes/examRoutes.js';
import reminderRoutes from './routes/reminderRoutes.js';
import jobRoutes from './routes/jobRoutes.js';
import collegeRoutes from './routes/collegeRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import roadmapRoutes from './routes/roadmapRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import { syncVerifiedNotifications } from './services/notificationService.js';

// Middleware
import { errorHandler } from './middleware/errorHandler.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Global Middleware ────────────────────────────────────────────
app.use(cors({
  origin: (origin, callback) => {
    // Allow any localhost origin (any port) or no origin (curl/Postman)
    if (!origin || /^http:\/\/localhost(:\d+)?$/.test(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logger
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ─── Routes ──────────────────────────────────────────────────────
app.get('/', (_req, res) => {
  res.json({
    name: 'U-THINK API',
    status: 'ok',
    documentation: '/api/health',
  });
});

app.use('/api', healthRoutes);
app.use('/api/auth', authRoutes);     // MongoDB Auth (register, login, me)
app.use('/api/users', userRoutes);
app.use('/api', aiRoutes);            // /api/aptitude/evaluate, /api/ai/counselor
app.use('/api/quiz', quizRoutes);
app.use('/api/pathways', pathwayRoutes);
app.use('/api/exams', examRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/colleges', collegeRoutes);
app.use('/api/profile', profileRoutes);  // Student profile CRUD
app.use('/api/roadmap', roadmapRoutes);  // AI Career Roadmap generation
app.use('/api/notifications', notificationRoutes); // Real-time Job & Exam notifications

// ─── Global Error Handler ─────────────────────────────────────────
app.use(errorHandler);

// ─── Start Server ─────────────────────────────────────────────────
connectDB()
  .then(() => {
    syncVerifiedNotifications().catch(console.error);
    app.listen(PORT, () => {
      console.log(`\n🚀 U-THINK Backend running on http://localhost:${PORT}`);
      console.log(`   Health Check: http://localhost:${PORT}/api/health\n`);
    });
  })
  .catch((err) => {
    console.error('❌ Failed to connect to MongoDB:', err.message);
    process.exit(1);
  });

export default app;
