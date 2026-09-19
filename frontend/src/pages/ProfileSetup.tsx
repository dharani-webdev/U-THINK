import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { updateProfile, uploadProfilePhoto } from '../api/userApi';
import {
  User, Calendar, MapPin, BookOpen, Target, Globe, Heart,
  Camera, ChevronRight, ChevronLeft, Check, BrainCircuit, Sparkles, Loader2, HelpCircle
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

const BOARDS = ['CBSE', 'ICSE', 'State Board (AP)', 'State Board (TS)', 'State Board (MH)', 'State Board (TN)', 'State Board (KA)', 'State Board (KL)', 'Other State Board', 'IB', 'NIOS'];
const QUALIFICATIONS = ['10th', '12th', 'Graduate', 'PG'];
const STREAMS_DYNAMIC: Record<string, string[]> = {
  '10th': ['Science', 'Commerce', 'Arts'],
  '12th': ['Science', 'Commerce', 'Arts', 'Vocational'],
};
const SUBGROUPS: Record<string, string[]> = {
  'Science': ['PCMC', 'PCMB', 'PCB', 'PCME'],
  'Commerce': ['CEBA', 'HEBA', 'MEBA', 'SEBA'],
  'Arts': ['HEPS', 'MEPS'],
};
const CLASS_LEVELS = ['Class 10th (Appearing)', 'Class 10th (Passed)', 'Class 11th', 'Class 12th (Appearing)', 'Class 12th (Passed)', 'Diploma', 'Undergraduate', 'Postgraduate'];
const TARGET_EXAMS = ['JEE Main', 'JEE Advanced', 'NEET UG', 'EAPCET (AP/TS)', 'GATE', 'CAT', 'UPSC', 'GRE', 'IELTS', 'TOEFL', 'Not sure yet', 'Other'];
const LANGUAGES = ['Telugu', 'Hindi', 'English', 'Tamil', 'Kannada', 'Malayalam', 'Marathi', 'Bengali', 'Gujarati', 'Punjabi', 'Odia', 'Urdu'];
const INTEREST_OPTIONS = [
  'Engineering', 'Medicine', 'Technology / AI', 'Science', 'Commerce & Finance',
  'Law', 'Arts & Design', 'Agriculture', 'Defence / NDA', 'Teaching',
  'Government Jobs', 'Entrepreneurship', 'Sports', 'Media & Journalism',
  'Architecture', 'Pharmacy', 'Nursing', 'Animation & Gaming',
];

// ─── Step config ───────────────────────────────────────────────────
const STEPS = [
  { id: 1, title: 'Personal Info', icon: User, desc: 'Tell us about yourself' },
  { id: 2, title: 'Location', icon: MapPin, desc: 'Where are you from?' },
  { id: 3, title: 'Academic Info', icon: BookOpen, desc: 'Your current studies' },
  { id: 4, title: 'Profile Photo', icon: Camera, desc: 'Add a face to your name' },
  { id: 5, title: 'Interests', icon: Heart, desc: 'What excites you?' },
  { id: 6, title: 'AI Assessment', icon: BrainCircuit, desc: 'Level & Stream Assessment' },
];

const DEGREES = ['Engineering/ BE/ B Tech', 'Medical', 'BSc', 'Management', 'Commerce', 'Law', 'Arts', 'Design', 'Architecture', 'Pharmacy', 'Paramedical', 'Aviation', 'Hotel Management', 'Mass Communication', 'Animation', 'Vocational courses', 'Dental', 'Veterinary', 'Defence and Physical Education', 'Education', 'Computing', 'Religious and language studies'];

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
  languages: string[];
  interests: string[];
  photoURL: string;
  bio: string;
}

