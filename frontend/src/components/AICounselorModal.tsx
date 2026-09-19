import React, { useState, useEffect, useRef } from 'react';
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

interface AICounselorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PERSONAS = [
  {
    id: 'academic' as const,
    name: 'U THINK AI Advisor',
    title: 'AI Career Advisor',
    desc: 'Expert Guidance',
    icon: GraduationCap,
    themeColor: 'bg-blue-600',
    hoverColor: 'hover:bg-blue-50',
    textColor: 'text-blue-600',
    borderColor: 'border-blue-100',
    avatarInitials: 'AI',
    welcomeText: "Hello! I am your U THINK AI Advisor. I am here to help you select optimal board combinations, polytechnic diploma streams, understand entrance exam formats, and provide insights on job ROI and high-demand skills. Ask me anything about competitive exams or career pathways!",
    suggestions: [
      "Which diploma streams have the highest starting salaries?",
      "Paramedical vs ITI job opportunities?",
      "What skills should I learn alongside 11th/12th?",
      "Average starting package of a polytechnic graduate?"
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

      const lastUserMsg = currentMsgs.filter(m => m.sender === 'user').at(-1)?.text || '';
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
      const errResponse: ChatMessage = {
        id: Math.random().toString(),
        sender: 'system',
        text: 'The counselor is temporarily handling high traffic volume. Please try consulting one of the Industry Mentors or checking the Pathways tab.',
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

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 z-50 animate-fade-in font-sans">
      <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl border border-slate-100 flex flex-col h-[600px] overflow-hidden">
        
        {/* Chat Header */}
        <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-blue-600 p-2 rounded-xl flex items-center justify-center shadow-lg transition-colors duration-300">
              <Bot className="w-5 h-5 text-white animate-pulse" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base tracking-tight flex items-center gap-2">
                Ask U THINK AI Advisor
                <span className="bg-emerald-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider animate-pulse">
                  AI Active
                </span>
              </h3>
              <p className="text-[10px] text-slate-400">Personalized career guidance</p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="text-slate-400 hover:text-white border border-slate-700 hover:border-slate-500 rounded-full p-1.5 cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Conversation Message window */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-white">
          
          {/* Active Advisor Badge Greeting Intro */}
          <div className="flex gap-2.5 items-start p-3 bg-slate-50 rounded-2xl border border-slate-100/50">
            <div className="bg-blue-600 p-2 rounded-xl text-white shrink-0">
              <GraduationCap className="w-4 h-4" />
            </div>
            <div className="text-left">
              <p className="text-xs font-black text-slate-800">U THINK AI Advisor</p>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Expert Career Guidance</p>
            </div>
          </div>

          {messages.length > 0 && messages.map((msg) => {
            const isUser = msg.sender === 'user';
            const isSystem = msg.sender === 'system';
            return (
              <div key={msg.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                <div className="flex gap-2 max-w-[88%]">
                  {!isUser && !isSystem && (
                    <div className={`w-7 h-7 rounded-full ${selectedPersonaObj.themeColor} text-white flex items-center justify-center text-[10px] font-black shrink-0 mt-1 shadow-2xs`}>
                      {selectedPersonaObj.avatarInitials}
                    </div>
                  )}
                  
                  <div className={`rounded-2xl p-3.5 text-xs sm:text-sm space-y-2 relative group border ${
                    isUser
                      ? 'bg-blue-600 text-white rounded-br-none border-transparent shadow-xs'
                      : isSystem
                      ? 'bg-amber-50 text-amber-800 border-amber-100 rounded-bl-none font-medium'
                      : 'bg-slate-50 text-slate-800 border-slate-100 rounded-bl-none shadow-3xs'
                  }`}>
                    
                    {/* Advisor tag */}
                    {!isUser && !isSystem && (
                      <div className="flex items-center justify-between gap-6 pb-1 border-b border-slate-200/50">
                        <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider">
                          {selectedPersonaObj.title} Response
                        </span>
                        
                        {/* Audio & Copy controls */}
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => handleSpeak(msg.id, msg.text)}
                            className="p-1 hover:bg-slate-200/60 rounded text-slate-500 hover:text-slate-700 cursor-pointer transition-colors"
                            title={speakingMsgId === msg.id ? "Stop reading" : "Read advice aloud"}
                          >
                            {speakingMsgId === msg.id ? (
                              <VolumeX className="w-3 h-3 text-red-500 animate-pulse" />
                            ) : (
                              <Volume2 className="w-3 h-3" />
                            )}
                          </button>
                          <button
                            onClick={() => handleCopyMessage(msg.id, msg.text)}
                            className="p-1 hover:bg-slate-200/60 rounded text-slate-500 hover:text-slate-700 cursor-pointer transition-colors"
                            title="Copy message"
                          >
                            {copiedMsgId === msg.id ? (
                              <Check className="w-3 h-3 text-emerald-500 font-bold" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="whitespace-pre-line text-left leading-relaxed">
                      {isUser ? renderBoldParts(msg.text) : renderFormattedText(msg.text)}
                    </div>
                    
                    <p className={`text-[8px] text-right mt-1.5 block ${isUser ? 'text-blue-200' : 'text-slate-400 font-semibold'}`}>
                      {msg.timestamp}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}

          {isCounselling && (
            <div className="flex justify-start items-center gap-2 pl-9 animate-pulse">
              <div className="bg-slate-50 text-slate-500 rounded-2xl px-4 py-3 border border-slate-100 flex items-center gap-2 text-xs">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
                <span className="font-semibold">Advisor is writing personalized recommendations...</span>
              </div>
            </div>
          )}
        </div>

        {/* Aptitude Assessment Profile Integration Header */}
        {hasQuizResult && messages.length === 1 && messages[0].sender === 'mentor' && (
          <div className="px-4 py-2.5 bg-indigo-50/70 border-y border-indigo-100/60 flex items-center justify-between gap-3 text-left animate-pulse">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-indigo-600 text-white rounded-lg shrink-0">
                <FileText className="w-3.5 h-3.5" />
              </div>
              <div>
                <p className="text-[11px] font-black text-indigo-900 leading-tight">Aptitude Profile Detected!</p>
                <p className="text-[9px] text-indigo-600 font-bold">Recommended: {quizResult.recommendedStream}</p>
              </div>
            </div>
            <button
              onClick={handleAnalyzeQuiz}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-extrabold px-3 py-1.5 rounded-xl cursor-pointer shadow-xs transition-all flex items-center gap-1 uppercase tracking-wider shrink-0"
            >
              <Sparkles className="w-3 h-3 text-indigo-200 fill-indigo-200" />
              <span>Incorporate Profile ➔</span>
            </button>
          </div>
        )}

        {/* Suggestion Chips */}
        {messages.length === 1 && messages[0].sender === 'mentor' && (
          <div className="px-5 py-3 bg-slate-50/80 border-b border-slate-100">
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider mb-2 flex items-center gap-1.5 text-left">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-bounce" />
              Select a quick question to start:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                "Which diploma streams have the highest starting salaries?",
                "Paramedical vs ITI job opportunities?",
                "What skills should I learn alongside 11th/12th?",
                "Average starting package of a polytechnic graduate?"
              ].map((sug, idx) => (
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
                  className="bg-white hover:bg-slate-50 text-slate-700 hover:text-blue-600 text-xs font-bold p-2.5 rounded-xl border border-slate-200 hover:border-blue-400 transition-all cursor-pointer text-left shadow-3xs flex items-center gap-1.5"
                >
                  <span className="text-slate-300 font-bold shrink-0">➔</span>
                  <span className="leading-tight">{sug}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Message Input Form */}
        <form onSubmit={handleSubmit} className="p-3 sm:p-4 border-t border-slate-100 bg-slate-50 flex gap-2">
          <input
            id="general-advisor-input"
            type="text"
            placeholder="Ask U THINK Advisor anything..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="flex-1 bg-white border border-slate-200 hover:border-slate-300 rounded-xl px-4 py-3 text-xs sm:text-sm focus:outline-none focus:border-slate-400 text-slate-800"
          />
          <button
            id="btn-general-advisor-send"
            type="submit"
            disabled={!inputText.trim() || isCounselling}
            className="bg-blue-600 text-white font-black text-xs sm:text-sm px-5 py-3 rounded-xl transition-all duration-300 cursor-pointer flex items-center gap-1 shrink-0 disabled:opacity-40"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Ask</span>
          </button>
        </form>

        {/* Bottom Utility Bar */}
        <div className="px-4 py-2 border-t border-slate-100 bg-slate-50 flex justify-between items-center text-[10px] text-slate-400 font-bold">
          <div className="flex items-center gap-1">
            <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>Interactive AI Session</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyFullChat}
              disabled={messages.length <= 1}
              className="flex items-center gap-1 px-2 py-1 bg-white border border-slate-200 hover:border-slate-300 text-slate-600 rounded-lg cursor-pointer transition-colors disabled:opacity-40"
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
              className="flex items-center gap-1 px-2 py-1 bg-white border border-slate-200 hover:border-slate-300 text-slate-600 hover:text-red-600 rounded-lg cursor-pointer transition-colors"
              title="Reset counseling session"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Session</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
