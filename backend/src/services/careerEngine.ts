/**
 * AI Career Engine Service
 * ─────────────────────────────────────────────────────────────
 * Implements the 6 sub-systems from the U-THINK architecture:
 *   1. Level Detection
 *   2. Stream Detection
 *   3. Branch Detection
 *   4. Assessment Generator (reads existing quiz results)
 *   5. Analysis Engine (combines all signals)
 *   6. Roadmap Generator (calls Gemini AI)
 */

import { IUser } from '../models/User.js';
import CareerPath from '../models/CareerPath.js';
import { ai, generateWithRetry } from '../config/gemini.js';

// ─── Types ──────────────────────────────────────────────────────────

export type EducationLevel =
  | 'CLASS_10'
  | 'CLASS_11'
  | 'CLASS_12'
  | 'DIPLOMA'
  | 'UNDERGRADUATE'
  | 'POSTGRADUATE'
  | 'PHD'
  | 'OTHER';

export type StreamCategory =
  | 'SCIENCE_MATH'   // MPC, PCMC
  | 'SCIENCE_BIO'    // BiPC, PCMB
  | 'COMMERCE'       // CEC, HEC
  | 'ARTS'           // Arts, Humanities
  | 'VOCATIONAL'     // ITI, Polytechnic
  | 'UNKNOWN';

export interface BranchInfo {
  degree: string;
  specialization: string;
  field: string; // broader field: Engineering, Medical, Business, etc.
}

export interface StudentContext {
  level: EducationLevel;
  levelLabel: string;
  stream: StreamCategory;
  streamLabel: string;
  branch: BranchInfo;
  assessmentScore: number | null;
  careerGoal: string;
  interests: string[];
  location: string;
  marks: number | null;
  matchedPath: {
    nextCourses: string[];
    exams: string[];
    jobs: string[];
    colleges: string[];
  } | null;
}

export interface RoadmapStage {
  stage: number;
  title: string;
  duration: string;
  phase: 'CURRENT' | 'EXAM_PREP' | 'DEGREE' | 'SKILLS' | 'CAREER' | 'GROWTH';
  description: string;
  keyActions: string[];
  resources: string[];
  milestoneIcon: string;
  color: 'blue' | 'indigo' | 'violet' | 'emerald' | 'amber' | 'rose';
}

export interface RoadmapResult {
  stages: RoadmapStage[];
  context: StudentContext;
  aiSuggestedExam: string;
  aiSuggestedDegree: string;
  jobs: string[];
  pgOptions: string[];
  phdOptions: string[];
}

export interface AssessmentQuestion {
  id: string;
  question: string;
  options: string[];
}

export interface AssessmentAnswers {
  [questionId: string]: string;
}

// ═══════════════════════════════════════════════════════════════════
// 1. LEVEL DETECTION
// ═══════════════════════════════════════════════════════════════════

export function detectLevel(user: Partial<IUser>): { level: EducationLevel; label: string } {
  const cl = (user.classLevel || '').toLowerCase();
  const q  = (user.qualification || '').toLowerCase();

  if (cl.includes('10') || q === '10th')
    return { level: 'CLASS_10', label: 'Class 10th' };
  if (cl.includes('11'))
    return { level: 'CLASS_11', label: 'Class 11th' };
  if (cl.includes('12') || q === '12th')
    return { level: 'CLASS_12', label: 'Class 12th / Intermediate' };
  if (cl.includes('diploma') || q.includes('diploma'))
    return { level: 'DIPLOMA', label: 'Diploma' };
  if (cl.includes('undergrad') || q.includes('graduate') || cl.includes('b.tech') || cl.includes('btech'))
    return { level: 'UNDERGRADUATE', label: 'Undergraduate' };
  if (cl.includes('postgrad') || q.includes('pg') || cl.includes('m.tech') || cl.includes('mba'))
    return { level: 'POSTGRADUATE', label: 'Postgraduate' };
  if (cl.includes('phd') || q.includes('phd'))
    return { level: 'PHD', label: 'PhD' };

  return { level: 'OTHER', label: user.classLevel || 'Unknown level' };
}

// ═══════════════════════════════════════════════════════════════════
// 2. STREAM DETECTION
// ═══════════════════════════════════════════════════════════════════

export function detectStream(user: Partial<IUser>): { stream: StreamCategory; label: string } {
  const s = (user.stream || '').toLowerCase();
  const sub = (user.subgroup || '').toLowerCase();

  // Science + Math
  if (s.includes('mpc') || sub.includes('pcmc') || s.includes('pcm') || s.includes('mathematics'))
    return { stream: 'SCIENCE_MATH', label: 'Science (Mathematics)' };

  // Science + Bio
  if (s.includes('bipc') || sub.includes('pcmb') || sub.includes('pcb') || s.includes('biology'))
    return { stream: 'SCIENCE_BIO', label: 'Science (Biology)' };

  // Commerce
  if (s.includes('cec') || s.includes('hec') || s.includes('commerce'))
    return { stream: 'COMMERCE', label: 'Commerce' };

  // Arts
  if (s.includes('art') || s.includes('humanit'))
    return { stream: 'ARTS', label: 'Arts / Humanities' };

  // Vocational
  if (s.includes('vocational') || s.includes('iti') || s.includes('polytechnic'))
    return { stream: 'VOCATIONAL', label: 'Vocational / Technical' };

  return { stream: 'UNKNOWN', label: user.stream || 'Not specified' };
}

// ═══════════════════════════════════════════════════════════════════
// 3. BRANCH DETECTION
// ═══════════════════════════════════════════════════════════════════

export function detectBranch(user: Partial<IUser>): BranchInfo {
  const degree = user.degree || '';
  const spec = user.specialization || '';
  const degLower = degree.toLowerCase();

  let field = 'General';
  if (degLower.includes('engineering') || degLower.includes('b.tech') || degLower.includes('be'))
    field = 'Engineering';
  else if (degLower.includes('mbbs') || degLower.includes('bds') || degLower.includes('pharmacy') || degLower.includes('nursing'))
    field = 'Medical';
  else if (degLower.includes('bba') || degLower.includes('b.com') || degLower.includes('mba'))
    field = 'Business';
  else if (degLower.includes('b.sc') || degLower.includes('bsc'))
    field = 'Science';
  else if (degLower.includes('law') || degLower.includes('llb'))
    field = 'Law';
  else if (degLower.includes('design') || degLower.includes('b.des'))
    field = 'Design';
  else if (degLower.includes('architecture'))
    field = 'Architecture';
  else if (degLower.includes('agriculture'))
    field = 'Agriculture';

  return { degree, specialization: spec, field };
}

// ═══════════════════════════════════════════════════════════════════
// 4. ASSESSMENT GENERATOR (reads existing aptitude results)
// ═══════════════════════════════════════════════════════════════════

export function getAssessmentScore(aptitudeResult: any): number | null {
  if (!aptitudeResult) return null;
  // The aptitude result stored in the system has a score or percentage field
  if (typeof aptitudeResult.score === 'number') return aptitudeResult.score;
  if (typeof aptitudeResult.percentage === 'number') return aptitudeResult.percentage;
  if (typeof aptitudeResult.total === 'number' && typeof aptitudeResult.correct === 'number') {
    return Math.round((aptitudeResult.correct / aptitudeResult.total) * 100);
  }
  return null;
}

// ═══════════════════════════════════════════════════════════════════
// 5. ANALYSIS ENGINE — combines all signals
// ═══════════════════════════════════════════════════════════════════

