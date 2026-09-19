import { Router, Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';

const router = Router();

const getSavedPathwayModel = (): mongoose.Model<any> => {
  const existing = mongoose.models.SavedPathway as mongoose.Model<any> | undefined;
  if (existing) {
    return existing;
  }
  const SavedPathwaySchema = new mongoose.Schema(
    {
      userId: { type: String, required: true, index: true },
      specId: { type: String, required: true },
      specName: { type: String, required: true },
      notes: { type: String, default: '' },
    },
    { timestamps: true }
  );
  return mongoose.model('SavedPathway', SavedPathwaySchema) as mongoose.Model<any>;
};

// Save a pathway
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId, specId, specName, notes } = req.body;
    if (!userId || !specId || !specName) {
      res.status(400).json({ error: 'userId, specId, and specName are required.' });
      return;
    }

    const SavedPathway = getSavedPathwayModel();
    const pathway = await SavedPathway.create({ userId, specId, specName, notes });
    res.status(201).json(pathway);
  } catch (err) {
    next(err);
  }
});

// Fetch saved pathways for a user
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.query.userId as string;
    if (!userId) {
      res.status(400).json({ error: 'userId query parameter is required.' });
      return;
    }

    const SavedPathway = getSavedPathwayModel();
    const pathways = await SavedPathway.find({ userId }).sort({ createdAt: -1 });
    res.json(pathways);
  } catch (err) {
    next(err);
  }
});

// Delete a saved pathway
router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const SavedPathway = getSavedPathwayModel();
    await SavedPathway.findByIdAndDelete(id);
    res.json({ message: 'Saved pathway deleted successfully.' });
  } catch (err) {
    next(err);
  }
});

export default router;
