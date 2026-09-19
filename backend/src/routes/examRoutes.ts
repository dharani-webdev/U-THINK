import { Router, Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';

const router = Router();

const getTrackedExamModel = (): mongoose.Model<any> => {
  const existing = mongoose.models.TrackedExam as mongoose.Model<any> | undefined;
  if (existing) {
    return existing;
  }
  const TrackedExamSchema = new mongoose.Schema(
    {
      userId: { type: String, required: true, index: true },
      examId: { type: String, required: true },
      examName: { type: String, required: true },
      examDate: { type: String, default: '' },
      status: {
        type: String,
        enum: ['upcoming', 'preparing', 'appeared', 'completed'],
        default: 'upcoming',
      },
    },
    { timestamps: true }
  );
  return mongoose.model('TrackedExam', TrackedExamSchema) as mongoose.Model<any>;
};

// Track an exam
router.post('/tracked', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId, examId, examName, examDate, status } = req.body;
    if (!userId || !examId || !examName) {
      res.status(400).json({ error: 'userId, examId, and examName are required.' });
      return;
    }

    const TrackedExam = getTrackedExamModel();
    const exam = await TrackedExam.create({
      userId,
      examId,
      examName,
      examDate,
      status: status || 'upcoming',
    });

    res.status(201).json(exam);
  } catch (err) {
    next(err);
  }
});

// Get tracked exams for user
router.get('/tracked', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.query.userId as string;
    if (!userId) {
      res.status(400).json({ error: 'userId query parameter is required.' });
      return;
    }

    const TrackedExam = getTrackedExamModel();
    const exams = await TrackedExam.find({ userId }).sort({ createdAt: -1 });
    res.json(exams);
  } catch (err) {
    next(err);
  }
});

// Update status of tracked exam
router.patch('/tracked/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status, examDate } = req.body;
    const TrackedExam = getTrackedExamModel();

    const updated = await TrackedExam.findByIdAndUpdate(
      id,
      {
        ...(status && { status }),
        ...(examDate !== undefined && { examDate }),
      },
      { new: true }
    );

    if (!updated) {
      res.status(404).json({ error: 'Tracked exam not found.' });
      return;
    }

    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// Delete a tracked exam
router.delete('/tracked/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const TrackedExam = getTrackedExamModel();
    await TrackedExam.findByIdAndDelete(id);
    res.json({ message: 'Tracked exam deleted successfully.' });
  } catch (err) {
    next(err);
  }
});

export default router;
