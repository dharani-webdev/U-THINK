import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { UserCircle, Mail, MapPin, School, BookOpen, Target, Calendar, Globe, Languages, ImagePlus, User, Loader2, X, Save } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { getProfile, updateProfile, uploadProfilePhoto } from '../api/userApi';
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
import { DEFENCE_PE_SPECIALIZATIONS_DATABASE, EDUCATION_TEACHING_SPECIALIZATIONS_DATABASE } from '../data/newSpecializations';
import { ProfilePictureUpload } from './ProfilePictureUpload';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved?: () => void;
}

const BOARDS = ['CBSE', 'ICSE', 'State Board (AP)', 'State Board (TS)', 'State Board (MH)', 'State Board (TN)', 'State Board (KA)', 'State Board (KL)', 'Other State Board', 'IB', 'NIOS'];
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
  }
];
const CLASS_LEVELS = ['Class 10th (Appearing)', 'Class 10th (Passed)', 'Class 11th', 'Class 12th (Appearing)', 'Class 12th (Passed)', 'Diploma 1st Year', 'Diploma 2nd Year', 'Diploma 3rd Year', 'Undergraduate', 'Graduate', 'PG', 'MS', 'PHD'];
const DEGREES = ['Architecture', 'Vocational courses', 'Defence and Physical Education', 'Pharmacy', 'Veterinary', 'Education', 'Computing', 'Religious and language studies', 'Dental', 'Engineering/ BE/ B Tech', 'Medical', 'BSc', 'Aviation', 'Management', 'Commerce', 'Law', 'Arts', 'Paramedical', 'Hotel Management', 'Mass Communication', 'Animation', 'Design'];
const SPECIALIZATIONS_MAP: Record<string, string[]> = {
  'Architecture': ARCHITECTURE_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Vocational courses': VOCATIONAL_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Defence and Physical Education': DEFENCE_PE_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Pharmacy': PHARMACY_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Veterinary': VETERINARY_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Education': EDUCATION_TEACHING_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Computing': COMPUTING_IT_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Religious and language studies': RELIGIOUS_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Dental': DENTAL_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Engineering/ BE/ B Tech': ENGINEERING_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Medical': MEDICAL_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'BSc': BSC_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Aviation': AVIATION_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Management': MANAGEMENT_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Commerce': COMMERCE_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Law': LAW_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Arts': ARTS_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Paramedical': PARAMEDICAL_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Hotel Management': HOTEL_MGT_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Mass Communication': MASS_COMM_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Animation': ANIMATION_SPECIALIZATIONS_DATABASE.map(s => s.name),
  'Design': DESIGN_SPECIALIZATIONS_DATABASE.map(s => s.name)
};
const TARGET_EXAMS = ['JEE Main', 'JEE Advanced', 'NEET UG', 'EAPCET (AP/TS)', 'MHT-CET', 'KCET', 'KEAM', 'GATE', 'UPSC', 'CAT', 'CLAT', 'NDA', 'Polytechnic Entrance', 'Not sure yet', 'Other'];
const INDIAN_STATES = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi', 'Jammu & Kashmir', 'Ladakh', 'Puducherry'];
const LANGUAGES = ['Telugu', 'Hindi', 'English', 'Tamil', 'Kannada', 'Malayalam', 'Marathi', 'Bengali', 'Gujarati', 'Punjabi', 'Odia', 'Urdu'];
const INTEREST_OPTIONS = ['Engineering', 'Medicine', 'Technology / AI', 'Science', 'Commerce & Finance', 'Law', 'Arts & Design', 'Agriculture', 'Defence / NDA', 'Teaching', 'Government Jobs', 'Entrepreneurship', 'Sports', 'Media & Journalism', 'Architecture', 'Pharmacy', 'Nursing', 'Animation & Gaming'];

