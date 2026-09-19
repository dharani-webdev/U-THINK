import { Router, Request, Response, NextFunction } from 'express';
import { ai, generateWithRetry } from '../config/gemini.js';

const router = Router();

// Evaluate Aptitude Test results using Gemini AI
router.post('/aptitude/evaluate', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { answers } = req.body;
    if (!answers || !Array.isArray(answers)) {
      res.status(400).json({ error: 'Answers array is missing or invalid.' });
      return;
    }

    const prompt = `
      You are the Head Career Advisor at U THINK. A student after 10th grade has completed our custom aptitude assessment. Here is an overview of the questions they answered and the precise choices they made:

      ${answers
        .map(
          (ans: any, i: number) => `
      Question ${i + 1}: "${ans.question}"
      Category: "${ans.category}"
      Student Chosen Option: "${ans.choiceText}"
      `
        )
        .join('\n')}

      Based on these responses and their primary alignment with specific paths, please generate a highly professional, highly motivating, and detailed career pathway proposal.
      Be extremely specific to the fields of Indian post-10th academics:
      Options:
      - 12th / Intermediate (MPC for Engineering, BiPC for Medicine, CEC for Commerce/CS, HEC for Humanities, Arts, UPSC)
      - Polytechnic / Diploma in Engineering, Architecture, Management
      - Paramedical & Healthcare Allied Certificates/Diplomas
      - ITI (Industrial Training Institutes) Technical & Non-Technical Trades
      - Vocational Skills & Design Certifications

      Format your response in Markdown with standard headers:
      ### Primary Stream Recommendation
      ### Detailed Justification & Strengths Highlight
      ### Recommended Next Steps & Entrance Exams to Watch
    `;

    const model = ai.models;
    const response = await generateWithRetry(model, {
      model: 'gemini-3.6-flash',
      contents: prompt,
    });

    const analysisText = response.text || 'Unable to generate analysis at this time.';

    // Rough extraction of recommended streams
    const recommendedStreams: string[] = [];
    if (analysisText.includes('12th') || analysisText.includes('Intermediate')) recommendedStreams.push('12th_intermediate');
    if (analysisText.includes('Diploma') || analysisText.includes('Polytechnic')) recommendedStreams.push('diploma');
    if (analysisText.includes('Paramedical')) recommendedStreams.push('paramedical');
    if (analysisText.includes('ITI')) recommendedStreams.push('iti');
    if (analysisText.includes('Vocational')) recommendedStreams.push('vocational');

    res.json({
      analysisText,
      recommendedStreams: recommendedStreams.length ? recommendedStreams : ['12th_intermediate', 'diploma'],
    });
  } catch (err) {
    next(err);
  }
});

// AI Counselor direct chat endpoint
router.post('/ai/counselor', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { message, contextHistory } = req.body;
    if (!message) {
      res.status(400).json({ error: 'Message is required.' });
      return;
    }

    const systemPrompt = `You are U THINK AI Advisor, an expert career counselor for Indian students after 10th class. Provide clear, accurate, concise, and helpful advice on streams (12th MPC/BiPC/CEC/HEC, Diploma, ITI, Paramedical, Vocational), entrance exams, competitive tests, and career opportunities. Keep formatting clean using markdown.`;

    const prompt = `${systemPrompt}\n\nUser Question: ${message}`;

    const model = ai.models;
    const response = await generateWithRetry(model, {
      model: 'gemini-3.6-flash',
      contents: prompt,
    });

    res.json({
      reply: response.text || 'I am sorry, I am currently unable to answer. Please try again.',
    });
  } catch (err) {
    next(err);
  }
});

export default router;
