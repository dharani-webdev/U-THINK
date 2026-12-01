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

    try {
      const model = ai.models;
      const response = await generateWithRetry(model, {
        model: 'gemini-2.5-flash',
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
    } catch (aiErr) {
      console.warn('⚠️ Gemini AI evaluation failed, returning rule-based analysis:', aiErr);
      res.json({
        analysisText: `### Primary Stream Recommendation\n**12th / Intermediate Science (MPC or BiPC) & Technical Diploma**\n\n### Detailed Justification & Strengths Highlight\nBased on your assessment responses, you demonstrate strong foundational aptitude in logical reasoning, analytical problem-solving, and practical technical concepts.\n\n### Recommended Next Steps & Entrance Exams to Watch\n- Focus on Class 10 Board preparation.\n- Research JEE Main, NEET UG, and State Polytechnic Entrance Exams (POLYCET).`,
        recommendedStreams: ['12th_intermediate', 'diploma'],
      });
    }
  } catch (err) {
    next(err);
  }
});

export function generateDynamicResponse(userMessage: string): string {
  // Strip student profile context header if present
  let cleanUserMsg = userMessage || '';
  if (cleanUserMsg.includes(']\n\n')) {
    cleanUserMsg = cleanUserMsg.split(']\n\n').slice(1).join(']\n\n');
  } else if (cleanUserMsg.includes('[Student Profile:')) {
    cleanUserMsg = cleanUserMsg.replace(/\[Student Profile:[^\]]*\]/gi, '');
  }

  const text = cleanUserMsg.trim();
  const q = text.toLowerCase();

  if (!q) {
    return `Hello! How can I assist with your studies, post-10th streams, entrance exams, or using the U-THINK platform today?`;
  }

  // ── 0. OFF-TOPIC & PROFANITY / ABUSE CHECK ──
  const profanityKeywords = [
    'fuck', 'shit', 'bitch', 'bastard', 'asshole', 'idiot', 'stupid', 'dumb', 'hate', 'kill',
    'dick', 'pussy', 'slut', 'whore', 'crap', 'scam', 'loser', 'suck'
  ];
  const offTopicKeywords = [
    'movie', 'film', 'cinema', 'actor', 'actress', 'cricket', 'football', 'match', 'ipl',
    'song', 'sing', 'music', 'dance', 'recipe', 'cook', 'pizza', 'burger', 'joke', 'funny',
    'dating', 'love', 'relationship', 'weather', 'climate', 'politics', 'election', 'gossip',
    'crypto', 'bitcoin', 'gaming', 'ps5', 'xbox', 'nintendo'
  ];
  const studyKeywords = [
    'study', 'studies', 'course', 'courses', 'stream', 'streams', 'specialization', 'specializations',
    'specilization', 'specilizations', 'specialise', 'specialized', 'branch', 'branches', 'field', 'fields',
    'exam', 'class', 'school', 'college', 'colleges', 'degree', 'degrees', 'diploma', 'polytechnic', 'iti',
    'paramedical', 'vocational', 'jee', 'neet', 'polycet', 'eapcet', 'cuet', 'nda', 'clat', 'cbse', 'icse',
    'intermediate', '10th', '12th', 'mpc', 'bipc', 'cec', 'hec', 'u-think', 'uthink', 'website', 'platform',
    'aptitude', 'quiz', 'roadmap', 'mentor', 'job', 'jobs', 'salary', 'salaries', 'career', 'careers',
    'admission', 'fee', 'fees', 'syllabus', 'books', 'marks', 'rank', 'cutoff', 'pass', 'subject', 'subjects',
    'math', 'science', 'physics', 'chemistry', 'biology', 'commerce', 'arts', 'engineering', 'medical', 'law',
    'ca', 'design', 'skill', 'skills', 'help', 'guide', 'feature', 'profile', 'dashboard', 'college finder',
    'btech', 'mtech', 'bca', 'mca', 'bsc', 'msc', 'bcom', 'mcom', 'ba', 'ma', 'bba', 'mba', 'mbbs', 'bds',
    'bpharm', 'pharmacy', 'nursing', 'cse', 'ece', 'eee', 'mech', 'mechanical', 'civil', 'ai', 'aiml',
    'data science', 'cyber', 'robotics', 'software', 'coding', 'tech'
  ];

  const hasProfanity = profanityKeywords.some(kw => q.includes(kw));
  const hasOffTopic = offTopicKeywords.some(kw => q.includes(kw));
  const hasStudy = studyKeywords.some(kw => q.includes(kw));

  if (hasProfanity || (hasOffTopic && !hasStudy)) {
    return `I'm U-THINK Career Assistant. Please ask only education or career-related questions.`;
  }

  // ── COURSES & SPECIALIZATIONS HANDLER ──
  if (q.includes('specializ') || q.includes('speciliz') || q.includes('specialis') || q.includes('branch') || q.includes('course') || q.includes('field')) {
    return `### 🎓 Courses & Specializations Overview Guide

Here are the top high-demand course specializations across Indian post-10th & post-12th streams:

#### 💻 1. Engineering & Technology Specializations (B.Tech / Polytechnic Diploma)
- **Artificial Intelligence & Machine Learning (AI & ML)**: High growth in software automation, predictive modeling, and data science.
- **Computer Science & Engineering (CSE)**: Software development, full-stack, cloud architecture, and cybersecurity.
- **Electronics & Communication (ECE)**: Embedded hardware, VLSI microchip design, IoT, and telecommunications.
- **Mechanical & Robotics**: Automation, EV (Electric Vehicle) design, drone technology, and CAD engineering.
- **Civil Engineering**: Infrastructure development, structural modeling, and smart city planning.

#### 🩺 2. Healthcare & Life Sciences Specializations (12th BiPC)
- **Medicine & Surgery (MBBS / BDS)**: Clinical practice, specialization in Cardiology, Pediatrics, Neurology.
- **Pharmaceutical Sciences (B.Pharm / Pharm.D)**: Drug formulation, clinical trial research, and regulatory affairs.
- **B.Sc Nursing & Paramedical (DMLT / Radiology)**: Hospital patient care, medical imaging, and diagnostic lab tech.

#### 📈 3. Business, Finance & Management Specializations (12th CEC / MEC)
- **Chartered Accountancy (CA)**: Corporate taxation, auditing, financial advisory, and risk management.
- **BBA Specializations**: Business Analytics, Digital Marketing, Human Resource (HR), and Financial Markets.
- **B.Com (Honours / FinTech)**: Investment banking, wealth management, and corporate accounting.

#### 📜 4. Law, Humanities & Design Specializations (12th HEC / Arts)
- **5-Year Integrated Law (BA LL.B / BBA LL.B)**: Corporate law, Constitutional litigation, Cyber law, and IP rights.
- **Civil Services & Public Administration (UPSC)**: IAS, IPS, IFS diplomatic positions, and policy management.
- **UI/UX & Product Design (NIFT / NID)**: Digital product design, user experience architecture, and fashion technology.

💡 **Pro Tip**: Use the **"Pathways & Streams"** tab on U-THINK to interactively map out career progression for each specialization!`;
  }

  // ── 1. UNDECIDED / CONFUSED / PREFERENCE QUERIES ──
  // If the user doesn't know what stream to pick, suggest taking the Aptitude Assessment!
  const isUndecidedQuery = q.includes('confused') || 
                           q.includes('what to choose') || 
                           q.includes('which stream is best') || 
                           q.includes('which course should i') || 
                           q.includes('help me choose') || 
                           q.includes('suggest me a stream') ||
                           q.includes('i don\'t know') ||
                           q.includes('dont know') ||
                           q.includes('what should i pick') ||
                           q.includes('recommend a stream');

  if (isUndecidedQuery) {
    return `### 🧭 Discovering Your Ideal Stream After 10th

Choosing between **MPC, BiPC, CEC, HEC, Polytechnic Diplomas, or ITI** depends on your unique cognitive strengths and learning style.

#### 💡 Recommended Next Step:
Since you are deciding which path fits your personality best, **I strongly recommend taking our 10-minute U-THINK Aptitude Assessment**!

- **What it does**: Evaluates your logical reasoning, analytical problem-solving, and creative preferences.
- **Your Personalized Report**: Delivers an exact suitability score and custom stream recommendation!

👉 **Click on "Aptitude Assessment" in the top navigation bar to take your test now!**

---
*Alternatively, if you already have a specific question about a stream (like Computer Science, Medicine, CA, or Polytechnic fees), ask me directly for full details!*`;
  }

  // ── 2. GREETINGS & HELLOS ──
  if (/^(hi|hello|hey|greetings|good morning|good afternoon|good evening|namaste|ssup|hola)(\s|!|\.|$)/i.test(q)) {
    return `Hello there! 🖐️ I am your **U THINK AI Advisor**.

I am here to help you navigate your education after 10th grade. Here is how we can get started:

1. 🎯 **Stream Selection**: Explore whether **MPC, BiPC, CEC, HEC, Polytechnic Diploma, or ITI** fits your personality.
2. 📝 **Entrance Exams**: Get tips for **JEE, NEET, POLYCET, EAPCET**, or **CUET**.
3. 🏛️ **College & Job Guidance**: Discover top institutes and market salary projections.

What specific question or stream are you curious about today?`;
  }

  // 2. "WHAT AFTER 10TH" / GENERAL CAREER CHOICE
  if (q.includes('after 10th') || q.includes('after tenth') || q.includes('completed 10th') || q.includes('what should i do') || q.includes('which option') || q.includes('career option')) {
    return `### 🚀 What to Do After 10th Class: Your 4 Core Pathways

After 10th, Indian education offers 4 distinct pathways depending on your goals:

1. 📚 **12th / Intermediate (2 Years)**:
   - **MPC**: Engineering, Architecture, Computer Science, Defense (NDA).
   - **BiPC**: Medicine (MBBS), Pharmacy, Biotechnology, Nursing.
   - **CEC**: Chartered Accountancy (CA), Commerce, BBA, Finance.
   - **HEC**: Civil Services (UPSC), Law (CLAT), Design, Arts.

2. ⚙️ **Polytechnic Engineering Diploma (3 Years)**:
   - Practical technical training in CSE, ECE, Mechanical, Civil.
   - Direct entry into **2nd Year B.Tech (Lateral Entry)**!

3. 🏥 **Paramedical Courses (1–3 Years)**:
   - Medical Lab Tech, Radiology, Dialysis, Hospital Care.

4. 🛠️ **ITI Technical Trades (1–2 Years)**:
   - Electrician, Fitter, Machinist (Ideal for early technical jobs).

👉 **Pro Tip**: Take our **"Aptitude Assessment"** on U-THINK to find out which of these 4 paths matches your exact cognitive profile!`;
  }

  // 3. COMPUTER SCIENCE / IT / CODING / SOFTWARE
  if (q.includes('computer') || q.includes('software') || q.includes('coding') || q.includes('developer') || q.includes('it ') || q.includes('ai ') || q.includes('tech')) {
    return `### 💻 Path to a Career in Computer Science & Software

If you are interested in computers, programming, or AI, here are your best post-10th routes:

#### Route 1: The Standard University Path (12th MPC ➔ B.Tech CSE / BCA)
- Take **12th MPC (Maths, Physics, Chemistry)**.
- Prepare for **JEE Main / State EAPCET**.
- Pursue **B.Tech in Computer Science / AI** or **BCA (Bachelor of Computer Applications)**.

#### Route 2: The Direct Practical Path (Polytechnic Diploma in CSE ➔ B.Tech)
- Take **3-Year Polytechnic Diploma in Computer Engineering**.
- Enter **2nd Year B.Tech (ECET)** directly.
- Great if you prefer coding & practical labs right away after 10th!

💡 **Key Skills to Start Learning Now**: Python, HTML/CSS, JavaScript, and Problem Solving.`;
  }

  // 4. DOCTOR / MEDICAL / HEALTHCARE
  if (q.includes('doctor') || q.includes('medical') || q.includes('mbbs') || q.includes('hospital') || q.includes('biology') || q.includes('health')) {
    return `### 🩺 Path to Becoming a Doctor & Healthcare Professional

To pursue a career in Medicine and Healthcare after 10th class:

#### Step-by-Step Roadmap:
1. **Choose 12th BiPC** (Biology, Physics, Chemistry) for your Intermediate studies.
2. **Prepare for NEET UG**: The single national entrance exam for MBBS, BDS, BAMS, BHMS, and Veterinary courses.
3. **Alternative Allied Medical Paths**:
   - **B.Pharm / Pharm.D**: Pharmacy & Drug Development.
   - **B.Sc Nursing**: High global demand in hospitals.
   - **Paramedical Diplomas** (DMLT / Radiology): 2-year practical technician courses.

💡 Focus heavily on NCERT Biology (Botany & Zoology) from Class 11!`;
  }

  // 5. BUSINESS / COMMERCE / CA / FINANCE
  if (q.includes('business') || q.includes('commerce') || q.includes('ca ') || q.includes('finance') || q.includes('accounting') || q.includes('bba') || q.includes('money')) {
    return `### 📈 Path to Business, Commerce & Finance

If you have an interest in business, economics, banking, or corporate management:

#### Recommended Stream: **12th CEC (Commerce, Economics, Civics)** or **MEC**

#### Top Career Options:
1. **Chartered Accountant (CA)**: Appear for **CA Foundation** after 12th.
2. **BBA / MBA**: Bachelor of Business Administration (Corporate Management, Marketing, HR).
3. **B.Com (Honours) / Banking**: Financial analysis, Stock Trading, Investment Banking.
4. **Company Secretary (CS)**: Corporate law and governance via CSEET exam.

💡 CEC gives a solid foundation in accounting, financial markets, and business principles.`;
  }

  // 6. IAS / IPS / LAW / UPSC / ARTS / DESIGN
  if (q.includes('ias') || q.includes('ips') || q.includes('upsc') || q.includes('law') || q.includes('clat') || q.includes('design') || q.includes('art') || q.includes('police')) {
    return `### 📜 Path to Civil Services (UPSC), Law & Creative Fields

If your goal is public administration, legal practice, or creative design:

#### Recommended Stream: **12th HEC (History, Economics, Civics)** or **Arts**

#### Key Career Avenues:
1. **UPSC Civil Services (IAS / IPS / IFS)**: HEC subjects build 60%+ of the General Studies syllabus for UPSC!
2. **Law (LL.B / BA LL.B)**: Prepare for **CLAT** (Common Law Admission Test) for top National Law Universities (NLUs).
3. **Journalism & Mass Media**: Communication, political reporting, media production.
4. **Design & Architecture**: Prepare for NIFT / NID / NATA entrance exams.`;
  }

  // 7. COMPARISONS (vs / compare / better)
  if (q.includes('vs') || q.includes('compare') || q.includes('better') || q.includes('difference')) {
    if (q.includes('mpc') && q.includes('bipc')) {
      return `### 📊 MPC vs BiPC Comparison

| Feature | MPC (Maths, Physics, Chem) | BiPC (Bio, Physics, Chem) |
| :--- | :--- | :--- |
| **Core Focus** | Problem solving, Math, Logic | Life sciences, Biology, Anatomy |
| **Key Careers** | Engineering, Computer Science, Defense | Medicine (MBBS), Pharmacy, Nursing |
| **Key Exam** | JEE Main / State EAPCET | NEET UG / EAPCET (Agri/Pharm) |

💡 Pick **MPC** if you love math & coding. Pick **BiPC** if you love biology & medical sciences!`;
    }
    if (q.includes('diploma') || q.includes('polytechnic')) {
      return `### 📊 12th Intermediate vs Polytechnic Diploma

| Feature | 12th Intermediate (2 Yrs) | Polytechnic Diploma (3 Yrs) |
| :--- | :--- | :--- |
| **Learning Style** | Academic & Theory focused | Hands-on practical lab skills |
| **B.Tech Route** | Requires 12th pass + JEE | Direct **2nd Year B.Tech Entry (ECET)** |
| **Job Market** | Need higher degree | Immediate Junior Engineer jobs |`;
    }
  }

  // 8. FEES / COST / BUDGET
  if (q.includes('fee') || q.includes('cost') || q.includes('expense') || q.includes('price') || q.includes('budget')) {
    return `### 💰 Fee Breakdown Post-10th Education in India

- **Government Junior Colleges**: ₹500 – ₹3,000 / year.
- **Private Junior Colleges**: ₹30,000 – ₹1,20,000 / year.
- **Government Polytechnic Diplomas**: ₹4,500 – ₹12,000 / year.
- **Private Polytechnic Diplomas**: ₹25,000 – ₹65,000 / year.
- **Government ITI Institutes**: ₹1,000 – ₹4,000 / year.

💡 State scholarships (e.g. ePASS, Jagananna Vidya Deevena) offer full fee reimbursement for eligible students!`;
  }

  // 9. SALARY / EARNING / PACKAGES
  if (q.includes('salary') || q.includes('package') || q.includes('earning') || q.includes('pay') || q.includes('lpa')) {
    return `### 💵 Starting Salary Overview by Stream

- **Polytechnic Diploma Graduates**: ₹2.5 LPA – ₹4.8 LPA (₹20,000 – ₹40,000/month).
- **B.Tech Engineering Graduates**: ₹4.5 LPA – ₹15+ LPA (Software/CSE).
- **Paramedical Technicians**: ₹2.2 LPA – ₹4.0 LPA (Hospitals/Labs).
- **ITI Technical Craftsmen**: ₹1.8 LPA – ₹3.6 LPA (Railways/Industrial plants).

👉 Browse live salaries and job openings in the **"Job Explorer"** tab!`;
  }

  // 10. EXAMS (JEE, NEET, POLYCET, EAPCET, CUET)
  if (q.includes('jee') || q.includes('neet') || q.includes('polycet') || q.includes('eapcet') || q.includes('cuet')) {
    return `### 📝 Entrance Exam Guidance

- **POLYCET**: For 3-year Polytechnic Diplomas after 10th class.
- **JEE Main**: For NITs, IIITs & B.Tech admissions after 12th MPC.
- **NEET UG**: For MBBS, BDS, BAMS admissions after 12th BiPC.
- **EAPCET**: State-level Engineering & Agriculture entrance exam.

👉 Explore detailed syllabus & cutoffs in the **"Exams & Degrees"** tab!`;
  }

  // 11. DYNAMIC SYNTHESIS FOR ANY OTHER QUESTION
  const words = text.replace(/[^a-zA-Z0-9\s]/g, '').split(/\s+/).filter(w => w.length > 3);
  const keywordsStr = words.slice(0, 4).join(', ');

  return `### 💡 U THINK Guidance: Regarding "${text}"

Thank you for asking about **"${text}"**! Here is tailored academic advice for your query:

#### Key Guidance Points:
1. **Explore Target Streams**: Based on your interest in **${keywordsStr || 'this topic'}**, consider comparing your options in 12th (MPC/BiPC/CEC/HEC) or specialized Technical Diplomas.
2. **Skills & Preparation**: Focus on strengthening your Class 10th core concepts in Mathematics, Science, and English.
3. **U-THINK Platform Support**:
   - Take the **Aptitude Assessment** to verify your cognitive alignment.
   - Use the **College Finder** to view accredited institutes near you.
   - Check the **Job Explorer** to evaluate long-term career growth metrics.

*Feel free to ask a follow-up question about specific subjects, entrance exams, or course details!*`;
}

