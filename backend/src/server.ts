import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';

// Routes
import collegeRoutes from './routes/collegeRoutes.js';
// Add jobRoutes back here if you want to include job finder in this server
import jobRoutes from './routes/jobRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.SERVER_PORT || 5001;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Include both so job finder is not disturbed
app.use('/api/jobs', jobRoutes);
app.use('/api/colleges', collegeRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', server: 'College + Job Server' });
});

export const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server", error);
  }
};

export default app;
