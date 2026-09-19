import React, { useState, useMemo } from 'react';
import {
  School, Search, MapPin, Star, IndianRupee,
  ExternalLink, Award, Users, GraduationCap, ArrowRight, ChevronLeft, ChevronRight
} from 'lucide-react';
import CollegeDetailView from './CollegeDetailView';
import { searchColleges } from '../api/collegeApi';

// ─── Types ───────────────────────────────────────────────────────────────────
export interface CourseDetail {
  degree: string;
  branch: string;
  duration: string;
  eligibility: string;
}

export interface AdmissionInfo {
  entranceExams: string[];
  process: string[];
  cutoff?: string;
}

export interface FeesInfo {
  tuition: string;
  hostel: string;
}

export interface FacilitiesInfo {
  hostel: boolean;
  library: boolean;
  placement: boolean;
  labs: boolean;
  hostelNote?: string;
  libraryNote?: string;
  placementNote?: string;
  labsNote?: string;
}

export interface ContactInfo {
  email?: string;
  phone?: string;
}

export interface CollegeData {
  id: string;
  name: string;
  city: string;
  state: string;
  address?: string;
  type: string;
  ranking: number;
  naacGrade: string;
  courses: string[];
  courseDetails?: CourseDetail[];
  streams: string[];
  avgFees: string;
  fees?: FeesInfo;
  intake: string;
  estd: number;
  website: string;
  description: string;
  color: string;
  tags: string[];
  admission?: AdmissionInfo;
  facilities?: FacilitiesInfo;
  contact?: ContactInfo;
}

// ─── Data ────────────────────────────────────────────────────────────────────
export const COLLEGES_DATA: CollegeData[] = [
  {
    id: 'iit-bombay', name: 'IIT Bombay', city: 'Mumbai', state: 'Maharashtra',
    address: 'Powai, Mumbai, Maharashtra 400076',
    type: 'Government', ranking: 1, naacGrade: 'A++',
    courses: ['B.Tech', 'M.Tech', 'MBA', 'PhD'],
    courseDetails: [
      { degree: 'B.Tech', branch: 'Computer Science & Engineering', duration: '4 years', eligibility: 'JEE Advanced + 10+2 PCM' },
      { degree: 'B.Tech', branch: 'Electrical Engineering', duration: '4 years', eligibility: 'JEE Advanced + 10+2 PCM' },
      { degree: 'B.Tech', branch: 'Mechanical Engineering', duration: '4 years', eligibility: 'JEE Advanced + 10+2 PCM' },
      { degree: 'M.Tech', branch: 'Various Specializations', duration: '2 years', eligibility: 'GATE Score' },
      { degree: 'MBA', branch: 'Management', duration: '2 years', eligibility: 'CAT Score' },
      { degree: 'PhD', branch: 'Research Programs', duration: '3-5 years', eligibility: 'M.Tech / M.Sc' },
    ],
    streams: ['Engineering', 'Science', 'Management'],
    avgFees: '₹2.2L/yr',
    fees: { tuition: '₹2.2L/yr', hostel: '₹1.1L/yr' },
    intake: '1,100+', estd: 1958,
    website: 'https://www.iitb.ac.in',
    description: 'Premier engineering institute known for world-class research and innovation. Ranked #1 in India by NIRF.',
    color: 'from-blue-600 to-blue-800',
    tags: ['IIT', 'JEE Advanced', 'Top Ranked'],
    admission: {
      entranceExams: ['JEE Advanced', 'GATE (PG)', 'CAT (MBA)'],
      process: ['Clear JEE Advanced exam', 'Participate in JoSAA counselling', 'Choose branch based on rank', 'Document verification at reporting centre', 'Pay admission fees online'],
      cutoff: 'JEE Advanced AIR under 1000 for top branches (CSE, EE)'
    },
    facilities: {
      hostel: true, library: true, placement: true, labs: true,
      hostelNote: '17 hostels for boys & 3 for girls with modern amenities',
      libraryNote: 'Central Library with 3.5 lakh volumes and e-resources',
      placementNote: 'Average package ₹20L+; companies like Google, Microsoft, Goldman Sachs',
      labsNote: 'Over 400 labs including AI, Quantum Computing, Nano-tech'
    },
    contact: { email: 'info@iitb.ac.in', phone: '+91-22-2572-2545' }
  },
  {
    id: 'iit-delhi', name: 'IIT Delhi', city: 'New Delhi', state: 'Delhi',
    address: 'Hauz Khas, New Delhi, Delhi 110016',
    type: 'Government', ranking: 2, naacGrade: 'A++',
    courses: ['B.Tech', 'M.Tech', 'MBA', 'PhD'],
    courseDetails: [
      { degree: 'B.Tech', branch: 'Computer Science & Engineering', duration: '4 years', eligibility: 'JEE Advanced + 10+2 PCM' },
      { degree: 'B.Tech', branch: 'Electronics & Communication', duration: '4 years', eligibility: 'JEE Advanced + 10+2 PCM' },
      { degree: 'M.Tech', branch: 'Various Specializations', duration: '2 years', eligibility: 'GATE Score' },
      { degree: 'PhD', branch: 'Research Programs', duration: '3-5 years', eligibility: 'M.Tech / M.Sc' },
    ],
    streams: ['Engineering', 'Science', 'Management'],
    avgFees: '₹2.1L/yr',
    fees: { tuition: '₹2.1L/yr', hostel: '₹90K/yr' },
    intake: '1,200+', estd: 1961,
    website: 'https://home.iitd.ac.in',
    description: 'Top technical university producing leaders in technology and research globally.',
    color: 'from-indigo-600 to-indigo-800',
    tags: ['IIT', 'JEE Advanced', 'Top Ranked'],
    admission: {
      entranceExams: ['JEE Advanced', 'GATE', 'CAT'],
      process: ['Clear JEE Advanced', 'JoSAA Counselling', 'Branch allotment', 'Seat acceptance & fee payment'],
      cutoff: 'AIR under 1500 for general category (CSE branch)'
    },
    facilities: { hostel: true, library: true, placement: true, labs: true,
      placementNote: 'Average package ₹18L+; top recruiters include Amazon, Adobe, DE Shaw' },
    contact: { email: 'registrar@admin.iitd.ac.in', phone: '+91-11-2659-1999' }
  },
  {
    id: 'aiims-delhi', name: 'AIIMS New Delhi', city: 'New Delhi', state: 'Delhi',
    address: 'Ansari Nagar, New Delhi, Delhi 110029',
    type: 'Government', ranking: 1, naacGrade: 'A++',
    courses: ['MBBS', 'MD', 'MS', 'PhD', 'B.Sc Nursing'],
    courseDetails: [
      { degree: 'MBBS', branch: 'Medicine', duration: '5.5 years', eligibility: 'NEET-UG' },
      { degree: 'MD', branch: 'Various Medical Specializations', duration: '3 years', eligibility: 'NEET-PG' },
      { degree: 'MS', branch: 'Surgical Specializations', duration: '3 years', eligibility: 'NEET-PG' },
      { degree: 'B.Sc Nursing', branch: 'Nursing', duration: '4 years', eligibility: '10+2 PCB' },
    ],
    streams: ['Medical', 'Paramedical'],
    avgFees: '₹1.4L/yr',
    fees: { tuition: '₹1,628/yr (approx.)', hostel: '₹1,000/yr (highly subsidised)' },
    intake: '700+', estd: 1956,
    website: 'https://www.aiims.edu',
    description: "India's top medical institution offering world-class healthcare education and research.",
    color: 'from-rose-600 to-rose-800',
    tags: ['NEET', 'Medical', 'Government'],
    admission: {
      entranceExams: ['NEET-UG (MBBS)', 'NEET-PG (MD/MS)', 'AIIMS Nursing Entrance'],
      process: ['Appear in NEET-UG', 'AIIMS ranks separately in NEET counselling', 'MCC counselling round', 'Document verification', 'Admission confirmation'],
      cutoff: 'NEET Score 680+ for MBBS (General category); NEET-PG 60+ percentile for MD/MS'
    },
    facilities: { hostel: true, library: true, placement: true, labs: true,
      hostelNote: 'Fully subsidized residential facility for MBBS students',
      labsNote: 'World-class pathology, anatomy, biochemistry and research labs' },
    contact: { email: 'dean_academic@aiims.ac.in', phone: '+91-11-2659-3308' }
  },
  {
    id: 'bits-pilani', name: 'BITS Pilani', city: 'Pilani', state: 'Rajasthan',
    address: 'Vidya Vihar, Pilani, Rajasthan 333031',
    type: 'Deemed', ranking: 5, naacGrade: 'A+',
    courses: ['B.E', 'M.E', 'MBA', 'M.Sc', 'PhD'],
    courseDetails: [
      { degree: 'B.E', branch: 'Computer Science', duration: '4 years', eligibility: 'BITSAT' },
      { degree: 'B.E', branch: 'Electronics & Instrumentation', duration: '4 years', eligibility: 'BITSAT' },
      { degree: 'M.Sc', branch: 'Mathematics / Physics / Chemistry / Economics', duration: '2 years', eligibility: 'BITSAT' },
      { degree: 'M.E', branch: 'Software Systems', duration: '2 years', eligibility: 'GATE / BITS HD' },
    ],
    streams: ['Engineering', 'Science', 'Management'],
    avgFees: '₹4.5L/yr',
    fees: { tuition: '₹4.5L/yr', hostel: '₹1.5L/yr' },
    intake: '2,000+', estd: 1964,
    website: 'https://www.bits-pilani.ac.in',
    description: 'Prestigious private deemed university known for strong industry connections and practice school program.',
    color: 'from-violet-600 to-violet-800',
    tags: ['BITSAT', 'Private', 'Engineering'],
    admission: {
      entranceExams: ['BITSAT', 'GATE (M.E)', 'Board marks (direct admission for 12th toppers)'],
      process: ['Register for BITSAT online', 'Appear in BITSAT exam', 'Apply with score on BITS website', 'Iteration-based seat allotment', 'Fee payment & enrollment'],
      cutoff: 'BITSAT score 300+ for CSE (General); Board toppers get direct admission'
    },
    facilities: { hostel: true, library: true, placement: true, labs: true,
      placementNote: 'Practice School (PS-I & PS-II) with industry placements at top firms; avg CTC ₹17L+' },
    contact: { email: 'admissions@pilani.bits-pilani.ac.in', phone: '+91-1596-242190' }
  },
  {
    id: 'du', name: 'Delhi University', city: 'New Delhi', state: 'Delhi',
    address: 'North Campus, Delhi 110007',
    type: 'Government', ranking: 11, naacGrade: 'A+',
    courses: ['BA', 'B.Com', 'B.Sc', 'MA', 'M.Com', 'LLB', 'PhD'],
    courseDetails: [
      { degree: 'BA (Hons)', branch: 'Economics / English / History / Political Science', duration: '3 years', eligibility: 'CUET-UG' },
      { degree: 'B.Com (Hons)', branch: 'Commerce', duration: '3 years', eligibility: 'CUET-UG' },
      { degree: 'B.Sc', branch: 'Physics / Chemistry / Maths / Zoology', duration: '3 years', eligibility: 'CUET-UG' },
      { degree: 'LLB', branch: 'Law', duration: '3 years', eligibility: 'CLAT or DU LLB entrance' },
    ],
    streams: ['Arts', 'Commerce', 'Science', 'Law'],
    avgFees: '₹30K/yr',
    fees: { tuition: '₹15K–30K/yr', hostel: '₹60K–80K/yr' },
    intake: '70,000+', estd: 1922,
    website: 'https://www.du.ac.in',
    description: "One of India's largest and most prestigious central universities with 90+ affiliated colleges.",
    color: 'from-amber-600 to-amber-800',
    tags: ['CUET', 'Central University', 'Arts & Science'],
    admission: {
      entranceExams: ['CUET-UG', 'CLAT (Law)', 'CUET-PG (Postgraduate)'],
      process: ['Register and appear in CUET-UG', 'Apply to DU colleges through CSAS portal', 'Fill preference list of colleges & programs', 'Seat allotment rounds', 'Document upload & fee payment'],
      cutoff: 'CUET score varies by college; top colleges like SRCC need 95+ percentile'
    },
    facilities: { hostel: true, library: true, placement: true, labs: true,
      libraryNote: 'Central Reference Library with 6 lakh+ books and online databases' },
    contact: { email: 'admission@du.ac.in', phone: '+91-11-2766-7853' }
  },
  {
    id: 'iim-ahmedabad', name: 'IIM Ahmedabad', city: 'Ahmedabad', state: 'Gujarat',
    address: 'Vastrapur, Ahmedabad, Gujarat 380015',
    type: 'Government', ranking: 1, naacGrade: 'A++',
    courses: ['PGP (MBA)', 'PGPX', 'PhD', 'FPM'],
    courseDetails: [
      { degree: 'PGP', branch: 'MBA (General Management)', duration: '2 years', eligibility: 'CAT Score + GD/PI' },
      { degree: 'PGPX', branch: 'Executive MBA', duration: '1 year', eligibility: 'Work experience 5+ years + GMAT/GRE' },
      { degree: 'FPM', branch: 'Fellow Programme in Management (PhD equivalent)', duration: '4-5 years', eligibility: 'Written test + Interview' },
    ],
    streams: ['Management'],
    avgFees: '₹23L/yr',
    fees: { tuition: '₹23L/yr (total ₹39L for PGP)', hostel: 'Included in programme fee' },
    intake: '400+', estd: 1961,
    website: 'https://www.iima.ac.in',
    description: "India's premier management institute, consistently ranked #1 for MBA with exceptional alumni network.",
    color: 'from-orange-600 to-orange-800',
    tags: ['CAT', 'MBA', 'Top Ranked'],
    admission: {
      entranceExams: ['CAT', 'GMAT (PGPX)'],
      process: ['Appear in CAT (November)', 'Shortlisting based on CAT percentile (99+)', 'WAT (Writing Ability Test) + PI', 'Final offer letter based on composite score'],
      cutoff: 'CAT 99+ percentile for PGP; GMAT 700+ for PGPX'
    },
    facilities: { hostel: true, library: true, placement: true, labs: true,
      placementNote: 'Average CTC ₹35L+; top recruiters: McKinsey, BCG, Goldman Sachs, Google' },
    contact: { email: 'pgpadmissions@iima.ac.in', phone: '+91-79-6632-4817' }
  },
  {
    id: 'vit-vellore', name: 'VIT Vellore', city: 'Vellore', state: 'Tamil Nadu',
    address: 'VIT University, Vellore, Tamil Nadu 632014',
    type: 'Deemed', ranking: 15, naacGrade: 'A++',
    courses: ['B.Tech', 'M.Tech', 'MBA', 'BCA', 'MCA'],
    courseDetails: [
      { degree: 'B.Tech', branch: 'Computer Science (incl. specializations in AI, IoT, Blockchain)', duration: '4 years', eligibility: 'VITEEE / JEE Main' },
      { degree: 'B.Tech', branch: 'Electronics & Communication', duration: '4 years', eligibility: 'VITEEE' },
      { degree: 'MBA', branch: 'Business Administration', duration: '2 years', eligibility: 'CAT / MAT / XAT' },
      { degree: 'MCA', branch: 'Computer Applications', duration: '2 years', eligibility: 'VIT MEE' },
    ],
    streams: ['Engineering', 'Science', 'Management'],
    avgFees: '₹2.0L/yr',
    fees: { tuition: '₹1.98L–2.5L/yr', hostel: '₹1.2L/yr' },
    intake: '8,000+', estd: 1984,
    website: 'https://vit.ac.in',
    description: 'Top private engineering university with strong placement record and 20+ specialized B.Tech programs.',
    color: 'from-cyan-600 to-cyan-800',
    tags: ['VITEEE', 'Private', 'Engineering'],
    admission: {
      entranceExams: ['VITEEE', 'JEE Main (for merit-based admission)'],
      process: ['Register for VITEEE', 'Online proctored exam', 'Counselling via VIT portal', 'Branch & category selection', 'Online fee payment'],
      cutoff: 'VITEEE rank under 5000 for CSE; JEE Main 90+ percentile'
    },
    facilities: { hostel: true, library: true, placement: true, labs: true,
      placementNote: '650+ companies visit; avg package ₹7L; top offers ₹40L+' },
    contact: { email: 'ugadmission@vit.ac.in', phone: '+91-416-220-2020' }
  },
];