export function EditProfileModal({ isOpen, onClose, onSaved }: EditProfileModalProps) {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [gender, setGender] = useState('');
  const [dob, setDob] = useState('');
  const [state, setState] = useState('');
  const [district, setDistrict] = useState('');
  const [city, setCity] = useState('');
  const [classLevel, setClassLevel] = useState('');
  const [board, setBoard] = useState('');
  const [stream, setStream] = useState('');
  const [degree, setDegree] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [targetExam, setTargetExam] = useState('');
  const [languages, setLanguages] = useState<string[]>([]);
  const [interests, setInterests] = useState<string[]>([]);
  const [customPhotoURL, setCustomPhotoURL] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [fetchingProfile, setFetchingProfile] = useState(false);

  // Load current profile from DB when modal opens
  useEffect(() => {
    if (!isOpen || !currentUser) return;
    setFetchingProfile(true);
    getProfile()
      .then((profile) => {
        setDisplayName(profile.name || '');
        setBio(profile.bio || '');
        setGender(profile.gender || '');
        setDob(profile.dob ? profile.dob.split('T')[0] : '');
        setState(profile.state || '');
        setDistrict(profile.district || '');
        setCity(profile.city || '');
        setClassLevel(profile.classLevel || '');
        setBoard(profile.board || '');
        setStream(profile.stream || '');
        setDegree(profile.degree || '');
        setSpecialization(profile.specialization || '');
        setTargetExam(profile.targetExam || '');
        setLanguages(profile.languages || []);
        setInterests(profile.interests || []);
        setCustomPhotoURL(localStorage.getItem('custom_photo_url') || profile.photoURL || undefined);
      })
      .catch(console.error)
      .finally(() => setFetchingProfile(false));
  }, [isOpen, currentUser]);

  if (!isOpen) return null;

  const toggleArray = (
    val: string,
    arr: string[],
    setArr: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setArr(arr.includes(val) ? arr.filter(x => x !== val) : [...arr, val]);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!gender) {
      alert('Please select your gender.');
      return;
    }
    if (languages.length === 0) {
      alert('Please select at least one language.');
      return;
    }
    if (interests.length === 0) {
      alert('Please select at least one interest.');
      return;
    }

    setLoading(true);
    try {
      // Save photo to backend if it's a new base64 image
      if (customPhotoURL && customPhotoURL.startsWith('data:image/')) {
        await uploadProfilePhoto(customPhotoURL);
      }

      await updateProfile({
        name: displayName,
        bio,
        gender,
        dob: dob || null,
        state,
        district,
        city,
        classLevel,
        board,
        stream,
        degree,
        specialization,
        targetExam,
        languages,
        interests,
        streamPreference: stream,
      });

      localStorage.setItem('auto_start_assessment', 'true');
      localStorage.removeItem('uthink_roadmap');
      onClose();
      onSaved?.();
      window.dispatchEvent(new Event('profile_updated'));
      window.dispatchEvent(new Event('force_roadmap_regen'));
      navigate('/roadmap');
    } catch (err) {
      console.error(err);
      alert('Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 overflow-y-auto"
      style={{ background: 'rgba(0, 0, 0, 0.4)', backdropFilter: 'none' }}
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col relative animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-blue-600 p-6 flex flex-col items-center relative text-center">
          <button onClick={onClose} className="absolute top-4 right-4 text-blue-100 hover:text-white transition-colors p-1 rounded-full hover:bg-blue-700 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
          <div className="mb-4 mt-2">
            <ProfilePictureUpload
              currentPhotoURL={customPhotoURL || currentUser?.photoURL}
              onPhotoUpdated={(url) => {
                setCustomPhotoURL(url);
                localStorage.setItem('custom_photo_url', url);
              }}
            />
          </div>
          <h2 className="text-xl font-bold text-white mb-1">Edit Profile</h2>
          <p className="text-blue-100/70 text-xs">All changes are saved to your account</p>
        </div>

        {fetchingProfile ? (
          <div className="flex items-center justify-center p-12">
            <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
          </div>
        ) : (
          <form onSubmit={handleSave} className="p-6 space-y-5 max-h-[65vh] overflow-y-auto">
            {/* Section: Personal */}
            <div>
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-3">Personal Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={e => setDisplayName(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Date of Birth</label>
                  <input
                    type="date"
                    value={dob}
                    onChange={e => setDob(e.target.value)}
                    max={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Gender</label>
                  <div className="flex gap-2">
                    {['Male', 'Female', 'Other'].map(g => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setGender(g)}
                        className={`flex-1 py-2 rounded-xl text-xs font-bold transition border ${
                          gender === g
                            ? 'bg-blue-600 border-blue-600 text-white'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Bio / Status</label>
                  <input
                    type="text"
                    value={bio}
                    onChange={e => setBio(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                    placeholder="e.g. Aspiring Engineer • Class 12th"
                    maxLength={80}
                  />
                </div>
              </div>
            </div>

            {/* Section: Location */}
            <div>
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-3">Location</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">State</label>
                  <select
                    value={state}
                    onChange={e => setState(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white"
                    required
                  >
                    <option value="">Select state…</option>
                    {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">District</label>
                  <input
                    type="text"
                    value={district}
                    onChange={e => setDistrict(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                    placeholder="District"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">City / Town</label>
                  <input
                    type="text"
                    value={city}
                    onChange={e => setCity(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                    placeholder="City or town"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Section: Academic */}
            <div>
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-3">Academic Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Class / Level</label>
                  <select
                    value={classLevel}
                    onChange={e => setClassLevel(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white"
                    required
                  >
                    <option value="">Select level…</option>
                    {CLASS_LEVELS.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Board</label>
                  <select
                    value={board}
                    onChange={e => setBoard(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white"
                    required
                  >
                    <option value="">Select board…</option>
                    {BOARDS.map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Stream</label>
                  <select
                    value={stream}
                    onChange={e => setStream(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white"
                    required
                  >
                    <option value="">Select stream…</option>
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
                  <label className="block text-xs font-bold text-slate-500 mb-1">Target Exam / Goal</label>
                  <select
                    value={targetExam}
                    onChange={e => setTargetExam(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white"
                  >
                    <option value="">Select exam…</option>
                    {TARGET_EXAMS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                {!['10', '11', '12', 'diploma', 'ms', 'phd'].some(k => classLevel.toLowerCase().includes(k)) && (
                  <>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1">Degree</label>
                      <select
                        value={degree}
                        onChange={e => {
                          setDegree(e.target.value);
                          setSpecialization('');
                        }}
                        className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white"
                      >
                        <option value="">Select degree…</option>
                        {DEGREES.map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>
                    {degree && SPECIALIZATIONS_MAP[degree] && (
                      <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1">Specialization</label>
                        <select
                          value={specialization}
                          onChange={e => setSpecialization(e.target.value)}
                          className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white"
                        >
                          <option value="">Select specialization…</option>
                          {SPECIALIZATIONS_MAP[degree].map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Section: Languages */}
            <div>
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-2">Languages</h3>
              <div className="flex flex-wrap gap-2">
                {LANGUAGES.map(lang => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => toggleArray(lang, languages, setLanguages)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all border ${
                      languages.includes(lang)
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>

            {/* Section: Interests */}
            <div>
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-2">Interests</h3>
              <div className="flex flex-wrap gap-2">
                {INTEREST_OPTIONS.map(interest => (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => toggleArray(interest, interests, setInterests)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                      interests.includes(interest)
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {interest}
                  </button>
                ))}
              </div>
            </div>

            {/* Save Button */}
            <div className="pt-2 sticky bottom-0 bg-white pb-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3.5 rounded-xl transition-all shadow-lg shadow-blue-200 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                {loading ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
}
