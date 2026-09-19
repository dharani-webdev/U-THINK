import { Router } from 'express';
import { searchJobs } from '../controllers/jobController.js';

const router = Router();

// GET /api/jobs?query=software&location=India
router.get('/', searchJobs);

export default router;
