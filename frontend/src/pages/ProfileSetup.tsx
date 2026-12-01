import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { updateProfile, uploadProfilePhoto } from '../api/userApi';
import { ENGINEERING_SPECIALIZATIONS_DATABASE } from '../data/engineeringSpecializations';
import { COMMERCE_SPECIALIZATIONS_DATABASE, ARTS_SPECIALIZATIONS_DATABASE, LAW_SPECIALIZATIONS_DATABASE } from '../data/genericSpecializations';
import { MEDICAL_SPECIALIZATIONS_DATABASE } from '../data/medicalSpecializations';
import {
  MANAGEMENT_SPECIALIZATIONS_DATABASE,
  PARAMEDICAL_SPECIALIZATIONS_DATABASE,
  ANIMATION_SPECIALIZATIONS_DATABASE,
  PHARMACY_SPECIALIZATIONS_DATABASE,
  MASS_COMM_SPECIALIZATIONS_DATABASE,
  HOTEL_MGT_SPECIALIZATIONS_DATABASE,
  AVIATION_SPECIALIZATIONS_DATABASE,
  DESIGN_SPECIALIZATIONS_DATABASE,
  ARCHITECTURE_SPECIALIZATIONS_DATABASE,
  VOCATIONAL_SPECIALIZATIONS_DATABASE,
  DENTAL_SPECIALIZATIONS_DATABASE,
  VETERINARY_SPECIALIZATIONS_DATABASE,
  RELIGIOUS_SPECIALIZATIONS_DATABASE,
  COMPUTING_IT_SPECIALIZATIONS_DATABASE,
  BSC_SPECIALIZATIONS_DATABASE
} from '../data/moreSpecializations';
import { DEFENCE_PE_SPECIALIZATIONS_DATABASE, EDUCATION_TEACHING_SPECIALIZATIONS_DATABASE, AGRICULTURE_SPECIALIZATIONS_DATABASE } from '../data/newSpecializations';
import {
  User, Calendar, MapPin, BookOpen, Target, Globe, Heart,
  Camera, Check, BrainCircuit, Sparkles, Loader2, HelpCircle,
  AlertCircle, CheckCircle2, ChevronDown, ArrowRight, Zap, Flame, Rocket,
  GraduationCap, Award, School, Languages as LanguagesIcon
} from 'lucide-react';
import { generateRoadmapAssessment, generateRoadmap, AssessmentQuestion } from '../api/roadmapApi';

// ─── Indian States ─────────────────────────────────────────────────
const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Delhi', 'Jammu & Kashmir', 'Ladakh', 'Puducherry',
];

const BOARDS = [
  'CBSE (Central Board of Secondary Education)',
  'ICSE / ISC (CISCE)',
  'State Board (Andhra Pradesh - BIEAP/BSEAP)',
  'State Board (Telangana - TSBIE/SSC)',
  'State Board (Maharashtra - MSBSHSE)',
  'State Board (Tamil Nadu - TNDGE)',
  'State Board (Karnataka - KSEAB)',
  'State Board (Kerala - DHSE)',
  'State Board (Uttar Pradesh - UPMSP)',
  'State Board (West Bengal - WBCHSE)',
  'State Board (Other State)',
  'IB (International Baccalaureate)',
  'Cambridge / IGCSE',
  'NIOS (National Institute of Open Schooling)',
];

const QUALIFICATIONS = ['10th', '12th', 'Diploma', 'Graduate', 'PG'];

const STREAMS_DYNAMIC: Record<string, string[]> = {
  '10th': ['Science (Maths & Science)', 'Commerce Orientation', 'General / All Subjects', 'Arts & Social Studies'],
  '12th': ['Science', 'Commerce', 'Arts / Humanities', 'Vocational'],
  'Diploma': ['Engineering / Polytechnic', 'Pharmacy', 'Commercial Practice', 'Paramedical'],
  'Graduate': ['Engineering & Tech', 'Pure Sciences', 'Commerce & Finance', 'Management', 'Arts & Humanities', 'Medical & Paramedical'],
  'PG': ['Master in Engineering / Tech', 'MBA / Management', 'Master of Science', 'M.Com / CA', 'Arts / Law'],
};

