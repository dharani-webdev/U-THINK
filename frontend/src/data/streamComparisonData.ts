import { StreamType } from '../types';

export interface StreamComparisonItem {
  id: StreamType;
  title: string;
  shortTitle: string;
  badge: string;
  tagline: string;
  duration: string;
  eligibility: string;
  learningModel: string;
  practicalPercentage: number;
  theoryPercentage: number;
  timeToFirstJob: string;
  startingSalaryRange: string;
  averageCourseFee: string;
  workloadRigor: 'Very High' | 'High' | 'Moderate' | 'Practical';
  workloadScore: number; // 1 to 5
  higherEdScore: number; // 1 to 5
  jobMarketSpeedScore: number; // 1 to 5
  handsOnScore: number; // 1 to 5
  affordabilityScore: number; // 1 to 5
  keyEntranceExams: string[];
  topNextDegrees: string[];
  topJobProfiles: string[];
  topHiringSectors: string[];
  pros: string[];
  cons: string[];
  idealPersona: string;
  governmentJobEligibility: string;
  accentColor: {
    badge: string;
    border: string;
    bgLight: string;
    text: string;
    gradient: string;
  };
}

export const STREAM_COMPARISON_DATA: StreamComparisonItem[] = [
  {
    id: '12th_intermediate',
    title: '12th / Intermediate (PUC / HSC / 10+2)',
    shortTitle: '12th / Intermediate',
    badge: 'Academic & University Foundation',
    tagline: 'The gold standard theoretical pathway unlocking premier university degrees and national competitive exams.',
    duration: '2 Years',
    eligibility: 'Class 10th Pass (State Board, CBSE, ICSE, or Equivalent)',
    learningModel: 'Deep conceptual theory, analytical reasoning, and competitive entrance preparation (Science, Commerce, Arts).',
    practicalPercentage: 25,
    theoryPercentage: 75,
    timeToFirstJob: '4 - 6 Years (after subsequent UG/PG Degree)',
    startingSalaryRange: '₹4.5 - 18+ LPA (post professional degree)',
    averageCourseFee: '₹15,000 - ₹1,50,000 / Year (Govt to Private PU)',
    workloadRigor: 'Very High',
    workloadScore: 5,
    higherEdScore: 5,
    jobMarketSpeedScore: 2,
    handsOnScore: 2,
    affordabilityScore: 3,
    keyEntranceExams: ['JEE Main & Advanced', 'NEET-UG', 'KCET / COMEDK', 'CUET', 'CLAT (Law)', 'CA Foundation', 'NDA / NA', 'NATA / NID'],
    topNextDegrees: ['B.Tech / B.E.', 'MBBS / BDS / B.Pharm', 'B.Com / BBA', 'BA LLB (5-Yr Integrated)', 'BCA / B.Sc Data Science', 'CA / CS / CMA'],
    topJobProfiles: ['Software Engineer', 'Physician / Surgeon', 'Chartered Accountant', 'Corporate Lawyer', 'Data Scientist', 'IAS / Civil Servant'],
    topHiringSectors: ['Technology Giants (Google, Microsoft)', 'Multispeciality Hospitals', 'Big 4 Accounting & Investment Banks', 'Civil Services & R&D'],
    pros: [
      'Maximum career flexibility and unrestricted higher education choices',
      'Mandatory prerequisite for elite degrees (MBBS, IIT B.Tech, National Law Universities)',
      'Highest long-term executive earning potential and career ceiling'
    ],
    cons: [
      'Zero direct job employability immediately after 12th standard',
      'Heavy pressure from high-stakes national competitive entrance tests',
      'Requires minimum 3 to 5 additional years of undergraduate education'
    ],
    idealPersona: 'Students aspiring for university degrees (engineering, medicine, law, commerce, civil services) who thrive in academic study and competitive testing.',
    governmentJobEligibility: 'Eligible for 10+2 defense (NDA, Navy SSR), SSC CHSL, Railway Clerk exams; opens ALL Group A/B UPSC & State PSC jobs after graduation.',
    accentColor: {
      badge: 'bg-blue-100 text-blue-800 border-blue-200',
      border: 'border-blue-200 hover:border-blue-400',
      bgLight: 'bg-blue-50/50',
      text: 'text-blue-700',
      gradient: 'from-blue-600 to-indigo-600'
    }
  },
  {
    id: 'diploma',
    title: 'Polytechnic Diploma (Engineering & Tech)',
    shortTitle: 'Polytechnic Diploma',
    badge: 'Applied Engineering & Lateral Entry',
    tagline: 'Practical engineering and technical immersion with direct 2nd-year B.Tech lateral entry or junior engineer jobs.',
    duration: '3 Years',
    eligibility: 'Class 10th Pass with Science & Mathematics',
    learningModel: 'Applied technical coursework, laboratory experiments, CAD/CAM drafting, workshop fabrication, and industrial projects.',
    practicalPercentage: 60,
    theoryPercentage: 40,
    timeToFirstJob: '3 Years (Immediate junior engineering hiring after completion)',
    startingSalaryRange: '₹2.8 - 5.8 LPA (as Junior Engineer / Technician)',
    averageCourseFee: '₹8,000 - ₹65,000 / Year (Govt to Private Polytechnic)',
    workloadRigor: 'High',
    workloadScore: 4,
    higherEdScore: 4,
    jobMarketSpeedScore: 4,
    handsOnScore: 4,
    affordabilityScore: 4,
    keyEntranceExams: ['State Polytechnic CET', 'ECET / DCET / JELET (Direct 2nd Yr B.Tech Lateral)', 'SSC Junior Engineer (SSC JE)', 'RRB Junior Engineer'],
    topNextDegrees: ['B.Tech / B.E. (Direct 2nd Year Lateral Entry - Skip 1st Year)', 'B.Sc in Information Technology', 'Post Diploma in Tool Design / CAD', 'AMIE Certification'],
    topJobProfiles: ['Junior Engineer (JE)', 'CAD / CAM Design Drafter', 'Quality Control Specialist', 'Site Maintenance Engineer', 'Automation Technician'],
    topHiringSectors: ['Automobile (Tata, Mahindra, Bosch)', 'Heavy Engineering & Manufacturing (L&T, BHEL)', 'IT & Network Infrastructure', 'Construction & State PWD'],
    pros: [
      'Direct Lateral Entry into 2nd year B.Tech/B.E. (saving 1 full engineering year)',
      'Immediate technical employability at age 18-19 as a Junior Engineer',
      'Strong hands-on technical skills compared to purely theoretical PUC students'
    ],
    cons: [
      'Cannot enter medical (MBBS/BDS) or traditional pure science degree tracks',
      'Junior engineer starting salaries can have slower initial growth without B.Tech upgrade',
      'Requires solid interest in machines, programming, or physical engineering'
    ],
    idealPersona: 'Students passionate about machines, coding, robotics, or construction who prefer hands-on building and want an early engineering foothold.',
    governmentJobEligibility: 'Exceptional eligibility for central & state Junior Engineer (JE) posts in Indian Railways, SSC JE, DRDO, ISRO, Electricity Boards, and PWD.',
    accentColor: {
      badge: 'bg-cyan-100 text-cyan-800 border-cyan-200',
      border: 'border-cyan-200 hover:border-cyan-400',
      bgLight: 'bg-cyan-50/50',
      text: 'text-cyan-700',
      gradient: 'from-cyan-600 to-blue-600'
    }
  },
  {
    id: 'iti',
    title: 'ITI (Industrial Training Institutes) Craftsman',
    shortTitle: 'ITI Craftsman Trades',
    badge: 'Vocational Trade & Quick Employment',
    tagline: 'Intensive workshop trade craftsmanship offering the fastest route to paid employment, apprenticeships, and PSU careers.',
    duration: '1 to 2 Years',
    eligibility: 'Class 10th Pass (Class 8th pass eligible for select trades)',
    learningModel: 'Extensive shop-floor practice, machine operation, wiring, fitting, welding, motor mechanics, and industrial safety.',
    practicalPercentage: 80,
    theoryPercentage: 20,
    timeToFirstJob: '1 - 2 Years (Fastest route to paid jobs and trade apprenticeships)',
    startingSalaryRange: '₹2.0 - 4.2 LPA (+ PSU overtime & apprenticeship stipends)',
    averageCourseFee: '₹2,000 - ₹25,000 Total (Highly subsidized in Govt ITIs)',
    workloadRigor: 'Practical',
    workloadScore: 3,
    higherEdScore: 3,
    jobMarketSpeedScore: 5,
    handsOnScore: 5,
    affordabilityScore: 5,
    keyEntranceExams: ['All India Trade Test (AITT / NCVT)', 'Railway Assistant Loco Pilot (RRB ALP)', 'Railway Technician Grade III', 'Craft Instructor Training (CITS)'],
    topNextDegrees: ['Polytechnic Diploma (Direct Lateral Entry to 2nd Year)', 'CITS Craft Instructor Certificate', 'Advanced Vocational Certifications (B.Voc)', 'National Apprenticeship Certificate (NAC)'],
    topJobProfiles: ['Certified Electrician', 'Industrial Fitter / Machinist', 'Assistant Loco Pilot (Railways)', 'CNC Machine Operator', 'Plant Maintenance Specialist'],
    topHiringSectors: ['Indian Railways', 'Public Sector Undertakings (BHEL, ONGC, SAIL, NTPC)', 'Automotive & Heavy Industries', 'Defence Ordnance Factories'],
    pros: [
      'Shortest duration to job readiness (1-2 years) with minimal financial investment',
      'Massive government job vacancies reserved specifically for ITI trade holders in Railways & PSUs',
      'Option to lateral-enter into 2nd year Polytechnic Diploma later'
    ],
    cons: [
      'Ceiling on executive corporate promotions without subsequent technical diplomas/degrees',
      'Physically demanding workshop environment and manual tooling work',
      'Lower initial salary scale compared to 4-year engineering graduates'
    ],
    idealPersona: 'Students seeking fast financial independence, practical machine/electrical skills, low-cost training, or secure government technician jobs.',
    governmentJobEligibility: 'Highest dedicated quota in Indian Railways (RRB ALP & Technician), Defence Ordnance Factories, Metro Rail Corporations, and State Electricity Boards.',
    accentColor: {
      badge: 'bg-amber-100 text-amber-800 border-amber-200',
      border: 'border-amber-200 hover:border-amber-400',
      bgLight: 'bg-amber-50/50',
      text: 'text-amber-700',
      gradient: 'from-amber-600 to-orange-600'
    }
  },
  {
    id: 'paramedical',
    title: 'Paramedical & Allied Healthcare Sciences',
    shortTitle: 'Paramedical Care',
    badge: 'Clinical Healthcare & Diagnostics',
    tagline: 'Direct entry into vital hospital diagnostics, clinical laboratory testing, and life-saving allied healthcare support.',
    duration: '2 to 3 Years',
    eligibility: 'Class 10th Pass with Science (PCB preferred)',
    learningModel: 'Hospital ward clinical rotations, pathology testing, dialysis machine operation, radiographic imaging, and patient care ethics.',
    practicalPercentage: 70,
    theoryPercentage: 30,
    timeToFirstJob: '2 - 3 Years (Immediate hospital and diagnostic lab placement)',
    startingSalaryRange: '₹2.6 - 5.5 LPA (with high overseas demand in Gulf & Europe)',
    averageCourseFee: '₹20,000 - ₹80,000 / Year',
    workloadRigor: 'High',
    workloadScore: 4,
    higherEdScore: 4,
    jobMarketSpeedScore: 4,
    handsOnScore: 4,
    affordabilityScore: 3,
    keyEntranceExams: ['State Paramedical Board Entrance', 'AIIMS Paramedical Examination', 'Hospital Staff Selection Screenings', 'State Health Department Trainee Tests'],
    topNextDegrees: ['B.Sc in Medical Laboratory Technology (B.Sc MLT)', 'B.Sc in Medical Imaging & Radiology', 'B.Sc in Dialysis Technology', 'B.Sc in Emergency Medical Care'],
    topJobProfiles: ['Medical Lab Technologist (DMLT)', 'X-Ray / CT-Scan / MRI Technician', 'Dialysis Unit Operator', 'Operation Theatre Assistant', 'Cardiac Care Specialist'],
    topHiringSectors: ['Multispeciality Hospitals (Apollo, Manipal, Fortis)', 'Diagnostic Chains (Dr. Lal PathLabs, SRL, Metropolis)', 'Government Health Centers', 'Emergency Trauma Centers'],
    pros: [
      'Enter the noble healthcare sector without undergoing rigorous 5-year MBBS competition',
      'Constant recession-proof demand in private hospitals, diagnostic chains, and clinics worldwide',
      'Substantial international placement opportunities in the Middle East, UK, and Germany'
    ],
    cons: [
      'Involves rotating hospital shift duties and clinical emergency exposure',
      'Strict diagnostic protocol compliance and patient handling responsibility',
      'Requires further B.Sc / M.Sc certifications to head diagnostic laboratory divisions'
    ],
    idealPersona: 'Students with a passion for biology, healthcare, and saving lives who want to work in medical settings with practical clinical skills.',
    governmentJobEligibility: 'Eligible for State Health Department lab technician posts, AIIMS Technologist openings, Railway Hospital Staff, and ESIC healthcare centers.',
    accentColor: {
      badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      border: 'border-emerald-200 hover:border-emerald-400',
      bgLight: 'bg-emerald-50/50',
      text: 'text-emerald-700',
      gradient: 'from-emerald-600 to-teal-600'
    }
  },
  {
    id: 'vocational',
    title: 'Vocational Skills & Applied Business (V-Tech)',
    shortTitle: 'Vocational Skills',
    badge: 'Industry Skills & Modern Business',
    tagline: 'Rapid industry-aligned job training in digital media, accounting, hospitality, office administration, and freelancing.',
    duration: '2 Years',
    eligibility: 'Class 10th Pass (Any Stream / Board)',
    learningModel: 'Hands-on business software (Tally, MS Office), digital marketing campaigns, customer service, tourism logistics, and applied design.',
    practicalPercentage: 65,
    theoryPercentage: 35,
    timeToFirstJob: '2 Years (Direct industry entry, freelancing, or small business setup)',
    startingSalaryRange: '₹2.2 - 4.5 LPA (with rapid growth via freelance portfolios)',
    averageCourseFee: '₹10,000 - ₹50,000 / Year',
    workloadRigor: 'Moderate',
    workloadScore: 3,
    higherEdScore: 3,
    jobMarketSpeedScore: 4,
    handsOnScore: 4,
    affordabilityScore: 4,
    keyEntranceExams: ['National Skill Development Corporation (NSDC) Assessments', 'State Vocational Board Exams', 'B.Voc University Entrances', 'Skill Council Certifications'],
    topNextDegrees: ['B.Voc (Bachelor of Vocational Studies - 3 Years)', 'BBA in Hospitality / Tourism / Retail', 'B.Des / Commercial Arts Diploma', 'Advanced Digital Media Certifications'],
    topJobProfiles: ['Digital Marketing Executive', 'Accountant & Tally Operator', 'Travel & Tourism Coordinator', 'Fashion Design Assistant', 'Front Office Executive'],
    topHiringSectors: ['Digital Marketing Agencies', 'Tourism & Travel Agencies', 'E-Commerce & Retail Outlets', 'Accounting & Tax Advisory Firms', 'Event Management Agencies'],
    pros: [
      'Focuses 100% on job-relevant modern workplace and digital software skills',
      'Provides practical skills for quick self-employment, freelancing, or family business enhancement',
      'Smooth progression pathway into recognized 3-year B.Voc undergraduate degree programs'
    ],
    cons: [
      'Requires active portfolio building and continuous self-learning of evolving industry tools',
      'Lower brand recognition in traditional academic research institutions',
      'Starting compensation depends significantly on individual practical skills and city location'
    ],
    idealPersona: 'Students interested in practical business, digital technology, design, or tourism who prefer job-ready skills over heavy theoretical exams.',
    governmentJobEligibility: 'Eligible for standard 10+2 administrative clerk examinations, State Skill Development Missions, Tourism Department offices, and Cooperative banks.',
    accentColor: {
      badge: 'bg-purple-100 text-purple-800 border-purple-200',
      border: 'border-purple-200 hover:border-purple-400',
      bgLight: 'bg-purple-50/50',
      text: 'text-purple-700',
      gradient: 'from-purple-600 to-pink-600'
    }
  }
];

