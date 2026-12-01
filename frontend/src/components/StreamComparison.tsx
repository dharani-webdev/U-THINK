import React, { useState, useMemo } from 'react';
import { StreamType, CourseDetail } from '../types';
import { STREAMS_DATA } from '../data';
import { STREAM_COMPARISON_DATA, StreamComparisonItem } from '../data/streamComparisonData';
import {
  Scale, ArrowLeftRight, CheckCircle2, XCircle, Sparkles, GraduationCap,
  Briefcase, Clock, Coins, ShieldCheck, ChevronRight, BookOpen, Layers,
  Compass, ArrowRight, Check, Award, Zap, HelpCircle, Filter, Plus, Trash2,
  RefreshCw, FileText, CheckCheck
} from 'lucide-react';

interface StreamComparisonProps {
  onSelectStream: (streamId: StreamType) => void;
  onBackToOverview: () => void;
}

interface ComparisonSlot {
  streamId: StreamType;
  selectedCourseName: string;
}

export const StreamComparison: React.FC<StreamComparisonProps> = ({
  onSelectStream,
  onBackToOverview
}) => {
  // Active comparison slots - limited to up to 3 at a time
  const [slots, setSlots] = useState<ComparisonSlot[]>([
    {
      streamId: '12th_intermediate',
      selectedCourseName: 'PCMC (Physics, Chemistry, Maths, Computer Science)'
    },
    {
      streamId: 'diploma',
      selectedCourseName: 'Diploma in Computer Science & Engineering'
    },
    {
      streamId: 'iti',
      selectedCourseName: 'Computer Operator & Programming Assistant (COPA)'
    }
  ]);

  // Dimension filter for unified comparison
  const [matrixFilter, setMatrixFilter] = useState<'all' | 'courses' | 'career' | 'academics' | 'education' | 'proscons'>('all');

  // Merge live website STREAMS_DATA with comparison analytics
  const mergedStreamData = useMemo(() => {
    return STREAM_COMPARISON_DATA.map((item) => {
      const liveStream = STREAMS_DATA.find((s) => s.id === item.id);
      return {
        ...item,
        title: liveStream ? liveStream.title : item.title,
        duration: liveStream ? liveStream.durationRange : item.duration,
        shortDesc: liveStream ? liveStream.shortDesc : item.tagline,
        fullDesc: liveStream ? liveStream.fullDesc : '',
        livePros: liveStream?.pros || item.pros,
        liveCons: liveStream?.cons || item.cons,
        totalCoursesCount: liveStream?.courses.length || 0,
        coursesList: liveStream?.courses || []
      };
    });
  }, []);

  // Update stream for a slot
  const handleSlotStreamChange = (slotIndex: number, newStreamId: StreamType) => {
    const liveStream = STREAMS_DATA.find((s) => s.id === newStreamId);
    const firstCourseName = liveStream?.courses[0]?.name || '';
    
    setSlots((prev) => {
      const updated = [...prev];
      updated[slotIndex] = {
        streamId: newStreamId,
        selectedCourseName: firstCourseName
      };
      return updated;
    });
  };

  // Update specific course for a slot
  const handleSlotCourseChange = (slotIndex: number, newCourseName: string) => {
    setSlots((prev) => {
      const updated = [...prev];
      updated[slotIndex] = {
        ...updated[slotIndex],
        selectedCourseName: newCourseName
      };
      return updated;
    });
  };

  // Add new comparison slot (Max 3)
  const handleAddSlot = () => {
    if (slots.length >= 3) return;
    // Find a stream not yet in slots, or default to next stream
    const unusedStream = STREAMS_DATA.find((s) => !slots.some((slot) => slot.streamId === s.id)) || STREAMS_DATA[0];
    setSlots((prev) => [
      ...prev,
      {
        streamId: unusedStream.id as StreamType,
        selectedCourseName: unusedStream.courses[0]?.name || ''
      }
    ]);
  };

  // Remove comparison slot
  const handleRemoveSlot = (slotIndex: number) => {
    if (slots.length <= 1) return;
    setSlots((prev) => prev.filter((_, i) => i !== slotIndex));
  };

  // Quick Preset Handlers (Strictly 3 at a time)
  const applyPreset = (presetSlots: ComparisonSlot[]) => {
    setSlots(presetSlots.slice(0, 3));
  };

  const handleAskAICounselor = (title1: string, title2?: string) => {
    const prompt = title2 
      ? `Compare ${title1} vs ${title2} after 10th grade based on course syllabus, difficulty, starting salary, career scope, and higher education paths.`
      : `Provide detailed pros, cons, subjects, and career roadmap for ${title1} after 10th standard.`;
    
    window.dispatchEvent(new CustomEvent('open-counselor-with-context', {
      detail: { course: prompt }
    }));
  };

  const renderStarRating = (score: number, max: number = 5) => {
    return (
      <div className="flex items-center gap-1">
        {Array.from({ length: max }).map((_, i) => (
          <div
            key={i}
            className={`w-3.5 h-3.5 rounded-xs flex items-center justify-center text-[10px] font-black ${
              i < score ? 'bg-amber-400 text-slate-900 shadow-3xs' : 'bg-slate-200 text-slate-400'
            }`}
          >
            ★
          </div>
        ))}
        <span className="text-[11px] font-extrabold text-slate-700 ml-1 font-mono">
          {score}/{max}
        </span>
      </div>
    );
  };

  return (
    <div id="stream-comparison-section" className="space-y-6 animate-fade-in font-sans pb-12 text-left">
      {/* Top Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-blue-950 rounded-3xl p-6 sm:p-10 text-white shadow-xl relative overflow-hidden border border-slate-800">
        <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
          <Scale className="w-64 h-64 -mr-16 -mt-16 text-indigo-400" />
        </div>
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="bg-blue-500/20 text-blue-200 border border-blue-400/30 text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
              3-Way Decision Matrix
            </span>
            <span className="bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
              Compare 3 Options at a Time
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white flex items-center gap-3">
            <Scale className="w-8 h-8 sm:w-10 sm:h-10 text-blue-400 shrink-0" />
            3-Way Stream & Course Comparison
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl font-medium">
            Select up to <strong>3 streams and specific courses</strong> to compare them side-by-side with maximum clarity across syllabus, duration, starting salary, practical workload, and higher degree scope.
          </p>
        </div>
      </div>

      {/* SELECT OPTIONS & PRESETS CONTROL PANEL */}
      <div className="bg-white/95 backdrop-blur-md rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-md space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <Filter className="w-4 h-4 text-blue-600" />
                Select 3 Pathways & Courses to Compare
              </h3>
              <span className="bg-blue-100 text-blue-800 text-[10px] font-black px-2 py-0.5 rounded-full">
                {slots.length} / 3 Selected
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Customize the 3 slots below by picking any Stream and Specific Course from the website:
            </p>
          </div>

          <button
            onClick={onBackToOverview}
            className="text-xs font-bold text-slate-500 hover:text-blue-600 px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-colors flex items-center gap-1 cursor-pointer shrink-0"
          >
            <span>← Back to Overview</span>
          </button>
        </div>

        {/* Quick Comparison Presets (3-Way) */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-50 p-3 rounded-2xl border border-slate-200/60">
          <span className="text-[10px] font-black uppercase text-slate-400 mr-1 font-mono">Popular 3-Way Combos:</span>
          
          <button
            onClick={() => applyPreset([
              { streamId: '12th_intermediate', selectedCourseName: 'PCMC (Physics, Chemistry, Maths, Computer Science)' },
              { streamId: 'diploma', selectedCourseName: 'Diploma in Computer Science & Engineering' },
              { streamId: 'iti', selectedCourseName: 'Computer Operator & Programming Assistant (COPA)' }
            ])}
            className="bg-white hover:bg-blue-50 text-blue-700 border border-slate-200 hover:border-blue-300 text-[10px] font-extrabold px-2.5 py-1.5 rounded-xl transition-all cursor-pointer shadow-3xs flex items-center gap-1"
          >
            💻 Tech: 12th PCMC vs Diploma CSE vs ITI COPA
          </button>

          <button
            onClick={() => applyPreset([
              { streamId: '12th_intermediate', selectedCourseName: 'PCMB (Physics, Chemistry, Maths, Biology)' },
              { streamId: 'paramedical', selectedCourseName: 'Diploma in Medical Laboratory Technology (DMLT)' },
              { streamId: '12th_intermediate', selectedCourseName: 'PCB (Physics, Chemistry, Biology)' }
            ])}
            className="bg-white hover:bg-blue-50 text-blue-700 border border-slate-200 hover:border-blue-300 text-[10px] font-extrabold px-2.5 py-1.5 rounded-xl transition-all cursor-pointer shadow-3xs flex items-center gap-1"
          >
            🏥 Healthcare: 12th PCMB vs Paramedical DMLT vs PCB
          </button>

          <button
            onClick={() => applyPreset([
              { streamId: '12th_intermediate', selectedCourseName: 'PCM (Physics, Chemistry, Maths)' },
              { streamId: 'diploma', selectedCourseName: 'Diploma in Mechanical Engineering' },
              { streamId: 'iti', selectedCourseName: 'Electrician' }
            ])}
            className="bg-white hover:bg-blue-50 text-blue-700 border border-slate-200 hover:border-blue-300 text-[10px] font-extrabold px-2.5 py-1.5 rounded-xl transition-all cursor-pointer shadow-3xs flex items-center gap-1"
          >
            ⚙️ Engineering: 12th PCM vs Diploma Mech vs ITI Electrician
          </button>

          <button
            onClick={() => applyPreset([
              { streamId: '12th_intermediate', selectedCourseName: 'CEBA (Computer Science, Economics, Business Studies, Accountancy)' },
              { streamId: 'vocational', selectedCourseName: 'Commercial Accounting & Tally' },
              { streamId: '12th_intermediate', selectedCourseName: 'SEBA (Statistics, Economics, Business Studies, Accountancy)' }
            ])}
            className="bg-white hover:bg-blue-50 text-blue-700 border border-slate-200 hover:border-blue-300 text-[10px] font-extrabold px-2.5 py-1.5 rounded-xl transition-all cursor-pointer shadow-3xs flex items-center gap-1"
          >
            📊 Business: 12th CEBA vs Vocational vs 12th SEBA
          </button>
        </div>

        {/* 3 DYNAMIC COMPARISON SLOTS (SELECT OPTION CONTROLS) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
          {slots.map((slot, idx) => {
            const streamInfo = STREAMS_DATA.find((s) => s.id === slot.streamId);
            const currentCourse = streamInfo?.courses.find((c) => c.name === slot.selectedCourseName) || streamInfo?.courses[0];

            return (
              <div
                key={idx}
                className="bg-slate-50/80 hover:bg-slate-50 p-4 sm:p-5 rounded-2xl border-2 border-blue-500/40 shadow-xs space-y-3.5 relative group transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="bg-blue-600 text-white text-[10px] font-black px-2.5 py-0.5 rounded-md uppercase font-mono shadow-3xs">
                    Comparison Option #{idx + 1}
                  </span>
                  {slots.length > 2 && (
                    <button
                      onClick={() => handleRemoveSlot(idx)}
                      className="text-slate-300 hover:text-rose-600 p-1 rounded-md transition-colors cursor-pointer"
                      title="Remove this slot"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Select Option 1: Stream / Pathway */}
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-slate-500 block">
                    1. Select Stream / Pathway:
                  </label>
                  <select
                    id={`select-stream-${idx}`}
                    value={slot.streamId}
                    onChange={(e) => handleSlotStreamChange(idx, e.target.value as StreamType)}
                    className="w-full bg-white border border-slate-200 text-xs font-bold text-slate-900 p-2.5 rounded-xl cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-3xs"
                  >
                    {STREAMS_DATA.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title} ({s.durationRange})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Select Option 2: Specific Course within this Stream */}
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-slate-500 block">
                    2. Select Specific Course Combination:
                  </label>
                  <select
                    id={`select-course-${idx}`}
                    value={slot.selectedCourseName}
                    onChange={(e) => handleSlotCourseChange(idx, e.target.value)}
                    className="w-full bg-white border border-slate-200 text-xs font-bold text-blue-900 p-2.5 rounded-xl cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-3xs"
                  >
                    {streamInfo?.courses.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-500 font-semibold">
                  <span className="text-slate-600">{streamInfo?.courses.length} courses in stream</span>
                  <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/60">
                    {currentCourse?.duration || streamInfo?.durationRange}
                  </span>
                </div>
              </div>
            );
          })}

          {/* Add Column Slot Button if less than 3 */}
          {slots.length < 3 && (
            <button
              onClick={handleAddSlot}
              className="h-full min-h-[160px] bg-white hover:bg-blue-50/50 border-2 border-dashed border-slate-300 hover:border-blue-400 rounded-2xl p-4 flex flex-col items-center justify-center gap-1.5 text-slate-500 hover:text-blue-700 transition-all cursor-pointer shadow-3xs"
            >
              <Plus className="w-6 h-6" />
              <span className="text-xs font-bold">+ Add Option #{slots.length + 1} (Max 3)</span>
            </button>
          )}
        </div>

        {/* Matrix Dimension Filter Bar */}
        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
            <Filter className="w-3.5 h-3.5 text-blue-600" />
            <span>Filter View Sections:</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'all', label: 'All Combined Info' },
              { id: 'courses', label: '🎯 Specific Course Details' },
              { id: 'career', label: '💼 Career, Salary & Jobs' },
              { id: 'academics', label: '📚 Learning & Workload' },
              { id: 'education', label: '🎓 Degrees & Exams' },
              { id: 'proscons', label: '⚖️ Pros & Cons' }
            ].map((filter) => (
              <button
                key={filter.id}
                onClick={() => setMatrixFilter(filter.id as any)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  matrixFilter === filter.id
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/70'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* UNIFIED SIDE-BY-SIDE COMBINED COMPARISON MATRIX */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80">
                <th className="p-4 sm:p-5 text-xs font-black uppercase text-slate-500 tracking-wider w-[220px] sticky left-0 bg-slate-50/95 backdrop-blur-xs z-10 border-r border-slate-200/70 shadow-2xs">
                  Combined Comparison Metric
                </th>
                {slots.map((slot, idx) => {
                  const streamData = mergedStreamData.find((s) => s.id === slot.streamId);
                  const streamInfo = STREAMS_DATA.find((s) => s.id === slot.streamId);
                  const currentCourse = streamInfo?.courses.find((c) => c.name === slot.selectedCourseName) || streamInfo?.courses[0];

                  if (!streamData) return null;

                  return (
                    <th key={idx} className="p-4 sm:p-5 min-w-[260px] max-w-[320px] border-r border-slate-200/50 last:border-r-0 align-top space-y-3">
                      <div className="space-y-2">
                        <span className={`inline-block text-[9px] font-black px-2.5 py-0.5 rounded-md uppercase tracking-wider border ${streamData.accentColor.badge}`}>
                          {streamData.badge}
                        </span>
                        
                        <h3 className="text-sm font-black text-slate-900 leading-tight">
                          {streamData.title}
                        </h3>

                        {/* Selected Course Badge */}
                        <div className="bg-blue-50/90 border border-blue-200/80 p-2.5 rounded-xl space-y-1">
                          <span className="text-[9px] font-black uppercase tracking-wider text-blue-600 block">
                            Selected Course Combination:
                          </span>
                          <p className="text-xs font-extrabold text-blue-950 leading-tight">
                            {currentCourse?.name}
                          </p>
                          <span className="text-[10px] text-slate-500 font-semibold block pt-0.5">
                            Duration: {currentCourse?.duration || streamData.duration}
                          </span>
                        </div>

                        <div className="pt-1">
                          <button
                            onClick={() => onSelectStream(streamData.id)}
                            className="w-full bg-slate-900 hover:bg-blue-600 text-white text-[11px] font-extrabold py-2 px-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1 shadow-xs active:scale-95"
                          >
                            <span>Explore Full Pathway</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">

              {/* ========================================================= */}
              {/* SECTION: SPECIFIC COURSE COMBINATION DETAILS */}
              {/* ========================================================= */}
              {(matrixFilter === 'all' || matrixFilter === 'courses') && (
                <>
                  <tr className="bg-blue-50/40">
                    <td colSpan={slots.length + 1} className="p-3 px-5 text-xs font-black uppercase tracking-wider text-blue-900 border-y border-blue-100 flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-blue-600" />
                      Specific Course Combination Details (Live Website Data)
                    </td>
                  </tr>

                  {/* Course Eligibility Criteria */}
                  <tr className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-4 font-extrabold text-slate-800 sticky left-0 bg-white z-10 border-r border-slate-200/70">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-blue-600" />
                        <span>Course Eligibility</span>
                      </div>
                    </td>
                    {slots.map((slot, idx) => {
                      const streamInfo = STREAMS_DATA.find((s) => s.id === slot.streamId);
                      const currentCourse = streamInfo?.courses.find((c) => c.name === slot.selectedCourseName) || streamInfo?.courses[0];
                      return (
                        <td key={idx} className="p-4 border-r border-slate-100 last:border-r-0 text-slate-700 leading-relaxed font-medium">
                          <span className="bg-slate-100 text-slate-800 text-[11px] font-semibold px-2.5 py-1.5 rounded-xl block">
                            {currentCourse?.eligibility || 'Class 10th standard pass.'}
                          </span>
                        </td>
                      );
                    })}
                  </tr>

                  {/* Core Subjects / Focus Branches */}
                  <tr className="hover:bg-slate-50/50 transition-colors bg-slate-50/30">
                    <td className="p-4 font-extrabold text-slate-800 sticky left-0 bg-slate-50 z-10 border-r border-slate-200/70">
                      <div className="flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-indigo-600" />
                        <span>Core Subjects / Branches</span>
                      </div>
                    </td>
                    {slots.map((slot, idx) => {
                      const streamInfo = STREAMS_DATA.find((s) => s.id === slot.streamId);
                      const currentCourse = streamInfo?.courses.find((c) => c.name === slot.selectedCourseName) || streamInfo?.courses[0];
                      return (
                        <td key={idx} className="p-4 border-r border-slate-100 last:border-r-0">
                          {currentCourse?.branches && currentCourse.branches.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {currentCourse.branches.map((b, i) => (
                                <span key={i} className="bg-white border border-slate-200 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded-md shadow-3xs">
                                  {b}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-slate-400 font-medium">Standard stream curriculum</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>

                  {/* Direct Degree & Career Prospects */}
                  <tr className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-4 font-extrabold text-slate-800 sticky left-0 bg-white z-10 border-r border-slate-200/70">
                      <div className="flex items-center gap-2">
                        <GraduationCap className="w-4 h-4 text-emerald-600" />
                        <span>Direct Prospects & Next Degrees</span>
                      </div>
                    </td>
                    {slots.map((slot, idx) => {
                      const streamInfo = STREAMS_DATA.find((s) => s.id === slot.streamId);
                      const currentCourse = streamInfo?.courses.find((c) => c.name === slot.selectedCourseName) || streamInfo?.courses[0];
                      return (
                        <td key={idx} className="p-4 border-r border-slate-100 last:border-r-0">
                          {currentCourse?.careerProspects && currentCourse.careerProspects.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {currentCourse.careerProspects.map((cp, i) => (
                                <span key={i} className="bg-emerald-50 text-emerald-800 border border-emerald-100 text-[10px] font-extrabold px-2 py-0.5 rounded-md">
                                  🎓 {cp}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-slate-400">Direct technical entry</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>

                  {/* Course Description */}
                  <tr className="hover:bg-slate-50/50 transition-colors bg-slate-50/30">
                    <td className="p-4 font-extrabold text-slate-800 sticky left-0 bg-slate-50 z-10 border-r border-slate-200/70">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-amber-500" />
                        <span>Course Description & Focus</span>
                      </div>
                    </td>
                    {slots.map((slot, idx) => {
                      const streamInfo = STREAMS_DATA.find((s) => s.id === slot.streamId);
                      const currentCourse = streamInfo?.courses.find((c) => c.name === slot.selectedCourseName) || streamInfo?.courses[0];
                      return (
                        <td key={idx} className="p-4 border-r border-slate-100 last:border-r-0 text-slate-600 leading-relaxed font-medium">
                          {currentCourse?.description || streamInfo?.shortDesc}
                        </td>
                      );
                    })}
                  </tr>
                </>
              )}

              {/* ========================================================= */}
              {/* SECTION: PATHWAY METRICS, WORKLOAD & LEARNING MODEL */}
              {/* ========================================================= */}
              {(matrixFilter === 'all' || matrixFilter === 'academics') && (
                <>
                  <tr className="bg-indigo-50/40">
                    <td colSpan={slots.length + 1} className="p-3 px-5 text-xs font-black uppercase tracking-wider text-indigo-900 border-y border-indigo-100 flex items-center gap-2">
                      <Layers className="w-4 h-4 text-indigo-600" />
                      Pathway Learning Model & Practical Balance
                    </td>
                  </tr>

                  {/* Practical vs Theory Ratio */}
                  <tr className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-4 font-extrabold text-slate-800 sticky left-0 bg-white z-10 border-r border-slate-200/70">
                      <div className="flex items-center gap-2">
                        <Zap className="w-4 h-4 text-amber-500" />
                        <span>Practical vs Theory Ratio</span>
                      </div>
                    </td>
                    {slots.map((slot, idx) => {
                      const streamData = mergedStreamData.find((s) => s.id === slot.streamId);
                      if (!streamData) return null;
                      return (
                        <td key={idx} className="p-4 border-r border-slate-100 last:border-r-0 space-y-2">
                          <div className="flex justify-between text-[11px] font-black">
                            <span className="text-emerald-700 font-mono">{streamData.practicalPercentage}% Practical</span>
                            <span className="text-blue-700 font-mono">{streamData.theoryPercentage}% Theory</span>
                          </div>
                          <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden flex shadow-inner">
                            <div className="bg-emerald-500 h-full" style={{ width: `${streamData.practicalPercentage}%` }} />
                            <div className="bg-blue-600 h-full" style={{ width: `${streamData.theoryPercentage}%` }} />
                          </div>
                        </td>
                      );
                    })}
                  </tr>

                  {/* Academic Rigor / Workload */}
                  <tr className="hover:bg-slate-50/50 transition-colors bg-slate-50/30">
                    <td className="p-4 font-extrabold text-slate-800 sticky left-0 bg-slate-50 z-10 border-r border-slate-200/70">
                      <div className="flex items-center gap-2">
                        <GraduationCap className="w-4 h-4 text-purple-600" />
                        <span>Academic Rigor / Workload</span>
                      </div>
                    </td>
                    {slots.map((slot, idx) => {
                      const streamData = mergedStreamData.find((s) => s.id === slot.streamId);
                      if (!streamData) return null;
                      return (
                        <td key={idx} className="p-4 border-r border-slate-100 last:border-r-0">
                          <span className="font-extrabold text-slate-900 block">{streamData.workloadRigor}</span>
                          <div className="mt-1">
                            {renderStarRating(streamData.workloadScore)}
                          </div>
                        </td>
                      );
                    })}
                  </tr>

                  {/* Overall Learning Approach */}
                  <tr className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-4 font-extrabold text-slate-800 sticky left-0 bg-white z-10 border-r border-slate-200/70">
                      <div className="flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-indigo-500" />
                        <span>Learning Methodology</span>
                      </div>
                    </td>
                    {slots.map((slot, idx) => {
                      const streamData = mergedStreamData.find((s) => s.id === slot.streamId);
                      if (!streamData) return null;
                      return (
                        <td key={idx} className="p-4 text-slate-600 leading-relaxed font-medium border-r border-slate-100 last:border-r-0">
                          {streamData.learningModel}
                        </td>
                      );
                    })}
                  </tr>
                </>
              )}

              {/* ========================================================= */}
              {/* SECTION: CAREER, STARTING SALARY & GOVT JOBS */}
              {/* ========================================================= */}
              {(matrixFilter === 'all' || matrixFilter === 'career') && (
                <>
                  <tr className="bg-emerald-50/40">
                    <td colSpan={slots.length + 1} className="p-3 px-5 text-xs font-black uppercase tracking-wider text-emerald-900 border-y border-emerald-100 flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-emerald-600" />
                      Career Outcomes, Starting Salary & Earning Horizon
                    </td>
                  </tr>

                  {/* Time to First Earning */}
                  <tr className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-4 font-extrabold text-slate-800 sticky left-0 bg-white z-10 border-r border-slate-200/70">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-rose-500" />
                        <span>Time to First Earning</span>
                      </div>
                    </td>
                    {slots.map((slot, idx) => {
                      const streamData = mergedStreamData.find((s) => s.id === slot.streamId);
                      if (!streamData) return null;
                      return (
                        <td key={idx} className="p-4 border-r border-slate-100 last:border-r-0">
                          <span className="font-extrabold text-slate-900 block">{streamData.timeToFirstJob}</span>
                          <div className="mt-1">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">Job Entry Speed</span>
                            {renderStarRating(streamData.jobMarketSpeedScore)}
                          </div>
                        </td>
                      );
                    })}
                  </tr>

                  {/* Starting Salary Potential */}
                  <tr className="hover:bg-slate-50/50 transition-colors bg-slate-50/30">
                    <td className="p-4 font-extrabold text-slate-800 sticky left-0 bg-slate-50 z-10 border-r border-slate-200/70">
                      <div className="flex items-center gap-2">
                        <Coins className="w-4 h-4 text-emerald-600" />
                        <span>Starting Salary Potential</span>
                      </div>
                    </td>
                    {slots.map((slot, idx) => {
                      const streamData = mergedStreamData.find((s) => s.id === slot.streamId);
                      if (!streamData) return null;
                      return (
                        <td key={idx} className="p-4 border-r border-slate-100 last:border-r-0">
                          <span className="inline-block bg-emerald-50 text-emerald-800 border border-emerald-200 font-extrabold px-2.5 py-1 rounded-lg text-xs font-mono">
                            {streamData.startingSalaryRange}
                          </span>
                        </td>
                      );
                    })}
                  </tr>

                  {/* Estimated Course Fees */}
                  <tr className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-4 font-extrabold text-slate-800 sticky left-0 bg-white z-10 border-r border-slate-200/70">
                      <div className="flex items-center gap-2">
                        <Coins className="w-4 h-4 text-amber-600" />
                        <span>Estimated Course Fees</span>
                      </div>
                    </td>
                    {slots.map((slot, idx) => {
                      const streamData = mergedStreamData.find((s) => s.id === slot.streamId);
                      if (!streamData) return null;
                      return (
                        <td key={idx} className="p-4 border-r border-slate-100 last:border-r-0 font-medium text-slate-700">
                          <span>{streamData.averageCourseFee}</span>
                        </td>
                      );
                    })}
                  </tr>

                  {/* Govt & PSU Jobs */}
                  <tr className="hover:bg-slate-50/50 transition-colors bg-slate-50/30">
                    <td className="p-4 font-extrabold text-slate-800 sticky left-0 bg-slate-50 z-10 border-r border-slate-200/70">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        <span>Govt & PSU Job Eligibility</span>
                      </div>
                    </td>
                    {slots.map((slot, idx) => {
                      const streamData = mergedStreamData.find((s) => s.id === slot.streamId);
                      if (!streamData) return null;
                      return (
                        <td key={idx} className="p-4 border-r border-slate-100 last:border-r-0 text-slate-600 font-medium leading-relaxed">
                          {streamData.governmentJobEligibility}
                        </td>
                      );
                    })}
                  </tr>
                </>
              )}

              {/* ========================================================= */}
              {/* SECTION: PROS & CONS (FROM WEBSITE DATA) */}
              {/* ========================================================= */}
              {(matrixFilter === 'all' || matrixFilter === 'proscons') && (
                <>
                  <tr className="bg-amber-50/40">
                    <td colSpan={slots.length + 1} className="p-3 px-5 text-xs font-black uppercase tracking-wider text-amber-900 border-y border-amber-100 flex items-center gap-2">
                      <Scale className="w-4 h-4 text-amber-600" />
                      Strengths & Trade-offs (Pros & Cons)
                    </td>
                  </tr>

                  {/* Pros */}
                  <tr className="hover:bg-slate-50/50 transition-colors bg-emerald-50/10">
                    <td className="p-4 font-extrabold text-emerald-800 sticky left-0 bg-emerald-50/50 z-10 border-r border-slate-200/70">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>Key Advantages (Pros)</span>
                      </div>
                    </td>
                    {slots.map((slot, idx) => {
                      const streamData = mergedStreamData.find((s) => s.id === slot.streamId);
                      if (!streamData) return null;
                      return (
                        <td key={idx} className="p-4 border-r border-slate-100 last:border-r-0">
                          <ul className="space-y-1.5">
                            {streamData.livePros.map((pro, i) => (
                              <li key={i} className="flex items-start gap-1.5 text-slate-700 leading-tight">
                                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                                <span>{pro}</span>
                              </li>
                            ))}
                          </ul>
                        </td>
                      );
                    })}
                  </tr>

                  {/* Cons */}
                  <tr className="hover:bg-slate-50/50 transition-colors bg-rose-50/10">
                    <td className="p-4 font-extrabold text-rose-800 sticky left-0 bg-rose-50/50 z-10 border-r border-slate-200/70">
                      <div className="flex items-center gap-2">
                        <XCircle className="w-4 h-4 text-rose-500" />
                        <span>Trade-offs & Challenges</span>
                      </div>
                    </td>
                    {slots.map((slot, idx) => {
                      const streamData = mergedStreamData.find((s) => s.id === slot.streamId);
                      if (!streamData) return null;
                      return (
                        <td key={idx} className="p-4 border-r border-slate-100 last:border-r-0">
                          <ul className="space-y-1.5">
                            {streamData.liveCons.map((con, i) => (
                              <li key={i} className="flex items-start gap-1.5 text-slate-600 leading-tight">
                                <span className="text-rose-500 font-bold shrink-0 mt-0.5">•</span>
                                <span>{con}</span>
                              </li>
                            ))}
                          </ul>
                        </td>
                      );
                    })}
                  </tr>
                </>
              )}

              {/* Best Suited Persona & AI Counselor Action */}
              <tr className="hover:bg-slate-50/50 transition-colors bg-blue-50/30">
                <td className="p-4 font-extrabold text-blue-900 sticky left-0 bg-blue-50/70 z-10 border-r border-slate-200/70">
                  <div className="flex items-center gap-2">
                    <Compass className="w-4 h-4 text-blue-600" />
                    <span>Best Suited For</span>
                  </div>
                </td>
                {slots.map((slot, idx) => {
                  const streamData = mergedStreamData.find((s) => s.id === slot.streamId);
                  const streamInfo = STREAMS_DATA.find((s) => s.id === slot.streamId);
                  const currentCourse = streamInfo?.courses.find((c) => c.name === slot.selectedCourseName) || streamInfo?.courses[0];

                  if (!streamData) return null;
                  return (
                    <td key={idx} className="p-4 border-r border-slate-100 last:border-r-0">
                      <p className="text-slate-700 font-semibold leading-relaxed">
                        {streamData.idealPersona}
                      </p>
                      <button
                        onClick={() => handleAskAICounselor(currentCourse?.name || streamData.title)}
                        className="mt-2 text-[10px] text-blue-600 font-black hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Sparkles className="w-3 h-3" /> Ask AI Counselor about this
                      </button>
                    </td>
                  );
                })}
              </tr>

            </tbody>
          </table>
        </div>
      </div>

      {/* Global AI Guidance Box */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 space-y-4 border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-xl">
          <div className="flex items-center gap-2 text-amber-400 text-xs font-black uppercase tracking-wider">
            <Sparkles className="w-4 h-4" /> Need Personalized Comparative Analysis?
          </div>
          <h4 className="text-xl font-black text-white">
            Ask our AI Counselor for a tailored decision verdict
          </h4>
          <p className="text-xs text-slate-300 leading-relaxed font-medium">
            Compare syllabus difficulty, entrance competition, and earning horizons between your selected courses tailored to your 10th grade marks.
          </p>
        </div>

        <button
          onClick={() => {
            const courseTitles = slots.map((s) => s.selectedCourseName).join(' vs ');
            handleAskAICounselor(courseTitles);
          }}
          className="bg-blue-600 hover:bg-blue-500 text-white font-black text-xs py-3.5 px-6 rounded-2xl transition-all shadow-md cursor-pointer flex items-center gap-2 shrink-0 active:scale-95 border border-blue-400/30"
        >
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>Ask AI Counselor for Verdict</span>
        </button>
      </div>

    </div>
  );
};