const STREAM_GROUPS = [
  {
    label: 'Science - Sub Courses / Combinations',
    options: ['PCMC', 'PCME', 'PCMB', 'PCMS', 'PCB', 'PCBZ', 'PCBH']
  },
  {
    label: 'Commerce - Sub Courses / Combinations',
    options: ['CEBA', 'SEBA', 'HEBA', 'ABMS', 'EBAC', 'BSBA', 'CSBA']
  },
  {
    label: 'Arts / Humanities - Sub Courses / Combinations',
    options: ['HEPS', 'HEPP', 'HESP', 'EPS', 'JPE']
  },
  {
    label: 'Diploma Sub Courses',
    options: ['Engineering Diploma', 'Design and media diploma', 'Hotel management', 'Agricultural', 'Pharmacy', 'Nursing', 'Tourism', 'Fire and safety']
  },
  {
    label: 'Paramedical Sub Courses',
    options: ['Medical lab technician', 'Physiotherapy', 'Operation theatre', 'Radiology technician', 'Health inspector', 'Opthalmic technician', 'Dialysis technician', 'Medical records', 'Dental technology', 'Cardiac care', 'Anesthetic technician']
  },
  {
    label: 'Vocational Courses',
    options: ['Digital Marketing', 'Tally & Financial Accounting', 'Graphic Design & UI/UX', 'Full Stack Web Development', 'Data Analytics & SQL', 'Cybersecurity & Hacking', 'Photography & Cinematography', 'Event Management & PR', 'Music Production & DJing', 'Professional eSports & Gaming', 'Content Creation & Influencing', 'Professional Baking & Pastry', 'Interior Styling & Decor', 'Beauty & Wellness', 'Yoga & Fitness Instruction']
  },
  {
    label: 'ITI Courses',
    options: ['Electrician', 'Fitter', 'Welder', 'Diesel Mechanic', 'Machinist', 'Electronic Mechanic', 'Instrument Mechanic', 'Turner', 'Refrigeration & AC', 'COPA (Computer Operator & Programming Assistant)', 'Draftsman Civil', 'Plumber', 'Surveyor', 'Solar Technician', 'Radio & TV Mechanic', 'Marine Mechanic', 'Fire Technology & Safety', 'Food Production (Cookery)', 'Paint Technology']
  },
  {
    label: 'Class 10th Tracks',
    options: ['Standard Class 10 (Maths, Science, Social)', 'Foundation IIT-JEE / NEET Orientation', 'Advanced Mathematics & Computer Applications', 'General CBSE / State Board Curriculum', 'Integrated Foundation Program']
  }
];

const CLASS_LEVELS = [
  'Class 10th (Appearing)',
  'Class 10th (Passed)',
  'Class 11th',
  'Class 12th (Appearing)',
  'Class 12th (Passed)',
  'Diploma / Polytechnic',
  'Undergraduate (1st / 2nd Year)',
  'Undergraduate (Final Year)',
  'Graduate',
  'Postgraduate',
];

const TARGET_EXAMS = [
  'JEE Main (NITs / IIITs / State Engg)',
  'JEE Advanced (IITs)',
  'NEET UG (MBBS / BDS / AIIMS)',
  'EAPCET / EAMCET (AP & TS State)',
  'KCET / COMEDK (Karnataka)',
  'MHT-CET (Maharashtra)',
  'WBJEE (West Bengal)',
  'BITSAT (BITS Pilani)',
  'CUET UG (Central & Top Universities)',
  'CLAT / AILET (National Law Universities)',
  'IPMAT (IIM 5-Year Integrated MBA)',
  'NATA / JEE Paper 2 (Architecture)',
  'UCEED / NID DAT / NIFT (Design & Fashion)',
  'NDA / NA (National Defence Academy)',
  'POLYCET (Polytechnic Diploma Entrance)',
  'NTSE / Junior Science Olympiad (10th)',
  'Class 10th / 12th Board Distinction',
  'CA Foundation / CS Executive Entrance',
  'GATE (M.Tech / PSU Recruitment)',
  'CAT / XAT (IIMs / Top MBA Colleges)',
  'UPSC Civil Services (IAS / IPS)',
  'GRE / GMAT / SAT (Study Abroad)',
  'IELTS / TOEFL (Language Test)',
  'Not sure yet (Need Career Guidance)',
  'Other Competitive Exam',
];

const DEGREES = ['Engineering/ BE/ B Tech', 'Medical', 'BSc', 'Management', 'Commerce', 'Law', 'Arts', 'Design', 'Architecture', 'Pharmacy', 'Paramedical', 'Aviation', 'Hotel Management', 'Mass Communication', 'Animation', 'Computing', 'Vocational courses', 'Dental', 'Veterinary', 'Defence and Physical Education', 'Education', 'Agriculture', 'Religious and language studies'];

const SPECIALIZATIONS_MAP: Record<string, string[]> = {
  'Engineering/ BE/ B Tech': ENGINEERING_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Medical': MEDICAL_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'BSc': BSC_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Management': MANAGEMENT_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Commerce': COMMERCE_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Law': LAW_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Arts': ARTS_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Design': DESIGN_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Architecture': ARCHITECTURE_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Pharmacy': PHARMACY_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Paramedical': PARAMEDICAL_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Aviation': AVIATION_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Hotel Management': HOTEL_MGT_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Mass Communication': MASS_COMM_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Animation': ANIMATION_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Computing': COMPUTING_IT_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Vocational courses': VOCATIONAL_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Dental': DENTAL_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Veterinary': VETERINARY_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Defence and Physical Education': DEFENCE_PE_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Education': EDUCATION_TEACHING_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Agriculture': AGRICULTURE_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Religious and language studies': RELIGIOUS_SPECIALIZATIONS_DATABASE.map(s => s.name),
};

const MARKS_BANDS = [
  { label: '90% - 100% (Outstanding / A+ / 9.5+ CGPA)', value: '95' },
  { label: '80% - 89% (First Class with Distinction / 8.0 - 9.4 CGPA)', value: '85' },
  { label: '70% - 79% (First Class / 7.0 - 7.9 CGPA)', value: '75' },
  { label: '60% - 69% (Second Class / 6.0 - 6.9 CGPA)', value: '65' },
  { label: '50% - 59% (Passing Grade)', value: '55' },
  { label: 'Results Awaited / Currently Appearing', value: '80' },
];