export interface DecisionPersonaQuizQuestion {
  id: string;
  question: string;
  options: {
    label: string;
    description: string;
    recommendedStreamId: StreamType;
    icon: string;
  }[];
}

export const PATHWAY_FINDER_QUESTIONS: DecisionPersonaQuizQuestion[] = [
  {
    id: 'primary_goal',
    question: 'What is your primary goal after completing 10th grade?',
    options: [
      {
        label: 'Pursue Elite University Degrees (Engineering / Medicine / Law / CA)',
        description: 'I want to study for 4-6 years, crack national entrance exams, and earn top college degrees.',
        recommendedStreamId: '12th_intermediate',
        icon: '🎓'
      },
      {
        label: 'Hands-on Engineering & Faster Route to B.Tech Lateral Entry',
        description: 'I love practical machines/coding, want early technical skills, and want to skip 1st year engineering.',
        recommendedStreamId: 'diploma',
        icon: '⚙️'
      },
      {
        label: 'Fastest Job Placement & Early Financial Independence (1-2 Years)',
        description: 'I want quick technical trade training, minimal course fees, and secure Railway/PSU technician jobs.',
        recommendedStreamId: 'iti',
        icon: '⚡'
      },
      {
        label: 'Serve in Healthcare, Hospitals & Medical Diagnostics',
        description: 'I want a career in medicine and healthcare diagnostics without spending 5+ years in MBBS.',
        recommendedStreamId: 'paramedical',
        icon: '🏥'
      },
      {
        label: 'Modern Applied Skills, Digital Business & Freelancing',
        description: 'I prefer modern digital marketing, accounting, tourism, or creative business skills.',
        recommendedStreamId: 'vocational',
        icon: '💼'
      }
    ]
  }
];
