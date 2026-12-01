import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ChatMessage } from '../types';
import { getProfile, UserProfile } from '../api/userApi';
import { 
  Sparkles, 
  X, 
  Send, 
  Bot, 
  Loader2, 
  Info, 
  GraduationCap, 
  TrendingUp, 
  Heart, 
  Volume2, 
  VolumeX, 
  Copy, 
  Check, 
  RotateCcw, 
  FileText 
} from 'lucide-react';
import aiBotAvatar from '../assets/ai_bot_avatar.jpg';

interface AICounselorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function getFollowUpSuggestions(lastUserText: string): string[] {
  const q = (lastUserText || '').toLowerCase().trim();

  // 1. Computer Science / IT / Software
  if (q.includes('computer') || q.includes('software') || q.includes('coding') || q.includes('developer') || q.includes('it ') || q.includes('ai ') || q.includes('tech')) {
    return [
      "B.Tech CSE vs Polytechnic Diploma in Computer Engineering?",
      "What is the starting salary of a software engineer?",
      "Which top colleges offer Computer Science courses?"
    ];
  }

  // 2. Doctor / Medical / Healthcare
  if (q.includes('doctor') || q.includes('medical') || q.includes('mbbs') || q.includes('hospital') || q.includes('biology') || q.includes('health')) {
    return [
      "How to prepare for NEET UG from Class 11th?",
      "What are the best Paramedical diploma courses?",
      "B.Pharm vs B.Sc Nursing career scope and salaries?"
    ];
  }

  // 3. Business / Commerce / CA / Finance
  if (q.includes('business') || q.includes('commerce') || q.includes('ca ') || q.includes('finance') || q.includes('accounting') || q.includes('bba')) {
    return [
      "How do I clear CA Foundation after 12th CEC?",
      "BBA vs B.Com (Honours) for corporate jobs?",
      "What are the top entrance exams for business management?"
    ];
  }

  // 4. IAS / IPS / Law / UPSC / Arts
  if (q.includes('ias') || q.includes('ips') || q.includes('upsc') || q.includes('law') || q.includes('clat') || q.includes('hec') || q.includes('arts')) {
    return [
      "How does 12th HEC help in UPSC Civil Services preparation?",
      "What is the syllabus and format for CLAT law entrance?",
      "Which top law colleges offer 5-year integrated BA LL.B?"
    ];
  }

  // 5. Comparisons (vs / compare / better)
  if (q.includes('vs') || q.includes('compare') || q.includes('better') || q.includes('difference')) {
    return [
      "Which stream has higher starting salary packages?",
      "How do I generate a personalized career roadmap?",
      "How does Lateral Entry (ECET) work for B.Tech?"
    ];
  }

  // 6. Fees / Cost / Budget
  if (q.includes('fee') || q.includes('cost') || q.includes('expense') || q.includes('price')) {
    return [
      "What government scholarships are available for tuition fees?",
      "Government polytechnic vs private junior college fees?",
      "How to use College Finder to filter colleges by fee?"
    ];
  }

  // 7. Salary / Earnings
  if (q.includes('salary') || q.includes('package') || q.includes('earning') || q.includes('pay') || q.includes('lpa')) {
    return [
      "Which polytechnic diploma branch has the highest salary?",
      "How to view live job market openings on U-THINK Job Explorer?",
      "What skills increase starting packages for 12th graduates?"
    ];
  }

  // 8. Entrance Exams (JEE, NEET, POLYCET, EAPCET)
  if (q.includes('jee') || q.includes('neet') || q.includes('polycet') || q.includes('eapcet') || q.includes('cuet') || q.includes('exam')) {
    return [
      "What is the pass mark & eligibility for POLYCET?",
      "How to balance 12th board exams with JEE/NEET prep?",
      "Where can I find exam cutoffs on the U-THINK website?"
    ];
  }

  // 9. General / Default Follow-ups
  return [
    "Which post-10th stream suits my career goals?",
    "How does the U-THINK Career Roadmap work?",
    "Which polytechnic diploma streams have the highest demand?"
  ];
}