const STREAMS_LIST = ['All Streams', 'Engineering', 'Medical', 'Science', 'Arts', 'Commerce', 'Management', 'Law', 'Paramedical', 'Design', 'Architecture', 'Aviation', 'Hotel Management', 'Agriculture'];
const TYPES_LIST = ['All Types', 'Government', 'Private', 'Deemed', 'Central', 'State'];
const STATES_LIST = ['All States', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi', 'Jammu and Kashmir', 'Chandigarh'];

// ─── Pre-loaded featured colleges (shown before user searches) ────────────────
const RAW_PRELOADED_COLLEGES: CollegeData[] = [
  ...COLLEGES_DATA,
  {
    id: 'iit-madras', name: 'IIT Madras', city: 'Chennai', state: 'Tamil Nadu',
    address: 'IIT P.O., Chennai, Tamil Nadu 600036',
    type: 'Government', ranking: 3, naacGrade: 'A++',
    courses: ['B.Tech', 'M.Tech', 'MBA', 'PhD'],
    streams: ['Engineering', 'Science', 'Management'],
    avgFees: '₹2.0L/yr', fees: { tuition: '₹2.0L/yr', hostel: '₹90K/yr' },
    intake: '950+', estd: 1959,
    website: 'https://www.iitm.ac.in',
    description: 'India\'s top-ranked technical institute by NIRF, known for research output and industry collaboration.',
    color: 'from-teal-600 to-teal-800',
    tags: ['IIT', 'JEE Advanced', 'Top Ranked'],
    admission: { entranceExams: ['JEE Advanced'], process: ['JEE Advanced → JoSAA counselling → Seat allotment'], cutoff: 'AIR under 2000 for top branches' },
    facilities: { hostel: true, library: true, placement: true, labs: true, placementNote: 'Avg package ₹17L+; Google, Microsoft, Qualcomm recruit here' },
    contact: { email: 'dean_academic@iitm.ac.in', phone: '+91-44-2257-8000' }
  },
  {
    id: 'iit-kanpur', name: 'IIT Kanpur', city: 'Kanpur', state: 'Uttar Pradesh',
    address: 'Kalyanpur, Kanpur, Uttar Pradesh 208016',
    type: 'Government', ranking: 4, naacGrade: 'A++',
    courses: ['B.Tech', 'M.Tech', 'MBA', 'PhD'],
    streams: ['Engineering', 'Science'],
    avgFees: '₹2.0L/yr', fees: { tuition: '₹2.0L/yr', hostel: '₹85K/yr' },
    intake: '860+', estd: 1959,
    website: 'https://www.iitk.ac.in',
    description: 'Pioneer in engineering and science education; first Indian institution to offer a computer science program.',
    color: 'from-blue-700 to-indigo-800',
    tags: ['IIT', 'JEE Advanced', 'Research'],
    admission: { entranceExams: ['JEE Advanced'], process: ['JEE Advanced → JoSAA counselling → Seat acceptance'], cutoff: 'AIR under 2500 for CSE' },
    facilities: { hostel: true, library: true, placement: true, labs: true, placementNote: 'Avg package ₹16L+; strong alumni in Silicon Valley' },
    contact: { email: 'registrar@iitk.ac.in', phone: '+91-512-259-7014' }
  },
  {
    id: 'nit-trichy', name: 'NIT Trichy', city: 'Tiruchirappalli', state: 'Tamil Nadu',
    address: 'Tanjore Main Road, Tiruchirappalli, Tamil Nadu 620015',
    type: 'Government', ranking: 8, naacGrade: 'A++',
    courses: ['B.Tech', 'M.Tech', 'MBA', 'PhD'],
    streams: ['Engineering', 'Science', 'Management'],
    avgFees: '₹1.5L/yr', fees: { tuition: '₹1.5L/yr', hostel: '₹70K/yr' },
    intake: '1,300+', estd: 1964,
    website: 'https://www.nitt.edu',
    description: 'Premier NIT consistently ranked among top 10 engineering colleges; strong placement ecosystem.',
    color: 'from-emerald-600 to-emerald-800',
    tags: ['NIT', 'JEE Main', 'Government'],
    admission: { entranceExams: ['JEE Main'], process: ['JEE Main → JoSAA/CSAB counselling → Seat allotment'], cutoff: 'JEE Main rank under 5000 for CSE (Home state)' },
    facilities: { hostel: true, library: true, placement: true, labs: true, placementNote: 'Avg package ₹12L+; 300+ companies visit annually' },
    contact: { email: 'director@nitt.edu', phone: '+91-431-250-3000' }
  },
  {
    id: 'srcc-du', name: 'SRCC Delhi University', city: 'New Delhi', state: 'Delhi',
    address: 'Maurice Nagar, North Campus, Delhi 110007',
    type: 'Government', ranking: 1, naacGrade: 'A+',
    courses: ['B.Com (Hons)', 'BA (Hons) Economics', 'MA Economics', 'M.Com'],
    streams: ['Commerce', 'Arts'],
    avgFees: '₹25K/yr', fees: { tuition: '₹20K–30K/yr', hostel: '₹60K/yr' },
    intake: '900+', estd: 1926,
    website: 'https://srcc.edu',
    description: 'India\'s most prestigious commerce college; top destination for CA, MBA, and finance careers.',
    color: 'from-amber-500 to-orange-700',
    tags: ['CUET', 'Commerce', 'Top Ranked'],
    admission: { entranceExams: ['CUET-UG'], process: ['CUET → CSAS portal → Merit list → Admission'], cutoff: 'CUET 99+ percentile for B.Com (Hons)' },
    facilities: { hostel: false, library: true, placement: true, labs: false, placementNote: 'Average package ₹12L+; McKinsey, EY, Deloitte recruit here' },
    contact: { email: 'admission@srcc.edu', phone: '+91-11-2766-7157' }
  },
  {
    id: 'miranda-house', name: 'Miranda House', city: 'New Delhi', state: 'Delhi',
    address: 'University of Delhi, Delhi 110007',
    type: 'Government', ranking: 1, naacGrade: 'A++',
    courses: ['BA (Hons)', 'B.Sc (Hons)', 'MA', 'M.Sc'],
    streams: ['Arts', 'Science'],
    avgFees: '₹20K/yr', fees: { tuition: '₹15K–25K/yr', hostel: '₹55K/yr' },
    intake: '2,000+', estd: 1948,
    website: 'https://www.mirandahouse.ac.in',
    description: 'NIRF #1 college for 7 consecutive years; premier women\'s institution with exceptional academic culture.',
    color: 'from-pink-600 to-rose-700',
    tags: ['CUET', 'Women\'s College', 'Top Ranked'],
    admission: { entranceExams: ['CUET-UG'], process: ['CUET → CSAS → Merit → Admission'], cutoff: 'CUET 97+ percentile for top courses' },
    facilities: { hostel: true, library: true, placement: true, labs: true },
    contact: { email: 'principalmh@mirandahouse.ac.in', phone: '+91-11-2766-2647' }
  },
  {
    id: 'iim-bangalore', name: 'IIM Bangalore', city: 'Bengaluru', state: 'Karnataka',
    address: 'Bannerghatta Main Road, Bengaluru, Karnataka 560076',
    type: 'Government', ranking: 2, naacGrade: 'A++',
    courses: ['PGP (MBA)', 'PGPEM', 'PhD', 'EPGP'],
    streams: ['Management'],
    avgFees: '₹24L/yr', fees: { tuition: '₹24L/yr (total ₹46L)', hostel: 'Included' },
    intake: '420+', estd: 1973,
    website: 'https://www.iimb.ac.in',
    description: 'Top B-school and entrepreneurship hub; highest-placed IIM for global rankings and startup ecosystem.',
    color: 'from-purple-600 to-purple-800',
    tags: ['CAT', 'MBA', 'Top Ranked'],
    admission: { entranceExams: ['CAT', 'GMAT'], process: ['CAT → Shortlist → Essay + PI → Offer'], cutoff: 'CAT 99+ percentile' },
    facilities: { hostel: true, library: true, placement: true, labs: true, placementNote: 'Avg CTC ₹33L+; NSRCEL startup incubator' },
    contact: { email: 'pgp@iimb.ac.in', phone: '+91-80-2699-3000' }
  },
  {
    id: 'iit-kharagpur', name: 'IIT Kharagpur', city: 'Kharagpur', state: 'West Bengal',
    address: 'IIT Kharagpur, West Bengal 721302',
    type: 'Government', ranking: 6, naacGrade: 'A++',
    courses: ['B.Tech', 'M.Tech', 'MBA', 'BArch', 'PhD'],
    streams: ['Engineering', 'Science', 'Management', 'Architecture'],
    avgFees: '₹1.9L/yr', fees: { tuition: '₹1.9L/yr', hostel: '₹80K/yr' },
    intake: '1,400+', estd: 1951,
    website: 'https://www.iitkgp.ac.in',
    description: 'India\'s first IIT and largest in area; known for 5-year integrated programs and research breadth.',
    color: 'from-slate-600 to-slate-800',
    tags: ['IIT', 'JEE Advanced', 'First IIT'],
    admission: { entranceExams: ['JEE Advanced', 'GATE', 'CAT'], process: ['JEE Advanced → JoSAA → Seat allotment'], cutoff: 'AIR under 3000 for top branches' },
    facilities: { hostel: true, library: true, placement: true, labs: true, placementNote: 'Avg package ₹15L+; 400+ acres campus with 20+ departments' },
    contact: { email: 'registrar@iitkgp.ac.in', phone: '+91-3222-282020' }
  },
  {
    id: 'anna-university', name: 'Anna University', city: 'Chennai', state: 'Tamil Nadu',
    address: 'Sardar Patel Road, Guindy, Chennai 600025',
    type: 'Government', ranking: 20, naacGrade: 'A+',
    courses: ['B.E', 'B.Tech', 'M.E', 'MBA', 'MCA', 'PhD'],
    streams: ['Engineering', 'Science', 'Management'],
    avgFees: '₹1.2L/yr', fees: { tuition: '₹1.0L–1.5L/yr', hostel: '₹60K/yr' },
    intake: '2,500+', estd: 1978,
    website: 'https://www.annauniv.edu',
    description: 'Tamil Nadu\'s premier technical university affiliating 500+ engineering colleges and producing lakhs of engineers annually.',
    color: 'from-red-600 to-red-800',
    tags: ['TNEA', 'State University', 'Engineering'],
    admission: { entranceExams: ['TNEA (Tamil Nadu Engineering Admissions)'], process: ['10+2 marks → TNEA counselling → College choice → Seat allotment'], cutoff: '12th PCM 90%+ for top branches' },
    facilities: { hostel: true, library: true, placement: true, labs: true, placementNote: 'Strong TCS, Wipro, Infosys campus recruitment' },
    contact: { email: 'chairman@annauniv.edu', phone: '+91-44-2235-8985' }
  },
  {
    id: 'jadavpur', name: 'Jadavpur University', city: 'Kolkata', state: 'West Bengal',
    address: '188, Raja S.C. Mullick Road, Kolkata 700032',
    type: 'State', ranking: 12, naacGrade: 'A++',
    courses: ['B.E', 'B.Sc', 'B.Arch', 'M.E', 'M.Sc', 'PhD'],
    streams: ['Engineering', 'Science', 'Arts', 'Architecture'],
    avgFees: '₹15K/yr', fees: { tuition: '₹10K–20K/yr', hostel: '₹40K/yr' },
    intake: '2,000+', estd: 1955,
    website: 'https://jadavpuruniversity.in',
    description: 'West Bengal\'s top technical university; NIRF top-15 with exceptional research culture and affordability.',
    color: 'from-green-600 to-green-800',
    tags: ['WBJEE', 'State University', 'Engineering'],
    admission: { entranceExams: ['WBJEE', 'JEE Main'], process: ['WBJEE → Counselling → Seat allotment by rank'], cutoff: 'WBJEE rank under 2000 for CSE' },
    facilities: { hostel: true, library: true, placement: true, labs: true, placementNote: 'Avg package ₹9L+; strong alumni in software & research' },
    contact: { email: 'registrar@jadavpuruniversity.in', phone: '+91-33-2414-6666' }
  },
  {
    id: 'presidency-kolkata', name: 'Presidency University', city: 'Kolkata', state: 'West Bengal',
    address: '86/1 College Street, Kolkata 700073',
    type: 'State', ranking: 35, naacGrade: 'A+',
    courses: ['B.Sc', 'BA', 'B.Com', 'M.Sc', 'MA', 'PhD'],
    streams: ['Science', 'Arts', 'Commerce'],
    avgFees: '₹12K/yr', fees: { tuition: '₹8K–15K/yr', hostel: '₹35K/yr' },
    intake: '1,800+', estd: 1817,
    website: 'https://presiuniv.ac.in',
    description: 'One of India\'s oldest and most distinguished institutions; alma mater of Nobel laureates and national leaders.',
    color: 'from-yellow-600 to-amber-700',
    tags: ['Liberal Arts', 'Science', 'Heritage'],
    admission: { entranceExams: ['Presidency University Entrance Test'], process: ['Online application → Entrance test → Merit list → Admission'], cutoff: 'Entrance score 70%+' },
    facilities: { hostel: true, library: true, placement: false, labs: true },
    contact: { email: 'admissions@presiuniv.ac.in', phone: '+91-33-2241-3893' }
  },
  {
    id: 'nlsiu', name: 'NLSIU Bengaluru', city: 'Bengaluru', state: 'Karnataka',
    address: 'Nagarbhavi, Bengaluru, Karnataka 560072',
    type: 'Government', ranking: 1, naacGrade: 'A',
    courses: ['BA LLB (Hons)', 'LLM', 'PhD'],
    streams: ['Law'],
    avgFees: '₹3.5L/yr', fees: { tuition: '₹2.8L–4.5L/yr', hostel: '₹90K/yr' },
    intake: '120+', estd: 1987,
    website: 'https://www.nls.ac.in',
    description: 'India\'s premier law school; consistently ranked #1 by NIRF Law. Top destination for corporate, constitutional, and human rights lawyers.',
    color: 'from-red-700 to-rose-900',
    tags: ['CLAT', 'Law', 'Top Ranked'],
    admission: { entranceExams: ['CLAT'], process: ['CLAT → All India rank → Counselling → Admission'], cutoff: 'CLAT AIR under 50 for General category' },
    facilities: { hostel: true, library: true, placement: true, labs: false, placementNote: 'Avg package ₹18L+; top law firms, Supreme Court, ILO' },
    contact: { email: 'registrar@nls.ac.in', phone: '+91-80-2313-6710' }
  },
  {
    id: 'iiser-pune', name: 'IISER Pune', city: 'Pune', state: 'Maharashtra',
    address: 'Dr. Homi Bhabha Road, Pashan, Pune 411008',
    type: 'Government', ranking: 9, naacGrade: 'A+',
    courses: ['BS-MS Dual Degree', 'PhD', 'iPhD'],
    streams: ['Science'],
    avgFees: '₹35K/yr', fees: { tuition: '₹30K–40K/yr', hostel: '₹55K/yr' },
    intake: '200+', estd: 2006,
    website: 'https://www.iiserpune.ac.in',
    description: 'Research-intensive science institution; top choice for pure science enthusiasts aiming for global research careers.',
    color: 'from-sky-600 to-blue-700',
    tags: ['IAT', 'Pure Science', 'Research'],
    admission: { entranceExams: ['IISER Aptitude Test (IAT)', 'JEE Advanced / KVPY'], process: ['IAT → Merit list → Counselling → Admission'], cutoff: 'IAT score 150+ (out of 240)' },
    facilities: { hostel: true, library: true, placement: false, labs: true, labsNote: 'World-class biology, physics, chemistry and maths research labs' },
    contact: { email: 'registrar@iiserpune.ac.in', phone: '+91-20-2590-8001' }
  },
  {
    id: 'manipal', name: 'Manipal Academy of Higher Education', city: 'Manipal', state: 'Karnataka',
    address: 'Madhav Nagar, Manipal, Udupi, Karnataka 576104',
    type: 'Deemed', ranking: 7, naacGrade: 'A++',
    courses: ['MBBS', 'B.Tech', 'BDS', 'B.Pharm', 'MBA', 'B.Arch'],
    streams: ['Medical', 'Engineering', 'Paramedical', 'Management', 'Architecture'],
    avgFees: '₹5.0L/yr', fees: { tuition: '₹4.0L–12L/yr', hostel: '₹1.5L/yr' },
    intake: '5,000+', estd: 1953,
    website: 'https://manipal.edu',
    description: 'Multi-disciplinary deemed university with top medical, engineering, and architecture programs; strong global exposure.',
    color: 'from-orange-600 to-orange-800',
    tags: ['MAHE', 'Private', 'Multi-stream'],
    admission: { entranceExams: ['MET (Manipal Entrance Test)', 'NEET (MBBS)', 'JEE Main'], process: ['MET/NEET → Application → Counselling → Seat allotment'], cutoff: 'MET rank under 5000; NEET 550+ for MBBS' },
    facilities: { hostel: true, library: true, placement: true, labs: true, placementNote: 'Avg package ₹7L+; 600+ companies; strong medical alumni' },
    contact: { email: 'admissions@manipal.edu', phone: '+91-820-292-1212' }
  },
  {
    id: 'iit-roorkee', name: 'IIT Roorkee', city: 'Roorkee', state: 'Uttarakhand',
    address: 'IIT Roorkee, Roorkee, Uttarakhand 247667',
    type: 'Government', ranking: 7, naacGrade: 'A++',
    courses: ['B.Tech', 'M.Tech', 'B.Arch', 'MBA', 'PhD'],
    streams: ['Engineering', 'Science', 'Architecture', 'Management'],
    avgFees: '₹2.0L/yr', fees: { tuition: '₹2.0L/yr', hostel: '₹85K/yr' },
    intake: '1,050+', estd: 1847,
    website: 'https://www.iitr.ac.in',
    description: 'Oldest technical institution in Asia; strong in civil, electrical, and computer science engineering programs.',
    color: 'from-stone-600 to-stone-800',
    tags: ['IIT', 'JEE Advanced', 'Oldest IIT'],
    admission: { entranceExams: ['JEE Advanced', 'GATE', 'CAT'], process: ['JEE Advanced → JoSAA counselling → Seat allotment'], cutoff: 'AIR under 4000 for CSE' },
    facilities: { hostel: true, library: true, placement: true, labs: true, placementNote: 'Avg package ₹14L+; strong civil & structural engineering alumni' },
    contact: { email: 'registrar@iitr.ac.in', phone: '+91-1332-284012' }
  },
  {
    id: 'srm-ktr', name: 'SRM Institute of Science & Technology', city: 'Kattankulathur', state: 'Tamil Nadu',
    address: 'SRM Nagar, Kattankulathur, Chengalpattu 603203',
    type: 'Deemed', ranking: 25, naacGrade: 'A++',
    courses: ['B.Tech', 'M.Tech', 'MBBS', 'MBA', 'BCA', 'MCA'],
    streams: ['Engineering', 'Medical', 'Science', 'Management'],
    avgFees: '₹2.5L/yr', fees: { tuition: '₹2.0L–4.5L/yr', hostel: '₹1.1L/yr' },
    intake: '10,000+', estd: 1985,
    website: 'https://www.srmist.edu.in',
    description: 'One of India\'s largest private universities; known for SRMJEEE, international collaborations, and placement reach.',
    color: 'from-blue-500 to-indigo-700',
    tags: ['SRMJEEE', 'Private', 'Engineering'],
    admission: { entranceExams: ['SRMJEEE', 'JEE Main', 'NEET'], process: ['SRMJEEE → Counselling → Branch selection → Fee payment'], cutoff: 'SRMJEEE rank under 2000 for CSE' },
    facilities: { hostel: true, library: true, placement: true, labs: true, placementNote: '600+ companies; avg package ₹6L+; Microsoft, Amazon recruit' },
    contact: { email: 'admissions@srmist.edu.in', phone: '+91-44-2745-5510' }
  },
  {
    id: 'jnu', name: 'Jawaharlal Nehru University', city: 'New Delhi', state: 'Delhi',
    address: 'New Mehrauli Road, New Delhi 110067',
    type: 'Government', ranking: 2, naacGrade: 'A++',
    courses: ['BA', 'MA', 'M.Phil', 'PhD', 'MCA'],
    streams: ['Arts', 'Science', 'Law'],
    avgFees: '₹10K/yr', fees: { tuition: '₹5K–15K/yr (highly subsidised)', hostel: '₹20K/yr' },
    intake: '3,000+', estd: 1969,
    website: 'https://www.jnu.ac.in',
    description: 'India\'s top research university for humanities, social sciences, and international relations; globally recognised.',
    color: 'from-lime-600 to-green-700',
    tags: ['JNUEE', 'Central University', 'Humanities'],
    admission: { entranceExams: ['CUET-PG', 'JNUEE'], process: ['CUET-PG / JNUEE → Merit list → Admission'], cutoff: 'CUET-PG 90%+ for MA programs' },
    facilities: { hostel: true, library: true, placement: false, labs: true, libraryNote: 'JNU Central Library with 8 lakh+ volumes' },
    contact: { email: 'admissions@mail.jnu.ac.in', phone: '+91-11-2670-4090' }
  },
  {
    id: 'coep', name: 'College of Engineering Pune (COEP)', city: 'Pune', state: 'Maharashtra',
    address: 'Wellesley Road, Shivajinagar, Pune 411005',
    type: 'Government', ranking: 28, naacGrade: 'A+',
    courses: ['B.Tech', 'M.Tech', 'MBA', 'PhD'],
    streams: ['Engineering', 'Management'],
    avgFees: '₹90K/yr', fees: { tuition: '₹80K–1.0L/yr', hostel: '₹60K/yr' },
    intake: '900+', estd: 1854,
    website: 'https://www.coep.org.in',
    description: 'One of Asia\'s oldest engineering colleges; premier government technical institute in Maharashtra with NAAC A+.',
    color: 'from-cyan-700 to-cyan-900',
    tags: ['MHT-CET', 'Government', 'Engineering'],
    admission: { entranceExams: ['MHT-CET', 'JEE Main'], process: ['MHT-CET → CAP counselling → Choice filling → Seat allotment'], cutoff: 'MHT-CET 99+ percentile for CSE' },
    facilities: { hostel: true, library: true, placement: true, labs: true, placementNote: 'Avg package ₹10L+; strong Maharashtra government recruitment' },
    contact: { email: 'dean_admissions@coep.org.in', phone: '+91-20-2550-7105' }
  },
  {
    id: 'xlri', name: 'XLRI – Xavier School of Management', city: 'Jamshedpur', state: 'Jharkhand',
    address: 'C.H. Area (East), Jamshedpur, Jharkhand 831001',
    type: 'Private', ranking: 5, naacGrade: 'A',
    courses: ['BM (MBA)', 'HRM', 'GMP', 'PhD'],
    streams: ['Management'],
    avgFees: '₹25L/yr', fees: { tuition: '₹25L (total 2 years)', hostel: '₹1.2L/yr' },
    intake: '360+', estd: 1949,
    website: 'https://www.xlri.ac.in',
    description: 'India\'s premier management school for HR and General Management; top B-school for ethics-driven leadership.',
    color: 'from-red-600 to-red-800',
    tags: ['XAT', 'MBA', 'HR Management'],
    admission: { entranceExams: ['XAT', 'GMAT'], process: ['XAT → Essay + PI → Offer'], cutoff: 'XAT 97+ percentile; GMAT 700+' },
    facilities: { hostel: true, library: true, placement: true, labs: false, placementNote: 'Avg package ₹28L+; Tata Group, McKinsey, HUL recruit' },
    contact: { email: 'pgdm@xlri.ac.in', phone: '+91-657-398-3333' }
  },
  {
    id: 'amity', name: 'Amity University Noida', city: 'Noida', state: 'Uttar Pradesh',
    address: 'Sector 125, Noida, Uttar Pradesh 201313',
    type: 'Private', ranking: 40, naacGrade: 'A+',
    courses: ['B.Tech', 'BBA', 'B.Sc', 'LLB', 'MBBS', 'MBA', 'MCA'],
    streams: ['Engineering', 'Management', 'Science', 'Law', 'Medical'],
    avgFees: '₹3.0L/yr', fees: { tuition: '₹2.5L–5.0L/yr', hostel: '₹1.5L/yr' },
    intake: '15,000+', estd: 2005,
    website: 'https://www.amity.edu',
    description: 'India\'s largest private university offering 300+ programs; strong international tie-ups and placement network.',
    color: 'from-violet-500 to-purple-700',
    tags: ['Private', 'Multi-stream', 'Industry Connect'],
    admission: { entranceExams: ['Amity JEE', 'JEE Main', 'NEET', 'CLAT'], process: ['Amity JEE/board merit → Counselling → Seat allotment'], cutoff: 'Amity JEE score 70%+ for B.Tech CSE' },
    facilities: { hostel: true, library: true, placement: true, labs: true, placementNote: '600+ companies; avg package ₹6L+; IBM, TCS, Cognizant recruit' },
    contact: { email: 'admissions@amity.edu', phone: '+91-120-439-3600' }
  },
  {
    id: 'pes-bangalore', name: 'PES University', city: 'Bengaluru', state: 'Karnataka',
    address: '100 Feet Ring Road, BSK III Stage, Bengaluru 560085',
    type: 'Deemed', ranking: 50, naacGrade: 'A',
    courses: ['B.Tech', 'M.Tech', 'BBA', 'MBA', 'B.Sc'],
    streams: ['Engineering', 'Management', 'Science'],
    avgFees: '₹3.5L/yr', fees: { tuition: '₹3.0L–4.0L/yr', hostel: '₹1.2L/yr' },
    intake: '3,000+', estd: 1988,
    website: 'https://pes.edu',
    description: 'Bangalore\'s top private engineering university with PESSAT entrance; strong tech startup culture and placements.',
    color: 'from-indigo-500 to-blue-700',
    tags: ['PESSAT', 'Private', 'Engineering'],
    admission: { entranceExams: ['PESSAT', 'JEE Main', 'KCET'], process: ['PESSAT → Merit rank → Counselling → Seat booking'], cutoff: 'PESSAT rank under 3000 for CSE' },
    facilities: { hostel: true, library: true, placement: true, labs: true, placementNote: 'Avg package ₹8L+; Google, Microsoft, Walmart recruit' },
    contact: { email: 'pes@pes.edu', phone: '+91-80-2672-1983' }
  },
  {
    id: 'bhu-varanasi', name: 'Banaras Hindu University (BHU)', city: 'Varanasi', state: 'Uttar Pradesh',
    address: 'BHU Campus, Varanasi, Uttar Pradesh 221005',
    type: 'Central', ranking: 13, naacGrade: 'A++',
    courses: ['B.Tech', 'MBBS', 'BDS', 'BA', 'B.Sc', 'B.Com', 'LLB', 'MBA', 'PhD'],
    streams: ['Engineering', 'Medical', 'Arts', 'Science', 'Commerce', 'Law'],
    avgFees: '₹40K/yr', fees: { tuition: '₹25K–80K/yr', hostel: '₹45K/yr' },
    intake: '30,000+', estd: 1916,
    website: 'https://www.bhu.ac.in',
    description: 'Asia\'s largest residential university; heritage institution with 140+ departments across all disciplines.',
    color: 'from-yellow-700 to-amber-800',
    tags: ['CUET', 'Central University', 'Multi-stream'],
    admission: { entranceExams: ['CUET-UG', 'JEE Main', 'NEET'], process: ['CUET/NEET → BHU counselling → Campus reporting'], cutoff: 'JEE Main 85+ percentile for B.Tech (IT-BHU)' },
    facilities: { hostel: true, library: true, placement: true, labs: true, libraryNote: 'Central Library with 10 lakh+ books; Asia\'s largest university library' },
    contact: { email: 'registrar@bhu.ac.in', phone: '+91-542-230-7204' }
  },
  {
    id: 'tiss', name: 'Tata Institute of Social Sciences (TISS)', city: 'Mumbai', state: 'Maharashtra',
    address: 'V.N. Purav Marg, Deonar, Mumbai 400088',
    type: 'Central', ranking: 15, naacGrade: 'A++',
    courses: ['BA', 'MA', 'M.Phil', 'PhD', 'MSW'],
    streams: ['Arts'],
    avgFees: '₹60K/yr', fees: { tuition: '₹50K–80K/yr (highly subsidised)', hostel: '₹45K/yr' },
    intake: '800+', estd: 1936,
    website: 'https://www.tiss.edu',
    description: 'India\'s top social science and public policy institution; gateway to civil services, development sector, and NGO leadership.',
    color: 'from-teal-700 to-cyan-800',
    tags: ['TISSNET', 'Social Science', 'Top Ranked'],
    admission: { entranceExams: ['TISSNET', 'CUET-PG'], process: ['TISSNET → PI → Final merit list'], cutoff: 'TISSNET 90+ percentile for MSW & MA programs' },
    facilities: { hostel: true, library: true, placement: true, labs: false, placementNote: 'Avg package ₹10L+; UNICEF, World Bank, Government of India recruit' },
    contact: { email: 'registrar@tiss.edu', phone: '+91-22-2552-5252' }
  },
  {
    id: 'lpu', name: 'Lovely Professional University (LPU)', city: 'Phagwara', state: 'Punjab',
    address: 'Phagwara, Punjab 144411',
    type: 'Private', ranking: 35, naacGrade: 'A+',
    courses: ['B.Tech', 'BBA', 'MBBS', 'BCA', 'MBA', 'B.Sc', 'LLB'],
    streams: ['Engineering', 'Management', 'Medical', 'Science', 'Law'],
    avgFees: '₹2.0L/yr', fees: { tuition: '₹1.5L–4.5L/yr', hostel: '₹1.0L/yr' },
    intake: '20,000+', estd: 2005,
    website: 'https://www.lpu.in',
    description: 'India\'s largest private university by enrollment; known for diverse programs, international students, and sports excellence.',
    color: 'from-fuchsia-600 to-purple-800',
    tags: ['LPUNEST', 'Private', 'Multi-stream'],
    admission: { entranceExams: ['LPUNEST', 'JEE Main', 'NEET'], process: ['LPUNEST/board merit → Online counselling → Seat booking → Fee payment'], cutoff: 'LPUNEST merit or JEE Main 75+ percentile' },
    facilities: { hostel: true, library: true, placement: true, labs: true, placementNote: '600+ companies; avg package ₹5L+; Amazon, Infosys, Samsung recruit' },
    contact: { email: 'admissions@lpu.in', phone: '+91-1824-404404' }
  },
  {
    id: 'iit-guwahati', name: 'IIT Guwahati', city: 'Guwahati', state: 'Assam',
    address: 'IIT Guwahati, North Guwahati, Assam 781039',
    type: 'Government', ranking: 9, naacGrade: 'A++',
    courses: ['B.Tech', 'M.Tech', 'MBA', 'PhD'],
    streams: ['Engineering', 'Science', 'Management'],
    avgFees: '₹2.0L/yr', fees: { tuition: '₹2.0L/yr', hostel: '₹80K/yr' },
    intake: '760+', estd: 1994,
    website: 'https://www.iitg.ac.in',
    description: 'NIRF top-10 IIT in Northeast India; known for design department, humanities, and cutting-edge engineering research.',
    color: 'from-emerald-700 to-teal-800',
    tags: ['IIT', 'JEE Advanced', 'Northeast'],
    admission: { entranceExams: ['JEE Advanced', 'GATE', 'CAT'], process: ['JEE Advanced → JoSAA counselling → Seat allotment → Reporting'], cutoff: 'AIR under 5000 for CSE' },
    facilities: { hostel: true, library: true, placement: true, labs: true, placementNote: 'Avg package ₹14L+; strong design and humanities programs' },
    contact: { email: 'registrar@iitg.ac.in', phone: '+91-361-258-2067' }
  },
  {
    id: 'nit-warangal', name: 'NIT Warangal', city: 'Warangal', state: 'Telangana',
    address: 'Kazipet, Warangal, Telangana 506004',
    type: 'Government', ranking: 14, naacGrade: 'A++',
    courses: ['B.Tech', 'M.Tech', 'MBA', 'MCA', 'PhD'],
    streams: ['Engineering', 'Science', 'Management'],
    avgFees: '₹1.5L/yr', fees: { tuition: '₹1.3L–1.8L/yr', hostel: '₹65K/yr' },
    intake: '1,200+', estd: 1959,
    website: 'https://www.nitw.ac.in',
    description: 'India\'s first NIT; top-ranked government technical institute in Telangana with excellent placements.',
    color: 'from-indigo-600 to-blue-800',
    tags: ['NIT', 'JEE Main', 'First NIT'],
    admission: { entranceExams: ['JEE Main'], process: ['JEE Main → JoSAA → CSAB counselling → Seat allotment'], cutoff: 'JEE Main rank under 8000 for CSE (Home state)' },
    facilities: { hostel: true, library: true, placement: true, labs: true, placementNote: 'Avg package ₹12L+; Microsoft, Google, DE Shaw recruit' },
    contact: { email: 'registrar@nitw.ac.in', phone: '+91-870-245-9191' }
  },
  {
    id: 'symbiosis-pune', name: 'Symbiosis International University', city: 'Pune', state: 'Maharashtra',
    address: 'Gram: Lavale, Tal: Mulshi, Pune 412115',
    type: 'Deemed', ranking: 18, naacGrade: 'A+',
    courses: ['BBA', 'MBA', 'LLB', 'B.Tech', 'B.Sc', 'BA', 'MBBS'],
    streams: ['Management', 'Law', 'Engineering', 'Arts', 'Medical'],
    avgFees: '₹4.0L/yr', fees: { tuition: '₹3.0L–8.0L/yr', hostel: '₹1.3L/yr' },
    intake: '12,000+', estd: 2002,
    website: 'https://www.siu.edu.in',
    description: 'Multi-disciplinary international university known for Symbiosis Law School, SIBM MBA, and global student mix.',
    color: 'from-orange-500 to-red-700',
    tags: ['SET', 'Deemed', 'Multi-stream'],
    admission: { entranceExams: ['SET (Symbiosis Entrance Test)', 'CAT/XAT (MBA)', 'CLAT (Law)'], process: ['SET → PI + Writing Ability Test → Final merit → Seat'], cutoff: 'SET 90+ percentile for top programs' },
    facilities: { hostel: true, library: true, placement: true, labs: true, placementNote: 'SIBM avg CTC ₹22L+; L&T, Deloitte, Goldman Sachs recruit' },
    contact: { email: 'admission@siu.edu.in', phone: '+91-20-6116-4200' }
  },
  {
    id: 'iit-hyderabad', name: 'IIT Hyderabad', city: 'Hyderabad', state: 'Telangana',
    address: 'Kandi, Sangareddy, Telangana 502284',
    type: 'Government', ranking: 11, naacGrade: 'A++',
    courses: ['B.Tech', 'M.Tech', 'PhD', 'MS Research'],
    streams: ['Engineering', 'Science'],
    avgFees: '₹2.0L/yr', fees: { tuition: '₹2.0L/yr', hostel: '₹85K/yr' },
    intake: '550+', estd: 2008,
    website: 'https://iith.ac.in',
    description: 'Rapidly rising new-generation IIT; NIRF top-12 with cutting-edge research in AI, Data Science, and Design.',
    color: 'from-blue-600 to-cyan-700',
    tags: ['IIT', 'JEE Advanced', 'AI & Design'],
    admission: { entranceExams: ['JEE Advanced', 'GATE'], process: ['JEE Advanced → JoSAA counselling → Branch preference → Seat'], cutoff: 'AIR under 6000 for CSE' },
    facilities: { hostel: true, library: true, placement: true, labs: true, placementNote: 'Avg package ₹18L+; Samsung, Qualcomm, NVIDIA recruit' },
    contact: { email: 'registrar@iith.ac.in', phone: '+91-40-2301-6057' }
  },
  {
    id: 'bms-bangalore', name: 'BMS College of Engineering', city: 'Bengaluru', state: 'Karnataka',
    address: 'Bull Temple Road, Basavanagudi, Bengaluru 560019',
    type: 'Private', ranking: 45, naacGrade: 'A+',
    courses: ['B.E', 'M.Tech', 'MBA', 'MCA'],
    streams: ['Engineering', 'Management'],
    avgFees: '₹2.0L/yr', fees: { tuition: '₹1.8L–2.5L/yr', hostel: '₹90K/yr' },
    intake: '1,700+', estd: 1946,
    website: 'https://bmsce.ac.in',
    description: 'Bangalore\'s oldest private engineering college; strong alumni network in IT and startup ecosystem.',
    color: 'from-slate-500 to-gray-700',
    tags: ['KCET', 'Private', 'Engineering'],
    admission: { entranceExams: ['KCET', 'COMEDK', 'JEE Main'], process: ['KCET → KEA counselling → Branch selection → Reporting'], cutoff: 'KCET rank under 2000 for CSE' },
    facilities: { hostel: true, library: true, placement: true, labs: true, placementNote: 'Avg package ₹7L+; Infosys, Wipro, SAP recruit' },
    contact: { email: 'principal@bmsce.ac.in', phone: '+91-80-2662-2130' }
  },
  {
    id: 'rvce', name: 'RV College of Engineering', city: 'Bengaluru', state: 'Karnataka',
    address: 'Mysuru Road, RV Vidyanikethan Post, Bengaluru 560059',
    type: 'Private', ranking: 43, naacGrade: 'A++',
    courses: ['B.E', 'M.Tech', 'MBA'],
    streams: ['Engineering', 'Management'],
    avgFees: '₹2.2L/yr', fees: { tuition: '₹2.0L–2.8L/yr', hostel: '₹95K/yr' },
    intake: '2,000+', estd: 1963,
    website: 'https://www.rvce.edu.in',
    description: 'Bangalore\'s top private engineering college by placement; NAAC A++ with strong CS and ECE departments.',
    color: 'from-rose-600 to-red-700',
    tags: ['KCET', 'Private', 'Engineering'],
    admission: { entranceExams: ['KCET', 'COMEDK', 'JEE Main'], process: ['KCET/COMEDK → KEA counselling → Branch choice → Seat lock'], cutoff: 'KCET rank under 500 for CSE' },
    facilities: { hostel: true, library: true, placement: true, labs: true, placementNote: 'Avg package ₹9L+; Google, Cisco, HP recruit' },
    contact: { email: 'principal@rvce.edu.in', phone: '+91-80-6717-8001' }
  },
  {
    id: 'iit-bombay-design', name: 'IDC School of Design (IIT Bombay)', city: 'Mumbai', state: 'Maharashtra',
    address: 'Powai, Mumbai, Maharashtra 400076',
    type: 'Government', ranking: 1, naacGrade: 'A++',
    courses: ['B.Des', 'M.Des', 'PhD'],
    streams: ['Design'],
    avgFees: '₹2.2L/yr', fees: { tuition: '₹2.2L/yr', hostel: '₹1.1L/yr' },
    intake: '50+', estd: 1969,
    website: 'https://www.idc.iitb.ac.in',
    description: 'India\'s most prestigious design school; top-ranked for industrial, visual, and interaction design careers.',
    color: 'from-pink-500 to-fuchsia-700',
    tags: ['UCEED', 'Design', 'IIT'],
    admission: { entranceExams: ['UCEED (B.Des)', 'CEED (M.Des)'], process: ['UCEED → JoSAA counselling → Seat allotment'], cutoff: 'UCEED rank under 500 for B.Des' },
    facilities: { hostel: true, library: true, placement: true, labs: true, placementNote: 'Avg package ₹18L+; Apple, Google, Samsung Design Labs recruit' },
    contact: { email: 'idc@iitb.ac.in', phone: '+91-22-2576-7815' }
  },
  {
    id: 'nift-delhi', name: 'NIFT Delhi', city: 'New Delhi', state: 'Delhi',
    address: 'Near Hauz Khas Bus Terminal, Hauz Khas, New Delhi 110016',
    type: 'Government', ranking: 1, naacGrade: 'A',
    courses: ['B.Des (Fashion Design)', 'B.FTech', 'M.Des', 'MFM'],
    streams: ['Design'],
    avgFees: '₹3.0L/yr', fees: { tuition: '₹2.5L–4.0L/yr', hostel: '₹80K/yr' },
    intake: '500+', estd: 1986,
    website: 'https://www.nift.ac.in/newdelhi',
    description: 'India\'s premier fashion institution; top choice for fashion design, textile, and apparel management careers.',
    color: 'from-fuchsia-600 to-pink-700',
    tags: ['NIFT Entrance', 'Fashion', 'Design'],
    admission: { entranceExams: ['NIFT Entrance Exam'], process: ['NIFT Entrance (Written + CAT + Situation Test) → Merit list → Admission'], cutoff: 'Top 5% of test takers for Fashion Design' },
    facilities: { hostel: true, library: true, placement: true, labs: true, placementNote: 'Avg package ₹8L+; Reliance Brands, Aditya Birla, Arvind recruit' },
    contact: { email: 'director.delhi@nift.ac.in', phone: '+91-11-2656-9139' }
  },
  {
    id: 'iim-calcutta', name: 'IIM Calcutta', city: 'Kolkata', state: 'West Bengal',
    address: 'Diamond Harbour Road, Joka, Kolkata 700104',
    type: 'Government', ranking: 3, naacGrade: 'A++',
    courses: ['PGP (MBA)', 'PGPEX', 'MBAEx', 'PhD'],
    streams: ['Management'],
    avgFees: '₹23L/yr', fees: { tuition: '₹23L (total 2 years)', hostel: 'Included' },
    intake: '460+', estd: 1961,
    website: 'https://www.iimcal.ac.in',
    description: 'Asia\'s first IIM; globally renowned for finance, consulting, and operations management programs.',
    color: 'from-amber-600 to-yellow-700',
    tags: ['CAT', 'MBA', 'Finance'],
    admission: { entranceExams: ['CAT', 'GMAT'], process: ['CAT → Essay + PI → Final selection'], cutoff: 'CAT 99+ percentile; GMAT 700+ for PGPEX' },
    facilities: { hostel: true, library: true, placement: true, labs: true, placementNote: 'Avg CTC ₹32L+; McKinsey, Goldman Sachs, Amazon recruit' },
    contact: { email: 'admissions@iimcal.ac.in', phone: '+91-33-2467-8300' }
  },
  {
    id: 'bits-goa', name: 'BITS Pilani – Goa Campus', city: 'Goa', state: 'Goa',
    address: 'NH-17B, Bypass Road, Zuarinagar, Goa 403726',
    type: 'Deemed', ranking: 18, naacGrade: 'A+',
    courses: ['B.E', 'M.Sc', 'M.E', 'PhD'],
    streams: ['Engineering', 'Science'],
    avgFees: '₹4.5L/yr', fees: { tuition: '₹4.5L/yr', hostel: '₹1.4L/yr' },
    intake: '900+', estd: 2004,
    website: 'https://www.bits-pilani.ac.in/goa',
    description: 'Beautiful coastal campus of BITS Pilani; same curriculum standards with strong placements and scenic environment.',
    color: 'from-teal-500 to-emerald-700',
    tags: ['BITSAT', 'Deemed', 'Engineering'],
    admission: { entranceExams: ['BITSAT'], process: ['BITSAT → Online counselling → Branch preference → Seat lock'], cutoff: 'BITSAT 310+ for CSE' },
    facilities: { hostel: true, library: true, placement: true, labs: true, placementNote: 'Avg CTC ₹18L+; same recruiter network as BITS Pilani' },
    contact: { email: 'admissions@goa.bits-pilani.ac.in', phone: '+91-832-258-0439' }
  },
  {
    id: 'veermata', name: 'Veermata Jijabai Technological Institute (VJTI)', city: 'Mumbai', state: 'Maharashtra',
    address: 'Matunga (E), Mumbai, Maharashtra 400019',
    type: 'Government', ranking: 32, naacGrade: 'A+',
    courses: ['B.Tech', 'M.Tech', 'MCA', 'PhD'],
    streams: ['Engineering'],
    avgFees: '₹85K/yr', fees: { tuition: '₹70K–1.0L/yr', hostel: '₹55K/yr' },
    intake: '1,100+', estd: 1887,
    website: 'https://vjti.ac.in',
    description: 'Mumbai\'s oldest and most prestigious government engineering college; gateway to top IT careers in Maharashtra.',
    color: 'from-violet-700 to-indigo-900',
    tags: ['MHT-CET', 'Government', 'Engineering'],
    admission: { entranceExams: ['MHT-CET', 'JEE Main'], process: ['MHT-CET → CAP counselling → Choice filling → Allotment'], cutoff: 'MHT-CET 99.5+ percentile for CSE' },
    facilities: { hostel: true, library: true, placement: true, labs: true, placementNote: 'Avg package ₹9L+; L&T, Reliance, TCS, Siemens recruit' },
    contact: { email: 'principal@vjti.ac.in', phone: '+91-22-2419-8101' }
  },
];

const PRELOADED_COLLEGES = [...RAW_PRELOADED_COLLEGES].sort((a, b) => {
  if (a.state === 'Karnataka' && b.state !== 'Karnataka') return -1;
  if (a.state !== 'Karnataka' && b.state === 'Karnataka') return 1;
  return 0;
});

// ─── Main Component ───────────────────────────────────────────────────────────
export default function CollegeFinder() {
  const [inputValue, setInputValue] = useState('');
  const [search, setSearch] = useState('');
  const [selectedCollege, setSelectedCollege] = useState<CollegeData | null>(null);

  const [colleges, setColleges] = useState<CollegeData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Pagination
  const COLLEGES_PER_PAGE = 9;
  const [currentPage, setCurrentPage] = useState(1);

  // Pre-loaded colleges pagination
  const [preloadedPage, setPreloadedPage] = useState(1);
  const preloadedTotalPages = Math.ceil(PRELOADED_COLLEGES.length / COLLEGES_PER_PAGE);
  const paginatedPreloaded = PRELOADED_COLLEGES.slice(
    (preloadedPage - 1) * COLLEGES_PER_PAGE,
    preloadedPage * COLLEGES_PER_PAGE
  );

  const handleSearch = () => {
    setSearch(inputValue);
    setCurrentPage(1); // reset to first page on new search
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleSearch();
  };

  React.useEffect(() => {
    // Do not spend a CollegeDB request before the user has searched.
    if (!search.trim()) {
      setColleges([]);
      setError(null);
      return;
    }

    const fetchColleges = async () => {
      setLoading(true);
      setError(null);
      try {
        // CollegeFinder → collegeApi.searchColleges
        //               → localhost:5000/api/colleges/search
        //               → CollegeDB → results[] → College cards
        const results = await searchColleges({ q: search || undefined });
        setColleges(results);
      } catch (err) {
        console.error('Failed to fetch colleges from API', err);
        setColleges([]);
        setError(err instanceof Error ? err.message : 'Unable to load colleges right now.');
      } finally {
        setLoading(false);
      }
    };

    fetchColleges();
  }, [search]);

  const filtered = useMemo(() => colleges, [colleges]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / COLLEGES_PER_PAGE));
  const paginatedColleges = useMemo(() => {
    const start = (currentPage - 1) * COLLEGES_PER_PAGE;
    return filtered.slice(start, start + COLLEGES_PER_PAGE);
  }, [filtered, currentPage, COLLEGES_PER_PAGE]);

  // Show detail view if a college is selected
  if (selectedCollege) {
    return <CollegeDetailView college={selectedCollege} onBack={() => setSelectedCollege(null)} />;
  }

  return (
    <div id="college-finder-page" className="space-y-8 animate-fade-in">
      {/* Hero Header */}
      <div className="bg-gradient-to-br from-violet-700 via-purple-800 to-indigo-900 rounded-3xl p-6 sm:p-10 text-white shadow-2xl relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-4 right-4 w-72 h-72 rounded-full bg-white blur-3xl" />
          <div className="absolute -bottom-10 -left-10 w-64 h-64 rounded-full bg-violet-300 blur-2xl" />
        </div>
        <div className="relative z-10">
          <span className="bg-white/20 backdrop-blur-sm text-violet-100 text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider inline-flex items-center gap-1.5">
            <School className="w-3.5 h-3.5" /> College Discovery Engine
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-3 tracking-tight">Find Your Perfect College</h1>
          <p className="mt-3 text-sm sm:text-base text-violet-100 leading-relaxed max-w-2xl">
            Explore top colleges across India — filter by stream, type, and location. Click any college to see full details including fees, admission, facilities, and contact info.
          </p>
          <div className="mt-6 flex flex-wrap gap-4">
            {[{ label: 'Colleges Listed', value: '50,000+' }, { label: 'Cities Covered', value: '1,800+' }, { label: 'Streams', value: '15+' }].map(stat => (
              <div key={stat.label} className="bg-white/15 backdrop-blur-sm rounded-xl px-4 py-2.5">
                <div className="text-xl font-extrabold">{stat.value}</div>
                <div className="text-xs text-violet-200 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by college name, city, state or course..."
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 font-medium text-slate-900 placeholder:text-slate-400"
            />
          </div>
          <button
            onClick={handleSearch}
            disabled={loading}
            className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm bg-violet-600 hover:bg-violet-700 text-white border border-violet-600 transition-all shadow-sm disabled:opacity-60 disabled:cursor-not-allowed">
            {loading ? (
              <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
              </svg>
            ) : (
              <Search className="w-4 h-4" />
            )}
            {loading ? 'Searching...' : 'Search'}
          </button>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-500">
          {loading ? (
            <span className="text-slate-400 animate-pulse">Fetching colleges...</span>
          ) : search ? (
            <>Showing <span className="text-violet-600 font-bold">{filtered.length}</span> colleges
              {filtered.length > COLLEGES_PER_PAGE && (
                <> &nbsp;&middot;&nbsp; Page <span className="text-violet-600 font-bold">{currentPage}</span> of {totalPages}</>
              )}
            </>
          ) : (
            <>Showing <span className="text-violet-600 font-bold">{PRELOADED_COLLEGES.length}</span> featured colleges &nbsp;&middot;&nbsp; Page <span className="text-violet-600 font-bold">{preloadedPage}</span> of {preloadedTotalPages}</>
          )}
        </p>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white border border-slate-100 rounded-2xl overflow-hidden animate-pulse">
              <div className="h-28 bg-slate-200" />
              <div className="p-5 space-y-3">
                <div className="h-3 bg-slate-200 rounded w-3/4" />
                <div className="h-3 bg-slate-200 rounded w-1/2" />
                <div className="grid grid-cols-3 gap-2 mt-4">
                  <div className="h-12 bg-slate-100 rounded-xl" />
                  <div className="h-12 bg-slate-100 rounded-xl" />
                  <div className="h-12 bg-slate-100 rounded-xl" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : !search ? (
        /* ── Pre-loaded featured colleges ── */
        <div className="space-y-5">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="bg-violet-50 border border-violet-200 p-1.5 rounded-lg">
                <School className="w-4 h-4 text-violet-600" />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-800">Featured Colleges in India</h3>
                <p className="text-xs text-slate-400 font-medium">Curated picks across streams · Search above for specific results</p>
              </div>
            </div>
            <span className="bg-violet-50 border border-violet-200 text-violet-700 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse inline-block" />
              {PRELOADED_COLLEGES.length} Colleges
            </span>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {paginatedPreloaded.map(college => <CollegeCard key={college.id} college={college} onSelect={setSelectedCollege} />)}
          </div>

          {/* Pagination */}
          {preloadedTotalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-2 flex-wrap">
              <button
                onClick={() => setPreloadedPage(p => Math.max(1, p - 1))}
                disabled={preloadedPage <= 1}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-violet-50 hover:border-violet-300 hover:text-violet-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm"
              >
                <ChevronLeft className="w-4 h-4" /> Prev
              </button>

              {Array.from({ length: Math.min(preloadedTotalPages, 7) }, (_, i) => {
                let page: number;
                if (preloadedTotalPages <= 7) { page = i + 1; }
                else if (preloadedPage <= 4) { page = i + 1; }
                else if (preloadedPage >= preloadedTotalPages - 3) { page = preloadedTotalPages - 6 + i; }
                else { page = preloadedPage - 3 + i; }
                return (
                  <button
                    key={page}
                    onClick={() => setPreloadedPage(page)}
                    className={`w-10 h-10 rounded-xl text-sm font-bold transition-all shadow-sm ${
                      page === preloadedPage
                        ? 'bg-violet-600 text-white shadow-violet-200'
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-violet-50 hover:border-violet-300 hover:text-violet-700'
                    }`}
                  >
                    {page}
                  </button>
                );
              })}

              <button
                onClick={() => setPreloadedPage(p => Math.min(preloadedTotalPages, p + 1))}
                disabled={preloadedPage >= preloadedTotalPages}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-violet-50 hover:border-violet-300 hover:text-violet-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>

              <span className="text-xs text-slate-400 font-medium w-full text-center pt-1">
                Showing {(preloadedPage - 1) * COLLEGES_PER_PAGE + 1}–{Math.min(preloadedPage * COLLEGES_PER_PAGE, PRELOADED_COLLEGES.length)} of {PRELOADED_COLLEGES.length} colleges
              </span>
            </div>
          )}
        </div>
      ) : filtered.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {paginatedColleges.map(college => <CollegeCard key={college.id} college={college} onSelect={setSelectedCollege} />)}
          </div>

          {/* Pagination Bar */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4 flex-wrap">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage <= 1}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-violet-50 hover:border-violet-300 hover:text-violet-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm"
              >
                <ChevronLeft className="w-4 h-4" /> Prev
              </button>

              {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                let page: number;
                if (totalPages <= 7) {
                  page = i + 1;
                } else if (currentPage <= 4) {
                  page = i + 1;
                } else if (currentPage >= totalPages - 3) {
                  page = totalPages - 6 + i;
                } else {
                  page = currentPage - 3 + i;
                }
                return (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-10 h-10 rounded-xl text-sm font-bold transition-all shadow-sm ${
                      page === currentPage
                        ? 'bg-violet-600 text-white shadow-violet-200'
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-violet-50 hover:border-violet-300 hover:text-violet-700'
                    }`}
                  >
                    {page}
                  </button>
                );
              })}

              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage >= totalPages}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-violet-50 hover:border-violet-300 hover:text-violet-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>

              <span className="text-xs text-slate-400 font-medium w-full text-center pt-1">
                Showing {(currentPage - 1) * COLLEGES_PER_PAGE + 1}–{Math.min(currentPage * COLLEGES_PER_PAGE, filtered.length)} of {filtered.length} colleges
              </span>
            </div>
          )}
        </>
      ) : (
        <div className="bg-slate-50 rounded-2xl border border-slate-200 border-dashed p-16 text-center space-y-4">
          <School className="w-14 h-14 text-violet-300 mx-auto" />
          <div>
            <h3 className="font-bold text-slate-900 text-lg">
              {error ? 'College search is temporarily unavailable' : search ? 'No colleges matched' : 'Search for colleges'}
            </h3>
            <p className="text-slate-500 mt-1.5 text-sm max-w-sm mx-auto">
              {error
                ? error
                : search
                ? 'Try a different search term.'
                : 'Type a college name, city, or state and press Search.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── College Card ─────────────────────────────────────────────────────────────
function CollegeCard({ college, onSelect }: { college: CollegeData; onSelect: (c: CollegeData) => void }) {
  return (
    <div id={`college-card-${college.id}`}
      className="bg-white border border-slate-100 rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col group">
      {/* Banner */}
      <div className={`bg-gradient-to-r ${college.color} p-5 text-white relative`}>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${college.type === 'Government' ? 'bg-emerald-400/30 text-emerald-100' : college.type === 'Deemed' ? 'bg-violet-400/30 text-violet-100' : 'bg-amber-400/30 text-amber-100'}`}>
                {college.type}
              </span>
              <span className="text-[10px] font-bold bg-white/20 px-2 py-0.5 rounded-full">NAAC {college.naacGrade}</span>
            </div>
            <h3 className="font-extrabold text-lg leading-tight">{college.name}</h3>
            <div className="flex items-center gap-1 mt-1 text-white/80 text-xs font-medium">
              <MapPin className="w-3.5 h-3.5 shrink-0" />{college.city}, {college.state}
            </div>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-2 ml-3 shrink-0">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
        </div>
        <div className="absolute bottom-3 right-4 bg-white/20 text-white text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
          <Star className="w-3 h-3 fill-yellow-300 text-yellow-300" /> Rank #{college.ranking}
        </div>
      </div>

      {/* Body */}
      <div className="p-5 flex flex-col flex-1 space-y-3">
        <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">{college.description}</p>
        <div className="grid grid-cols-3 gap-2">
          <div className="bg-slate-50 rounded-xl p-2.5 text-center">
            <IndianRupee className="w-4 h-4 text-emerald-600 mx-auto mb-1" />
            <div className="text-[10px] font-bold text-slate-800">{college.avgFees}</div>
            <div className="text-[9px] text-slate-500 font-medium">Avg Fees</div>
          </div>
          <div className="bg-slate-50 rounded-xl p-2.5 text-center">
            <Users className="w-4 h-4 text-violet-600 mx-auto mb-1" />
            <div className="text-[10px] font-bold text-slate-800">{college.intake}</div>
            <div className="text-[9px] text-slate-500 font-medium">Intake</div>
          </div>
          <div className="bg-slate-50 rounded-xl p-2.5 text-center">
            <Award className="w-4 h-4 text-amber-600 mx-auto mb-1" />
            <div className="text-[10px] font-bold text-slate-800">{college.estd}</div>
            <div className="text-[9px] text-slate-500 font-medium">Estd.</div>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {college.tags.map(tag => (
            <span key={tag} className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full uppercase tracking-wider">#{tag}</span>
          ))}
        </div>
        <div className="pt-1 flex gap-2 mt-auto">
          <button onClick={() => onSelect(college)}
            className={`flex-1 flex items-center justify-center gap-2 bg-gradient-to-r ${college.color} text-white font-bold text-sm py-2.5 rounded-xl transition-all hover:opacity-90 shadow-sm group-hover:shadow-md`}>
            View Full Details <ArrowRight className="w-4 h-4" />
          </button>
          <a href={college.website} target="_blank" rel="noopener noreferrer"
            className="p-2.5 bg-slate-50 border border-slate-200 text-slate-500 hover:text-violet-600 hover:border-violet-200 rounded-xl transition-colors">
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
