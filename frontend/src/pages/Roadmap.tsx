import React, { useState, useEffect } from 'react';
import {
  MapPin, Sparkles, BrainCircuit, CheckCircle2, Circle, ArrowRight,
  BookOpen, Award, Briefcase, GraduationCap, RefreshCw, ChevronRight,
  Loader2, Edit3, Target, Check, AlertCircle, Layers, LogIn, UserPlus, Lock,
  Download, FileText, Printer, FileCode, Bot, Volume2, VolumeX, MessageSquareCode,
  Compass, HelpCircle, Lightbulb, ShieldCheck
} from 'lucide-react';
import {
  getRoadmap, generateRoadmapAssessment, generateRoadmap, editRoadmap,
  RoadmapData, RoadmapStage, AssessmentQuestion
} from '../api/roadmapApi';
import { downloadRoadmapPDF } from '../utils/roadmapExport';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Roadmap() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const isLoggedIn = !!currentUser || !!localStorage.getItem('uthink_token');

  // ─── Component State ──────────────────────────────────────────────
  const [data, setData] = useState<RoadmapData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Assessment Quiz State (7-question comprehensive assessment)
  const [showAssessment, setShowAssessment] = useState(false);
  const [assessmentQuestions, setAssessmentQuestions] = useState<AssessmentQuestion[]>([]);
  const [assessmentAnswers, setAssessmentAnswers] = useState<Record<string, string>>({});
  const [loadingAssessment, setLoadingAssessment] = useState(false);
  const [generatingRoadmap, setGeneratingRoadmap] = useState(false);

  // AI Guide State (Active guidance after roadmap creation)
  const [showAIGuideBanner, setShowAIGuideBanner] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Edit Engine State
  const [isEditing, setIsEditing] = useState(false);
  const [editExam, setEditExam] = useState('');
  const [editDegree, setEditDegree] = useState('');
  const [editSpec, setEditSpec] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  // Download menu state
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);

  // Action checklist completion tracking (stored in local state)
  const [completedActions, setCompletedActions] = useState<Record<string, boolean>>({});

  // ─── Fetch Saved Roadmap ─────────────────────────────────────────
  const fetchSavedRoadmap = async () => {
    if (!isLoggedIn) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const autoStart = localStorage.getItem('auto_start_assessment') === 'true';
      const shouldShowAIGuide = localStorage.getItem('open_ai_guide_after_roadmap') === 'true';
      if (shouldShowAIGuide) {
        setShowAIGuideBanner(true);
        localStorage.removeItem('open_ai_guide_after_roadmap');
      }

      const result = await getRoadmap();
      if (!autoStart && result.exists && result.roadmap && result.roadmap.length > 0) {
        setData(result);
        setEditExam(result.selectedExam || result.aiSuggestedExam || '');
        setEditDegree(result.selectedDegree || result.aiSuggestedDegree || '');
      } else {
        // Profile was updated OR no saved roadmap yet — prompt/start AI Assessment automatically
        if (autoStart) {
          localStorage.removeItem('auto_start_assessment');
        }
        setShowAssessment(true);
        fetchAssessmentQuiz();
      }
    } catch (err: any) {
      console.error('Failed to load roadmap:', err);
      setError('Failed to fetch your roadmap. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const fetchAssessmentQuiz = async () => {
    setLoadingAssessment(true);
    try {
      const res = await generateRoadmapAssessment();
      setAssessmentQuestions(res.questions || []);
    } catch (err) {
      console.error('Failed to generate assessment:', err);
    } finally {
      setLoadingAssessment(false);
    }
  };

  useEffect(() => {
    fetchSavedRoadmap();

    const presetExam = localStorage.getItem('preset_target_exam');
    const presetDegree = localStorage.getItem('preset_target_degree');
    const presetSpec = localStorage.getItem('preset_target_spec');

    if (presetExam || presetDegree || presetSpec) {
      if (presetExam) setEditExam(presetExam);
      if (presetDegree) setEditDegree(presetDegree);
      if (presetSpec) setEditSpec(presetSpec);
      setIsEditing(true);
      localStorage.removeItem('preset_target_exam');
      localStorage.removeItem('preset_target_degree');
      localStorage.removeItem('preset_target_spec');
    }

    // Re-fetch on custom event (e.g., when profile or roadmap changes)
    const handleRegen = () => fetchSavedRoadmap();
    window.addEventListener('force_roadmap_regen', handleRegen);
    return () => {
      window.removeEventListener('force_roadmap_regen', handleRegen);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // ─── Generate Roadmap via Assessment ─────────────────────────────
  const handleGenerateRoadmap = async () => {
    setGeneratingRoadmap(true);
    try {
      const result = await generateRoadmap({
        assessmentAnswers,
        selectedExam: editExam || undefined,
        selectedDegree: editDegree || undefined,
      });
      setData(result);
      setShowAssessment(false);
      setShowAIGuideBanner(true);
      setEditExam(result.selectedExam || result.aiSuggestedExam || '');
      setEditDegree(result.selectedDegree || result.aiSuggestedDegree || '');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      console.error('Failed to generate roadmap:', err);
      alert('Could not generate roadmap right now. Please try again.');
    } finally {
      setGeneratingRoadmap(false);
    }
  };

  // ─── AI Voice Guidance ───────────────────────────────────────────
  const handleSpeakGuidance = () => {
    if (!('speechSynthesis' in window)) {
      alert('Speech synthesis is not supported on this browser.');
      return;
    }
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const currentStage = data?.roadmap?.[0];
    const textToSpeak = `Hello! I am your U-THINK AI Career Guide. Based on your 7-question assessment, your roadmap is centered on ${data?.selectedDegree || data?.aiSuggestedDegree || 'your target field'} with ${data?.selectedExam || data?.aiSuggestedExam || 'your target entrance exam'}. Your immediate milestone is Stage 1: ${currentStage?.title || 'Foundation Stage'}. ${currentStage?.description || 'Focus on your core syllabus and key milestones.'} You can click the chat advisor button to receive step-by-step guidance anytime!`;
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  // ─── Trigger AI Counselor with Roadmap Context ────────────────────
  const handleAskAICounselor = () => {
    const prompt = `I just generated my U-THINK Career Roadmap for ${data?.selectedDegree || data?.aiSuggestedDegree || 'my target degree'} with target exam ${data?.selectedExam || data?.aiSuggestedExam || 'my target exam'}. My current level is ${data?.classLevel || 'Class 10th/12th'}. Please provide personalized guidance on my Stage 1 action plan and study schedule!`;
    localStorage.setItem('counselor_initial_prompt', prompt);
    window.dispatchEvent(new CustomEvent('open-counselor-with-context', {
      detail: { prompt }
    }));
  };

  // ─── User Edit Engine Submission ──────────────────────────────────
  const handleSaveEdits = async () => {
    setSavingEdit(true);
    try {
      const result = await editRoadmap({
        selectedExam: editExam,
        selectedDegree: editDegree,
        selectedSpecialization: editSpec,
      });
      if (data) {
        setData({
          ...data,
          selectedExam: result.selectedExam,
          selectedDegree: result.selectedDegree,
          jobs: result.jobs,
          pgOptions: result.pgOptions,
          phdOptions: result.phdOptions,
        });
      }
      setIsEditing(false);
    } catch (err) {
      console.error('Failed to save edits:', err);
    } finally {
      setSavingEdit(false);
    }
  };

  const toggleAction = (stageIdx: number, actionIdx: number) => {
    const key = `${stageIdx}-${actionIdx}`;
    setCompletedActions(prev => ({ ...prev, [key]: !prev[key] }));
  };

  // ─── Render Loading State ─────────────────────────────────────────
  if (loading) {
    return (
      <div className="max-w-5xl mx-auto py-16 px-4 text-center space-y-4 font-sans">
        <div className="bg-white rounded-3xl p-12 shadow-sm border border-slate-100 space-y-4">
          <Loader2 className="w-10 h-10 text-indigo-600 animate-spin mx-auto" />
          <h2 className="text-xl font-black text-slate-900">Loading AI Career Roadmap...</h2>
          <p className="text-slate-500 text-xs">Analyzing profile signals, level detection, and stream alignment.</p>
        </div>
      </div>
    );
  }

  // ─── Render Sign In Prompt for Unauthenticated Users ────────────────
  if (!isLoggedIn) {
    return (
      <div className="max-w-3xl mx-auto py-12 px-4 space-y-6 font-sans">
        <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-blue-950 text-white rounded-3xl p-8 sm:p-10 shadow-2xl text-center space-y-6 relative overflow-hidden border border-indigo-500/30">
          <div className="absolute -right-10 -bottom-10 w-60 h-60 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="w-16 h-16 bg-blue-500/20 border border-blue-400/40 rounded-2xl flex items-center justify-center mx-auto backdrop-blur">
            <BrainCircuit className="w-9 h-9 text-blue-300 animate-pulse" />
          </div>
          
          <div className="space-y-3 max-w-lg mx-auto">
            <span className="bg-amber-500/20 text-amber-300 border border-amber-400/30 text-[11px] font-extrabold uppercase px-3.5 py-1 rounded-full inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Sign In Required
            </span>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              Sign In to Generate & Save Your AI Roadmap
            </h2>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              Please sign in or create a free U-THINK account to take your level-specific assessment, generate your personalized 6-stage career roadmap, and save your progress!
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2 max-w-md mx-auto">
            <button
              onClick={() => navigate('/login')}
              className="w-full sm:w-auto flex-1 bg-blue-600 hover:bg-blue-500 text-white font-black text-xs sm:text-sm px-6 py-3.5 rounded-xl transition shadow-lg flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogIn className="w-4 h-4" /> Sign In to Your Account
            </button>
            <button
              onClick={() => navigate('/signup')}
              className="w-full sm:w-auto flex-1 bg-white/10 hover:bg-white/20 text-white border border-white/20 font-extrabold text-xs sm:text-sm px-6 py-3.5 rounded-xl transition flex items-center justify-center gap-2 cursor-pointer backdrop-blur"
            >
              <UserPlus className="w-4 h-4 text-emerald-400" /> Create Free Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ─── Render Assessment Quiz View ──────────────────────────────────
  if (showAssessment) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 font-sans py-6">
        <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white rounded-3xl p-6 md:p-8 shadow-xl">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-blue-500/20 border border-blue-400/30 p-2.5 rounded-xl backdrop-blur">
              <BrainCircuit className="w-7 h-7 text-blue-300 animate-pulse" />
            </div>
            <div>
              <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full inline-block mb-1">
                ✨ Profile Signals Synced • AI 7-Question Assessment
              </span>
              <h1 className="text-xl md:text-2xl font-black">AI Level & Stream Assessment</h1>
            </div>
          </div>
          <p className="text-blue-200 text-xs sm:text-sm">
            AI has analyzed your profile, educational stage, and stream alignment to prepare your 7 comprehensive assessment questions. Answer all 7 to generate and calibrate your personalized career roadmap!
          </p>
        </div>

        {loadingAssessment ? (
          <div className="bg-white rounded-3xl p-12 text-center space-y-3 border border-slate-100 shadow-sm">
            <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mx-auto" />
            <p className="text-slate-800 font-bold text-sm">Generating your 7 Level-Specific Assessment Questions...</p>
            <p className="text-slate-400 text-xs font-medium">Calibrating questions for your level and stream goals...</p>
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
                  Assessment Progress
                </span>
                <span className="text-xs font-bold text-slate-500">
                  {Object.keys(assessmentAnswers).length} of {assessmentQuestions.length || 7} Answered
                </span>
              </div>
              <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                7 Questions Total
              </span>
            </div>

            <div className="space-y-6">
              {assessmentQuestions.map((q, idx) => (
                <div key={q.id || idx} className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-5 space-y-3 transition-all hover:border-indigo-300">
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-start gap-2.5 flex-1">
                      <span className="bg-indigo-600 text-white font-black text-xs w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                        {idx + 1}
                      </span>
                      <h3 className="font-bold text-slate-900 text-sm leading-snug">{q.question}</h3>
                    </div>
                    <span className="text-[10px] font-bold text-slate-400 font-mono">Q{idx + 1}/7</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pl-8">
                    {q.options.map((opt) => {
                      const isSelected = assessmentAnswers[q.id || `q${idx + 1}`] === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setAssessmentAnswers(prev => ({ ...prev, [q.id || `q${idx + 1}`]: opt }))}
                          className={`text-left p-3 rounded-xl text-xs font-semibold transition border cursor-pointer ${
                            isSelected
                              ? 'bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-500/20'
                              : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-300 hover:bg-slate-100'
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

            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              {data && (
                <button
                  type="button"
                  onClick={() => setShowAssessment(false)}
                  className="text-slate-500 font-bold text-xs hover:text-slate-800 cursor-pointer"
                >
                  Cancel & Back to Roadmap
                </button>
              )}
              <button
                type="button"
                disabled={generatingRoadmap}
                onClick={handleGenerateRoadmap}
                className="ml-auto bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black text-xs sm:text-sm px-6 py-3 rounded-xl shadow-lg transition flex items-center gap-2 cursor-pointer hover:scale-105 active:scale-95"
              >
                {generatingRoadmap ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Generating AI Roadmap & Guide...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" /> Generate Career Roadmap (7 Questions)
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (!data || !data.roadmap || data.roadmap.length === 0) {
    return (
      <div className="max-w-4xl mx-auto py-12 text-center space-y-4 font-sans">
        <div className="bg-white rounded-3xl p-10 shadow-sm border border-slate-100 space-y-4">
          <AlertCircle className="w-12 h-12 text-amber-500 mx-auto" />
          <h2 className="text-xl font-black text-slate-900">No Career Roadmap Generated Yet</h2>
          <p className="text-slate-500 text-xs max-w-md mx-auto">
            Take the quick 7-question Level & Stream Assessment to build your personalized 6-stage career roadmap with AI step-by-step guidance!
          </p>
          <button
            onClick={() => { setShowAssessment(true); fetchAssessmentQuiz(); }}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-6 py-3 rounded-xl transition cursor-pointer shadow-md inline-flex items-center gap-2 hover:scale-105 active:scale-95"
          >
            <BrainCircuit className="w-4 h-4" /> Start 7-Question AI Assessment
          </button>
        </div>
      </div>
    );
  }

  // ─── Render Full Interactive Roadmap ──────────────────────────────
  return (
    <div className="max-w-6xl mx-auto space-y-8 font-sans pb-12">

      {/* Header Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-blue-950 text-white rounded-3xl p-6 md:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-60 h-60 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> AI Career Engine v{data.roadmapVersion || 1}
              </span>
              <span className="bg-blue-500/20 text-blue-300 border border-blue-400/30 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full">
                Current Level: {data.classLevel || data.context?.level || 'Active'}
              </span>
              {(data.stream || data.context?.stream) && (
                <span className="bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full">
                  Stream: {data.stream || data.context?.stream}
                </span>
              )}
            </div>

            <h1 className="text-2xl md:text-3xl font-black tracking-tight">
              Personalized Career Roadmap
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm max-w-2xl">
              Chronological 6-stage strategic guide built from your current level, stream alignment, and 7-question assessment.
            </p>
          </div>

          <div className="flex flex-wrap md:flex-col gap-2 shrink-0">
            {/* Direct Download Roadmap as PDF Button */}
            <button
              onClick={() => downloadRoadmapPDF(data, currentUser?.name)}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition flex items-center gap-2 cursor-pointer shadow-lg w-full justify-center active:scale-95"
              title="Download your complete roadmap in PDF format"
            >
              <Download className="w-4 h-4" /> Download Roadmap (PDF)
            </button>

            <button
              onClick={() => { setShowAssessment(true); fetchAssessmentQuiz(); }}
              className="bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition flex items-center gap-2 cursor-pointer backdrop-blur justify-center"
            >
              <BrainCircuit className="w-4 h-4 text-emerald-400" /> Retake AI Assessment
            </button>
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition flex items-center gap-2 cursor-pointer shadow-lg justify-center"
            >
              <Edit3 className="w-4 h-4" /> {isEditing ? 'Cancel Editing' : 'Edit Target Degree/Exam'}
            </button>
          </div>
        </div>

        {/* AI Suggested Badges & Current Level Indicator */}
        <div className="mt-6 pt-6 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <span className="text-slate-400 font-bold block text-[11px] uppercase tracking-wider">Current Level</span>
              <span className="font-black text-blue-300 text-base mt-0.5 block">{data.classLevel || data.context?.level || 'Not set'}</span>
            </div>
            <BookOpen className="w-6 h-6 text-blue-400/60" />
          </div>
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <span className="text-slate-400 font-bold block text-[11px] uppercase tracking-wider">AI Suggested Exam</span>
              <span className="font-black text-amber-300 text-base mt-0.5 block">{data.aiSuggestedExam || 'N/A'}</span>
            </div>
            <Target className="w-6 h-6 text-amber-400/60" />
          </div>
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <span className="text-slate-400 font-bold block text-[11px] uppercase tracking-wider">AI Suggested Degree / Track</span>
              <span className="font-black text-emerald-300 text-base mt-0.5 block">{data.aiSuggestedDegree || 'N/A'}</span>
            </div>
            <GraduationCap className="w-6 h-6 text-emerald-400/60" />
          </div>
        </div>
      </div>

      {/* User Edit Engine Panel (Expandable) */}
      {isEditing && (
        <div className="bg-white rounded-3xl p-6 shadow-md border-2 border-indigo-100 space-y-4 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-indigo-600" />
            <h3 className="font-black text-slate-900 text-base">User Edit Engine</h3>
            <span className="text-xs text-slate-400">Update degree or exam to regenerate downstream Jobs, PG & PhD</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Target Exam */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">Target Exam</label>
              <select
                value={editExam}
                onChange={e => setEditExam(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Select Target Exam...</option>
                {['JEE Main', 'JEE Advanced', 'NEET UG', 'EAPCET (AP/TS)', 'KCET', 'MHT-CET', 'KEAM', 'GATE', 'CAT', 'UPSC', 'CLAT', 'NDA', 'Polytechnic Entrance'].map(e => (
                  <option key={e} value={e}>{e}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => navigate('/exams')}
                className="text-[11px] font-extrabold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer pt-0.5"
              >
                🌐 Choose from Exams Directory Page →
              </button>
            </div>

            {/* Target Degree */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">Target Degree</label>
              <select
                value={editDegree}
                onChange={e => setEditDegree(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Select Target Degree...</option>
                {['Engineering/ BE/ B Tech', 'Medical', 'BSc', 'Management', 'Commerce', 'Law', 'Arts', 'Design', 'Architecture', 'Pharmacy', 'Paramedical', 'Aviation', 'Hotel Management', 'Mass Communication', 'Animation', 'Vocational courses', 'Dental', 'Veterinary', 'Defence and Physical Education', 'Education', 'Computing', 'Religious and language studies'].map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => navigate('/degrees')}
                className="text-[11px] font-extrabold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer pt-0.5"
              >
                🎓 Choose from Degrees Directory Page →
              </button>
            </div>

            {/* Specialization */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">Specialization (Optional)</label>
              <select
                value={editSpec}
                onChange={e => setEditSpec(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Select Specialization...</option>
                {['Computer Science & Engineering', 'Artificial Intelligence & ML', 'Data Science', 'Cyber Security', 'Mechanical Engineering', 'Civil Engineering', 'Electronics & Comm (ECE)', 'Electrical & Electronics (EEE)', 'MBBS / General Medicine', 'Dentistry (BDS)', 'Pharmacy (B.Pharm)', 'Business Administration (BBA)', 'Finance & Accounting', 'Marketing', 'Corporate Law', 'Graphic Design & UI/UX', 'Nursing', 'Animation & Game Design'].map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => navigate('/specializations')}
                className="text-[11px] font-extrabold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer pt-0.5"
              >
                🔬 Choose from Specializations Directory Page →
              </button>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={() => setIsEditing(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              disabled={savingEdit}
              onClick={handleSaveEdits}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs px-6 py-2 rounded-xl shadow transition flex items-center gap-2 cursor-pointer"
            >
              {savingEdit ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
              {savingEdit ? 'Regenerating...' : 'Regenerate Downstream Jobs & PG'}
            </button>
          </div>
        </div>
      )}

      {/* 6 Stage Chronological Timeline */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-600" /> Roadmap Stages ({data.roadmap.length})
          </h2>
          <span className="text-xs text-slate-400 font-medium">Starts from your current stage</span>
        </div>

        <div className="grid grid-cols-1 gap-6 relative before:absolute before:inset-0 before:left-8 before:w-0.5 before:bg-slate-200 hidden md:block" />

        <div className="space-y-6">
          {data.roadmap.map((stage: RoadmapStage, idx: number) => {
            const phaseColors: Record<string, string> = {
              CURRENT: 'border-blue-500 text-blue-700 bg-blue-50',
              EXAM_PREP: 'border-indigo-500 text-indigo-700 bg-indigo-50',
              DEGREE: 'border-violet-500 text-violet-700 bg-violet-50',
              SKILLS: 'border-emerald-500 text-emerald-700 bg-emerald-50',
              CAREER: 'border-amber-500 text-amber-700 bg-amber-50',
              GROWTH: 'border-rose-500 text-rose-700 bg-rose-50',
            };

            const phaseBadgeColor = phaseColors[stage.phase] || 'border-slate-300 text-slate-700 bg-slate-50';

            return (
              <div
                key={stage.stage || idx}
                className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition relative group"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl p-2.5 bg-slate-50 rounded-2xl border border-slate-100">
                      {stage.milestoneIcon || '🎯'}
                    </span>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-extrabold text-xs text-slate-400 uppercase tracking-wider">
                          Stage {stage.stage}
                        </span>
                        <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${phaseBadgeColor}`}>
                          {stage.phase}
                        </span>
                      </div>
                      <h3 className="text-base sm:text-lg font-black text-slate-900">{stage.title}</h3>
                    </div>
                  </div>

                  <span className="bg-slate-100 text-slate-600 text-xs font-bold px-3 py-1.5 rounded-xl self-start sm:self-auto">
                    ⏱️ {stage.duration}
                  </span>
                </div>

                <p className="text-slate-600 text-xs sm:text-sm font-medium leading-relaxed mb-5">
                  {stage.description}
                </p>

                {/* Key Actions & Resources Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Key Actions */}
                  <div className="bg-slate-50/70 border border-slate-100 rounded-2xl p-4 space-y-2.5">
                    <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wider">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Key Action Milestones
                    </h4>
                    <ul className="space-y-2">
                      {stage.keyActions?.map((action, actionIdx) => {
                        const key = `${idx}-${actionIdx}`;
                        const isDone = completedActions[key];
                        return (
                          <li
                            key={actionIdx}
                            onClick={() => toggleAction(idx, actionIdx)}
                            className="flex items-start gap-2 text-xs font-medium text-slate-700 cursor-pointer hover:text-slate-900 group/item"
                          >
                            <span className="mt-0.5 text-slate-400 group-hover/item:text-indigo-600">
                              {isDone ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-500 fill-emerald-100" />
                              ) : (
                                <Circle className="w-4 h-4 text-slate-300" />
                              )}
                            </span>
                            <span className={isDone ? 'line-through text-slate-400' : ''}>{action}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  {/* Resources */}
                  <div className="bg-slate-50/70 border border-slate-100 rounded-2xl p-4 space-y-2.5">
                    <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wider">
                      <BookOpen className="w-4 h-4 text-indigo-600" /> Recommended Learning & Tools
                    </h4>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {stage.resources?.map((res, resIdx) => (
                        <span
                          key={resIdx}
                          className="bg-white border border-slate-200 text-slate-700 text-xs font-bold px-3 py-1.5 rounded-xl shadow-2xs"
                        >
                          🔗 {res}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Live Updated Downstream: Jobs, PG, PhD Options */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">

        {/* Live Jobs */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-slate-900 text-sm">Matching Jobs</h3>
              <p className="text-[11px] text-slate-400">Entry & Mid-Level Roles</p>
            </div>
          </div>
          <div className="space-y-2">
            {data.jobs?.map((job: string, i: number) => (
              <div
                key={i}
                onClick={() => navigate('/jobs')}
                className="bg-slate-50 hover:bg-emerald-50/50 border border-slate-200/60 hover:border-emerald-200 p-2.5 rounded-xl text-xs font-bold text-slate-800 flex items-center justify-between transition cursor-pointer"
              >
                <span>💼 {job}</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </div>
            ))}
          </div>
        </div>

        {/* PG Options */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-slate-900 text-sm">Postgraduate Tracks</h3>
              <p className="text-[11px] text-slate-400">Master Degree Options</p>
            </div>
          </div>
          <div className="space-y-2">
            {data.pgOptions?.map((pg: string, i: number) => (
              <div
                key={i}
                className="bg-slate-50 border border-slate-200/60 p-2.5 rounded-xl text-xs font-bold text-slate-800 flex items-center justify-between"
              >
                <span>🎓 {pg}</span>
              </div>
            ))}
          </div>
        </div>

        {/* PhD Options */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-violet-50 text-violet-600 rounded-xl">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-slate-900 text-sm">PhD & Research</h3>
              <p className="text-[11px] text-slate-400">Doctoral Specializations</p>
            </div>
          </div>
          <div className="space-y-2">
            {data.phdOptions?.map((phd: string, i: number) => (
              <div
                key={i}
                className="bg-slate-50 border border-slate-200/60 p-2.5 rounded-xl text-xs font-bold text-slate-800 flex items-center justify-between"
              >
                <span>🔬 {phd}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