function getKnowledgeEngineFallback(userMessage: string): string {
  const text = (userMessage || '').trim();
  const q = text.toLowerCase();

  if (!q) {
    return `Hello! How can I assist with your studies, post-10th streams, entrance exams, or using the U-THINK platform today?`;
  }

  // 0. OFF-TOPIC & PROFANITY / ABUSE CHECK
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
  if (profanityKeywords.some(kw => q.includes(kw)) || (offTopicKeywords.some(kw => q.includes(kw)) && !studyKeywords.some(kw => q.includes(kw)))) {
    return `I'm U-THINK Career Assistant. Please ask an education or career-related question.`;
  }

  // 0.5. COURSES & SPECIALIZATIONS HANDLER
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

  // 1. GREETINGS & HELLOS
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

👉 **Pro Tip**: Use our **"My Roadmap"** tool on U-THINK to build a step-by-step career path tailored to your ambitions!`;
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
   - Generate your **Career Roadmap** to plan your milestones from 10th to graduation.
   - Use the **College Finder** to view accredited institutes near you.
   - Check the **Job Explorer** to evaluate long-term career growth metrics.

*Feel free to ask a follow-up question about specific subjects, entrance exams, or course details!*`;
}

const PERSONAS = [
  {
    id: 'academic' as const,
    name: 'U THINK AI Advisor',
    title: 'AI Career Advisor',
    desc: 'Studies & Platform Guide',
    icon: GraduationCap,
    themeColor: 'bg-blue-600',
    hoverColor: 'hover:bg-blue-50',
    textColor: 'text-blue-600',
    borderColor: 'border-blue-100',
    avatarInitials: 'AI',
    welcomeText: "Hello! I am your U THINK AI Advisor. 🎓 I am exclusively dedicated to helping you with your **studies, 10th/12th stream selection, polytechnic diplomas, ITI, paramedical options, entrance exams (JEE, NEET, POLYCET), and navigating the U-THINK platform**. Ask me any question related to academics or using U-THINK!",
    suggestions: [
      "Which stream should I choose after 10th class?",
      "How do I generate my custom career roadmap?",
      "Paramedical vs ITI job opportunities & scope?",
      "How does the U-THINK College Finder work?",
      "Which entrance exams should I prepare for post-10th?"
    ]
  }
];

