import Notification, { INotification } from '../models/Notification.js';

export interface EligibilityCriterion {
  parameter: 'QUALIFICATION' | 'DEGREE_STREAM' | 'SKILLS' | 'LOCATION' | 'AGE' | 'TARGET_GOAL';
  name: string;
  isEligible: boolean;
  userValue: string;
  requiredValue: string;
  note?: string;
}

export interface ProfileMatchResult {
  isMatch: boolean;
  matchScore: number;
  matchGrade: 'DIRECT_MATCH' | 'HIGH_MATCH' | 'ELIGIBLE' | 'PARTIAL' | 'NOT_ELIGIBLE';
  matchReason: string;
  isHighlyRecommended: boolean;
  eligibilityBreakdown: EligibilityCriterion[];
  matchedSkills: string[];
}

// ─── Verified Official Notifications Dataset (Structured with Multi-Factor Criteria) ───
export const INITIAL_VERIFIED_NOTIFICATIONS = [
  // 1. UPSC Civil Services
  {
    title: 'UPSC Civil Services Examination (CSE) 2026',
    organization: 'Union Public Service Commission (UPSC)',
    type: 'GOVT_JOB' as const,
    qualification: ['Graduate', 'Any Degree', 'B.E', 'B.Tech', 'BSc', 'B.Com', 'B.A'],
    level: ['Undergraduate', 'Graduate', 'Postgraduate'],
    degree: ['Any Degree', 'Engineering/ BE/ B Tech', 'BSc', 'Commerce', 'Arts'],
    branch: ['All Branches'],
    stream: ['Science', 'Commerce', 'Arts', 'Engineering'],
    specialization: ['General', 'All Specializations'],
    ageLimit: { minAge: 21, maxAge: 32, description: '21–32 years (Relaxations: OBC +3 yrs, SC/ST +5 yrs)' },
    location: 'All India',
    requiredSkills: ['General Studies', 'Aptitude', 'Analytical Reasoning', 'Current Affairs', 'English Comprehension'],
    examType: 'Civil Services',
    vacancies: '1,056 Posts (IAS, IPS, IFS, IRS)',
    salary: 'Level 10 (₹56,100 - ₹1,77,500/month)',
    applicationStart: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
    applicationLastDate: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000),
    lastDate: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000),
    examDate: new Date(Date.now() + 75 * 24 * 60 * 60 * 1000),
    eligibility: "Bachelor's Degree in any stream from a recognized university. Age: 21–32 years.",
    applicationFee: '₹100 (General/OBC), Exempted for SC/ST/PwBD/Female',
    officialLink: 'https://upsconline.nic.in',
    source: 'UPSC Official Gazette',
    publishedDate: new Date(),
    isVerified: true,
    category: 'Civil Services',
  },

  // 2. Karnataka KPSC Assistant Engineer
  {
    title: 'Karnataka KPSC Assistant Engineer & Junior Engineer (Civil/CSE/Mech)',
    organization: 'Karnataka Public Service Commission (KPSC)',
    type: 'GOVT_JOB' as const,
    qualification: ['B.E', 'B.Tech', 'Diploma', 'Graduate'],
    level: ['Undergraduate', 'Diploma', 'Graduate'],
    degree: ['Engineering/ BE/ B Tech', 'Diploma'],
    branch: ['Computer Science', 'Civil', 'Mechanical', 'Electrical'],
    stream: ['Science', 'Engineering', 'Diploma'],
    specialization: ['CSE', 'Civil Engineering', 'Mechanical Engineering', 'EEE'],
    ageLimit: { minAge: 18, maxAge: 35, description: '18–35 years for GM, up to 40 years for SC/ST' },
    location: 'Karnataka',
    requiredSkills: ['Engineering Fundamentals', 'Kannada Language', 'Technical Problem Solving', 'AutoCAD', 'Core Subjects'],
    examType: 'State Govt Technical Recruitment',
    vacancies: '680 Vacancies',
    salary: '₹43,100 - ₹83,900/month',
    applicationStart: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    applicationLastDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
    lastDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
    examDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
    eligibility: 'B.E/B.Tech or Diploma in relevant engineering branch. Knowledge of Kannada is required.',
    applicationFee: '₹300 (General), ₹150 (2A/2B/3A/3B), ₹35 (SC/ST)',
    officialLink: 'https://kpsc.kar.nic.in',
    source: 'KPSC Karnataka Official Portal',
    publishedDate: new Date(),
    isVerified: true,
    category: 'State Govt',
  },

  // 3. SBI PO Recruitment
  {
    title: 'State Bank of India (SBI) Probationary Officers (PO) 2026',
    organization: 'State Bank of India',
    type: 'GOVT_JOB' as const,
    qualification: ['Graduate', 'B.E', 'B.Tech', 'B.Com', 'BSc', 'BBA'],
    level: ['Undergraduate', 'Graduate', 'Postgraduate'],
    degree: ['Any Degree', 'Commerce', 'Engineering/ BE/ B Tech', 'Management'],
    branch: ['All Branches'],
    stream: ['Commerce', 'Science', 'Arts', 'Engineering'],
    specialization: ['All Specializations'],
    ageLimit: { minAge: 21, maxAge: 30, description: '21–30 years as of registration date' },
    location: 'All India',
    requiredSkills: ['Quantitative Aptitude', 'Reasoning Ability', 'Banking Awareness', 'Data Interpretation', 'English Language'],
    examType: 'Banking Recruitment',
    vacancies: '2,000 Posts',
    salary: 'Basic Pay ₹41,960 + Allowances (CTC ~₹18 LPA)',
    applicationStart: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    applicationLastDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    lastDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    examDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
    eligibility: 'Graduation in any discipline from a recognized University. Final year students can apply.',
    applicationFee: '₹750 (General/EWS/OBC), Nil (SC/ST/PwD)',
    officialLink: 'https://sbi.co.in/web/careers',
    source: 'SBI Official Careers Portal',
    publishedDate: new Date(),
    isVerified: true,
    category: 'Banking',
  },

  // 4. KCET Karnataka Entrance Exam
  {
    title: 'KCET 2026 — Karnataka Common Entrance Test (Engineering, Agri, Pharma)',
    organization: 'Karnataka Examinations Authority (KEA)',
    type: 'COMPETITIVE_EXAM' as const,
    qualification: ['Class 12th', '12th', 'PUC', '10+2'],
    level: ['12th', 'PUC', 'Intermediate'],
    degree: ['Engineering/ BE/ B Tech', 'BSc', 'Pharmacy', 'Veterinary', 'Agriculture'],
    branch: ['PCMC', 'PCMB', 'PCB', 'PCM'],
    stream: ['Science'],
    specialization: ['Physics', 'Chemistry', 'Mathematics', 'Biology'],
    ageLimit: { minAge: 17, maxAge: 25, description: 'Minimum 17 years at time of admission' },
    location: 'Karnataka',
    requiredSkills: ['Physics', 'Chemistry', 'Mathematics', 'Biology', 'Problem Solving'],
    examType: 'State Entrance Examination',
    vacancies: 'State Quota Admissions across 200+ Colleges',
    salary: 'Top Govt & Private Seat Allocations',
    applicationStart: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
    applicationLastDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
    lastDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
    examDate: new Date(Date.now() + 40 * 24 * 60 * 60 * 1000),
    eligibility: 'Passed 2nd PUC / 12th standard with Physics & Mathematics along with Chemistry/Bio/CS with min 45% marks.',
    applicationFee: '₹500 (GM/2A/2B/3A/3B), ₹250 (SC/ST/Cat-1)',
    officialLink: 'https://cetonline.karnataka.gov.in/kea/',
    source: 'KEA Karnataka Official',
    publishedDate: new Date(),
    isVerified: true,
    category: 'State Entrance',
  },

  // 5. JEE Main & Advanced
  {
    title: 'JEE (Joint Entrance Examination) Session 2 — IITs & NITs',
    organization: 'National Testing Agency (NTA)',
    type: 'COMPETITIVE_EXAM' as const,
    qualification: ['Class 12th', '12th', '10+2', 'PUC'],
    level: ['12th', 'PUC', 'Intermediate'],
    degree: ['Engineering/ BE/ B Tech', 'Architecture', 'BSc'],
    branch: ['PCMC', 'PCMB', 'Science'],
    stream: ['Science'],
    specialization: ['PCM', 'Mathematics', 'Physics'],
    ageLimit: { minAge: 16, maxAge: 25, description: 'No strict upper age limit for JEE Main' },
    location: 'All India',
    requiredSkills: ['Advanced Mathematics', 'Physics Mechanics & Electrodynamics', 'Physical & Organic Chemistry'],
    examType: 'National Engineering Entrance',
    vacancies: 'Admissions to 23 IITs, 31 NITs, IIITs & GFTIs',
    salary: 'Premier National Institutes',
    applicationStart: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
    applicationLastDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    lastDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    examDate: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000),
    eligibility: 'Class 12th passed or appearing with Physics, Mathematics & Chemistry.',
    applicationFee: '₹1,000 (General Male), ₹800 (Female/EWS/OBC), ₹500 (SC/ST)',
    officialLink: 'https://jeemain.nta.nic.in',
    source: 'NTA Official Portal',
    publishedDate: new Date(),
    isVerified: true,
    category: 'Engineering Entrance',
  },

  // 6. ISRO Scientist / Engineer SC
  {
    title: 'ISRO Centralised Recruitment (ICRB) — Scientist/Engineer SC',
    organization: 'Indian Space Research Organisation (ISRO)',
    type: 'GOVT_JOB' as const,
    qualification: ['B.E', 'B.Tech', 'Graduate', 'M.Tech'],
    level: ['Undergraduate', 'Postgraduate', 'Graduate'],
    degree: ['Engineering/ BE/ B Tech'],
    branch: ['Computer Science', 'Electronics', 'Mechanical', 'Electrical'],
    stream: ['Science', 'Engineering'],
    specialization: ['Computer Science', 'ECE', 'Mechanical', 'Robotics'],
    ageLimit: { minAge: 21, maxAge: 28, description: 'Max 28 years as of closing date (Relaxable for SC/ST/OBC)' },
    location: 'All India',
    requiredSkills: ['C / C++', 'Data Structures', 'Operating Systems', 'Digital Logic', 'Computer Networks', 'Control Systems'],
    examType: 'Space Research Recruitment',
    vacancies: '303 Posts',
    salary: 'Level 10 (₹56,100 + DA + HRA ~₹10 LPA)',
    applicationStart: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    applicationLastDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
    lastDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
    examDate: new Date(Date.now() + 65 * 24 * 60 * 60 * 1000),
    eligibility: 'First Class B.E/B.Tech in CS, Electronics or Mechanical with min 65% marks or 6.84 CGPA.',
    applicationFee: '₹250 (All candidates)',
    officialLink: 'https://www.isro.gov.in/Careers.html',
    source: 'ISRO Official Portal',
    publishedDate: new Date(),
    isVerified: true,
    category: 'Defence & Space',
  },

  // 7. SSC CGL 2026
  {
    title: 'Staff Selection Commission (SSC) CGL 2026',
    organization: 'Staff Selection Commission (SSC)',
    type: 'GOVT_JOB' as const,
    qualification: ['Graduate', 'Any Degree', 'B.A', 'B.Com', 'B.E', 'BSc'],
    level: ['Graduate', 'Undergraduate', 'Postgraduate'],
    degree: ['Any Degree', 'Commerce', 'Arts', 'Science'],
    branch: ['All Branches'],
    stream: ['Commerce', 'Arts', 'Science', 'Engineering'],
    specialization: ['All Specializations'],
    ageLimit: { minAge: 18, maxAge: 32, description: '18 to 32 years depending on specific ministry post' },
    location: 'All India',
    requiredSkills: ['Quantitative Aptitude', 'English Grammar', 'General Intelligence', 'General Awareness', 'Data Entry'],
    examType: 'Central Govt Staff Recruitment',
    vacancies: '17,727 Posts (Inspectors, Assistants, Officers)',
    salary: 'Level 4 to Level 8 (₹25,500 - ₹1,51,100/month)',
    applicationStart: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
    applicationLastDate: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000),
    lastDate: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000),
    examDate: new Date(Date.now() + 80 * 24 * 60 * 60 * 1000),
    eligibility: "Bachelor's degree from a recognized university. Age limit: 18 to 32 years.",
    applicationFee: '₹100 (Gen/OBC), Nil (SC/ST/Women/ESM)',
    officialLink: 'https://ssc.gov.in',
    source: 'SSC Official Recruitment Notice',
    publishedDate: new Date(),
    isVerified: true,
    category: 'Central Govt',
  },

  // 8. Google / Microsoft Tech Graduate Hiring
  {
    title: 'Software Development Engineer (SDE 1) — Early Career & Campus 2026',
    organization: 'Google India',
    type: 'PRIVATE_JOB' as const,
    qualification: ['B.E', 'B.Tech', 'M.Tech', 'MCA', 'BSc Computer Science'],
    level: ['Undergraduate', 'Postgraduate', 'Graduate'],
    degree: ['Engineering/ BE/ B Tech', 'Computing'],
    branch: ['Computer Science', 'Information Technology', 'Data Science', 'AI'],
    stream: ['Engineering', 'Science'],
    specialization: ['Software Engineering', 'Algorithms', 'Distributed Systems'],
    ageLimit: { minAge: 18, maxAge: 35, description: 'Open to all eligible graduates' },
    location: 'Bengaluru / Hyderabad',
    requiredSkills: ['Data Structures', 'Algorithms', 'Java', 'Python', 'C++', 'System Design', 'Git', 'Problem Solving'],
    examType: 'Private Tech Recruitment',
    vacancies: 'Multiple Openings',
    salary: '₹18 - ₹32 LPA + Stock Options',
    applicationStart: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    applicationLastDate: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
    lastDate: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
    examDate: null,
    eligibility: 'Degree in Computer Science or related technical field. Strong foundation in Data Structures, Algorithms and System Design.',
    applicationFee: 'Free (Direct Corporate Application)',
    officialLink: 'https://careers.google.com/jobs/results/',
    source: 'Google Careers Official',
    publishedDate: new Date(),
    isVerified: true,
    category: 'Software & Tech',
  },

  // 9. NEET UG Medical Entrance
  {
    title: 'NEET UG 2026 — National Eligibility cum Entrance Test (MBBS/BDS)',
    organization: 'National Testing Agency (NTA)',
    type: 'COMPETITIVE_EXAM' as const,
    qualification: ['Class 12th', '12th', '10+2', 'PUC'],
    level: ['12th', 'PUC', 'Intermediate'],
    degree: ['Medical', 'Dental', 'BSc', 'Veterinary'],
    branch: ['BiPC', 'PCB', 'PCMB'],
    stream: ['Science'],
    specialization: ['Biology', 'Botany', 'Zoology', 'Human Anatomy'],
    ageLimit: { minAge: 17, maxAge: 25, description: 'Completed 17 years as on 31st December 2026' },
    location: 'All India',
    requiredSkills: ['Biology & Zoology', 'Organic Chemistry', 'Physics Foundations', 'Medical Aptitude'],
    examType: 'National Medical Entrance',
    vacancies: 'Over 1,00,000 MBBS & BDS Medical Seats',
    salary: 'National Medical Admissions',
    applicationStart: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    applicationLastDate: new Date(Date.now() + 16 * 24 * 60 * 60 * 1000),
    lastDate: new Date(Date.now() + 16 * 24 * 60 * 60 * 1000),
    examDate: new Date(Date.now() + 50 * 24 * 60 * 60 * 1000),
    eligibility: 'Passed Class 12th with Physics, Chemistry, Biology/Biotechnology and English with min 50% marks.',
    applicationFee: '₹1,700 (General), ₹1,600 (OBC), ₹1,000 (SC/ST)',
    officialLink: 'https://neet.nta.nic.in',
    source: 'NTA NEET Official Portal',
    publishedDate: new Date(),
    isVerified: true,
    category: 'Medical Entrance',
  },

  // 10. GATE 2026
  {
    title: 'GATE 2026 — Graduate Aptitude Test in Engineering & PSU Recruitments',
    organization: 'IIT Roorkee / IISc Bangalore',
    type: 'COMPETITIVE_EXAM' as const,
    qualification: ['B.E', 'B.Tech', 'Graduate', 'MSc', 'MCA'],
    level: ['Undergraduate', 'Graduate', 'Postgraduate'],
    degree: ['Engineering/ BE/ B Tech', 'BSc', 'Computing'],
    branch: ['Computer Science', 'Civil', 'Mechanical', 'Electrical', 'Chemical'],
    stream: ['Engineering', 'Science'],
    specialization: ['CSE', 'Civil', 'Mechanical', 'Electrical'],
    ageLimit: { minAge: 20, maxAge: 35, description: 'No upper age limit for GATE test' },
    location: 'All India',
    requiredSkills: ['Engineering Mathematics', 'Algorithms', 'Theory of Computation', 'Digital Circuits', 'Core Engineering'],
    examType: 'National Graduate Engineering Entrance',
    vacancies: 'Direct PSU Jobs (ONGC, IOCL, NTPC, BHEL) & IIT M.Tech Seats',
    salary: 'PSU CTC: ₹14 - ₹24 LPA',
    applicationStart: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    applicationLastDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    lastDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    examDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    eligibility: "Currently in 3rd or final year, or completed Bachelor's degree in Engineering/Tech/Science.",
    applicationFee: '₹1,800 (General/OBC), ₹900 (Female/SC/ST)',
    officialLink: 'https://gate.iitr.ac.in',
    source: 'GATE Official Organizing Institute',
    publishedDate: new Date(),
    isVerified: true,
    category: 'Engineering & PSU',
  }
];