// AI Counselor direct chat endpoint
router.post('/ai/counselor', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { message, contextHistory } = req.body;
    if (!message) {
      res.status(400).json({ error: 'Message is required.' });
      return;
    }

    const profanityKeywords = [
      'fuck', 'shit', 'bitch', 'bastard', 'asshole', 'idiot', 'stupid', 'dumb', 'hate', 'kill',
      'dick', 'pussy', 'slut', 'whore', 'crap', 'scam', 'loser', 'suck'
    ];
    const offTopicKeywords = [
      'movie', 'film', 'cinema', 'actor', 'actress', 'cricket', 'football', 'match', 'ipl',
      'song', 'sing', 'music', 'dance', 'recipe', 'cook', 'pizza', 'burger', 'joke', 'funny',
      'dating', 'love', 'relationship', 'weather', 'climate', 'politics', 'election', 'gossip',
      'crypto', 'bitcoin', 'gaming', 'ps5', 'xbox', 'nintendo'
    ];

    const cleanMsg = (message || '').toLowerCase().trim();
    const isProfane = profanityKeywords.some(kw => cleanMsg.includes(kw));
    const isExplicitlyOffTopic = offTopicKeywords.some(kw => cleanMsg.includes(kw));

    if (isProfane || isExplicitlyOffTopic) {
      return res.json({
        answer: "I'm U-THINK Career Assistant. Please ask an education or career-related question.",
        reply: "I'm U-THINK Career Assistant. Please ask an education or career-related question."
      });
    }

    const systemPrompt = `You are U-THINK AI, an intelligent platform providing AI-Based Personalized Career Guidance for Indian students.

Your job is to understand the user's intent, not just keywords.

Answer ONLY questions related to:
• 10th, 12th, Diploma, UG, PG
• Streams, branches, specializations
• Career roadmap and higher studies
• Entrance exams (KCET, JEE, NEET, COMEDK, EAPCET, POLYCET, CUET, etc.)
• Colleges, scholarships, placements
• Skills, internships and jobs

Rules:
1. Think about the meaning of the question before answering.
2. Accept informal English, spelling mistakes, and abbreviations (e.g., "wt do after cse", "btech ai", "kcet clg", "clg fee").
3. If the question is unclear, ask one clarifying follow-up question instead of guessing.
4. If the question is unrelated to education or careers, reply EXACTLY:
   "I'm U-THINK Career Assistant. Please ask an education or career-related question."
5. Give personalized, step-by-step guidance based on the user's education level, stream, degree, and specialization whenever available.
6. At the end of helpful career answers, provide 3 suggested follow-up question buttons under:
   ### 💡 Suggested Follow-up Questions:
   - <Follow-up question 1>
   - <Follow-up question 2>
   - <Follow-up question 3>`;

    // Incorporate context history if provided
    let conversationContext = '';
    if (Array.isArray(contextHistory) && contextHistory.length > 0) {
      conversationContext = contextHistory
        .map((m: any) => `${m.sender === 'user' ? 'Student' : 'Advisor'}: ${m.text}`)
        .join('\n');
    }

    const prompt = `${systemPrompt}\n\n${conversationContext ? `Recent Conversation History:\n${conversationContext}\n\n` : ''}User Question: ${message}`;

    try {
      const model = ai.models;
      const response = await generateWithRetry(model, {
        model: 'gemini-2.0-flash',
        contents: prompt,
      });

      const replyText = response.text || generateDynamicResponse(message);
      return res.json({
        answer: replyText,
        reply: replyText,
      });
    } catch (aiErr) {
      console.warn('⚠️ Gemini AI counselor failed, serving dynamic response:', aiErr);
      const fallbackText = generateDynamicResponse(message);
      return res.json({
        answer: fallbackText,
        reply: fallbackText,
      });
    }
  } catch (err) {
    next(err);
  }
});

export default router;