export default function AICounselorModal({ isOpen, onClose }: AICounselorModalProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isCounselling, setIsCounselling] = useState(false);
  const [activePersona, setActivePersona] = useState<'academic'>('academic');
  const [hasQuizResult, setHasQuizResult] = useState(false);
  const [quizResult, setQuizResult] = useState<any>(null);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [chatCopied, setChatCopied] = useState(false);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [studentProfile, setStudentProfile] = useState<UserProfile | null>(null);

  // Load Quiz results from localStorage
  useEffect(() => {
    if (isOpen) {
      const result = localStorage.getItem('aptitude_test_result');
      if (result) {
        try {
          const parsed = JSON.parse(result);
          setHasQuizResult(true);
          setQuizResult(parsed);
        } catch (e) {
          console.error('Failed to parse aptitude test results:', e);
        }
      }
      // Load student profile for personalization
      getProfile().then(setStudentProfile).catch(() => {});
    }
  }, [isOpen]);

  // Handle speaking text via TTS
  const handleSpeak = (msgId: string, text: string) => {
    if (speakingMsgId === msgId) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
      return;
    }

    window.speechSynthesis.cancel(); // Reset active speech
    const cleanText = text.replace(/\*\*/g, '').replace(/[-#•]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);

    const voices = window.speechSynthesis.getVoices();
    const indVoice = voices.find(v => v.lang.startsWith('en-IN') || v.lang.startsWith('en-GB') || v.lang.startsWith('en-US'));
    if (indVoice) {
      utterance.voice = indVoice;
    }
    utterance.rate = 1.0;
    utterance.pitch = 1.05;

    utterance.onend = () => setSpeakingMsgId(null);
    utterance.onerror = () => setSpeakingMsgId(null);

    setSpeakingMsgId(msgId);
    window.speechSynthesis.speak(utterance);
  };

  // Copy single message text
  const handleCopyMessage = (msgId: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedMsgId(msgId);
    setTimeout(() => setCopiedMsgId(null), 2000);
  };

  // Copy full conversation log
  const handleCopyFullChat = () => {
    if (messages.length === 0) return;
    const formatted = messages
      .map(m => `[${m.sender === 'user' ? 'Student' : 'Advisor'}] (${m.timestamp}):\n${m.text}`)
      .join('\n\n---\n\n');
    navigator.clipboard.writeText(formatted);
    setChatCopied(true);
    setTimeout(() => setChatCopied(false), 2000);
  };

  // Reset conversation
  const handleResetChat = (personaId = activePersona) => {
    window.speechSynthesis.cancel();
    setSpeakingMsgId(null);
    const selected = PERSONAS.find(p => p.id === personaId) || PERSONAS[0];
    setMessages([
      {
        id: `ai-init-${personaId}-${Date.now()}`,
        sender: 'mentor',
        text: selected.welcomeText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }
    ]);
  };

  // Fetch response
  const fetchResponseForMessages = async (currentMsgs: ChatMessage[], personaId = activePersona) => {
    setIsCounselling(true);
    const lastUserMsg = currentMsgs.filter(m => m.sender === 'user').at(-1)?.text || '';
    try {
      // Build student context string for personalization
      const profileContext = studentProfile ? [
        studentProfile.stream && `Stream: ${studentProfile.stream}`,
        studentProfile.classLevel && `Class: ${studentProfile.classLevel}`,
        studentProfile.targetExam && `Target Exam: ${studentProfile.targetExam}`,
        studentProfile.board && `Board: ${studentProfile.board}`,
        studentProfile.state && `State: ${studentProfile.state}`,
        studentProfile.interests?.length && `Interests: ${studentProfile.interests.join(', ')}`,
      ].filter(Boolean).join(' | ') : '';

      // Explicit off-topic check for non-academic queries
      const offTopicKeywords = [
        'movie', 'film', 'cinema', 'actor', 'actress', 'cricket', 'football', 'match', 'ipl',
        'song', 'sing', 'music', 'dance', 'recipe', 'cook', 'pizza', 'burger', 'joke', 'funny',
        'dating', 'love', 'relationship', 'weather', 'climate', 'politics', 'election', 'gossip',
        'crypto', 'bitcoin', 'gaming', 'ps5', 'xbox', 'nintendo'
      ];
      const studyKeywords = [
        'study', 'studies', 'course', 'stream', 'exam', 'class', 'school', 'college', 'degree',
        'diploma', 'polytechnic', 'iti', 'paramedical', 'vocational', 'jee', 'neet', 'polycet',
        'eapcet', 'cuet', 'nda', 'clat', 'cbse', 'icse', 'intermediate', '10th', '12th', 'mpc',
        'bipc', 'cec', 'hec', 'u-think', 'uthink', 'website', 'platform', 'aptitude', 'quiz',
        'roadmap', 'mentor', 'job', 'salary', 'career', 'admission', 'fee', 'syllabus', 'books',
        'marks', 'rank', 'cutoff', 'pass', 'subject', 'math', 'science', 'physics', 'chemistry',
        'biology', 'commerce', 'arts', 'engineering', 'medical', 'law', 'ca', 'design', 'skill',
        'help', 'guide', 'how to use', 'feature', 'profile', 'dashboard', 'college finder'
      ];

      const lowerMsg = lastUserMsg.toLowerCase();
      const isExplicitlyOffTopic = offTopicKeywords.some(kw => lowerMsg.includes(kw)) && !studyKeywords.some(kw => lowerMsg.includes(kw));

      if (isExplicitlyOffTopic) {
        setIsCounselling(false);
        const offTopicMsg: ChatMessage = {
          id: Math.random().toString(),
          sender: 'mentor',
          text: `**Ask query related to studies** 📚\n\nAs your **U THINK AI Advisor**, I am strictly dedicated to helping you with:\n- Post-10th & Post-12th Academic Streams (MPC, BiPC, CEC, HEC, Diplomas, ITI, Paramedical)\n- Entrance Exam guidance (JEE, NEET, POLYCET, CUET, etc.)\n- High-demand skills, top colleges, & salary projections\n- Navigating U-THINK tools (College Finder, Job Explorer, My Roadmap)`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, offTopicMsg]);
        return;
      }

      const messageWithContext = profileContext
        ? `[Student Profile: ${profileContext}]\n\n${lastUserMsg}`
        : lastUserMsg;

      const response = await fetch('/api/ai/counselor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: messageWithContext,
          contextHistory: currentMsgs.slice(-6).map((m) => ({
            sender: m.sender,
            text: m.text,
          })),
        }),
      });

      if (!response.ok) {
        throw new Error('AI Server offline');
      }

      const resJson = await response.json();
      const aiResponse: ChatMessage = {
        id: Math.random().toString(),
        sender: 'mentor',
        text: resJson.reply || resJson.text || 'I might need a bit more details. Could you please specify your interest?',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiResponse]);
    } catch (err) {
      console.error(err);
      const fallbackText = getKnowledgeEngineFallback(lastUserMsg);
      const errResponse: ChatMessage = {
        id: Math.random().toString(),
        sender: 'mentor',
        text: fallbackText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errResponse]);
    } finally {
      setIsCounselling(false);
    }
  };

  // Initial load
  useEffect(() => {
    if (isOpen) {
      const preload = localStorage.getItem('advisor_preloaded_question');
      if (preload) {
        localStorage.removeItem('advisor_preloaded_question');
        const selected = PERSONAS.find(p => p.id === activePersona) || PERSONAS[0];
        const initial: ChatMessage[] = [
          {
            id: 'ai-init',
            sender: 'mentor',
            text: selected.welcomeText,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
          {
            id: 'preload-user',
            sender: 'user',
            text: preload,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          }
        ];
        setMessages(initial);
        fetchResponseForMessages(initial, activePersona);
      } else {
        handleResetChat(activePersona);
      }
    } else {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
      setMessages([]);
    }
  }, [isOpen]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isCounselling]);

  // Clean speech synthesis on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  if (!isOpen) return null;

  const handleClose = () => {
    window.speechSynthesis.cancel();
    setSpeakingMsgId(null);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userText = inputText;
    setInputText('');

    const newMsg: ChatMessage = {
      id: Math.random().toString(),
      sender: 'user',
      text: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const nextMsgs = [...messages, newMsg];
    setMessages(nextMsgs);
    await fetchResponseForMessages(nextMsgs, activePersona);
  };

  const handleAnalyzeQuiz = () => {
    if (!quizResult) return;
    const query = `I completed my U THINK Aptitude Assessment. Here is my profile:
- Primary Recommendation: **${quizResult.recommendedStream}**
- Alignment Context: ${quizResult.whyThisFits}
- High-Demand Target Fields: ${quizResult.suggestedCareers?.join(', ') || 'N/A'}

Can you analyze this recommendation and give me concrete advice on how to get started?`;
    
    setInputText('');
    const newMsg: ChatMessage = {
      id: Math.random().toString(),
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    const nextMsgs = [...messages, newMsg];
    setMessages(nextMsgs);
    fetchResponseForMessages(nextMsgs, activePersona);
  };

  const renderBoldParts = (text: string) => {
    const parts = text.split('**');
    return parts.map((part, index) => {
      if (index % 2 === 1) {
        return (
          <strong key={index} className="font-extrabold text-slate-900 bg-slate-100/70 px-1 rounded">
            {part}
          </strong>
        );
      }
      return part;
    });
  };

  const renderFormattedText = (text: string) => {
    const lines = text.split('\n');
    return (
      <div className="space-y-1.5">
        {lines.map((line, idx) => {
          const trimmed = line.trim();
          if (!trimmed) return <div key={idx} className="h-1" />;

          // Bullet List Elements
          if (trimmed.startsWith('-') || trimmed.startsWith('*')) {
            const content = trimmed.substring(1).trim();
            return (
              <div key={idx} className="flex items-start gap-2 pl-2 my-0.5">
                <span className="text-blue-500 font-bold shrink-0 mt-1 text-xs">•</span>
                <span className="text-slate-700 leading-relaxed font-medium text-xs sm:text-sm">
                  {renderBoldParts(content)}
                </span>
              </div>
            );
          }

          // Numbered List Elements
          const numMatch = trimmed.match(/^(\d+)\.\s+(.*)/);
          if (numMatch) {
            const num = numMatch[1];
            const content = numMatch[2];
            return (
              <div key={idx} className="flex items-start gap-2 pl-2 my-0.5">
                <span className="text-indigo-600 font-extrabold text-xs shrink-0 mt-0.5">{num}.</span>
                <span className="text-slate-700 leading-relaxed font-medium text-xs sm:text-sm">
                  {renderBoldParts(content)}
                </span>
              </div>
            );
          }

          // Headings
          if (trimmed.startsWith('#')) {
            const depth = (trimmed.match(/^#+/) || ['#'])[0].length;
            const content = trimmed.replace(/^#+\s*/, '');
            const sizeClass = depth === 1 ? 'text-sm font-black text-slate-900 mt-2 mb-1 border-b border-slate-100 pb-0.5' :
                              depth === 2 ? 'text-xs font-black text-slate-800 mt-1.5 mb-1' :
                              'text-xs font-bold text-slate-800 mt-1 mb-1';
            return (
              <h4 key={idx} className={sizeClass}>
                {renderBoldParts(content)}
              </h4>
            );
          }

          return (
            <p key={idx} className="leading-relaxed text-slate-700 font-medium text-xs sm:text-sm">
              {renderBoldParts(trimmed)}
            </p>
          );
        })}
      </div>
    );
  };

  const selectedPersonaObj = PERSONAS.find(p => p.id === activePersona) || PERSONAS[0];

  return createPortal(
    <div 
      className="fixed inset-0 z-[9999] flex items-center justify-center p-2 sm:p-4 animate-fade-in font-sans"
      style={{ background: 'rgba(0, 0, 0, 0.4)', backdropFilter: 'none' }}
    >
      <div className="glass-card rounded-3xl w-full max-w-2xl shadow-2xl border border-slate-200/80 flex flex-col h-[620px] max-h-[85vh] overflow-hidden bg-white/95">
        
        {/* Chat Header */}
        <div className="bg-slate-900 text-white p-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <img src={aiBotAvatar} alt="AI Bot Counselor" className="w-10 h-10 rounded-xl object-cover border border-blue-400/40 shadow-md" />
            <div>
              <h3 className="font-extrabold text-sm sm:text-base tracking-tight flex items-center gap-2 text-white">
                Ask U THINK AI Advisor
                <span className="bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider animate-pulse">
                  AI Active
                </span>
              </h3>
              <p className="text-[10px] text-slate-400 font-medium">AI-Based Personalized Career Guidance</p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="text-slate-400 hover:text-white border border-slate-700 hover:border-slate-500 bg-slate-800/80 hover:bg-slate-800 rounded-full p-2 cursor-pointer transition-all hover:scale-105 active:scale-95"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Conversation Message window */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-slate-50/50">
          
          {/* Active Advisor Badge Greeting Intro */}
          <div className="flex gap-3 items-center p-3.5 bg-white/80 backdrop-blur-xs rounded-2xl border border-slate-200/80 shadow-xs">
            <img src={aiBotAvatar} alt="AI Bot Counselor" className="w-8 h-8 rounded-lg object-cover border border-blue-200 shrink-0" />
            <div className="text-left">
              <p className="text-xs font-black text-slate-900">U THINK AI Advisor</p>
              <p className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">AI-Based Personalized Career Guidance</p>
            </div>
          </div>

          {messages.length > 0 && messages.map((msg) => {
            const isUser = msg.sender === 'user';
            const isSystem = msg.sender === 'system';
            return (
              <div key={msg.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                <div className="flex gap-2.5 max-w-[88%]">
                  {!isUser && !isSystem && (
                    <img src={aiBotAvatar} alt="AI Bot" className="w-8 h-8 rounded-full object-cover shrink-0 mt-1 shadow-sm border border-blue-200" />
                  )}
                  
                  <div className={`rounded-2xl p-3.5 sm:p-4 text-xs sm:text-sm space-y-2 relative group border ${
                    isUser
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-br-none border-transparent shadow-md shadow-blue-500/20 font-medium'
                      : isSystem
                      ? 'bg-amber-50 border border-amber-200 text-amber-900 rounded-bl-none font-semibold'
                      : 'bg-white text-slate-800 border-slate-200/80 rounded-bl-none shadow-xs'
                  }`}>
                    
                    {/* Advisor tag */}
                    {!isUser && !isSystem && (
                      <div className="flex items-center justify-between gap-6 pb-1.5 border-b border-slate-100">
                        <span className="text-[9px] font-extrabold uppercase text-slate-400 tracking-wider">
                          {selectedPersonaObj.title} Response
                        </span>
                        
                        {/* Audio & Copy controls */}
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => handleSpeak(msg.id, msg.text)}
                            className="p-1 hover:bg-slate-100 rounded text-slate-500 hover:text-slate-700 cursor-pointer transition-colors"
                            title={speakingMsgId === msg.id ? "Stop reading" : "Read advice aloud"}
                          >
                            {speakingMsgId === msg.id ? (
                              <VolumeX className="w-3.5 h-3.5 text-red-500 animate-pulse" />
                            ) : (
                              <Volume2 className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            onClick={() => handleCopyMessage(msg.id, msg.text)}
                            className="p-1 hover:bg-slate-100 rounded text-slate-500 hover:text-slate-700 cursor-pointer transition-colors"
                            title="Copy message"
                          >
                            {copiedMsgId === msg.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-500 font-bold" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="whitespace-pre-line text-left leading-relaxed">
                      {isUser ? renderBoldParts(msg.text) : renderFormattedText(msg.text)}
                    </div>
                    
                    <p className={`text-[8px] text-right mt-1.5 block ${isUser ? 'text-blue-100' : 'text-slate-400 font-semibold'}`}>
                      {msg.timestamp}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}

          {isCounselling && (
            <div className="flex justify-start items-center gap-2 pl-10 animate-pulse">
              <div className="bg-white text-slate-600 rounded-2xl px-4 py-3 border border-slate-200/80 shadow-xs flex items-center gap-2.5 text-xs">
                <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                <span className="font-bold">Advisor is writing personalized recommendations...</span>
              </div>
            </div>
          )}
        </div>

        {/* Aptitude Assessment Profile Integration Header */}
        {hasQuizResult && messages.length === 1 && messages[0].sender === 'mentor' && (
          <div className="px-4 py-2.5 bg-indigo-50/90 border-y border-indigo-100 flex items-center justify-between gap-3 text-left">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-indigo-600 text-white rounded-lg shrink-0 shadow-xs">
                <FileText className="w-3.5 h-3.5" />
              </div>
              <div>
                <p className="text-[11px] font-black text-indigo-950 leading-tight">Aptitude Profile Detected!</p>
                <p className="text-[9px] text-indigo-700 font-bold">Recommended: {quizResult.recommendedStream}</p>
              </div>
            </div>
            <button
              onClick={handleAnalyzeQuiz}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-extrabold px-3 py-1.5 rounded-xl cursor-pointer shadow-xs transition-all flex items-center gap-1 uppercase tracking-wider shrink-0 hover:scale-105 active:scale-95"
            >
              <Sparkles className="w-3 h-3 text-indigo-200 fill-indigo-200" />
              <span>Incorporate Profile ➔</span>
            </button>
          </div>
        )}

        {/* Dynamic Suggestion Chips Based on Conversation Topic */}
        {!isCounselling && messages.length > 0 && messages[messages.length - 1].sender === 'mentor' && (
          <div className="px-5 py-3 bg-white border-b border-slate-200/60 transition-all">
            <p className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider mb-2 flex items-center gap-1.5 text-left">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-bounce" />
              {messages.length === 1 ? 'Select a quick question to start:' : 'Suggested Follow-up Questions:'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(messages.length === 1 ? [
                "Which stream should I choose after 10th class?",
                "How do I generate my custom career roadmap?",
                "Paramedical vs ITI job opportunities & scope?",
                "Which entrance exams should I prepare for post-10th?"
              ] : getFollowUpSuggestions(messages.filter(m => m.sender === 'user').at(-1)?.text || '')).map((sug, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setInputText('');
                    const newMsg: ChatMessage = {
                      id: Math.random().toString(),
                      sender: 'user',
                      text: sug,
                      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    };
                    const nextMsgs = [...messages, newMsg];
                    setMessages(nextMsgs);
                    fetchResponseForMessages(nextMsgs, 'academic');
                  }}
                  className="bg-slate-50 hover:bg-blue-50/80 text-slate-700 hover:text-blue-700 text-xs font-bold p-2.5 rounded-xl border border-slate-200/80 hover:border-blue-300 transition-all cursor-pointer text-left shadow-2xs flex items-center gap-2 hover:scale-[1.01]"
                >
                  <span className="text-blue-500 font-bold shrink-0">➔</span>
                  <span className="leading-tight">{sug}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Message Input Form */}
        <form onSubmit={handleSubmit} className="p-3 sm:p-4 border-t border-slate-200/80 bg-white flex gap-2">
          <input
            id="general-advisor-input"
            type="text"
            placeholder="Ask U THINK Advisor anything..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="flex-1 bg-slate-50 border border-slate-200/80 hover:border-slate-300 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 rounded-xl px-4 py-3 text-xs sm:text-sm font-medium text-slate-800 transition-all"
          />
          <button
            id="btn-general-advisor-send"
            type="submit"
            disabled={!inputText.trim() || isCounselling}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold text-xs sm:text-sm px-5 py-3 rounded-xl transition-all duration-300 cursor-pointer flex items-center gap-1.5 shrink-0 disabled:opacity-40 shadow-md shadow-blue-500/20 hover:scale-105 active:scale-95"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Ask</span>
          </button>
        </form>

        {/* Bottom Utility Bar */}
        <div className="px-4 py-2.5 border-t border-slate-200/80 bg-slate-50/80 flex justify-between items-center text-[10px] text-slate-400 font-extrabold">
          <div className="flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-blue-500 shrink-0" />
            <span>Interactive AI Session</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyFullChat}
              disabled={messages.length <= 1}
              className="flex items-center gap-1 px-2.5 py-1 bg-white border border-slate-200 text-slate-600 rounded-lg cursor-pointer transition-colors disabled:opacity-40 hover:bg-slate-50"
              title="Copy the entire conversation history"
            >
              {chatCopied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-500 font-bold" />
                  <span className="text-emerald-600">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Copy Full Chat</span>
                </>
              )}
            </button>
            <button
              onClick={() => handleResetChat(activePersona)}
              className="flex items-center gap-1 px-2.5 py-1 bg-white border border-slate-200 text-slate-600 hover:text-red-600 rounded-lg cursor-pointer transition-colors hover:bg-slate-50"
              title="Reset counseling session"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Session</span>
            </button>
          </div>
        </div>

      </div>
    </div>,
    document.body
  );
}