export async function analyzeStudent(user: Partial<IUser>, aptitudeResult?: any): Promise<StudentContext> {
  const { level, label: levelLabel } = detectLevel(user);
  const { stream, label: streamLabel } = detectStream(user);
  const branch = detectBranch(user);
  const assessmentScore = getAssessmentScore(aptitudeResult);

  // Look up career path rules from MongoDB
  let matchedPath = null;
  if (user.qualification && user.stream) {
    const doc = await CareerPath.findOne({
      qualification: user.qualification,
      stream: user.stream,
      subgroup: user.subgroup || '',
    });
    if (doc) {
      matchedPath = {
        nextCourses: doc.nextCourses,
        exams: doc.exams,
        jobs: doc.jobs,
        colleges: doc.colleges,
      };
    }
  }

  return {
    level,
    levelLabel,
    stream,
    streamLabel,
    branch,
    assessmentScore,
    careerGoal: user.careerGoal || '',
    interests: user.interests || [],
    location: [user.city, user.state].filter(Boolean).join(', '),
    marks: user.marks ?? null,
    matchedPath,
  };
}

// ═══════════════════════════════════════════════════════════════════
// 6. ROADMAP GENERATOR — calls Gemini AI
// ═══════════════════════════════════════════════════════════════════

export async function generateLevelSpecificAssessment(user: Partial<IUser>): Promise<AssessmentQuestion[]> {
  const { level, label: levelLabel } = detectLevel(user);
  const { stream, label: streamLabel } = detectStream(user);
  const branch = detectBranch(user);
  
  const randomSeed = Math.floor(Math.random() * 1000000);
  const timestamp = Date.now();

  const themes = [
    'analytical problem-solving style, numerical aptitude, and domain preference',
    'practical application vs theoretical depth and engineering/medical/commerce inclination',
    'industry environment preference and career ambition scale',
    'technological aptitude, creative design, and real-world project scenarios',
    'learning pace, competitive exam readiness, adaptability, and leadership preference'
  ];

  const selectedTheme = themes[Math.floor(Math.random() * themes.length)];

  const prompt = `
You are an expert Indian career counselor at U THINK. Create a comprehensive, 7-question multiple-choice assessment to evaluate a student's readiness, cognitive strengths, and specific career interests for generating their personalized 6-stage career roadmap.

CRITICAL INSTRUCTIONS:
- Generate exactly 7 fresh, unique, dynamic, and non-repetitive multiple-choice questions.
- Focus angle for this test attempt (Attempt Seed: ${randomSeed}_${timestamp}): Focus heavily on ${selectedTheme}.
- Make questions specific to the student's exact education level (${levelLabel}) and stream (${streamLabel}).
- Questions must analyze:
  1. Core academic domain & subject engagement
  2. Target entrance examination or degree aspiration
  3. Analytical vs practical vs creative problem solving
  4. Preferred workplace environment (tech lab, hospital, corporate, field, creative studio)
  5. Learning style & exam pressure handling
  6. Practical hands-on projects vs research vs managerial leadership
  7. Long-term career motivation & industry trajectory

Student Profile:
- Education Level: ${levelLabel}
- Stream: ${streamLabel}
- Target Degree/Field: ${branch.degree || 'General'} (${branch.field})
- Interests: ${(user.interests || []).join(', ') || 'General STEM / Professional'}

Return a JSON array of 7 distinct questions. Each question object MUST have:
- "id": a unique string (e.g. "q_${timestamp}_1", "q_${timestamp}_2", ... "q_${timestamp}_7")
- "question": Clear, engaging question text tailored to ${levelLabel} student
- "options": An array of 4 realistic multiple-choice string options

Return ONLY valid JSON (no markdown formatting, no code blocks).
`;

  try {
    const model = ai.models;
    const response = await generateWithRetry(model, {
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    const match = (response.text || '').match(/\[[\s\S]*\]/);
    if (match) {
      const parsed = JSON.parse(match[0]);
      if (Array.isArray(parsed) && parsed.length >= 7) {
        return parsed.slice(0, 7);
      }
    }
  } catch (err) {
    console.error('Gemini assessment generation failed, using randomized level fallback bank:', err);
  }

  // Dynamic Randomized Fallback Question Bank (level & stream calibrated - 7 questions)
  return getDynamicFallbackQuestions(level, stream, branch);
}

function getDynamicFallbackQuestions(level: EducationLevel, stream: StreamCategory, branch: BranchInfo): AssessmentQuestion[] {
  const pool: AssessmentQuestion[] = [];

  if (level === 'CLASS_10') {
    pool.push(
      { id: 'c10_1', question: 'Which subject area do you find most naturally engaging and rewarding?', options: ['Mathematics, Logic & Algorithms', 'Physics & Chemical experiments', 'Biology, Medicine & Life Sciences', 'Social Studies, Commerce & Business'] },
      { id: 'c10_2', question: 'What is your primary goal for Senior Secondary (11th & 12th / Intermediate)?', options: ['Crack national competitive exams (JEE / NEET / NDA)', 'Build a solid foundation for Commerce, CA & Management', 'Explore Humanities, Law, Media & Design', 'Pursue Polytechnic Diploma or Vocational skill certifications'] },
      { id: 'c10_3', question: 'How do you prefer approaching complex challenges?', options: ['Step-by-step mathematical reasoning & calculations', 'Hands-on practical experiments & mechanical models', 'Case studies, market analysis & financial logic', 'Creative writing, visual arts & public debate'] },
      { id: 'c10_4', question: 'Which work environment excites you the most for your future career?', options: ['High-tech software labs & engineering innovation centers', 'Hospitals, surgical theaters & clinical research centers', 'Corporate boardrooms, financial firms & consulting agencies', 'Government administrative services, media studios & courts'] },
      { id: 'c10_5', question: 'What type of study approach suits your learning style best?', options: ['Solving numerical problem sets & practicing mock tests daily', 'Visual diagrams, video simulations & conceptual breakdowns', 'Interactive group discussions & real-world market case studies', 'Hands-on project work, prototyping & coding'] },
      { id: 'c10_6', question: 'When working on a group assignment, which role do you naturally pick?', options: ['The Technical Architect (building the core solution)', 'The Research Lead (digging deep into domain facts)', 'The Strategist (managing budget, timelines & presentation)', 'The Creative Designer (crafting visuals & storytelling)'] },
      { id: 'c10_7', question: 'What is your biggest motivator for your long-term career?', options: ['Creating cutting-edge technological innovations', 'Healing patients & saving human lives', 'Building high-growth businesses & generating wealth', 'Social impact, civil leadership & public governance'] }
    );
  } else if (level === 'CLASS_11' || level === 'CLASS_12') {
    pool.push(
      { id: 'c12_1', question: 'What is your central goal for your post-12th higher education?', options: ['Top National Entrance (JEE Main/Adv, NEET UG, CUET, CLAT)', 'Direct Skill-based Professional Bachelor Degree (B.Tech, B.Des, BCA)', 'International Education / Global Technical Universities', 'State Entrance Tests (KCET, MHT-CET, EAMCET) & Regional Top Colleges'] },
      { id: 'c12_2', question: 'In advanced coursework or lab assignments, what role do you naturally assume?', options: ['Technical problem solver & quantitative builder', 'Project coordinator, team lead & presenter', 'Research analyst & data organizer', 'Creative visualizer & user-experience designer'] },
      { id: 'c12_3', question: 'Which industry sector trend interests you the most right now?', options: ['Artificial Intelligence, Robotics & Cloud Computing', 'Biotech, Genetics, Pharmaceuticals & Precision Medicine', 'Fintech, Investment Banking & E-Commerce Startups', 'Cyber Security, Aerospace, Defence & Public Policy'] },
      { id: 'c12_4', question: 'How do you perform under timed competitive exam conditions?', options: ['Thrive under timed practice test pressure and speed drills', 'Prefer steady deep conceptual learning over fast-paced tests', 'Excel in application-oriented, project & practical evaluations', 'Perform best with collaborative peer study groups'] },
      { id: 'c12_5', question: 'What is your preferred work-life dynamic after graduation?', options: ['Fast-paced tech & corporate career growth', 'Impactful clinical healthcare / public welfare service', 'Entrepreneurship & founding an innovative startup', 'Academic research, scientific publications & teaching'] },
      { id: 'c12_6', question: 'How do you approach learning a new complex software or subject tool?', options: ['Reading technical documentation & building from scratch', 'Following structured interactive tutorials & practice tests', 'Reverse engineering existing examples & trial-and-error', 'Collaborating with mentors & discussing strategies'] },
      { id: 'c12_7', question: 'What is your target timeline for entering the active job market?', options: ['Immediately after a 4-year Bachelor degree (B.Tech/B.Sc/B.Com)', 'After a 5-year integrated clinical/professional degree (MBBS/Law)', 'After pursuing a specialized Master’s degree (MS/M.Tech/MBA)', 'Starting freelance/industry projects during college years'] }
    );
  } else if (level === 'DIPLOMA') {
    pool.push(
      { id: 'dip_1', question: 'What is your immediate goal upon completing your Polytechnic Diploma?', options: ['Lateral entry into 2nd year B.Tech / B.E. via DCET / ECET', 'Direct industry placement in core engineering companies', 'Starting a specialized technical contracting venture', 'Pursuing advanced international technical certifications'] },
      { id: 'dip_2', question: 'Which aspect of your diploma training did you enjoy most?', options: ['Hands-on workshop practicals, machinery & circuitry labs', 'CAD, 3D modeling, PLC & simulation software tools', 'On-site industrial training & factory internship', 'Hardware project implementation, troubleshooting & testing'] },
      { id: 'dip_3', question: 'What kind of work setting do you envision for yourself?', options: ['Core manufacturing plant / Field automation engineering', 'Software development / IT enterprise firm', 'High-tech R&D testing facility', 'Project management, site supervision & safety operations'] },
      { id: 'dip_4', question: 'How do you rate your interest in advanced theoretical engineering subjects?', options: ['Eager to master advanced math & theory for B.Tech lateral degree', 'Prefer applied hands-on engineering over theoretical derivation', 'Interested in techno-management & supervisory operations', 'Focused strictly on specialized industry certifications'] },
      { id: 'dip_5', question: 'Which technical domain excites you for future specialization?', options: ['Electric Vehicles, Power Grids & Renewable Energy', 'Robotics, Mechatronics & CNC Automation', 'Software Programming, Web Apps & Embedded IoT', 'Structural Construction & Project Quality Control'] },
      { id: 'dip_6', question: 'How do you prefer solving technical machinery or software defects?', options: ['Root-cause analysis using diagnostic instruments', 'Following schematic diagrams & standard operating manuals', 'Collaborating with senior technicians & engineers', 'Trial and error with rapid prototype testing'] },
      { id: 'dip_7', question: 'Where do you see your engineering career in 5 years?', options: ['Senior Design Engineer / R&D Specialist', 'Plant Operations & Production Manager', 'Independent Engineering Contractor / Business Owner', 'Global Technical Consultant'] }
    );
  } else if (level === 'UNDERGRADUATE') {
    pool.push(
      { id: 'ug_1', question: 'What is your primary focus for your final year / post-graduation?', options: ['Campus placement in top tech / corporate multinationals', 'Master’s degree (M.Tech / MS / MBA) in India or abroad', 'Competitive Govt exams (GATE / CAT / UPSC / PSU)', 'Core product research / launching a tech startup'] },
      { id: 'ug_2', question: 'Which domain specialization aligns best with your career ambitions?', options: [`${branch.degree || 'Engineering'} Core Technical Architecture`, 'Data Science, Artificial Intelligence & Machine Learning', 'Product Management, Business Strategy & Operations', 'Interdisciplinary Emerging Technologies (IoT, Blockchain, Quantum)'] },
      { id: 'ug_3', question: 'How do you prefer to demonstrate your domain expertise to recruiters?', options: ['End-to-end practical projects & open-source GitHub portfolio', 'High percentile test scores in competitive entrance assessments', 'Internship experience, client work & industrial recommendations', 'Research papers & published technical conference proceedings'] },
      { id: 'ug_4', question: 'What environment suits your long-term career growth?', options: ['Global tech multinational with structured growth pathways', 'High-growth, fast-paced startup with high ownership', 'Public Sector Enterprise (PSU) / Central Civil Services', 'Top tier academic / R&D research laboratory'] },
      { id: 'ug_5', question: 'What is your strategy for upskilling in modern technologies?', options: ['Building real-world microservices & production-ready apps', 'Pursuing accredited cloud / security / data certifications', 'Participating in competitive hackathons & coding leagues', 'Reading research papers & following open-source frameworks'] },
      { id: 'ug_6', question: 'In a leadership scenario, how do you guide team deliverables?', options: ['Architecting the technical blueprint and delegating modules', 'Aligning business priorities and unblocking dependencies', 'Mentoring junior members on code quality and best practices', 'Leading by example and doing deep-dive technical sprints'] },
      { id: 'ug_7', question: 'What is your salary and role expectation 3 years post-graduation?', options: ['Senior Software / Systems Architect (₹18L - ₹35L+ CTC)', 'Product / Strategy Consultant (₹15L - ₹28L CTC)', 'Core Specialist / Medical / Legal Consultant', 'Founder / Technical Co-founder of funded startup'] }
    );
  } else {
    pool.push(
      { id: 'pg_1', question: 'What is the primary driving force behind your advanced studies / research?', options: ['Deep domain mastery & original research publication', 'Senior executive & director leadership roles in industry', 'Academic professorship & university teaching', 'Specialized corporate consulting & high-level advisory'] },
      { id: 'pg_2', question: 'Which outcome do you prioritize in your next career phase?', options: ['High-impact international patents & research publications', 'Leading cross-functional product development teams', 'Securing high-tier industry executive roles (VP/Director)', 'Grant funding, venture capital & institutional labs'] },
      { id: 'pg_3', question: 'How do you approach complex multi-disciplinary problems?', options: ['Deep domain-specific literature review & rigorous theory', 'Data-driven experimental methodology & simulation', 'Cross-functional collaborative strategy & enterprise roadmap', 'Rapid functional prototyping & agile stakeholder feedback'] },
      { id: 'pg_4', question: 'What is your target employment sector after post-graduation?', options: ['Global enterprise R&D research labs (Google/Microsoft/CSIR)', 'Strategic management consulting & investment banking', 'Leading universities & federal research institutes', 'DeepTech startup innovation & commercialization'] },
      { id: 'pg_5', question: 'How do you prefer disseminating your research or technical expertise?', options: ['Peer-reviewed academic journals & international summits', 'Executive strategy presentations to corporate boards', 'Building open-source tools & developer communities', 'Filing patents and tech-transfer licensing'] },
      { id: 'pg_6', question: 'What is your approach towards team mentorship and research guidance?', options: ['Guiding thesis formulation and experimental rigor', 'Setting clear milestones and operational deliverables', 'Fostering innovation sprints and independent exploration', 'Connecting mentees with industry leaders and sponsors'] },
      { id: 'pg_7', question: 'Where do you aim to establish your professional legacy in 10 years?', options: ['Chief Technology / Science Officer (CTO/CSO)', 'Tenured Professor & Dean at a premier university', 'Recognized global authority & industry Fellow', 'Serial Tech Entrepreneur with global patents'] }
    );
  }

  // Shuffle pool and return 7 distinct questions
  const shuffled = pool.sort(() => 0.5 - Math.random());
  return shuffled.slice(0, 7).map((q, idx) => ({
    ...q,
    id: `q_fall_${Date.now()}_${idx + 1}`
  }));
}

// ═══════════════════════════════════════════════════════════════════
// Level & Stream Indicator Mapper
// ═══════════════════════════════════════════════════════════════════

export function deriveExamAndDegreeFromLevelAndStream(user: Partial<IUser>): { exam: string; degree: string } {
  const { level } = detectLevel(user);
  const { stream } = detectStream(user);

  // 1. CLASS_10
  if (level === 'CLASS_10') {
    if (stream === 'SCIENCE_MATH') return { exam: '10th Board / Foundation Quiz', degree: 'Intermediate Science (MPC)' };
    if (stream === 'SCIENCE_BIO') return { exam: '10th Board / Foundation Quiz', degree: 'Intermediate Science (BiPC)' };
    if (stream === 'COMMERCE') return { exam: '10th Board Exam', degree: 'Intermediate Commerce (CEC/MEC)' };
    if (stream === 'ARTS') return { exam: '10th Board Exam', degree: 'Intermediate Arts (HEC)' };
    if (stream === 'VOCATIONAL') return { exam: '10th Board / ITI Entrance', degree: 'Polytechnic Diploma / ITI' };
    return { exam: '10th Board Exam', degree: 'Intermediate / Diploma' };
  }

  // 2. CLASS_11 / CLASS_12 (Intermediate)
  if (level === 'CLASS_11' || level === 'CLASS_12') {
    if (stream === 'SCIENCE_MATH') return { exam: 'JEE Main / EAPCET', degree: 'B.Tech (Bachelor of Technology)' };
    if (stream === 'SCIENCE_BIO') return { exam: 'NEET UG / EAPCET', degree: 'MBBS / B.Sc Biotechnology' };
    if (stream === 'COMMERCE') return { exam: 'CA Foundation / IPMAT', degree: 'B.Com (Hons) / BBA' };
    if (stream === 'ARTS') return { exam: 'CUET / CLAT', degree: 'BA (Humanities) / BA LLB' };
    if (stream === 'VOCATIONAL') return { exam: 'Polytechnic CET / ITI Test', degree: 'Diploma / Vocational Degree' };
    return { exam: 'Intermediate Board & Entrance', degree: 'Bachelor Degree' };
  }

  // 3. DIPLOMA
  if (level === 'DIPLOMA') {
    if (stream === 'SCIENCE_MATH' || stream === 'VOCATIONAL') return { exam: 'ECET (Engineering Common Entrance Test)', degree: 'B.Tech (Lateral Entry)' };
    if (stream === 'COMMERCE') return { exam: 'State Commerce CET', degree: 'BBA / B.Com' };
    return { exam: 'ECET / State CET', degree: 'Degree (Lateral Entry)' };
  }

  // 4. UNDERGRADUATE (B.Tech, B.Com, B.Sc, BA, etc.)
  if (level === 'UNDERGRADUATE') {
    if (stream === 'SCIENCE_MATH') return { exam: 'GATE / GRE / CAT', degree: 'M.Tech / MBA / MS' };
    if (stream === 'SCIENCE_BIO') return { exam: 'NEET PG / CSIR NET', degree: 'MD / MS / M.Sc' };
    if (stream === 'COMMERCE') return { exam: 'CAT / CMAT / CA Final', degree: 'MBA (Finance) / M.Com' };
    if (stream === 'ARTS') return { exam: 'CUET PG / UPSC / CLAT PG', degree: 'MA / LLM' };
    return { exam: 'GATE / CAT / GRE', degree: 'Postgraduate (Master Degree)' };
  }

  // 5. POSTGRADUATE / PHD
  if (level === 'POSTGRADUATE' || level === 'PHD') {
    return { exam: 'UGC NET / CSIR NET / GATE', degree: 'PhD / Doctoral Research' };
  }

  // Default fallback
  if (stream === 'SCIENCE_MATH') return { exam: 'JEE Main / GATE', degree: 'B.Tech / M.Tech' };
  if (stream === 'SCIENCE_BIO') return { exam: 'NEET UG / PG', degree: 'MBBS / B.Sc' };
  if (stream === 'COMMERCE') return { exam: 'CA Foundation / CAT', degree: 'B.Com / MBA' };
  if (stream === 'ARTS') return { exam: 'CUET / CLAT', degree: 'BA / LLB' };

  return { exam: 'National Entrance Exam', degree: 'Bachelor / Master Degree' };
}

// ═══════════════════════════════════════════════════════════════════
// Level & Stream Calibrated Jobs, PG, and PhD Options Mapper
// ═══════════════════════════════════════════════════════════════════

export function deriveCalibratedJobsAndHigherEd(
  user: Partial<IUser>,
  degreeOverride?: string,
  specOverride?: string
): { jobs: string[]; pgOptions: string[]; phdOptions: string[] } {
  const { level } = detectLevel(user);
  const { stream } = detectStream(user);
  const branch = detectBranch(user);

  const deg = (degreeOverride || branch.degree || user.degree || '').toLowerCase();
  const spec = (specOverride || branch.specialization || user.specialization || '').toLowerCase();

  // 1. Biological Sciences / Medical / Health Care / BiPC
  if (
    stream === 'SCIENCE_BIO' ||
    deg.includes('medical') || deg.includes('mbbs') || deg.includes('bds') ||
    deg.includes('pharm') || deg.includes('nursing') || deg.includes('paramedical') ||
    spec.includes('bio') || spec.includes('med') || spec.includes('pharm') || spec.includes('nurs')
  ) {
    if (level === 'CLASS_10') {
      return {
        jobs: ['Healthcare Assistant Trainee', 'Lab Technician Apprentice', 'Pharmacy Assistant', 'Diagnostic Associate', 'Clinical Research Trainee'],
        pgOptions: ['Intermediate Science (BiPC)', 'Paramedical Diploma', 'B.Sc Biotechnology'],
        phdOptions: ['Biomedical Sciences', 'Human Genetics'],
      };
    }
    if (level === 'CLASS_11' || level === 'CLASS_12') {
      return {
        jobs: ['Medical Officer (Target)', 'Clinical Research Associate', 'Biotechnologist', 'Pharmacologist', 'Diagnostic Specialist'],
        pgOptions: ['MBBS / BDS', 'B.Sc Biotechnology / Nursing', 'M.Sc Medical Sciences'],
        phdOptions: ['Molecular Oncology', 'Neurobiology & Pharmacology'],
      };
    }
    return {
      jobs: ['Medical Officer / Doctor', 'Clinical Research Associate', 'Senior Pharmacologist', 'Medical Specialist', 'Biomedical Researcher'],
      pgOptions: ['MD / MS (Specialized Medicine)', 'M.Sc Medical Biotechnology', 'Pharm.D / M.Pharm'],
      phdOptions: ['Clinical Oncology', 'Genomic Medicine & Immunology'],
    };
  }

  // 2. Commerce / Finance / Accounting / Business Management / CEC
  if (
    stream === 'COMMERCE' ||
    deg.includes('commerce') || deg.includes('b.com') || deg.includes('bba') || deg.includes('ca') || deg.includes('management') ||
    spec.includes('finance') || spec.includes('account') || spec.includes('market') || spec.includes('business')
  ) {
    if (level === 'CLASS_10') {
      return {
        jobs: ['Junior Accounts Assistant', 'Tally Operator', 'Banking Operations Trainee', 'Commercial Assistant', 'Audit Trainee'],
        pgOptions: ['Intermediate Commerce (CEC/MEC)', 'Diploma in Commercial Practice', 'B.Com (Hons)'],
        phdOptions: ['Applied Finance', 'Accounting Standards'],
      };
    }
    if (level === 'CLASS_11' || level === 'CLASS_12') {
      return {
        jobs: ['Financial Analyst Associate', 'Chartered Accountant (CA)', 'Tax Consultant', 'Investment Banker', 'Audit Specialist'],
        pgOptions: ['B.Com (Hons) / BBA', 'CA Final / CFA Charter', 'MBA (Finance & Analytics)'],
        phdOptions: ['Corporate Governance', 'Financial Econometrics'],
      };
    }
    return {
      jobs: ['Senior Financial Analyst', 'Chartered Accountant (CA)', 'Investment Banking Associate', 'Risk & Compliance Manager', 'Tax Advisor'],
      pgOptions: ['MBA (Finance / Strategy)', 'M.Com (International Finance)', 'CPA / CFA Charter'],
      phdOptions: ['Financial Markets & Banking', 'Corporate Financial Strategy'],
    };
  }

  // 3. Arts / Humanities / Law / Public Policy / Social Sciences / HEC
  if (
    stream === 'ARTS' ||
    deg.includes('arts') || deg.includes('humanities') || deg.includes('law') || deg.includes('llb') || deg.includes('ba ') || deg.includes('b.a') ||
    spec.includes('policy') || spec.includes('history') || spec.includes('psychology') || spec.includes('law')
  ) {
    if (level === 'CLASS_10') {
      return {
        jobs: ['Junior Content Writer', 'Media Assistant', 'Social Work Apprentice', 'Public Relations Associate', 'Legal Assistant'],
        pgOptions: ['Intermediate Arts (HEC/MEPS)', 'Diploma in Journalism', 'BA (Humanities)'],
        phdOptions: ['Modern Indian History', 'Public Administration'],
      };
    }
    if (level === 'CLASS_11' || level === 'CLASS_12') {
      return {
        jobs: ['Civil Services Officer (IAS/IPS)', 'Policy Analyst', 'Corporate Lawyer', 'Content Strategist', 'Public Relations Manager'],
        pgOptions: ['BA (Humanities / Economics)', 'BA LLB (Hons)', 'MA Public Policy'],
        phdOptions: ['Political Economy & Governance', 'Clinical & Behavioral Psychology'],
      };
    }
    return {
      jobs: ['Legal Associate / Advocate', 'Senior Policy Advisor', 'Public Relations Director', 'Corporate Counsel', 'Social Impact Consultant'],
      pgOptions: ['LL.M (Corporate / International Law)', 'MA (International Relations)', 'Master of Social Work (MSW)'],
      phdOptions: ['Constitutional Jurisprudence', 'Global Policy & Governance'],
    };
  }

  // 4. Vocational / ITI / Polytechnic Diploma
  if (stream === 'VOCATIONAL' || level === 'DIPLOMA' || deg.includes('diploma') || deg.includes('iti') || deg.includes('polytechnic')) {
    return {
      jobs: ['Junior Engineer (JE)', 'CAD/CAM Specialist', 'Technical Operations Associate', 'Automation Technician', 'Quality Control Inspector'],
      pgOptions: ['B.Tech (Lateral Entry 2nd Year)', 'Post-Diploma in Industrial Safety', 'Advanced Automation Certification'],
      phdOptions: ['Industrial Robotics & Automation', 'Smart Manufacturing Systems'],
    };
  }

  // 5. Default: Science / Mathematics / Engineering (MPC / B.Tech / B.Sc)
  if (level === 'CLASS_10') {
    return {
      jobs: ['Junior Technical Associate', 'Science Research Assistant', 'CAD Apprentice', 'IT Assistant', 'Quality Trainee'],
      pgOptions: ['Intermediate Science (MPC)', 'Polytechnic Engineering Diploma', 'B.Tech / B.Sc Foundation'],
      phdOptions: ['Mathematical Physics', 'Computational Science'],
    };
  }

  if (level === 'CLASS_11' || level === 'CLASS_12') {
    return {
      jobs: ['Software Engineer Trainee', 'Data Analyst Associate', 'Systems Engineer', 'Embedded Systems Associate', 'Design Engineer'],
      pgOptions: ['B.Tech (Computer Science / AI / Core)', 'B.Sc (Hons) Computer Science', 'Integrated M.Tech'],
      phdOptions: ['Artificial Intelligence & Robotics', 'Quantum Computing Systems'],
    };
  }

  return {
    jobs: ['Software Engineer', 'Data Engineer', 'Systems Architect', 'Product Manager', 'Research & Development Specialist'],
    pgOptions: ['M.Tech (Computer Science / AI / VLSI)', 'MBA (Technology / Operations)', 'MS in CS / Data Science (Abroad)'],
    phdOptions: ['Machine Learning & Autonomous Systems', 'Cyber-Physical & Cloud Systems'],
  };
}

export async function generateCareerRoadmap(
  user: Partial<IUser>,
  overrides?: { selectedExam?: string; selectedDegree?: string },
  aptitudeResult?: any,
  assessmentAnswers?: AssessmentAnswers
): Promise<RoadmapResult> {
  // Step 1–5: Run the analysis engine
  const ctx = await analyzeStudent(user, aptitudeResult);

  // Derive exam and degree strictly based on Level & Stream
  const derived = deriveExamAndDegreeFromLevelAndStream(user);

  const aiSuggestedExam = derived.exam;
  const aiSuggestedDegree = derived.degree;

  const examToUse = overrides?.selectedExam || aiSuggestedExam;
  const degreeToUse = overrides?.selectedDegree || aiSuggestedDegree;

  const calibratedDefault = deriveCalibratedJobsAndHigherEd(user, degreeToUse, ctx.branch.specialization);

  // Build the AI prompt
  const profileLines = [
    `Student Name: ${user.name || 'Student'}`,
    `Education Level: ${ctx.levelLabel}`,
    `Stream: ${ctx.streamLabel}`,
    ctx.branch.degree && `Current/Target Degree: ${ctx.branch.degree}`,
    ctx.branch.specialization && `Specialization: ${ctx.branch.specialization}`,
    ctx.branch.field !== 'General' && `Field: ${ctx.branch.field}`,
    user.board && `Board: ${user.board}`,
    ctx.careerGoal && `Career Goal: ${ctx.careerGoal}`,
    ctx.marks !== null && `Marks/Score: ${ctx.marks}`,
    ctx.interests.length > 0 && `Interests: ${ctx.interests.join(', ')}`,
    ctx.location && `Location: ${ctx.location}`,
    ctx.assessmentScore !== null && `Aptitude Score: ${ctx.assessmentScore}%`,
  ].filter(Boolean).join('\n');

  let pathwayContext = '';
  if (ctx.matchedPath) {
    pathwayContext = `
Recommended Pathway Data from U-THINK Engine:
- Target Degree / Course: ${degreeToUse}
- Target Entrance Exam: ${examToUse}
- Other Eligible Exams: ${ctx.matchedPath.exams.join(', ')}
- Potential Jobs: ${ctx.matchedPath.jobs.join(', ')}
- Target Colleges: ${ctx.matchedPath.colleges.join(', ')}

Please strongly incorporate the target degree (${degreeToUse}) and target exam (${examToUse}) into the roadmap stages.
`;
  }

  let assessmentContext = '';
  if (assessmentAnswers && Object.keys(assessmentAnswers).length > 0) {
    assessmentContext = `
The student just completed a level-specific assessment. Here are their answers:
${Object.entries(assessmentAnswers).map(([q, a]) => `- Q: ${q} | A: ${a}`).join('\n')}
Please use these insights to tailor the tone, resources, and specific advice in the roadmap stages.
`;
  }

  const prompt = `
You are an expert Indian career counselor at U THINK platform. Generate an extremely accurate, level-calibrated, detailed career roadmap for the following student profile:

${profileLines}
${pathwayContext}
${assessmentContext}

CRITICAL ACCURACY RULES:
1. The roadmap MUST start PRECISELY from their current educational level (${ctx.levelLabel}) and progress chronologically over 6 stages to their target career goal (${user.careerGoal || ctx.branch.field || 'Professional'}).
2. Stage 1 MUST represent their immediate next steps starting TODAY at their current stage (${ctx.levelLabel}).
3. Strongly integrate their specific Target Degree (${degreeToUse}), Specialization (${ctx.branch.specialization || 'General'}), and Target Entrance Exam (${examToUse}).
4. Ensure all recommended key actions, learning resources, and milestone titles are realistic, actionable, and specific to the Indian education & job market.
5. LEVEL & STREAM ACCURACY FOR JOBS, PG & PHD:
   - "jobs": 5 job titles specifically matching Level: "${ctx.levelLabel}", Stream: "${ctx.streamLabel}", and Degree: "${degreeToUse}".
     (For Commerce -> Commerce/Finance roles; For Bio/Medical -> Healthcare/Bio roles; For Arts -> Policy/Legal/Media roles; For Engineering -> Tech/Engineering roles).
   - "pgOptions": 3 postgraduate options specifically matching Stream: "${ctx.streamLabel}" & Degree: "${degreeToUse}".
   - "phdOptions": 2 PhD research topics matching this field.

Create a comprehensive roadmap with EXACTLY 6 milestone stages. Return ONLY a valid JSON object with these keys: "stages", "jobs", "pgOptions", "phdOptions".

The "stages" array must have EXACTLY 6 objects with this structure:
{
  "stage": 1,
  "title": "Stage title (concise, 3-5 words)",
  "duration": "e.g. Now – 6 months",
  "phase": "CURRENT | EXAM_PREP | DEGREE | SKILLS | CAREER | GROWTH",
  "description": "2-3 sentence description.",
  "keyActions": ["Action 1", "Action 2", "Action 3", "Action 4"],
  "resources": ["Resource 1", "Resource 2", "Resource 3"],
  "milestoneIcon": "emoji",
  "color": "blue | indigo | violet | emerald | amber | rose"
}

Return ONLY valid JSON — no markdown, no code blocks, just raw JSON.
`;

  let parsed: any;
  try {
    const model = ai.models;
    const response = await generateWithRetry(model, {
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    const rawText = response.text || '';
    const objMatch = rawText.match(/\{[\s\S]*\}/);
    if (objMatch) {
      parsed = JSON.parse(objMatch[0]);
    } else {
      const arrMatch = rawText.match(/\[[\s\S]*\]/);
      if (arrMatch) {
        parsed = {
          stages: JSON.parse(arrMatch[0]),
          jobs: calibratedDefault.jobs,
          pgOptions: calibratedDefault.pgOptions,
          phdOptions: calibratedDefault.phdOptions,
        };
      } else {
        parsed = generateFallback(ctx, examToUse, degreeToUse);
      }
    }
  } catch (err) {
    console.warn('⚠️ Gemini AI call failed or timed out. Generating rule-based fallback roadmap:', err);
    parsed = generateFallback(ctx, examToUse, degreeToUse);
  }

  if (!parsed || !parsed.stages || !Array.isArray(parsed.stages) || parsed.stages.length === 0) {
    parsed = generateFallback(ctx, examToUse, degreeToUse);
  }

  return {
    stages: parsed.stages || [],
    context: ctx,
    aiSuggestedExam,
    aiSuggestedDegree,
    jobs: (parsed.jobs && parsed.jobs.length > 0) ? parsed.jobs : calibratedDefault.jobs,
    pgOptions: (parsed.pgOptions && parsed.pgOptions.length > 0) ? parsed.pgOptions : calibratedDefault.pgOptions,
    phdOptions: (parsed.phdOptions && parsed.phdOptions.length > 0) ? parsed.phdOptions : calibratedDefault.phdOptions,
  };
}

// ═══════════════════════════════════════════════════════════════════
// Lightweight re-generation for edits (only jobs/PG/PhD)
// ═══════════════════════════════════════════════════════════════════

export async function regenerateDownstream(
  user: Partial<IUser>,
  selectedExam: string,
  selectedDegree: string,
  selectedSpecialization: string
): Promise<{ jobs: string[]; pgOptions: string[]; phdOptions: string[] }> {
  const calibrated = deriveCalibratedJobsAndHigherEd(user, selectedDegree, selectedSpecialization);
  const { label: levelLabel } = detectLevel(user);
  const { label: streamLabel } = detectStream(user);

  const prompt = `
Given this Indian student's profile & career choices:
- Student Education Level: ${levelLabel}
- Stream: ${streamLabel}
- Target Degree: ${selectedDegree}
- Specialization: ${selectedSpecialization || 'General'}
- Target Exam: ${selectedExam}
- Interests: ${(user.interests || []).join(', ') || 'Not specified'}

CRITICAL REQUIREMENT:
Return a JSON object tailored SPECIFICALLY to Level: "${levelLabel}" and Stream: "${streamLabel}" and Degree: "${selectedDegree}":
- "jobs": array of 5 relevant job titles matching this specific level, stream, and degree in India
- "pgOptions": array of 3 relevant postgraduate programs matching this path
- "phdOptions": array of 2 relevant PhD research areas matching this path

Return ONLY valid JSON — no markdown.
`;

  try {
    const model = ai.models;
    const response = await generateWithRetry(model, {
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    const raw = response.text || '';
    const match = raw.match(/\{[\s\S]*\}/);
    if (match) {
      const res = JSON.parse(match[0]);
      return {
        jobs: (res.jobs && res.jobs.length > 0) ? res.jobs : calibrated.jobs,
        pgOptions: (res.pgOptions && res.pgOptions.length > 0) ? res.pgOptions : calibrated.pgOptions,
        phdOptions: (res.phdOptions && res.phdOptions.length > 0) ? res.phdOptions : calibrated.phdOptions,
      };
    }
  } catch {
    // ignore
  }

  return calibrated;
}

// ═══════════════════════════════════════════════════════════════════
// Fallback roadmap if AI fails — Hyper-accurate level-calibrated stages
// ═══════════════════════════════════════════════════════════════════

function generateFallback(ctx: StudentContext, exam: string, degree: string): any {
  const spec = ctx.branch.specialization ? ` (${ctx.branch.specialization})` : '';
  const goal = ctx.careerGoal || 'Professional';
  const calibrated = deriveCalibratedJobsAndHigherEd({
    classLevel: ctx.levelLabel,
    stream: ctx.streamLabel,
    degree: degree,
    specialization: ctx.branch.specialization,
  }, degree, ctx.branch.specialization);

  // 1. CLASS_10
  if (ctx.level === 'CLASS_10') {
    return {
      stages: [
        { stage: 1, title: 'Class 10th Board Mastery & Stream Choice', duration: 'Now – 6 months', phase: 'CURRENT', description: `Master Class 10th Mathematics, Science, and English to secure top board marks. Evaluate stream options (MPC, BiPC, CEC, HEC, or Diploma) matching your career goals.`, keyActions: ['Focus on Class 10 Board exam syllabus', 'Take self-assessment quizzes in Science & Math', 'Choose Intermediate Stream (MPC/BiPC/CEC)', 'Research top junior colleges & polytechnics'], resources: ['NCERT Textbooks', 'Board Sample Papers', 'U-THINK Stream Finder'], milestoneIcon: '📚', color: 'blue' },
        { stage: 2, title: 'Class 11 Foundation & Entrance Orientation', duration: 'Next 1 year', phase: 'EXAM_PREP', description: `Build strong fundamentals in Class 11 core subjects. Begin early orientation for competitive entrance exams like ${exam}.`, keyActions: ['Master Class 11 core concept fundamentals', 'Solve foundation level practice questions', 'Join subject coaching or test series', 'Maintain consistent daily study routine'], resources: ['NCERT & Reference Books', 'Unacademy / PW Lessons', 'Previous Year QBs'], milestoneIcon: '🎯', color: 'indigo' },
        { stage: 3, title: 'Class 12th Board & Competitive Exams', duration: '12–18 months', phase: 'EXAM_PREP', description: `Intensive Class 12th preparation and exam strategy to excel in ${exam} and state/national entrance exams.`, keyActions: ['Complete Class 12 syllabus 3 months early', 'Take timed full-length mock tests for ' + exam, 'Revise formula sheets & weak topics daily', 'Apply for entrance exam counseling'], resources: ['Official Exam Portal', 'Mock Test Series', 'Revision Notes'], milestoneIcon: '⚡', color: 'violet' },
        { stage: 4, title: `Enrollment in ${degree}${spec}`, duration: '3–4 years', phase: 'DEGREE', description: `Secure admission in your target degree ${degree}${spec}. Focus on academic excellence, hands-on lab work, and core domain knowledge.`, keyActions: ['Maintain CGPA above 8.0/10', 'Build foundational projects', 'Join technical/professional student chapters', 'Participate in hackathons & workshops'], resources: ['College Curriculum', 'Coursera / NPTEL', 'GitHub / Kaggle'], milestoneIcon: '🎓', color: 'emerald' },
        { stage: 5, title: 'Internships, Certifications & Placements', duration: 'Final Year', phase: 'SKILLS', description: `Gain practical industry experience through internships, earn specialized certifications, and prepare for campus placement drives.`, keyActions: ['Complete summer internship in ' + (ctx.branch.field || 'core area'), 'Build 2 major portfolio projects', 'Practice aptitude & technical interviews', 'Apply for campus placements & off-campus drives'], resources: ['Internshala', 'LinkedIn Jobs', 'LeetCode / HackerRank'], milestoneIcon: '💼', color: 'amber' },
        { stage: 6, title: `Career Launch as ${goal} & Higher Studies`, duration: 'Long-term', phase: 'GROWTH', description: `Start your professional career, excel in your role, and evaluate advanced postgraduate (M.Tech/MBA/MS) or competitive exams.`, keyActions: ['Onboard as ' + goal, 'Gain 2+ years of industry experience', 'Target senior specialist or managerial roles', 'Explore PG / MS abroad options'], resources: ['Industry Professional Networks', 'Naukri.com', 'GATE / CAT / GRE'], milestoneIcon: '🚀', color: 'rose' },
      ],
      jobs: calibrated.jobs,
      pgOptions: calibrated.pgOptions,
      phdOptions: calibrated.phdOptions,
    };
  }

  // 2. CLASS_11 / CLASS_12
  if (ctx.level === 'CLASS_11' || ctx.level === 'CLASS_12') {
    return {
      stages: [
        { stage: 1, title: 'Intermediate Board & Core Syllabus Mastery', duration: 'Now – 6 months', phase: 'CURRENT', description: `Master the Class 11/12th syllabus with deep conceptual clarity. Balance board exam scoring with competitive entrance preparation.`, keyActions: ['Complete NCERT / State Board textbook syllabus', 'Create concise revision formula cards', 'Solve chapter-wise numericals and conceptual questions', 'Identify key scoring topics'], resources: ['NCERT Textbooks', 'HC Verma / OP Tandon', 'Board Revision Guides'], milestoneIcon: '📖', color: 'blue' },
        { stage: 2, title: `Target Exam (${exam}) Strategy & Mock Tests`, duration: '6–12 months', phase: 'EXAM_PREP', description: `Rigorous preparation for ${exam}. Focus on high-weightage topics, speed, accuracy, and full-length simulated mock tests.`, keyActions: ['Solve 10+ years of previous year questions', 'Take weekly timed mock tests for ' + exam, 'Analyze test errors in an error log book', 'Final revision of high-yield topics'], resources: ['Official Exam PYQs', 'Allen / Resonance / Aakash Test Series', 'Embibe Mock Tests'], milestoneIcon: '🎯', color: 'indigo' },
        { stage: 3, title: `Admission & Year 1 in ${degree}${spec}`, duration: 'Year 1 of Degree', phase: 'DEGREE', description: `Clear cutoffs, attend state/national counseling, and enroll in ${degree}${spec}. Establish strong academic standing.`, keyActions: ['Participate in seat allotment & counseling', 'Secure top-tier college admission', 'Build baseline GPA in Year 1 subjects', 'Explore student clubs & coding/technical societies'], resources: ['College Academic Portal', 'NPTEL Courses', 'YouTube Tech Tutorials'], milestoneIcon: '🎓', color: 'violet' },
        { stage: 4, title: 'Domain Specialization & Hands-on Projects', duration: 'Years 2–3 of Degree', phase: 'SKILLS', description: `Master core specialization subjects. Build industry-relevant projects and acquire in-demand technical & practical skills.`, keyActions: ['Learn industry tools (Python/CAD/SQL/Finance software)', 'Execute 2-3 real-world domain projects', 'Earn online certifications (Coursera/Google/AWS)', 'Attend technical symposiums & hackathons'], resources: ['Coursera / edX', 'GitHub / Kaggle', 'IEEE / ACM Papers'], milestoneIcon: '🛠️', color: 'emerald' },
        { stage: 5, title: 'Internships & Campus Placement Readiness', duration: 'Final Year', phase: 'CAREER', description: `Secure industry internships, refine your resume, master aptitude & technical rounds, and land top campus placements.`, keyActions: ['Complete a 2-3 month industry internship', 'Prepare algorithmic & technical interview topics', 'Build polished resume & LinkedIn profile', 'Participate in campus placement interviews'], resources: ['Internshala', 'LinkedIn Jobs', 'LeetCode / GeeksforGeeks'], milestoneIcon: '💼', color: 'amber' },
        { stage: 6, title: `Career Launch as ${goal} & Higher Education`, duration: 'Long-term Growth', phase: 'GROWTH', description: `Begin working as a ${goal}. Progress into leadership roles or prepare for higher studies (M.Tech/MBA/MS/PhD).`, keyActions: ['Excel in your entry-level corporate role', 'Seek mentor guidance for promotion', 'Prepare for GATE / CAT / GRE / GMAT if pursuing PG', 'Build industry expertise and network'], resources: ['Corporate Learning Portals', 'GATE / CAT Official Guides', 'LinkedIn Professional Network'], milestoneIcon: '🚀', color: 'rose' },
      ],
      jobs: calibrated.jobs,
      pgOptions: calibrated.pgOptions,
      phdOptions: calibrated.phdOptions,
    };
  }

  // 3. DIPLOMA
  if (ctx.level === 'DIPLOMA') {
    return {
      stages: [
        { stage: 1, title: 'Diploma Completion & Practical Mastery', duration: 'Now – 6 months', phase: 'CURRENT', description: `Complete your diploma modules with strong practical lab scores. Master core technical fundamentals and workshops.`, keyActions: ['Maintain high diploma aggregate percentage', 'Complete diploma final year project', 'Get certified in core technical tools', 'Participate in polytechnic technical meets'], resources: ['Polytechnic Curriculum', 'Technical Manuals', 'NPTEL Diploma Courses'], milestoneIcon: '⚙️', color: 'blue' },
        { stage: 2, title: 'Lateral Entry (ECET) / Junior Engineer Prep', duration: '6–12 months', phase: 'EXAM_PREP', description: `Prepare for ECET (Engineering Common Entrance Test) for B.Tech lateral entry or SSC JE / State JE exams for government roles.`, keyActions: ['Solve ECET / JE previous year question papers', 'Take specialized subject mock tests', 'Apply for B.Tech lateral entry counseling', 'Review core engineering math & science'], resources: ['ECET PYQ Guides', 'SSC JE Exam Portal', 'Coaching Materials'], milestoneIcon: '🎯', color: 'indigo' },
        { stage: 3, title: `B.Tech Lateral Entry Enrollment in ${degree}`, duration: 'Years 2–4 of B.Tech', phase: 'DEGREE', description: `Join B.Tech 2nd year directly via lateral entry. Adapt to degree level theory, mathematics, and advanced lab coursework.`, keyActions: ['Bridge any math/theory gaps in semester 3', 'Maintain strong B.Tech GPA above 7.5', 'Participate in college technical clubs', 'Build mini-projects in your branch'], resources: ['B.Tech Syllabus', 'NPTEL Online Courses', 'YouTube Technical Lectures'], milestoneIcon: '🎓', color: 'violet' },
        { stage: 4, title: 'Advanced Technical Certifications & Projects', duration: 'B.Tech Final Year', phase: 'SKILLS', description: `Gain cutting-edge technical skills, build a major capstone project, and earn recognized industry certifications.`, keyActions: ['Master domain software (Java/Python/AutoCAD/PLC)', 'Build major B.Tech capstone project', 'Earn AWS / Cisco / RedHat / NPTEL certifications', 'Write a technical project paper'], resources: ['GitHub Repository', 'Coursera Certifications', 'IEEE Student Chapter'], milestoneIcon: '🛠️', color: 'emerald' },
        { stage: 5, title: 'Campus Placements & Core Industry Hiring', duration: 'Placement Season', phase: 'CAREER', description: `Prepare for campus placements and off-campus engineering hiring drives for core engineer and developer positions.`, keyActions: ['Prepare core technical & coding interview questions', 'Craft targeted technical resume', 'Apply for core company placement drives', 'Cracking technical interview & HR rounds'], resources: ['Naukri.com', 'LinkedIn Jobs', 'Campus Placement Portal'], milestoneIcon: '💼', color: 'amber' },
        { stage: 6, title: `Engineering Career Growth as ${goal}`, duration: 'Long-term', phase: 'GROWTH', description: `Grow into Senior Engineer, Project Lead, or pursue M.Tech / MBA for executive management roles.`, keyActions: ['Deliver high-impact corporate engineering projects', 'Target Senior Engineer / Tech Lead role in 3-5 years', 'Consider GATE for M.Tech in IITs/NITs', 'Build industry leadership credentials'], resources: ['GATE Exam Portal', 'Executive MBA Programs', 'Professional Engineering Societies'], milestoneIcon: '🚀', color: 'rose' },
      ],
      jobs: calibrated.jobs,
      pgOptions: calibrated.pgOptions,
      phdOptions: calibrated.phdOptions,
    };
  }

  // 4. UNDERGRADUATE / POSTGRADUATE / DEFAULT
  return {
    stages: [
      { stage: 1, title: `${degree}${spec} Academic Excellence`, duration: 'Now – 6 months', phase: 'CURRENT', description: `Focus on achieving top academic performance in ${degree}${spec}. Master core theoretical and practical principles.`, keyActions: ['Maintain CGPA above 8.0/10', 'Build strong relationship with professors & mentors', 'Master core subject fundamentals', 'Join departmental research/project labs'], resources: ['University Curriculum', 'NPTEL / Coursera Courses', 'Google Scholar'], milestoneIcon: '🎓', color: 'blue' },
      { stage: 2, title: `Specialization Skills & ${exam} Prep`, duration: '6–12 months', phase: 'EXAM_PREP', description: `Develop high-value industry skills in ${spec || 'your domain'} while preparing for target exams like ${exam}.`, keyActions: ['Solve previous year papers for ' + exam, 'Build 2 advanced portfolio projects', 'Earn industry-recognized professional certifications', 'Take part in national level competitions/hackathons'], resources: ['Official Exam Portals', 'Udemy / Coursera', 'LeetCode / Kaggle / Github'], milestoneIcon: '🎯', color: 'indigo' },
      { stage: 3, title: 'Industry Internship & Capstone Project', duration: 'Next 1 year', phase: 'SKILLS', description: `Gain hands-on corporate exposure through internships. Execute a comprehensive final year capstone project.`, keyActions: ['Secure a 2-6 month industry internship', 'Publish project findings or technical report', 'Gain practical mentorship from industry leads', 'Refine soft skills and executive presentation'], resources: ['Internshala', 'LinkedIn Jobs', 'GitHub Portfolios'], milestoneIcon: '🛠️', color: 'violet' },
      { stage: 4, title: 'Campus Placements & Job Applications', duration: 'Final Semester', phase: 'CAREER', description: `Participate in placement drives, target top employers, and secure competitive job offers in your domain.`, keyActions: ['Prepare comprehensive technical & HR interview answers', 'Build tailored resume highlighting projects & internship', 'Attend campus placement interviews', 'Evaluate and negotiate job offers'], resources: ['Naukri.com', 'LinkedIn Jobs', 'Glassdoor Interview Reviews'], milestoneIcon: '💼', color: 'emerald' },
      { stage: 5, title: `Career Entry as ${goal}`, duration: 'First 1–2 Years', phase: 'CAREER', description: `Begin working as a ${goal}. Complete corporate onboarding, deliver key projects, and build professional reputation.`, keyActions: ['Demonstrate high ownership in work deliverables', 'Build strong professional network with peers & managers', 'Pursue continuous skill upskilling on the job', 'Target early promotion or performance bonus'], resources: ['Corporate Training Resources', 'LinkedIn Learning', 'Industry Webinars'], milestoneIcon: '🌟', color: 'amber' },
      { stage: 6, title: 'Senior Leadership & PG / PhD Pursuits', duration: '3–5+ Years', phase: 'GROWTH', description: `Transition into senior specialist, technical lead, or managerial roles. Explore PG (M.Tech/MBA/MS) or PhD options.`, keyActions: ['Step into team lead or senior specialist position', 'Apply for GATE / CAT / GRE for PG / MS abroad', 'Consider executive MBA for management progression', 'Mentor junior professionals in your field'], resources: ['Executive MBA Portals', 'GATE / CAT Guides', 'PhD Fellowships'], milestoneIcon: '🚀', color: 'rose' },
    ],
    jobs: calibrated.jobs,
    pgOptions: calibrated.pgOptions,
    phdOptions: calibrated.phdOptions,
  };
}