const MEDIUMS = [
  'English Medium',
  'Hindi Medium',
  'Telugu Medium',
  'Tamil Medium',
  'Kannada Medium',
  'Marathi Medium',
  'Malayalam Medium',
  'Bengali Medium',
  'Other Regional Language',
];

const TARGET_YEARS = [
  '2025 (Immediate Admission)',
  '2026 (Next Academic Session)',
  '2027 (In 2 Years)',
  '2028 (In 3 Years)',
  '2029 or Later',
  'Not Decided',
];

const STUDY_MODES = [
  'Regular School / College + Offline Coaching',
  'Online / EdTech Coaching (Live + Recorded)',
  'Self-Study with Mentorship & Mock Tests',
  'Integrated Junior College / Coaching',
  'Regular Schooling Only',
];

const POPULAR_CAREER_GOALS = [
  'Software Engineer / AI Specialist',
  'Doctor / Medical Specialist',
  'Data Scientist / ML Engineer',
  'Chartered Accountant (CA)',
  'Civil Services Officer (IAS / IPS / IFS)',
  'Aerospace / Aeronautical Engineer',
  'Investment Banker / Private Equity',
  'Cybersecurity Specialist / Ethical Hacker',
  'Corporate Lawyer / Legal Counsel',
  'Product Designer / UI-UX Lead',
  'Commercial Airline Pilot',
  'Architect & Urban Planner',
  'Research Scientist / Physicist',
  'Tech Startup Founder / Entrepreneur',
  'Defence Officer (Army / Navy / Air Force)',
  'Pharmacist / Clinical Researcher',
  'Exploring Career Tracks / Need Guidance',
];

const LANGUAGES = ['English', 'Hindi', 'Telugu', 'Tamil', 'Kannada', 'Malayalam', 'Marathi', 'Bengali', 'Gujarati', 'Punjabi', 'Odia', 'Urdu'];
const INTEREST_OPTIONS = [
  'Engineering', 'Medicine', 'Technology / AI', 'Science', 'Commerce & Finance',
  'Law', 'Arts & Design', 'Agriculture', 'Defence / NDA', 'Teaching',
  'Government Jobs', 'Entrepreneurship', 'Sports', 'Media & Journalism',
  'Architecture', 'Pharmacy', 'Nursing', 'Animation & Gaming',
];

const SECTIONS = [
  { id: 'personal', title: 'Personal Info', icon: User },
  { id: 'location', title: 'Location', icon: MapPin },
  { id: 'academic', title: 'Academic Info', icon: BookOpen },
  { id: 'photo', title: 'Profile Photo', icon: Camera },
  { id: 'interests', title: 'Interests', icon: Heart },
  { id: 'assessment', title: 'AI Assessment', icon: BrainCircuit },
];



interface FormData {
  name: string;
  dob: string;
  gender: string;
  state: string;
  district: string;
  city: string;
  classLevel: string;
  qualification: string;
  board: string;
  stream: string;
  subgroup: string;
  degree: string;
  specialization: string;
  targetExam: string;
  careerGoal: string;
  marks: string;
  schoolName: string;
  targetYear: string;
  medium: string;
  studyMode: string;
  languages: string[];
  interests: string[];
  photoURL: string;
  bio: string;
}