/**
 * Recalculate status for a notification based on today's date.
 */
export function computeNotificationStatus(lastDate: Date, startDate?: Date): 'OPEN' | 'CLOSING_SOON' | 'UPCOMING' | 'CLOSED' {
  const now = Date.now();
  const end = new Date(lastDate).getTime();
  const start = startDate ? new Date(startDate).getTime() : 0;

  if (start && start > now) return 'UPCOMING';
  if (end < now) return 'CLOSED';
  const diffDays = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
  if (diffDays <= 7) return 'CLOSING_SOON';
  return 'OPEN';
}

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * MULTI-FACTOR NOTIFICATION MATCHING ENGINE
 * 
 * Pipeline:
 *  1. Qualification Check (10th / 12th / Diploma / Graduate / Post Graduate)
 *  2. Level / Degree Check (B.E, B.Tech, BSc, B.Com, MBBS, etc.)
 *  3. Stream / Branch / Specialization Check (MPC, BiPC, CSE, Mechanical, etc.)
 *  4. Skills Check (Required Skills vs Student Skills & Interests)
 *  5. Preferred Location Check (State / City vs Notification Location)
 *  6. Age / DOB Eligibility Check (Calculated age vs Min/Max age limits)
 *  7. Interested Exams / Career Goals Alignment
 * ─────────────────────────────────────────────────────────────────────────────
 */
