import { Router, Response, NextFunction } from 'express';
import { protect, AuthRequest } from '../middleware/authMiddleware.js';
import Roadmap from '../models/Roadmap.js';
import User from '../models/User.js';
import { generateCareerRoadmap, regenerateDownstream, generateLevelSpecificAssessment, deriveExamAndDegreeFromLevelAndStream } from '../services/careerEngine.js';

const router = Router();

/**
 * @route   GET /api/roadmap
 * @desc    Get the user's saved roadmap (if any)
 * @access  Private (JWT)
 */
router.get('/', protect, async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const saved = await Roadmap.findOne({ userId: req.user?.id });
    if (!saved) {
      res.json({ exists: false });
      return;
    }
    const userDoc = await User.findById(req.user?.id);
    const derived = deriveExamAndDegreeFromLevelAndStream(userDoc || {});

    const displayAiExam = derived.exam;
    const displaySelectedExam = derived.exam;
    const displayAiDegree = derived.degree;
    const displaySelectedDegree = derived.degree;

    res.json({
      exists: true,
      roadmap: saved.stages,
      classLevel: saved.classLevel,
      stream: saved.stream,
      targetGoal: saved.targetGoal,
      aiSuggestedExam: displayAiExam,
      selectedExam: displaySelectedExam,
      aiSuggestedDegree: displayAiDegree,
      selectedDegree: displaySelectedDegree,
      jobs: (saved as any).jobs || [],
      pgOptions: (saved as any).pgOptions || [],
      phdOptions: (saved as any).phdOptions || [],
      roadmapVersion: saved.roadmapVersion,
      updatedAt: (saved as any).updatedAt,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/roadmap/assessment/generate
 * @desc    Generate a level-specific assessment quiz
 * @access  Private (JWT)
 */
router.post('/assessment/generate', protect, async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authUser = req.user;
    if (!authUser) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }
    const userDoc = await User.findById(authUser.id);
    const user = userDoc || authUser;
    const questions = await generateLevelSpecificAssessment(user as any);
    res.json({ questions });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/roadmap
 * @desc    Generate a new career roadmap via the AI Career Engine
 * @access  Private (JWT)
 */
router.post('/', protect, async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authUser = req.user;
    if (!authUser) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const userDoc = await User.findById(authUser.id);
    const user = userDoc || authUser;

    const { selectedExam, selectedDegree, aptitudeResult, assessmentAnswers } = req.body;

    const effectiveExam = selectedExam || (user as any).targetExam || undefined;
    const effectiveDegree = selectedDegree || (user as any).degree || undefined;

    // Run the full AI Career Engine pipeline using the user's MongoDB profile
    const result = await generateCareerRoadmap(
      user as any,
      { selectedExam: effectiveExam, selectedDegree: effectiveDegree },
      aptitudeResult,
      assessmentAnswers
    );

    const finalSelectedExam = selectedExam || (user as any).targetExam || result.aiSuggestedExam;
    const finalSelectedDegree = selectedDegree || (user as any).degree || result.aiSuggestedDegree;

    // Save / update in MongoDB
    let saved = await Roadmap.findOne({ userId: authUser.id });
    if (saved) {
      saved.roadmapVersion += 1;
      saved.classLevel = result.context.levelLabel;
      saved.stream = result.context.streamLabel;
      saved.targetGoal = (user as any).targetExam || '';
      saved.aiSuggestedExam = result.aiSuggestedExam;
      saved.selectedExam = finalSelectedExam;
      saved.aiSuggestedDegree = result.aiSuggestedDegree;
      saved.selectedDegree = finalSelectedDegree;
      saved.stages = result.stages;
      (saved as any).jobs = result.jobs;
      (saved as any).pgOptions = result.pgOptions;
      (saved as any).phdOptions = result.phdOptions;
      await saved.save();
    } else {
      saved = await Roadmap.create({
        userId: authUser.id,
        classLevel: result.context.levelLabel,
        stream: result.context.streamLabel,
        targetGoal: (user as any).targetExam || '',
        aiSuggestedExam: result.aiSuggestedExam,
        selectedExam: finalSelectedExam,
        aiSuggestedDegree: result.aiSuggestedDegree,
        selectedDegree: finalSelectedDegree,
        roadmapVersion: 1,
        stages: result.stages,
        jobs: result.jobs,
        pgOptions: result.pgOptions,
        phdOptions: result.phdOptions,
      });
    }

    res.json({
      roadmap: result.stages,
      classLevel: result.context.levelLabel,
      stream: result.context.streamLabel,
      context: {
        level: result.context.levelLabel,
        stream: result.context.streamLabel,
        branch: result.context.branch,
      },
      aiSuggestedExam: result.aiSuggestedExam,
      selectedExam: saved.selectedExam,
      aiSuggestedDegree: result.aiSuggestedDegree,
      selectedDegree: saved.selectedDegree,
      jobs: result.jobs,
      pgOptions: result.pgOptions,
      phdOptions: result.phdOptions,
      roadmapVersion: saved.roadmapVersion,
      generatedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('⚠️ Unexpected error during roadmap endpoint execution:', error);
    try {
      const authUser = req.user;
      const userDoc = authUser ? await User.findById(authUser.id) : null;
      const user = userDoc || authUser || {};
      const fallbackResult = await generateCareerRoadmap(user as any, {}, undefined, undefined);

      res.json({
        roadmap: fallbackResult.stages,
        classLevel: fallbackResult.context.levelLabel,
        stream: fallbackResult.context.streamLabel,
        context: {
          level: fallbackResult.context.levelLabel,
          stream: fallbackResult.context.streamLabel,
          branch: fallbackResult.context.branch,
        },
        aiSuggestedExam: fallbackResult.aiSuggestedExam,
        selectedExam: fallbackResult.aiSuggestedExam,
        aiSuggestedDegree: fallbackResult.aiSuggestedDegree,
        selectedDegree: fallbackResult.aiSuggestedDegree,
        jobs: fallbackResult.jobs,
        pgOptions: fallbackResult.pgOptions,
        phdOptions: fallbackResult.phdOptions,
        roadmapVersion: 1,
        generatedAt: new Date().toISOString(),
      });
    } catch (fallbackErr) {
      next(fallbackErr);
    }
  }
});

/**
 * @route   PUT /api/roadmap/edit
 * @desc    User Edit Engine — update choices and regenerate downstream (jobs, PG, PhD)
 * @access  Private (JWT)
 */
router.put('/edit', protect, async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authUser = req.user;
    if (!authUser) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const userDoc = await User.findById(authUser.id);
    const user = userDoc || authUser;

    const { selectedExam, selectedDegree, selectedSpecialization } = req.body;

    const effectiveExam = selectedExam || (user as any).targetExam || '';
    const effectiveDegree = selectedDegree || (user as any).degree || '';
    const effectiveSpec = selectedSpecialization || (user as any).specialization || '';

    // Regenerate only the downstream: jobs, PG, PhD
    const downstream = await regenerateDownstream(
      user as any,
      effectiveExam,
      effectiveDegree,
      effectiveSpec
    );

    // Update saved roadmap
    const saved = await Roadmap.findOne({ userId: user.id });
    if (saved) {
      if (selectedExam) saved.selectedExam = selectedExam;
      if (selectedDegree) saved.selectedDegree = selectedDegree;
      (saved as any).jobs = downstream.jobs;
      (saved as any).pgOptions = downstream.pgOptions;
      (saved as any).phdOptions = downstream.phdOptions;
      await saved.save();
    }

    res.json({
      selectedExam: saved?.selectedExam || selectedExam,
      selectedDegree: saved?.selectedDegree || selectedDegree,
      jobs: downstream.jobs,
      pgOptions: downstream.pgOptions,
      phdOptions: downstream.phdOptions,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
