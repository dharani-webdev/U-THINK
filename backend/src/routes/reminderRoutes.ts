import { Router, Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';

const router = Router();

const getReminderModel = (): mongoose.Model<any> => {
  const existing = mongoose.models.Reminder as mongoose.Model<any> | undefined;
  if (existing) {
    return existing;
  }
  const ReminderSchema = new mongoose.Schema(
    {
      userId: { type: String, required: true, index: true },
      title: { type: String, required: true },
      date: { type: String, required: true },
      type: {
        type: String,
        enum: ['exam', 'application', 'result', 'general'],
        default: 'general',
      },
      isDone: { type: Boolean, default: false },
    },
    { timestamps: true }
  );
  return mongoose.model('Reminder', ReminderSchema) as mongoose.Model<any>;
};

// Create a reminder
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId, title, date, type } = req.body;
    if (!userId || !title || !date) {
      res.status(400).json({ error: 'userId, title, and date are required.' });
      return;
    }

    const Reminder = getReminderModel();
    const reminder = await Reminder.create({
      userId,
      title,
      date,
      type: type || 'general',
    });

    res.status(201).json(reminder);
  } catch (err) {
    next(err);
  }
});

// Get reminders for a user
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.query.userId as string;
    if (!userId) {
      res.status(400).json({ error: 'userId query parameter is required.' });
      return;
    }

    const Reminder = getReminderModel();
    const reminders = await Reminder.find({ userId }).sort({ date: 1 });
    res.json(reminders);
  } catch (err) {
    next(err);
  }
});

// Update a reminder (e.g. toggle completion)
router.patch('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { isDone, title, date, type } = req.body;
    const Reminder = getReminderModel();

    const updated = await Reminder.findByIdAndUpdate(
      id,
      {
        ...(isDone !== undefined && { isDone }),
        ...(title && { title }),
        ...(date && { date }),
        ...(type && { type }),
      },
      { new: true }
    );

    if (!updated) {
      res.status(404).json({ error: 'Reminder not found.' });
      return;
    }

    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// Delete a reminder
router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const Reminder = getReminderModel();
    await Reminder.findByIdAndDelete(id);
    res.json({ message: 'Reminder deleted successfully.' });
  } catch (err) {
    next(err);
  }
});

export default router;