export default function ProfileSetup() {
  const navigate = useNavigate();
  const { currentUser, setCurrentUser } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Pre-populated smart defaults so the form is 100% valid from second 1
  const [form, setForm] = useState<FormData>({
    name: currentUser?.name || 'Student',
    dob: '2008-05-15',
    gender: 'Male',
    state: 'Telangana',
    district: 'Hyderabad',
    city: 'Hyderabad',
    classLevel: 'Class 12th (Appearing)',
    qualification: '12th',
    board: 'CBSE (Central Board of Secondary Education)',
    stream: 'Science',
    subgroup: 'PCMC',
    degree: 'Engineering/ BE/ B Tech',
    specialization: '',
    targetExam: 'JEE Main (NITs / IIITs / State Engg)',
    careerGoal: 'Software Engineer / AI Specialist',
    marks: '85',
    schoolName: '',
    targetYear: '2026 (Next Academic Session)',
    medium: 'English Medium',
    studyMode: 'Regular School / College + Offline Coaching',
    languages: ['English', 'Hindi', 'Telugu'],
    interests: ['Engineering', 'Technology / AI'],
    photoURL: currentUser?.photoURL || '',
    bio: 'Aspiring Technical Professional',
  });

  // ─── Assessment States ────────────────────────────────────────────────
  const [assessmentQuestions, setAssessmentQuestions] = useState<AssessmentQuestion[]>([]);
  const [assessmentAnswers, setAssessmentAnswers] = useState<Record<string, string>>({});
  const [loadingAssessment, setLoadingAssessment] = useState(false);
  const [assessmentLoaded, setAssessmentLoaded] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [assessmentError, setAssessmentError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const set = (key: keyof FormData, value: any) => {
    setForm(f => ({ ...f, [key]: value }));
    setValidationError(null);
  };

  const toggleArray = (key: 'languages' | 'interests', val: string) => {
    setForm(f => {
      const arr = f[key] as string[];
      return { ...f, [key]: arr.includes(val) ? arr.filter(x => x !== val) : [...arr, val] };
    });
    setValidationError(null);
  };


  // Photo handler
  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX = 200;
        let w = img.width, h = img.height;
        if (w > h) { if (w > MAX) { h = h * MAX / w; w = MAX; } }
        else { if (h > MAX) { w = w * MAX / h; h = MAX; } }
        canvas.width = w; canvas.height = h;
        canvas.getContext('2d')?.drawImage(img, 0, 0, w, h);
        const compressed = canvas.toDataURL('image/jpeg', 0.85);
        set('photoURL', compressed);
        localStorage.setItem('custom_photo_url', compressed);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  // Validation status helpers for navigation pills
  const isPersonalValid = form.name.trim().length > 0 && form.gender !== '';
  const isLocationValid = form.state !== '' && form.city.trim().length > 0;
  const isAcademicValid = form.classLevel !== '' && form.stream !== '';
  const isInterestsValid = form.interests.length > 0;

  const scrollToSection = (id: string) => {
    const element = document.getElementById(`section-${id}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Fetch assessment questions tailored to the student's selected level and stream
  const fetchAssessment = async () => {
    setLoadingAssessment(true);
    setAssessmentError(null);
    setValidationError(null);

    try {
      await updateProfile({
        name: form.name || currentUser?.name || 'Student',
        classLevel: form.classLevel,
        stream: form.stream,
        subgroup: form.subgroup,
        qualification: form.qualification,
        targetExam: form.targetExam,
        interests: form.interests,
      });

      const res = await generateRoadmapAssessment();
      if (res.questions && res.questions.length > 0) {
        setAssessmentQuestions(res.questions);
        setAssessmentLoaded(true);
      } else {
        setAssessmentError('Could not generate assessment questions. You can proceed directly to create your roadmap.');
      }
    } catch (err: any) {
      console.error('Assessment generation failed:', err);
      setAssessmentError('Could not connect to AI assessment generator. You can still generate your roadmap directly.');
    } finally {
      setLoadingAssessment(false);
    }
  };

  // Validate all required fields
  const validateForm = (): boolean => {
    if (!form.name.trim()) {
      setValidationError('Please enter your Full Name.');
      scrollToSection('personal');
      return false;
    }
    if (!form.gender) {
      setValidationError('Please select your Gender.');
      scrollToSection('personal');
      return false;
    }
    if (!form.state) {
      setValidationError('Please select your State.');
      scrollToSection('location');
      return false;
    }
    if (!form.city.trim()) {
      setValidationError('Please enter your City.');
      scrollToSection('location');
      return false;
    }
    if (!form.classLevel) {
      setValidationError('Please select your Current Class / Level.');
      scrollToSection('academic');
      return false;
    }
    if (!form.stream) {
      setValidationError('Please select your Stream.');
      scrollToSection('academic');
      return false;
    }
    if (form.interests.length === 0) {
      setValidationError('Please select at least 1 area of interest.');
      scrollToSection('interests');
      return false;
    }
    setValidationError(null);
    return true;
  };


  // Instant Skip & Unblock
  const handleSkipToDashboard = async () => {
    try {
      await updateProfile({ profileComplete: true });
    } catch (e) {
      console.warn('Skip profile complete update:', e);
    }
    if (currentUser) {
      setCurrentUser({ ...currentUser, profileComplete: true });
    }
    window.dispatchEvent(new Event('profile_updated'));
    navigate('/dashboard');
  };

  // Complete profile submission
  const handleSubmitAll = async () => {
    if (!validateForm()) return;

    setSubmitting(true);

    try {
      if (form.photoURL && form.photoURL.startsWith('data:image/')) {
        try {
          await uploadProfilePhoto(form.photoURL);
        } catch (e) {
          console.warn('Photo upload error:', e);
        }
      }

      // Save full profile
      await updateProfile({
        name: form.name,
        dob: form.dob || null,
        gender: form.gender,
        state: form.state,
        district: form.district,
        city: form.city,
        classLevel: form.classLevel,
        qualification: form.qualification,
        board: form.board,
        stream: form.stream,
        subgroup: form.subgroup,
        degree: form.degree,
        specialization: form.specialization,
        targetExam: form.targetExam,
        careerGoal: form.careerGoal,
        marks: form.marks ? Number(form.marks) : undefined,
        languages: form.languages,
        interests: form.interests,
        bio: form.bio,
        streamPreference: form.stream,
        profileComplete: true,
      });

      if (currentUser) {
        setCurrentUser({
          ...currentUser,
          name: form.name,
          profileComplete: true,
          photoURL: form.photoURL || currentUser.photoURL,
        });
      }

      // Generate Roadmap in parallel
      generateRoadmap({ assessmentAnswers }).catch(err => console.warn('Roadmap sync:', err));

      localStorage.removeItem('uthink_roadmap');
      localStorage.setItem('open_ai_guide_after_roadmap', 'true');

      window.dispatchEvent(new Event('profile_updated'));
      window.dispatchEvent(new Event('force_roadmap_regen'));
      navigate('/roadmap');
    } catch (err: any) {
      console.error('Failed to complete profile creation:', err);
      setValidationError('Failed to save profile. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50/60 via-slate-50 to-blue-100/40 flex flex-col items-center py-6 px-3 sm:px-4 font-sans text-slate-800 relative overflow-x-hidden">

      {/* Decorative Blue Ambient Lighting Orbs */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-blue-300/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 -right-32 w-96 h-96 bg-indigo-300/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 left-1/3 w-96 h-96 bg-sky-300/20 rounded-full blur-3xl pointer-events-none" />

      {/* Brand Header */}
      <div className="flex items-center justify-between w-full max-w-4xl gap-4 mb-5 relative z-10">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 text-white p-2.5 rounded-2xl shadow-md shadow-blue-600/20">
            <BrainCircuit className="w-7 h-7" />
          </div>
          <div className="text-left">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              U THINK <span className="text-[10px] bg-blue-50 text-blue-700 border border-blue-200 font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider">Student Profile Setup</span>
            </h1>
            <p className="text-slate-500 text-xs font-medium">Complete your academic profile and customize your student account</p>
          </div>
        </div>
      </div>

      {/* Quick-Jump Section Navigator Pills */}
      <div className="w-full max-w-4xl sticky top-2 z-30 mb-5 bg-white/90 backdrop-blur-xl border border-blue-100 rounded-2xl p-1.5 shadow-lg shadow-blue-900/5">
        <div className="flex items-center justify-between gap-1 overflow-x-auto no-scrollbar px-1">
          {SECTIONS.map((s, idx) => {
            const isValid =
              s.id === 'personal' ? isPersonalValid :
              s.id === 'location' ? isLocationValid :
              s.id === 'academic' ? isAcademicValid :
              s.id === 'interests' ? isInterestsValid :
              s.id === 'photo' ? Boolean(form.photoURL) :
              Boolean(assessmentLoaded);

            return (
              <button
                key={s.id}
                type="button"
                onClick={() => scrollToSection(s.id)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 hover:bg-blue-50/80 bg-slate-50 border border-slate-200/80 hover:border-blue-200 text-slate-700 hover:text-blue-700 cursor-pointer"
              >
                <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-black ${
                  isValid ? 'bg-emerald-600 text-white' : 'bg-blue-100 text-blue-700'
                }`}>
                  {isValid ? '✓' : idx + 1}
                </span>
                <span className="hidden sm:inline">{s.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Single-Page Container Card */}
      <div className="w-full max-w-4xl space-y-5 relative z-10">

        {/* Validation Error Alert if any */}
        {validationError && (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-center gap-3 text-rose-700 text-sm shadow-md shadow-rose-500/5">
            <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
            <span className="font-semibold">{validationError}</span>
          </div>
        )}

        {/* ─── 1. PERSONAL INFO SECTION ─── */}
        <section id="section-personal" className="bg-white border border-blue-100 rounded-3xl p-5 sm:p-7 shadow-xl shadow-blue-950/5 scroll-mt-24 transition-all hover:border-blue-200">
          <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 mb-5">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
                <User className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-black text-slate-900">1. Personal Info</h2>
                <p className="text-[11px] text-slate-500">Your name and student identity</p>
              </div>
            </div>
            {isPersonalValid && (
              <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                <Check className="w-3 h-3" /> Ready
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Full Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={e => set('name', e.target.value)}
                className="w-full bg-slate-50/80 hover:bg-white focus:bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 transition text-xs sm:text-sm font-semibold"
                placeholder="Enter your full name"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Date of Birth</label>
              <input
                type="date"
                value={form.dob}
                onChange={e => set('dob', e.target.value)}
                max={new Date().toISOString().split('T')[0]}
                className="w-full bg-slate-50/80 hover:bg-white focus:bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 transition text-xs sm:text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Gender *</label>
              <div className="grid grid-cols-3 gap-2">
                {['Male', 'Female', 'Other'].map(g => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => set('gender', g)}
                    className={`py-2 rounded-xl text-xs sm:text-sm font-bold transition-all border cursor-pointer ${
                      form.gender === g
                        ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-500/20'
                        : 'bg-slate-50 hover:bg-blue-50/50 border-slate-200 text-slate-700'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Short Bio</label>
              <input
                type="text"
                value={form.bio}
                onChange={e => set('bio', e.target.value)}
                className="w-full bg-slate-50/80 hover:bg-white focus:bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 transition text-xs sm:text-sm font-semibold"
                placeholder="e.g. Aspiring Computer Science Engineer"
                maxLength={90}
              />
            </div>
          </div>
        </section>

        {/* ─── 2. LOCATION SECTION ─── */}
        <section id="section-location" className="bg-white border border-blue-100 rounded-3xl p-5 sm:p-7 shadow-xl shadow-blue-950/5 scroll-mt-24 transition-all hover:border-blue-200">
          <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 mb-5">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-black text-slate-900">2. Location</h2>
                <p className="text-[11px] text-slate-500">For localized state counseling and admission quotas</p>
              </div>
            </div>
            {isLocationValid && (
              <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                <Check className="w-3 h-3" /> Ready
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">State *</label>
              <select
                value={form.state}
                onChange={e => set('state', e.target.value)}
                className="w-full bg-slate-50/80 hover:bg-white focus:bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 transition text-xs sm:text-sm font-semibold"
              >
                <option value="">Select state…</option>
                {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">District</label>
              <input
                type="text"
                value={form.district}
                onChange={e => set('district', e.target.value)}
                className="w-full bg-slate-50/80 hover:bg-white focus:bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 transition text-xs sm:text-sm font-semibold"
                placeholder="District"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">City / Town *</label>
              <input
                type="text"
                value={form.city}
                onChange={e => set('city', e.target.value)}
                className="w-full bg-slate-50/80 hover:bg-white focus:bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 transition text-xs sm:text-sm font-semibold"
                placeholder="City"
              />
            </div>
          </div>
        </section>

        {/* ─── 3. ACADEMIC INFO SECTION ─── */}
        <section id="section-academic" className="bg-white border border-blue-100 rounded-3xl p-5 sm:p-7 shadow-xl shadow-blue-950/5 scroll-mt-24 transition-all hover:border-blue-200">
          <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 mb-5">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-600">
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-black text-slate-900">3. Academic Details &amp; Target Goal</h2>
                <p className="text-[11px] text-slate-500">Your current schooling, board, stream, target exams, and career direction</p>
              </div>
            </div>
            {isAcademicValid && (
              <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                <Check className="w-3 h-3" /> Ready
              </span>
            )}
          </div>

          <div className="space-y-6">

            {/* Sub-block A: School / College & Level */}
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-blue-700 uppercase tracking-wider mb-3">
                <School className="w-3.5 h-3.5" />
                <span>Current Education &amp; Board</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Current Class / Level *</label>
                  <select
                    value={form.classLevel}
                    onChange={e => {
                      const val = e.target.value;
                      set('classLevel', val);
                      if (val === 'Graduate') {
                        set('qualification', 'Graduate');
                        const available = STREAMS_DYNAMIC['Graduate'] || [];
                        if (available.length > 0 && !available.includes(form.stream)) {
                          set('stream', available[0]);
                        }
                      }
                    }}
                    className="w-full bg-slate-50/80 hover:bg-white focus:bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 transition text-xs sm:text-sm font-semibold"
                  >
                    <option value="">Select level…</option>
                    {CLASS_LEVELS.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Education Board / Council</label>
                  <select
                    value={form.board}
                    onChange={e => set('board', e.target.value)}
                    className="w-full bg-slate-50/80 hover:bg-white focus:bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 transition text-xs sm:text-sm font-semibold"
                  >
                    <option value="">Select education board…</option>
                    {BOARDS.map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Qualification Level</label>
                  <select
                    value={form.qualification}
                    onChange={e => {
                      const newQual = e.target.value;
                      set('qualification', newQual);
                      const availableStreams = STREAMS_DYNAMIC[newQual] || [];
                      set('stream', availableStreams[0] || '');
                      set('subgroup', '');
                    }}
                    className="w-full bg-slate-50/80 hover:bg-white focus:bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 transition text-xs sm:text-sm font-semibold"
                  >
                    <option value="">Select qualification…</option>
                    {QUALIFICATIONS.map(q => <option key={q} value={q}>{q}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Medium of Instruction</label>
                  <select
                    value={form.medium}
                    onChange={e => set('medium', e.target.value)}
                    className="w-full bg-slate-50/80 hover:bg-white focus:bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 transition text-xs sm:text-sm font-semibold"
                  >
                    {MEDIUMS.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    School / College / Institution Name <span className="text-slate-400 font-normal lowercase">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={form.schoolName || ''}
                    onChange={e => set('schoolName', e.target.value)}
                    placeholder="e.g. Kendriya Vidyalaya / Narayana Junior College / DPS"
                    className="w-full bg-slate-50/80 hover:bg-white focus:bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 transition text-xs sm:text-sm font-semibold"
                  />
                </div>
              </div>
            </div>

            {/* Sub-block B: Stream, Subgroup & Marks */}
            <div className="pt-3 border-t border-slate-100">
              <div className="flex items-center gap-1.5 text-xs font-bold text-blue-700 uppercase tracking-wider mb-3">
                <GraduationCap className="w-3.5 h-3.5" />
                <span>Stream &amp; Academic Performance</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Stream / Study Track *</label>
                  <select
                    value={form.stream}
                    onChange={e => {
                      const newStream = e.target.value;
                      set('stream', newStream);
                      set('subgroup', '');
                    }}
                    className="w-full bg-slate-50/80 hover:bg-white focus:bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 transition text-xs sm:text-sm font-semibold"
                  >
                    <option value="">Select stream…</option>
                    {(STREAMS_DYNAMIC[form.qualification] || ['Science', 'Commerce', 'Arts', 'Vocational']).map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Subgroup / Subject Combo</label>
                  <select
                    value={form.subgroup}
                    onChange={e => set('subgroup', e.target.value)}
                    className="w-full bg-slate-50/80 hover:bg-white focus:bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 transition text-xs sm:text-sm font-semibold"
                  >
                    <option value="">Select subject combination…</option>
                    {STREAM_GROUPS.map(group => (
                      <optgroup key={group.label} label={group.label}>
                        {group.options.map(opt => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Current Score / Marks Band</label>
                  <select
                    value={form.marks}
                    onChange={e => set('marks', e.target.value)}
                    className="w-full bg-slate-50/80 hover:bg-white focus:bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 transition text-xs sm:text-sm font-semibold"
                  >
                    {MARKS_BANDS.map(m => (
                      <option key={m.value} value={m.value}>{m.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Sub-block C: Target Goal, Degree & Competitive Exams */}
            <div className="pt-3 border-t border-slate-100">
              <div className="flex items-center gap-1.5 text-xs font-bold text-blue-700 uppercase tracking-wider mb-3">
                <Target className="w-3.5 h-3.5" />
                <span>Target Exams &amp; Higher Education Goals</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Target Competitive Exam / Aim</label>
                  <select
                    value={form.targetExam}
                    onChange={e => set('targetExam', e.target.value)}
                    className="w-full bg-slate-50/80 hover:bg-white focus:bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 transition text-xs sm:text-sm font-semibold"
                  >
                    <option value="">Select target exam…</option>
                    {TARGET_EXAMS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Target Degree / Program</label>
                  <select
                    value={form.degree}
                    onChange={e => {
                      set('degree', e.target.value);
                      set('specialization', '');
                    }}
                    className="w-full bg-slate-50/80 hover:bg-white focus:bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 transition text-xs sm:text-sm font-semibold"
                  >
                    <option value="">Select target degree…</option>
                    {DEGREES.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Desired Specialization / Branch</label>
                  <select
                    value={form.specialization}
                    onChange={e => set('specialization', e.target.value)}
                    className="w-full bg-slate-50/80 hover:bg-white focus:bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 transition text-xs sm:text-sm font-semibold"
                  >
                    <option value="">Select specialization…</option>
                    {(SPECIALIZATIONS_MAP[form.degree] || []).map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Target Admission / Exam Year</label>
                  <select
                    value={form.targetYear}
                    onChange={e => set('targetYear', e.target.value)}
                    className="w-full bg-slate-50/80 hover:bg-white focus:bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 transition text-xs sm:text-sm font-semibold"
                  >
                    {TARGET_YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Preferred Study &amp; Coaching Mode</label>
                  <select
                    value={form.studyMode}
                    onChange={e => set('studyMode', e.target.value)}
                    className="w-full bg-slate-50/80 hover:bg-white focus:bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 transition text-xs sm:text-sm font-semibold"
                  >
                    {STUDY_MODES.map(sm => <option key={sm} value={sm}>{sm}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Career Goal Track</label>
                  <div className="space-y-1.5">
                    <select
                      value={POPULAR_CAREER_GOALS.includes(form.careerGoal) ? form.careerGoal : 'Custom'}
                      onChange={e => {
                        if (e.target.value !== 'Custom') {
                          set('careerGoal', e.target.value);
                        }
                      }}
                      className="w-full bg-slate-50/80 hover:bg-white focus:bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 transition text-xs sm:text-sm font-semibold"
                    >
                      {POPULAR_CAREER_GOALS.map(cg => (
                        <option key={cg} value={cg}>{cg}</option>
                      ))}
                      <option value="Custom">Custom / Other Goal (Type below)</option>
                    </select>
                    <input
                      type="text"
                      value={form.careerGoal}
                      onChange={e => set('careerGoal', e.target.value)}
                      placeholder="Or customize your career goal title"
                      className="w-full bg-slate-50/80 hover:bg-white focus:bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600 text-xs font-semibold"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Sub-block D: Languages for Study Guidance */}
            <div className="pt-3 border-t border-slate-100">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-blue-700 uppercase tracking-wider">
                  <LanguagesIcon className="w-3.5 h-3.5" />
                  <span>Languages Known &amp; Preferred for Guidance</span>
                </div>
                <span className="text-[10px] text-slate-400 font-semibold">{form.languages.length} Selected</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {LANGUAGES.map(lang => {
                  const isSelected = form.languages.includes(lang);
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => toggleArray('languages', lang)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                        isSelected
                          ? 'bg-blue-600 border-blue-600 text-white shadow-sm shadow-blue-500/20'
                          : 'bg-slate-50 hover:bg-blue-50/60 border-slate-200 text-slate-700 hover:text-blue-700'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 inline mr-1" />}
                      {lang}
                    </button>
                  );
                })}
              </div>
            </div>

          </div>
        </section>

        {/* ─── 4. PROFILE PHOTO SECTION ─── */}
        <section id="section-photo" className="bg-white border border-blue-100 rounded-3xl p-5 sm:p-7 shadow-xl shadow-blue-950/5 scroll-mt-24 transition-all hover:border-blue-200">
          <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-purple-50 border border-purple-200 flex items-center justify-center text-purple-600">
                <Camera className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-black text-slate-900">4. Profile Photo</h2>
                <p className="text-[11px] text-slate-500">Personalize your student badge (Optional)</p>
              </div>
            </div>
            {form.photoURL && (
              <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                <Check className="w-3 h-3" /> Attached
              </span>
            )}
          </div>

          <div className="flex items-center gap-4">
            <div
              className="relative group cursor-pointer shrink-0"
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="w-20 h-20 rounded-2xl border-2 border-blue-200 overflow-hidden shadow-sm bg-slate-50 flex items-center justify-center">
                {form.photoURL ? (
                  <img src={form.photoURL} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-8 h-8 text-slate-400" />
                )}
              </div>
              <div className="absolute inset-0 bg-blue-900/40 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Camera className="w-5 h-5 text-white" />
              </div>
            </div>

            <div className="space-y-1">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                ref={fileInputRef}
                onChange={handlePhotoChange}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 font-bold text-xs px-4 py-2 rounded-xl transition cursor-pointer inline-flex items-center gap-1.5"
              >
                <Camera className="w-3.5 h-3.5" />
                {form.photoURL ? 'Change Photo' : 'Upload Photo'}
              </button>
              <p className="text-slate-400 text-[11px]">Optional. You can add or change this anytime.</p>
            </div>
          </div>
        </section>

        {/* ─── 5. INTERESTS SECTION ─── */}
        <section id="section-interests" className="bg-white border border-blue-100 rounded-3xl p-5 sm:p-7 shadow-xl shadow-blue-950/5 scroll-mt-24 transition-all hover:border-blue-200">
          <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-pink-50 border border-pink-200 flex items-center justify-center text-pink-600">
                <Heart className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-black text-slate-900">5. Interests &amp; Passions *</h2>
                <p className="text-[11px] text-slate-500">Pick fields that excite you</p>
              </div>
            </div>
            {isInterestsValid && (
              <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                <Check className="w-3 h-3" /> {form.interests.length} Selected
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {INTEREST_OPTIONS.map(interest => {
              const isSelected = form.interests.includes(interest);
              return (
                <button
                  key={interest}
                  type="button"
                  onClick={() => toggleArray('interests', interest)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                    isSelected
                      ? 'bg-blue-600 border-blue-600 text-white shadow-sm shadow-blue-500/20'
                      : 'bg-slate-50 hover:bg-blue-50/60 border-slate-200 text-slate-700 hover:text-blue-700'
                  }`}
                >
                  {isSelected && <Check className="w-3 h-3 inline mr-1" />}
                  {interest}
                </button>
              );
            })}
          </div>
        </section>

        {/* ─── 6. AI ASSESSMENT & ROADMAP SECTION (OPTIONAL ACCELERATOR) ─── */}
        <section id="section-assessment" className="bg-white border border-blue-100 rounded-3xl p-5 sm:p-7 shadow-xl shadow-blue-950/5 scroll-mt-24 transition-all hover:border-blue-200">
          <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
                <BrainCircuit className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-black text-slate-900">6. AI Assessment (Optional)</h2>
                <p className="text-[11px] text-slate-500">Answer 7 quick questions or jump straight into your dashboard</p>
              </div>
            </div>
            {assessmentLoaded && (
              <span className="flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                <Sparkles className="w-3 h-3" /> Loaded
              </span>
            )}
          </div>

          {!assessmentLoaded ? (
            <div className="bg-blue-50/60 border border-blue-200/80 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-blue-700 mb-0.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                  AI Level Assessment
                </div>
                <p className="text-slate-600 text-xs">
                  Tailored questions for {form.classLevel} ({form.stream}). You can answer them now or skip straight to your roadmap!
                </p>
              </div>

              <button
                type="button"
                disabled={loadingAssessment}
                onClick={fetchAssessment}
                className="shrink-0 bg-blue-600 hover:bg-blue-700 border border-blue-600 text-white font-bold text-xs px-3.5 py-2 rounded-xl shadow-sm transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {loadingAssessment ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> Loading...
                  </>
                ) : (
                  <>
                    <BrainCircuit className="w-3.5 h-3.5" /> Answer AI Quiz
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {assessmentQuestions.map((q, idx) => (
                <div key={q.id || idx} className="bg-slate-50/70 border border-slate-200/80 rounded-2xl p-3.5 space-y-2">
                  <div className="flex items-start gap-2">
                    <span className="bg-blue-100 text-blue-700 text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <h4 className="text-slate-900 text-xs sm:text-sm font-bold leading-snug">
                      {q.question}
                    </h4>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-7">
                    {q.options.map((opt) => {
                      const isSelected = assessmentAnswers[q.id || `q${idx + 1}`] === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setAssessmentAnswers(prev => ({ ...prev, [q.id || `q${idx + 1}`]: opt }))}
                          className={`text-left p-2 rounded-xl text-xs font-semibold transition border cursor-pointer ${
                            isSelected
                              ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-blue-50/50 hover:border-blue-200 hover:text-blue-900'
                          }`}
                        >
                          {isSelected ? '✓ ' : '• '}{opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* ─── BOTTOM SUBMISSION & ACTIONS BAR ─── */}
        <div className="bg-white/95 border border-blue-100 rounded-3xl backdrop-blur-xl p-4 sm:p-5 shadow-2xl shadow-blue-900/10 flex flex-col sm:flex-row items-center justify-between gap-3 sticky bottom-3 z-20">
          <div>
            <h3 className="text-xs sm:text-sm font-black text-slate-900 flex items-center gap-1.5">
              <span>Ready to explore?</span>
              <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 font-bold">Fast Start</span>
            </h3>
            <p className="text-[11px] text-slate-500">Profile is saved instantly with career roadmap guidance.</p>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleSkipToDashboard}
              className="text-slate-500 hover:text-slate-800 text-xs font-bold px-3 py-2.5 rounded-xl transition cursor-pointer"
            >
              Skip
            </button>

            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmitAll}
              className="flex-1 sm:flex-initial bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-700 hover:via-indigo-700 hover:to-blue-800 text-white font-black text-xs sm:text-sm px-6 py-3 rounded-2xl shadow-xl shadow-blue-600/30 transition-all flex items-center justify-center gap-1.5 cursor-pointer hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Rocket className="w-4 h-4 text-amber-300" />
                  Save &amp; Go to Roadmap
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