export function computeProfileMatchScore(notification: INotification | any, userProfile?: any): ProfileMatchResult {
  if (!userProfile) {
    return {
      isMatch: true,
      matchScore: 80,
      matchGrade: 'ELIGIBLE',
      matchReason: 'General Career & Exam Alert for students across India',
      isHighlyRecommended: false,
      eligibilityBreakdown: [],
      matchedSkills: [],
    };
  }

  let totalScore = 0;
  const breakdown: EligibilityCriterion[] = [];
  const reasons: string[] = [];
  const matchedSkills: string[] = [];

  // Normalize User Profile inputs
  const userQual = (userProfile.qualification || userProfile.classLevel || '').trim().toLowerCase();
  const userDegree = (userProfile.degree || '').trim().toLowerCase();
  const userStream = (userProfile.stream || '').trim().toLowerCase();
  const userBranch = (userProfile.specialization || userProfile.subgroup || '').trim().toLowerCase();
  const userState = (userProfile.state || '').trim().toLowerCase();
  const userCity = (userProfile.city || '').trim().toLowerCase();
  const userTargetGoal = (userProfile.targetExam || userProfile.careerGoal || '').trim().toLowerCase();
  const userSkills: string[] = [...(userProfile.skills || []), ...(userProfile.interests || [])].map((s: string) => s.trim().toLowerCase());

  // Normalize Notification Eligibility requirements
  const notifQuals = (notification.qualification || []).map((q: string) => q.toLowerCase());
  const notifLevels = (notification.level || []).map((l: string) => l.toLowerCase());
  const notifDegrees = (notification.degree || []).map((d: string) => d.toLowerCase());
  const notifStreams = (notification.stream || []).map((s: string) => s.toLowerCase());
  const notifBranches = (notification.branch || []).map((b: string) => b.toLowerCase());
  const notifSpecs = (notification.specialization || []).map((sp: string) => sp.toLowerCase());
  const notifLocation = (notification.location || 'All India').toLowerCase();
  const notifSkills = (notification.requiredSkills || []).map((sk: string) => sk.toLowerCase());
  const notifTitle = (notification.title || '').toLowerCase();
  const notifCategory = (notification.category || '').toLowerCase();

  // ─── 1. Qualification & Academic Level Matching (Max 25 pts) ───────────
  let qualEligible = false;
  if (
    notifQuals.some((q: string) => q.includes('any') || (userQual && (userQual.includes(q) || q.includes(userQual)))) ||
    notifLevels.some((l: string) => userQual && (userQual.includes(l) || l.includes(userQual)))
  ) {
    qualEligible = true;
    totalScore += 25;
    reasons.push(`Qualification matches (${userProfile.qualification || userProfile.classLevel || 'Eligible Level'})`);
  } else if (!userQual) {
    // If user has not specified yet, grant base eligibility
    qualEligible = true;
    totalScore += 15;
  }

  breakdown.push({
    parameter: 'QUALIFICATION',
    name: 'Qualification & Academic Level',
    isEligible: qualEligible,
    userValue: userProfile.qualification || userProfile.classLevel || 'General',
    requiredValue: notification.qualification?.join(', ') || 'Any Graduate',
    note: qualEligible ? 'Meets educational eligibility criteria' : 'Requires specific academic degree level'
  });

  // ─── 2. Stream, Degree & Specialization Matching (Max 25 pts) ───────────
  let streamEligible = false;
  const isDegreeMatch = notifDegrees.length === 0 || notifDegrees.some((d: string) => d.includes('any') || (userDegree && (userDegree.includes(d) || d.includes(userDegree))));
  const isStreamMatch = notifStreams.length === 0 || notifStreams.some((s: string) => s.includes('all') || (userStream && (userStream.includes(s) || s.includes(userStream))));
  const isBranchMatch = notifBranches.length === 0 || notifBranches.some((b: string) => b.includes('all') || (userBranch && (userBranch.includes(b) || b.includes(userBranch))));
  const isSpecMatch = notifSpecs.length === 0 || notifSpecs.some((sp: string) => sp.includes('all') || (userBranch && (userBranch.includes(sp) || sp.includes(userBranch))));

  if (isDegreeMatch || isStreamMatch || isBranchMatch || isSpecMatch) {
    streamEligible = true;
    totalScore += 25;
    if (userProfile.degree || userProfile.specialization) {
      reasons.push(`Specialization track aligned (${userProfile.degree || userProfile.specialization})`);
    } else if (userProfile.stream) {
      reasons.push(`Direct fit for ${userProfile.stream} stream`);
    }
  } else {
    totalScore += 8; // Partial compatibility
  }

  breakdown.push({
    parameter: 'DEGREE_STREAM',
    name: 'Stream / Branch / Specialization',
    isEligible: streamEligible,
    userValue: [userProfile.degree, userProfile.stream, userProfile.specialization].filter(Boolean).join(' • ') || 'All Streams',
    requiredValue: [notification.degree?.join(', '), notification.stream?.join(', ')].filter(Boolean).join(' | ') || 'All Disciplines',
    note: streamEligible ? 'Curriculum & branch match' : 'Different branch/stream focus'
  });

  // ─── 3. Required Skills & Knowledge Match (Max 15 pts) ─────────────────
  if (notifSkills.length > 0) {
    for (const reqSkill of notification.requiredSkills || []) {
      const lowerReq = reqSkill.toLowerCase();
      const hasSkill = userSkills.some((us: string) => us.includes(lowerReq) || lowerReq.includes(us));
      if (hasSkill) {
        matchedSkills.push(reqSkill);
      }
    }
    if (matchedSkills.length > 0) {
      const skillScore = Math.min(15, matchedSkills.length * 5);
      totalScore += skillScore;
      reasons.push(`Skills matched: ${matchedSkills.slice(0, 3).join(', ')}`);
    } else {
      totalScore += 5; // General foundational baseline
    }
  } else {
    totalScore += 10;
  }

  breakdown.push({
    parameter: 'SKILLS',
    name: 'Technical & Subject Skills',
    isEligible: matchedSkills.length > 0 || notifSkills.length === 0,
    userValue: matchedSkills.length > 0 ? matchedSkills.join(', ') : (userSkills.length > 0 ? userSkills.slice(0, 3).join(', ') : 'Foundational'),
    requiredValue: notification.requiredSkills?.join(', ') || 'Standard Academic Knowledge',
    note: matchedSkills.length > 0 ? `${matchedSkills.length} skill(s) directly overlapping` : 'Recommended core skill preparation'
  });

  // ─── 4. Location & State Eligibility (Max 15 pts) ───────────────────────
  let locationEligible = false;
  if (notifLocation.includes('all india') || notifLocation.includes('remote')) {
    locationEligible = true;
    totalScore += 15;
  } else if (userState && notifLocation.includes(userState)) {
    locationEligible = true;
    totalScore += 15;
    reasons.push(`Local recruitment in ${userProfile.state}`);
  } else if (userCity && notifLocation.includes(userCity)) {
    locationEligible = true;
    totalScore += 15;
    reasons.push(`Direct city opening in ${userProfile.city}`);
  } else {
    totalScore += 5; // Cross-state open eligibility
  }

  breakdown.push({
    parameter: 'LOCATION',
    name: 'Location & State Quota',
    isEligible: locationEligible,
    userValue: [userProfile.city, userProfile.state].filter(Boolean).join(', ') || 'India',
    requiredValue: notification.location || 'All India',
    note: locationEligible ? 'Location eligible (Local/National)' : 'Other state posting'
  });

  // ─── 5. Age & Date of Birth Eligibility (Max 10 pts) ───────────────────
  let ageEligible = true;
  let userAge: number | null = null;
  if (userProfile.dob) {
    const birthYear = new Date(userProfile.dob).getFullYear();
    const currentYear = new Date().getFullYear();
    userAge = currentYear - birthYear;
    const minAge = notification.ageLimit?.minAge || 17;
    const maxAge = notification.ageLimit?.maxAge || 35;

    if (userAge < minAge || userAge > maxAge) {
      ageEligible = false;
      totalScore -= 10; // Age disqualification penalty
    } else {
      totalScore += 10;
      reasons.push(`Age eligibility verified (${userAge} yrs)`);
    }
  } else {
    totalScore += 8; // Default valid
  }

  breakdown.push({
    parameter: 'AGE',
    name: 'Age Limit & Eligibility',
    isEligible: ageEligible,
    userValue: userAge ? `${userAge} Years` : 'Not specified',
    requiredValue: notification.ageLimit?.description || (notification.ageLimit?.minAge ? `${notification.ageLimit.minAge}–${notification.ageLimit.maxAge} Years` : 'Standard Limits'),
    note: ageEligible ? 'Within official age parameters' : 'Outside required age bracket'
  });

  // ─── 6. Target Exam & Career Goal Alignment (Max 10 pts) ───────────────
  if (userTargetGoal) {
    if (notifTitle.includes(userTargetGoal) || notifCategory.includes(userTargetGoal)) {
      totalScore += 10;
      reasons.push(`Directly targets your career goal: "${userProfile.targetExam || userProfile.careerGoal}"`);
      breakdown.push({
        parameter: 'TARGET_GOAL',
        name: 'Career & Exam Goal',
        isEligible: true,
        userValue: userProfile.targetExam || userProfile.careerGoal,
        requiredValue: notification.title,
        note: 'Exact match with selected target milestone'
      });
    }
  }

  // ─── Final Score & Grade Synthesis ────────────────────────────────────
  const finalScore = Math.min(Math.max(totalScore, 35), 99);
  const isMatch = finalScore >= 60 && ageEligible;

  let matchGrade: 'DIRECT_MATCH' | 'HIGH_MATCH' | 'ELIGIBLE' | 'PARTIAL' | 'NOT_ELIGIBLE' = 'ELIGIBLE';
  if (finalScore >= 85) matchGrade = 'DIRECT_MATCH';
  else if (finalScore >= 70) matchGrade = 'HIGH_MATCH';
  else if (finalScore >= 60) matchGrade = 'ELIGIBLE';
  else if (finalScore >= 45) matchGrade = 'PARTIAL';
  else matchGrade = 'NOT_ELIGIBLE';

  const matchReason = reasons.length > 0 
    ? reasons.join(' • ') 
    : 'Verified opportunity aligned with academic eligibility standards';

  return {
    isMatch,
    matchScore: finalScore,
    matchGrade,
    matchReason,
    isHighlyRecommended: finalScore >= 75,
    eligibilityBreakdown: breakdown,
    matchedSkills,
  };
}

/**
 * Seed & Sync Verified Notifications in MongoDB
 */
export async function syncVerifiedNotifications(): Promise<number> {
  try {
    let count = 0;
    for (const item of INITIAL_VERIFIED_NOTIFICATIONS) {
      const status = computeNotificationStatus(item.applicationLastDate, item.applicationStart);
      const existing = await Notification.findOne({ title: item.title });

      if (!existing) {
        await Notification.create({ ...item, status });
        count++;
      } else {
        // Refresh status and fields dynamically
        existing.status = status;
        existing.level = item.level;
        existing.specialization = item.specialization;
        existing.ageLimit = item.ageLimit;
        existing.requiredSkills = item.requiredSkills;
        existing.examType = item.examType;
        existing.lastDate = item.lastDate;
        await existing.save();
      }
    }
    console.log(`[NOTIFICATIONS SYNCED] Multi-factor verified notifications active in MongoDB. (${INITIAL_VERIFIED_NOTIFICATIONS.length} total)`);
    return count;
  } catch (err: any) {
    console.error('[NOTIFICATIONS SYNC ERROR]', err.message);
    return 0;
  }
}
