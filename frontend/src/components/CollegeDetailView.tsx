import React, { useState } from 'react';
import {
  ArrowLeft, Building2, MapPin, BookOpen, FileText, IndianRupee,
  Wifi, Phone, Mail, Globe, Award, Clock, Users, Microscope,
  Library, Home, CheckCircle, ChevronRight, ExternalLink, GraduationCap
} from 'lucide-react';
import { CollegeData } from './CollegeFinder';

interface CollegeDetailViewProps {
  college: CollegeData;
  onBack: () => void;
}

type TabId = 'basic' | 'courses' | 'admission' | 'fees' | 'facilities' | 'contact';

const TABS: { id: TabId; label: string; icon: React.ElementType }[] = [
  { id: 'basic',      label: 'Basic Info',  icon: Building2 },
  { id: 'courses',    label: 'Courses',     icon: BookOpen },
  { id: 'admission',  label: 'Admission',   icon: FileText },
  { id: 'fees',       label: 'Fees',        icon: IndianRupee },
  { id: 'facilities', label: 'Facilities',  icon: Wifi },
  { id: 'contact',    label: 'Contact',     icon: Phone },
];

export default function CollegeDetailView({ college, onBack }: CollegeDetailViewProps) {
  const [activeTab, setActiveTab] = useState<TabId>('basic');

  return (
    <div id={`college-detail-${college.id}`} className="space-y-6 animate-fade-in">

      {/* Back Button */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-violet-700 transition-colors group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        Back to College Finder
      </button>

      {/* Hero Banner */}
      <div className={`bg-gradient-to-br ${college.color} rounded-3xl p-6 sm:p-10 text-white relative overflow-hidden shadow-2xl`}>
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-72 h-72 rounded-full bg-white blur-3xl" />
        </div>
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-white/20 backdrop-blur-sm text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                {college.type}
              </span>
              {college.naacGrade && (
                <span className="bg-white/20 backdrop-blur-sm text-xs font-bold px-3 py-1 rounded-full">
                  NAAC {college.naacGrade}
                </span>
              )}
              <span className="bg-yellow-400/30 text-yellow-100 text-xs font-bold px-3 py-1 rounded-full">
                🏆 National Rank #{college.ranking}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">{college.name}</h1>
            <div className="flex items-center gap-1.5 text-white/80 text-sm font-medium">
              <MapPin className="w-4 h-4 shrink-0" />
              {college.address || `${college.city}, ${college.state}`}
            </div>
          </div>
          <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-4 text-center shrink-0">
            <GraduationCap className="w-12 h-12 text-white mx-auto mb-1" />
            <div className="text-xs font-bold text-white/80">Est. {college.estd}</div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <div className="flex border-b border-slate-100 min-w-max">
            {TABS.map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`college-tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-5 py-4 text-sm font-semibold whitespace-nowrap border-b-2 transition-all ${
                    isActive
                      ? 'border-violet-600 text-violet-700 bg-violet-50/50'
                      : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-violet-600' : 'text-slate-400'}`} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {activeTab === 'basic' && <BasicTab college={college} />}
          {activeTab === 'courses' && <CoursesTab college={college} />}
          {activeTab === 'admission' && <AdmissionTab college={college} />}
          {activeTab === 'fees' && <FeesTab college={college} />}
          {activeTab === 'facilities' && <FacilitiesTab college={college} />}
          {activeTab === 'contact' && <ContactTab college={college} />}
        </div>
      </div>
    </div>
  );
}

// ─── Basic Info Tab ──────────────────────────────────────────────────────────
function BasicTab({ college }: { college: CollegeData }) {
  return (
    <div className="space-y-6">
      <SectionTitle icon={Building2} title="Basic Information" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <InfoRow label="College Name" value={college.name} />
        <InfoRow label="State" value={college.state} />
        <InfoRow label="City" value={college.city} />
        <InfoRow label="Address" value={college.address || `${college.city}, ${college.state}`} />
        <InfoRow label="College Type" value={college.type} badge badgeColor={college.type === 'Government' ? 'emerald' : college.type === 'Deemed' ? 'violet' : 'amber'} />
        <InfoRow label="Established" value={String(college.estd)} />
        <InfoRow label="NAAC Grade" value={college.naacGrade || 'N/A'} badge badgeColor="blue" />
        <InfoRow label="National Ranking" value={`#${college.ranking}`} badge badgeColor="orange" />
      </div>
      <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">About</h4>
        <p className="text-sm text-slate-700 leading-relaxed">{college.description}</p>
      </div>
      <div>
        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Streams Offered</h4>
        <div className="flex flex-wrap gap-2">
          {college.streams.map(s => (
            <span key={s} className="bg-violet-50 text-violet-700 text-xs font-semibold px-3 py-1 rounded-full border border-violet-100">{s}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Courses Tab ─────────────────────────────────────────────────────────────
function CoursesTab({ college }: { college: CollegeData }) {
  return (
    <div className="space-y-6">
      <SectionTitle icon={BookOpen} title="Courses Offered" />
      <div className="space-y-4">
        {(college.courseDetails || college.courses.map(c => ({
          degree: c, branch: 'Various Specializations', duration: '3–4 years', eligibility: '10+2 / Equivalent'
        }))).map((course, idx) => (
          <div key={idx} className="bg-slate-50 border border-slate-100 rounded-xl p-4 hover:border-violet-200 transition-colors">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-slate-900 text-sm">{course.degree}</span>
                  {course.branch && course.branch !== 'Various Specializations' && (
                    <span className="text-xs font-medium text-violet-600 bg-violet-50 px-2 py-0.5 rounded-full border border-violet-100">
                      {course.branch}
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-500 font-medium flex flex-wrap items-center gap-3">
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {course.duration}</span>
                  <ChevronRight className="w-3 h-3 text-slate-300" />
                  <span className="flex items-center gap-1"><CheckCircle className="w-3.5 h-3.5 text-emerald-500" /> {course.eligibility}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Admission Tab ───────────────────────────────────────────────────────────
function AdmissionTab({ college }: { college: CollegeData }) {
  const adm = college.admission;
  return (
    <div className="space-y-6">
      <SectionTitle icon={FileText} title="Admission Details" />
      <div className="space-y-4">
        <div className="bg-slate-50 border border-slate-100 rounded-xl p-5 space-y-3">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Entrance Exams Accepted</h4>
          <div className="flex flex-wrap gap-2">
            {(adm?.entranceExams || college.tags).map(exam => (
              <span key={exam} className="bg-indigo-50 text-indigo-700 text-xs font-bold px-3 py-1.5 rounded-lg border border-indigo-100 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5" /> {exam}
              </span>
            ))}
          </div>
        </div>
        <div className="bg-slate-50 border border-slate-100 rounded-xl p-5 space-y-3">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Admission Process</h4>
          <ol className="space-y-2">
            {(adm?.process || [
              'Clear the required entrance exam (JEE/NEET/CAT etc.)',
              'Apply on official college portal after results',
              'Appear for counselling / merit-based selection',
              'Document verification & fee payment',
              'Confirm admission and collect ID',
            ]).map((step, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-slate-700">
                <span className="bg-violet-600 text-white text-[10px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
                {step}
              </li>
            ))}
          </ol>
        </div>
        {adm?.cutoff && (
          <div className="bg-amber-50 border border-amber-100 rounded-xl p-5 space-y-3">
            <h4 className="text-xs font-bold text-amber-600 uppercase tracking-widest">Cutoff (Approx.)</h4>
            <p className="text-sm text-amber-800 font-medium">{adm.cutoff}</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Fees Tab ────────────────────────────────────────────────────────────────
function FeesTab({ college }: { college: CollegeData }) {
  const fees = college.fees || { tuition: college.avgFees, hostel: 'Contact college for details' };
  return (
    <div className="space-y-6">
      <SectionTitle icon={IndianRupee} title="Fee Structure" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-6 text-center space-y-2">
          <IndianRupee className="w-8 h-8 text-emerald-600 mx-auto" />
          <div className="text-2xl font-extrabold text-emerald-700">{fees.tuition}</div>
          <div className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Tuition Fee (Per Year)</div>
          <p className="text-xs text-emerald-700/70 font-medium">Academic / Programme fee</p>
        </div>
        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6 text-center space-y-2">
          <Home className="w-8 h-8 text-blue-600 mx-auto" />
          <div className="text-2xl font-extrabold text-blue-700">{fees.hostel}</div>
          <div className="text-xs font-bold text-blue-600 uppercase tracking-wider">Hostel Fee (Per Year)</div>
          <p className="text-xs text-blue-700/70 font-medium">Including food & accommodation</p>
        </div>
      </div>
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
        <p className="text-xs text-amber-700 font-medium flex items-start gap-2">
          <span className="shrink-0">⚠️</span>
          Fees mentioned are approximate and may vary by course, category, and academic year. Always verify with the official college website before applying.
        </p>
      </div>
    </div>
  );
}

// ─── Facilities Tab ──────────────────────────────────────────────────────────
function FacilitiesTab({ college }: { college: CollegeData }) {
  const facs = college.facilities || {
    hostel: true, library: true, placement: true, labs: true
  };
  const facilityList = [
    { key: 'hostel',    icon: Home,        label: 'Hostel',         desc: facs.hostelNote || 'Separate boys & girls hostels available on campus' },
    { key: 'library',   icon: Library,     label: 'Library',        desc: facs.libraryNote || 'Central library with digital and physical resources' },
    { key: 'placement', icon: Users,       label: 'Placement Cell', desc: facs.placementNote || 'Dedicated placement cell with industry connections' },
    { key: 'labs',      icon: Microscope,  label: 'Labs',           desc: facs.labsNote || 'State-of-the-art research and practical labs' },
  ];
  return (
    <div className="space-y-6">
      <SectionTitle icon={Wifi} title="Campus Facilities" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {facilityList.map(fac => {
          const Icon = fac.icon;
          const available = facs[fac.key as keyof typeof facs] !== false;
          return (
            <div key={fac.key} className={`rounded-xl p-5 border flex gap-4 ${available ? 'bg-slate-50 border-slate-100' : 'bg-red-50 border-red-100 opacity-60'}`}>
              <div className={`p-2.5 rounded-xl shrink-0 ${available ? 'bg-violet-100' : 'bg-red-100'}`}>
                <Icon className={`w-5 h-5 ${available ? 'text-violet-600' : 'text-red-500'}`} />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-bold text-slate-900 text-sm">{fac.label}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${available ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'}`}>
                    {available ? 'Available' : 'Not Available'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">{fac.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Contact Tab ─────────────────────────────────────────────────────────────
function ContactTab({ college }: { college: CollegeData }) {
  return (
    <div className="space-y-6">
      <SectionTitle icon={Phone} title="Contact Information" />
      <div className="space-y-3">
        {college.website && (
          <a href={college.website} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-4 bg-violet-50 border border-violet-100 rounded-xl p-4 hover:bg-violet-100 transition-colors group">
            <div className="bg-violet-100 p-2.5 rounded-xl group-hover:bg-violet-200 transition-colors">
              <Globe className="w-5 h-5 text-violet-600" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-violet-500 uppercase tracking-wider mb-0.5">Official Website</div>
              <div className="text-sm font-semibold text-violet-700 truncate">{college.website}</div>
            </div>
            <ExternalLink className="w-4 h-4 text-violet-400 shrink-0" />
          </a>
        )}
        {college.contact?.email && (
          <a href={`mailto:${college.contact.email}`}
            className="flex items-center gap-4 bg-blue-50 border border-blue-100 rounded-xl p-4 hover:bg-blue-100 transition-colors group">
            <div className="bg-blue-100 p-2.5 rounded-xl group-hover:bg-blue-200 transition-colors">
              <Mail className="w-5 h-5 text-blue-600" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-blue-500 uppercase tracking-wider mb-0.5">Email</div>
              <div className="text-sm font-semibold text-blue-700 truncate">{college.contact.email}</div>
            </div>
          </a>
        )}
        {college.contact?.phone && (
          <a href={`tel:${college.contact.phone}`}
            className="flex items-center gap-4 bg-emerald-50 border border-emerald-100 rounded-xl p-4 hover:bg-emerald-100 transition-colors group">
            <div className="bg-emerald-100 p-2.5 rounded-xl group-hover:bg-emerald-200 transition-colors">
              <Phone className="w-5 h-5 text-emerald-600" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-emerald-500 uppercase tracking-wider mb-0.5">Phone</div>
              <div className="text-sm font-semibold text-emerald-700">{college.contact.phone}</div>
            </div>
          </a>
        )}
        {!college.contact?.email && !college.contact?.phone && (
          <div className="text-center py-8 text-slate-400 text-sm">
            <Phone className="w-10 h-10 mx-auto mb-2 opacity-30" />
            Contact details not available. Please visit the official website.
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function SectionTitle({ icon: Icon, title }: { icon: React.ElementType; title: string }) {
  return (
    <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
      <div className="bg-violet-100 p-2 rounded-lg">
        <Icon className="w-5 h-5 text-violet-600" />
      </div>
      <h2 className="text-lg font-extrabold text-slate-900">{title}</h2>
    </div>
  );
}

function InfoRow({ label, value, badge, badgeColor }: { label: string; value: string; badge?: boolean; badgeColor?: string }) {
  const colorMap: Record<string, string> = {
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    violet: 'bg-violet-50 text-violet-700 border-violet-100',
    amber: 'bg-amber-50 text-amber-700 border-amber-100',
    blue: 'bg-blue-50 text-blue-700 border-blue-100',
    orange: 'bg-orange-50 text-orange-700 border-orange-100',
  };
  return (
    <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{label}</div>
      {badge ? (
        <span className={`text-sm font-bold px-3 py-1 rounded-full border ${colorMap[badgeColor || 'violet']}`}>{value}</span>
      ) : (
        <div className="text-sm font-semibold text-slate-800">{value}</div>
      )}
    </div>
  );
}