// ─── Main component ────────────────────────────────────────────────
export default function ProfileSetup() {
  const navigate = useNavigate();
  const { currentUser, setCurrentUser } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState<FormData>({
    name: currentUser?.name || '',
    dob: '',
    gender: '',
    state: '',
    district: '',
    city: '',
    classLevel: '',
    qualification: '',
    board: '',
    stream: '',
    subgroup: '',
    degree: '',
    specialization: '',
    targetExam: '',
    careerGoal: '',
    marks: '',
    languages: [],
    interests: [],
    photoURL: currentUser?.photoURL || '',
    bio: '',
  });

  // ─── Assessment States ────────────────────────────────────────────────
  const [assessmentQuestions, setAssessmentQuestions] = useState<AssessmentQuestion[]>([]);
  const [assessmentAnswers, setAssessmentAnswers] = useState<Record<string, string>>({});
  const [loadingAssessment, setLoadingAssessment] = useState(false);
  const [generatingRoadmap, setGeneratingRoadmap] = useState(false);
  const [assessmentError, setAssessmentError] = useState<string | null>(null);

  const set = (key: keyof FormData, value: any) => setForm(f => ({ ...f, [key]: value }));

  const toggleArray = (key: 'languages' | 'interests', val: string) => {
    setForm(f => {
      const arr = f[key] as string[];
      return { ...f, [key]: arr.includes(val) ? arr.filter(x => x !== val) : [...arr, val] };
    });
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

  const canProceed = () => {
    if (step === 1) return form.name.trim().length > 0 && form.gender !== '';
    if (step === 2) return form.state !== '' && form.city.trim().length > 0;
    if (step === 3) return form.classLevel !== '' && form.stream !== '';
    if (step === 4) return true; // photo optional
    if (step === 5) return form.interests.length > 0;
    if (step === 6) return true;
    return false;
  };

  // Step 5 -> Step 6: Save Profile to MongoDB first, then generate Level-Specific Assessment
  const handleSaveProfileAndGoToAssessment = async () => {
    setSubmitting(true);
    try {
      if (form.photoURL && form.photoURL.startsWith('data:image/')) {
        await uploadProfilePhoto(form.photoURL);
      }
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
        setCurrentUser({ ...currentUser, profileComplete: true, photoURL: form.photoURL || currentUser.photoURL });
      }

      setStep(6);
      await fetchAssessment();
    } catch (err: any) {
      console.error('Failed to save profile for assessment:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const fetchAssessment = async () => {
    setLoadingAssessment(true);
    setAssessmentError(null);
    try {
      const res = await generateRoadmapAssessment();
      setAssessmentQuestions(res.questions || []);
    } catch (err: any) {
      console.error('Assessment generation failed:', err);
      setAssessmentError('Could not generate assessment quiz. You can continue directly to generate your roadmap.');
    } finally {
      setLoadingAssessment(false);
    }
  };

  // Submit assessment & generate roadmap
  const handleGenerateRoadmapWithAssessment = async () => {
    setGeneratingRoadmap(true);
    try {
      await generateRoadmap({ assessmentAnswers });
      localStorage.removeItem('uthink_roadmap');
      window.dispatchEvent(new Event('force_roadmap_regen'));
      navigate('/roadmap');
    } catch (err) {
      console.error('Roadmap generation failed:', err);
      navigate('/roadmap');
    } finally {
      setGeneratingRoadmap(false);
    }
  };

  const progress = ((step - 1) / (STEPS.length - 1)) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-950 via-indigo-900 to-slate-900 flex flex-col items-center justify-center p-4 font-sans">

      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="bg-blue-500/20 border border-blue-400/30 p-2.5 rounded-xl backdrop-blur">
          <BrainCircuit className="w-7 h-7 text-blue-300" />
        </div>
        <div>
          <h1 className="text-xl font-black text-white tracking-tight">U THINK</h1>
          <p className="text-blue-300 text-xs font-medium">Set up your student profile</p>
        </div>
      </div>

      {/* Card */}
      <div className="w-full max-w-xl bg-white/5 border border-white/10 rounded-3xl backdrop-blur-xl shadow-2xl overflow-hidden">

        {/* Progress */}
        <div className="p-6 pb-0">
          <div className="flex items-center justify-between mb-3">
            {STEPS.map((s) => {
              const Icon = s.icon;
              const done = step > s.id;
              const active = step === s.id;
              return (
                <div key={s.id} className="flex flex-col items-center gap-1 flex-1">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 border-2 ${
                    done ? 'bg-emerald-500 border-emerald-500' :
                    active ? 'bg-blue-500 border-blue-400 shadow-lg shadow-blue-500/30' :
                    'bg-white/5 border-white/20'
                  }`}>
                    {done ? <Check className="w-4 h-4 text-white" /> : <Icon className={`w-3.5 h-3.5 ${active ? 'text-white' : 'text-white/40'}`} />}
                  </div>
                  <span className={`text-[9px] font-bold uppercase tracking-wider hidden sm:block ${active ? 'text-blue-300' : done ? 'text-emerald-400' : 'text-white/30'}`}>
                    {s.title}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="h-1 bg-white/10 rounded-full overflow-hidden mb-6">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-emerald-500 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Step content */}
        <div className="p-6 pt-2">
          <div className="mb-6">
            <h2 className="text-xl font-black text-white">{STEPS[step - 1].title}</h2>
            <p className="text-white/50 text-sm">{STEPS[step - 1].desc}</p>
          </div>

          {/* ── Step 1: Personal Info ── */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-white/60 uppercase tracking-wider mb-1.5">Full Name *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={e => set('name', e.target.value)}
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-blue-400 focus:bg-white/15 transition text-sm"
                  placeholder="Your full name"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-white/60 uppercase tracking-wider mb-1.5">Date of Birth</label>
                <input
                  type="date"
                  value={form.dob}
                  onChange={e => set('dob', e.target.value)}
                  max={new Date().toISOString().split('T')[0]}
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-400 focus:bg-white/15 transition text-sm [color-scheme:dark]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-white/60 uppercase tracking-wider mb-2">Gender *</label>
                <div className="grid grid-cols-3 gap-2">
                  {['Male', 'Female', 'Other'].map(g => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => set('gender', g)}
                      className={`py-2.5 rounded-xl text-sm font-bold transition-all border ${
                        form.gender === g
                          ? 'bg-blue-500 border-blue-400 text-white shadow-lg shadow-blue-500/20'
                          : 'bg-white/5 border-white/20 text-white/70 hover:bg-white/10'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-white/60 uppercase tracking-wider mb-1.5">Short Bio</label>
                <input
                  type="text"
                  value={form.bio}
                  onChange={e => set('bio', e.target.value)}
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-blue-400 focus:bg-white/15 transition text-sm"
                  placeholder="e.g. Aspiring Engineer • Class 12th"
                  maxLength={80}
                />
              </div>
            </div>
          )}

          {/* ── Step 2: Location ── */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-white/60 uppercase tracking-wider mb-1.5">State *</label>
                <select
                  value={form.state}
                  onChange={e => set('state', e.target.value)}
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-400 focus:bg-white/15 transition text-sm [color-scheme:dark]"
                >
                  <option value="">Select state…</option>
                  {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-white/60 uppercase tracking-wider mb-1.5">District</label>
                <input
                  type="text"
                  value={form.district}
                  onChange={e => set('district', e.target.value)}
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-blue-400 focus:bg-white/15 transition text-sm"
                  placeholder="Your district"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-white/60 uppercase tracking-wider mb-1.5">City / Town *</label>
                <input
                  type="text"
                  value={form.city}
                  onChange={e => set('city', e.target.value)}
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-blue-400 focus:bg-white/15 transition text-sm"
                  placeholder="Your city or town"
                />
              </div>
            </div>
          )}

          {/* ── Step 3: Academic Info ── */}
          {step === 3 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-white/60 uppercase tracking-wider mb-1.5">Current Class / Level *</label>
                <select
                  value={form.classLevel}
                  onChange={e => set('classLevel', e.target.value)}
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-400 focus:bg-white/15 transition text-sm [color-scheme:dark]"
                >
                  <option value="">Select level…</option>
                  {CLASS_LEVELS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-white/60 uppercase tracking-wider mb-1.5">Qualification *</label>
                <select
                  value={form.qualification}
                  onChange={e => { set('qualification', e.target.value); set('stream', ''); set('subgroup', ''); }}
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-400 focus:bg-white/15 transition text-sm [color-scheme:dark]"
                >
                  <option value="">Select qualification…</option>
                  {QUALIFICATIONS.map(q => <option key={q} value={q}>{q}</option>)}
                </select>
              </div>
              {form.qualification && (STREAMS_DYNAMIC[form.qualification] || ['Science', 'Commerce', 'Arts']).length > 0 && (
                <div>
                  <label className="block text-xs font-bold text-white/60 uppercase tracking-wider mb-1.5">Stream *</label>
                  <select
                    value={form.stream}
                    onChange={e => { set('stream', e.target.value); set('subgroup', ''); }}
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-400 focus:bg-white/15 transition text-sm [color-scheme:dark]"
                  >
                    <option value="">Select stream…</option>
                    {(STREAMS_DYNAMIC[form.qualification] || ['Science', 'Commerce', 'Arts']).map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              )}
              {form.stream && SUBGROUPS[form.stream] && (
                <div>
                  <label className="block text-xs font-bold text-white/60 uppercase tracking-wider mb-1.5">Subgroup</label>
                  <select
                    value={form.subgroup}
                    onChange={e => set('subgroup', e.target.value)}
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-400 focus:bg-white/15 transition text-sm [color-scheme:dark]"
                  >
                    <option value="">Select subgroup…</option>
                    {SUBGROUPS[form.stream].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              )}
              {!['10', '11', '12', 'diploma', 'ms', 'phd'].some(k => form.classLevel.toLowerCase().includes(k)) && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-white/60 uppercase tracking-wider mb-1.5">Target / Current Degree</label>
                    <select
                      value={form.degree}
                      onChange={e => set('degree', e.target.value)}
                      className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-400 focus:bg-white/15 transition text-sm [color-scheme:dark]"
                    >
                      <option value="">Select degree…</option>
                      {DEGREES.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-white/60 uppercase tracking-wider mb-1.5">Specialization</label>
                    <input
                      type="text"
                      value={form.specialization}
                      onChange={e => set('specialization', e.target.value)}
                      className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-blue-400 focus:bg-white/15 transition text-sm"
                      placeholder="e.g. Computer Science, AI, Finance"
                    />
                  </div>
                </>
              )}
              <div>
                <label className="block text-xs font-bold text-white/60 uppercase tracking-wider mb-1.5">Career Goal</label>
                <input
                  type="text"
                  value={form.careerGoal}
                  onChange={e => set('careerGoal', e.target.value)}
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-blue-400 focus:bg-white/15 transition text-sm"
                  placeholder="e.g. Software Engineer, Doctor"
                />
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-xs font-bold text-white/60 uppercase tracking-wider mb-1.5">Marks / Percentage</label>
                  <input
                    type="number"
                    value={form.marks}
                    onChange={e => set('marks', e.target.value)}
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-blue-400 focus:bg-white/15 transition text-sm"
                    placeholder="e.g. 95"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-bold text-white/60 uppercase tracking-wider mb-1.5">Board</label>
                  <select
                    value={form.board}
                    onChange={e => set('board', e.target.value)}
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-400 focus:bg-white/15 transition text-sm [color-scheme:dark]"
                  >
                    <option value="">Select board…</option>
                    {BOARDS.map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-white/60 uppercase tracking-wider mb-1.5">Target Exam / Goal</label>
                <select
                  value={form.targetExam}
                  onChange={e => set('targetExam', e.target.value)}
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-400 focus:bg-white/15 transition text-sm [color-scheme:dark]"
                >
                  <option value="">Select exam…</option>
                  {TARGET_EXAMS.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-white/60 uppercase tracking-wider mb-2">Languages you know</label>
                <div className="flex flex-wrap gap-2">
                  {LANGUAGES.map(lang => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => toggleArray('languages', lang)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all border ${
                        form.languages.includes(lang)
                          ? 'bg-blue-500 border-blue-400 text-white'
                          : 'bg-white/5 border-white/20 text-white/60 hover:bg-white/10'
                      }`}
                    >
                      <Globe className="w-3 h-3 inline mr-1" />{lang}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── Step 4: Photo ── */}
          {step === 4 && (
            <div className="flex flex-col items-center gap-6">
              <div
                className="relative group cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="w-36 h-36 rounded-full border-4 border-blue-400/50 overflow-hidden shadow-2xl">
                  {form.photoURL ? (
                    <img src={form.photoURL} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-white/10 flex items-center justify-center">
                      <User className="w-16 h-16 text-white/30" />
                    </div>
                  )}
                </div>
                <div className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Camera className="w-8 h-8 text-white" />
                </div>
              </div>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                ref={fileInputRef}
                onChange={handlePhotoChange}
              />
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-blue-500/20 border border-blue-400/40 text-blue-300 font-bold text-sm px-6 py-3 rounded-xl hover:bg-blue-500/30 transition cursor-pointer"
                >
                  <Camera className="w-4 h-4 inline mr-2" />
                  Choose from Gallery
                </button>
                <p className="text-white/30 text-xs mt-2">You can always change this later. (Optional)</p>
              </div>
            </div>
          )}

          {/* ── Step 5: Interests ── */}
          {step === 5 && (
            <div>
              <p className="text-white/50 text-xs mb-3">Select at least 1 that excites you:</p>
              <div className="flex flex-wrap gap-2 max-h-60 overflow-y-auto pr-1">
                {INTEREST_OPTIONS.map(interest => (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => toggleArray('interests', interest)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold transition-all border ${
                      form.interests.includes(interest)
                        ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300 shadow-md shadow-emerald-500/10'
                        : 'bg-white/5 border-white/20 text-white/60 hover:bg-white/10'
                    }`}
                  >
                    {form.interests.includes(interest) && <Check className="w-3 h-3 inline mr-1" />}
                    {interest}
                  </button>
                ))}
              </div>
              <p className="text-white/30 text-xs mt-3">Selected: {form.interests.length} interest{form.interests.length !== 1 ? 's' : ''}</p>
            </div>
          )}

          {/* ── Step 6: AI Level & Stream Assessment ── */}
          {step === 6 && (
            <div className="space-y-4">
              <div className="bg-blue-900/40 border border-blue-500/30 rounded-2xl p-4 flex flex-col gap-2">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-blue-300">
                    <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
                    AI Profile Signals Detected
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="bg-blue-500/20 text-blue-300 text-[11px] font-bold px-2.5 py-1 rounded-full border border-blue-400/30">
                      Level: {form.classLevel || 'Not specified'}
                    </span>
                    <span className="bg-emerald-500/20 text-emerald-300 text-[11px] font-bold px-2.5 py-1 rounded-full border border-emerald-400/30">
                      Stream: {form.stream || 'Not specified'}
                    </span>
                  </div>
                </div>
                <p className="text-white/70 text-xs">
                  AI has generated 3 level-specific questions tailored to your educational stage and stream choice. Answer them to build your custom roadmap!
                </p>
              </div>

              {loadingAssessment ? (
                <div className="py-12 text-center space-y-3">
                  <Loader2 className="w-8 h-8 text-blue-400 animate-spin mx-auto" />
                  <p className="text-white font-bold text-sm">Generating your Level & Stream Assessment...</p>
                  <p className="text-white/40 text-xs">Analyzing {form.classLevel || 'Level'} • {form.stream || 'Stream'}</p>
                </div>
              ) : assessmentError ? (
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 text-center space-y-3">
                  <p className="text-amber-300 text-xs font-medium">{assessmentError}</p>
                  <button
                    type="button"
                    onClick={fetchAssessment}
                    className="bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-xs font-bold px-4 py-2 rounded-xl transition"
                  >
                    Retry Assessment Generation
                  </button>
                </div>
              ) : (
                <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
                  {assessmentQuestions.map((q, idx) => (
                    <div key={q.id || idx} className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3">
                      <div className="flex items-start gap-2">
                        <span className="bg-blue-500/20 text-blue-300 text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <h4 className="text-white text-xs sm:text-sm font-bold leading-snug">
                          {q.question}
                        </h4>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-8">
                        {q.options.map((opt) => {
                          const isSelected = assessmentAnswers[q.id || `q${idx + 1}`] === opt;
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setAssessmentAnswers(prev => ({ ...prev, [q.id || `q${idx + 1}`]: opt }))}
                              className={`text-left p-2.5 rounded-xl text-xs font-semibold transition border ${
                                isSelected
                                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 shadow-md shadow-emerald-500/10'
                                  : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10 hover:text-white'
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
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="p-6 pt-2 flex items-center justify-between gap-4 border-t border-white/10">
          {step > 1 ? (
            <button
              type="button"
              disabled={submitting || generatingRoadmap}
              onClick={() => setStep(s => s - 1)}
              className="flex items-center gap-2 text-white/60 hover:text-white font-bold text-sm px-4 py-2.5 rounded-xl hover:bg-white/10 transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Back
            </button>
          ) : (
            <div />
          )}

          {step < 5 ? (
            <button
              type="button"
              disabled={!canProceed()}
              onClick={() => setStep(s => s + 1)}
              className={`flex items-center gap-2 font-bold text-sm px-6 py-2.5 rounded-xl transition cursor-pointer ${
                canProceed()
                  ? 'bg-blue-500 hover:bg-blue-400 text-white shadow-lg shadow-blue-500/30'
                  : 'bg-white/10 text-white/30 cursor-not-allowed'
              }`}
            >
              Continue
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : step === 5 ? (
            <button
              type="button"
              disabled={!canProceed() || submitting}
              onClick={handleSaveProfileAndGoToAssessment}
              className={`flex items-center gap-2 font-black text-sm px-8 py-2.5 rounded-xl transition cursor-pointer ${
                canProceed() && !submitting
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-xl'
                  : 'bg-white/10 text-white/30 cursor-not-allowed'
              }`}
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Saving Profile...
                </>
              ) : (
                <>
                  <BrainCircuit className="w-4 h-4 text-emerald-400" /> Start AI Assessment
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              disabled={generatingRoadmap}
              onClick={handleGenerateRoadmapWithAssessment}
              className={`flex items-center gap-2 font-black text-sm px-8 py-2.5 rounded-xl transition cursor-pointer bg-gradient-to-r from-emerald-500 to-blue-500 hover:from-emerald-400 hover:to-blue-400 text-white shadow-xl ${
                generatingRoadmap ? 'opacity-80 cursor-wait' : ''
              }`}
            >
              {generatingRoadmap ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Generating AI Roadmap...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" /> Generate Career Roadmap
                </>
              )}
            </button>
          )}
        </div>

        {/* Skip link */}
        <div className="pb-5 text-center">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="text-white/25 hover:text-white/50 text-xs font-medium transition cursor-pointer"
          >
            Skip for now — I'll complete this later
          </button>
        </div>
      </div>

      {/* Step label */}
      <p className="text-white/20 text-xs mt-4 font-medium">
        Step {step} of {STEPS.length} — {STEPS[step - 1].title}
      </p>
    </div>
  );
}
