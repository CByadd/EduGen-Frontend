import { useEffect, useState, useMemo } from "react";
import {
  getPaper,
  getQuestionBank,
  getQuickCards,
  submitAttempt,
  getQuickCardsSession
} from "./studentApi";
import {
  Lock,
  Unlock,
  RotateCw,
  Layers,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Radio,
  Search,
  Printer,
  Eye,
  EyeOff,
  Check,
  X,
  Loader2
} from "lucide-react";

function formatCollegeStd(val) {
  if (!val) return "II/IV/B";
  const s = String(val).trim();
  if (/^(I|II|III|IV)\/(I|II|III|IV|V|VI|VII|VIII)\/([A-Z])$/i.test(s)) return s.toUpperCase();
  const classMatch = s.match(/(?:class|std|grade)\s*(\d+)/i);
  if (classMatch) {
    const num = parseInt(classMatch[1], 10);
    if (num <= 8) return "I/I/A";
    if (num === 9) return "I/II/A";
    if (num === 10) return "II/III/A";
    if (num === 11) return "II/IV/B";
    if (num === 12) return "III/VI/A";
    return "IV/VIII/A";
  }
  return s;
}

const QUESTION_TYPES = {
  MCQ: "MCQ",
  TRUE_FALSE: "True / False",
  SHORT_ANSWER: "Short Answer",
  DESCRIPTIVE: "Descriptive"
};

function EntryScreen({ onEnterPaper, onEnterQuickCards, onEnterQuestionBank }) {
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) {
      setError("Please enter a code.");
      return;
    }

    // Direct Question Bank code detection (e.g. QB-12 or QB12)
    if (cleanCode.startsWith("QB-") || cleanCode.startsWith("QB")) {
      const qbId = cleanCode.replace(/^QB-?/, "");
      setLoading(true);
      setError("");
      try {
        const bankData = await getQuestionBank(qbId);
        onEnterQuestionBank({ paper: bankData, studentName: name.trim() || "Student" });
      } catch (err) {
        try {
          const cached =
            localStorage.getItem(`edugen_shared_qb_${qbId}`) ||
            localStorage.getItem("edugen_shared_qb_latest");
          if (cached) {
            onEnterQuestionBank({
              paper: JSON.parse(cached),
              studentName: name.trim() || "Student",
            });
            return;
          }
        } catch (e) {}
        setError(`Question Bank "${cleanCode}" not found or link has expired.`);
      } finally {
        setLoading(false);
      }
      return;
    }

    // Direct QuickCard code detection
    if (cleanCode.startsWith("QC-") || cleanCode.startsWith("QC")) {
      setLoading(true);
      setError("");
      try {
        await getQuickCardsSession(cleanCode);
        onEnterQuickCards(cleanCode);
      } catch (err) {
        setError(`QuickCards session "${cleanCode}" not found or expired.`);
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!name.trim()) {
      setError("Enter your name for paper assessment.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const paper = await getPaper(cleanCode);
      onEnterPaper({ paper, studentName: name.trim() });
    } catch (err) {
      // Fallback: check if it's a QuickCards session code without QC- prefix
      try {
        await getQuickCardsSession(cleanCode);
        onEnterQuickCards(cleanCode);
      } catch {
        setError(err.message || "Invalid code entered.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] px-4">
      <form onSubmit={handleSubmit} className="w-full max-w-sm bg-white border border-[#E2E8F0] rounded-[8px] shadow-[0_4px_16px_rgba(15,23,42,0.06)] p-5 space-y-3.5">
        <div className="text-center pb-1">
          <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center">
            <img
              src="/college_logo.png"
              alt="EduGen"
              onError={(e) => { e.target.src = "/logo.png"; }}
              className="h-full w-full object-contain"
            />
          </div>
          <h1 className="text-base font-bold text-[#0F172A]">EduGen Student Portal</h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Enter Paper Code, Question Bank Code (QB-...), or QuickCards Code.
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#334155] mb-1">
            Access Code (Paper, Question Bank, or QuickCards)
          </label>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full h-8.5 border border-[#E2E8F0] rounded-[6px] px-3 py-1.5 text-xs sm:text-sm text-[#0F172A] focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15 uppercase font-medium"
            placeholder="e.g. QB-12, 12, or QC-482"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#334155] mb-1">
            Your Full Name <span className="text-[11px] font-normal text-[#94A3B8]">(Optional for Question Bank)</span>
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full h-8.5 border border-[#E2E8F0] rounded-[6px] px-3 py-1.5 text-xs sm:text-sm text-[#0F172A] focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
            placeholder="Enter your name"
          />
        </div>

        {error && <p className="text-xs text-[#DC2626]">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full h-8.5 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white rounded-[6px] text-xs font-medium cursor-pointer transition-all disabled:opacity-60 shadow-[0_1px_2px_rgba(29,78,216,0.12)] flex items-center justify-center gap-1.5"
        >
          {loading ? "Connecting..." : "Open Assessment / Question Bank"}
        </button>
      </form>
    </div>
  );
}


function MenuScreen({ paper, onPick, onBack }) {
  return (
    <div className="min-h-screen bg-[#F8FAFC] px-4 py-8">
      <div className="max-w-sm mx-auto bg-white border border-[#E2E8F0] rounded-[8px] shadow-[0_4px_16px_rgba(15,23,42,0.06)] p-5 space-y-3.5">
        <button onClick={onBack} className="text-xs text-[#64748B] hover:text-[#0F172A] cursor-pointer">&larr; Back</button>
        <div>
          <h1 className="text-sm font-bold text-[#0F172A]">{paper.title}</h1>
          <p className="text-xs text-[#64748B]">
            {paper.subject}{paper.class_name ? ` · ${formatCollegeStd(paper.class_name)}` : ""}
          </p>
        </div>

        <button
          onClick={() => onPick("question-bank")}
          className="w-full bg-[#F0FDF4] hover:bg-[#DCFCE7] text-[#15803D] rounded-[6px] py-2 text-xs font-semibold border border-[#BBF7D0] cursor-pointer transition-all flex items-center justify-center gap-1.5"
        >
          <BookOpen size={14} />
          Browse Question Bank & Solutions
        </button>

        <button
          onClick={() => onPick("quiz")}
          className="w-full bg-[#1D4ED8] hover:bg-[#1E40AF] text-white rounded-[6px] py-2 text-xs font-semibold cursor-pointer transition-all flex items-center justify-center gap-1.5"
        >
          <Radio size={14} />
          Take Timed Quiz
        </button>

        <button
          onClick={() => onPick("quickcards")}
          className="w-full bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] rounded-[6px] py-2 text-xs font-semibold border border-[#BFDBFE] cursor-pointer transition-all flex items-center justify-center gap-1.5"
        >
          <Layers size={14} />
          QuickCards Flashcards
        </button>
      </div>
    </div>
  );
}

function StudentQuestionBankScreen({ paper, onTakeQuiz, onBack }) {
  const [activeTab, setActiveTab] = useState("all"); // 'all' | 'mcq' | '2m' | '16m'
  const [search, setSearch] = useState("");
  const [expandedSolutions, setExpandedSolutions] = useState({});
  const [studentChoices, setStudentChoices] = useState({});
  const [expandAll, setExpandAll] = useState(false);

  const rawQuestions = paper?.questions || [];

  const isMCQ = (q) =>
    q.question_type === QUESTION_TYPES.MCQ ||
    q.question_type === "MCQ" ||
    (Array.isArray(q.options) && q.options.length > 0) ||
    Number(q.marks) === 1;

  const is2M = (q) =>
    Number(q.marks) === 2 ||
    /short/i.test(q.question_type || "") ||
    /define|state|what is|give/i.test(q.question_text || "");

  const is16M = (q) =>
    Number(q.marks) >= 16 ||
    /16\s*m|descriptive|long/i.test(q.question_type || "") ||
    /\(i\)|\(ii\)|two 8 mark/i.test(q.question_text || "");

  const counts = useMemo(() => {
    let mcq = 0;
    let twoM = 0;
    let sixteenM = 0;
    rawQuestions.forEach((q) => {
      if (is16M(q)) sixteenM++;
      else if (is2M(q)) twoM++;
      else if (isMCQ(q)) mcq++;
    });
    return { all: rawQuestions.length, mcq, twoM, sixteenM };
  }, [rawQuestions]);

  const filteredQuestions = useMemo(() => {
    return rawQuestions.filter((q) => {
      if (activeTab === "mcq" && !isMCQ(q)) return false;
      if (activeTab === "2m" && !is2M(q)) return false;
      if (activeTab === "16m" && !is16M(q)) return false;

      if (search.trim()) {
        const s = search.toLowerCase();
        const text = (q.question_text || "").toLowerCase();
        const ans = (q.answer || "").toLowerCase();
        const exp = (q.explanation || "").toLowerCase();
        if (!text.includes(s) && !ans.includes(s) && !exp.includes(s)) return false;
      }
      return true;
    });
  }, [rawQuestions, activeTab, search]);

  const toggleSolution = (id) => {
    setExpandedSolutions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleToggleExpandAll = () => {
    const next = !expandAll;
    setExpandAll(next);
    const map = {};
    rawQuestions.forEach((q) => {
      map[q.question_id || q.id] = next;
    });
    setExpandedSolutions(map);
  };

  const handleSelectMCQ = (qId, optionLabel) => {
    setStudentChoices((prev) => ({ ...prev, [qId]: optionLabel }));
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-16">
      {/* Top Navbar */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0] px-4 py-2.5 shadow-xs">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              onClick={onBack}
              className="p-1.5 rounded-[6px] text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer transition-colors"
              title="Back"
            >
              <ChevronLeft size={18} />
            </button>
            <div className="flex items-center gap-2">
              <img
                src="/college_logo.png"
                alt="College Crest"
                onError={(e) => { e.target.src = "/logo.png"; }}
                className="w-7 h-7 object-contain rounded"
              />
              <div>
                <h1 className="text-xs sm:text-sm font-bold text-[#0F172A] leading-tight flex items-center gap-1.5">
                  <span>{paper.title || `${paper.subject} Question Bank`}</span>
                  <span className="text-[10px] bg-blue-100 text-blue-800 font-semibold px-1.5 py-0.2 rounded">
                    Student Question Bank
                  </span>
                </h1>
                <p className="text-[11px] text-[#64748B]">
                  {paper.subject} · Year/Sem: {formatCollegeStd(paper.class_name)} · {rawQuestions.length} Questions
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] border border-[#CBD5E1] text-[#334155] hover:bg-[#F8FAFC] text-xs font-medium cursor-pointer"
            >
              <Printer size={13} /> Print / PDF
            </button>
            {onTakeQuiz && (
              <button
                onClick={onTakeQuiz}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[6px] bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-semibold cursor-pointer shadow-xs"
              >
                <Radio size={13} /> Take Practice Quiz
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-4xl mx-auto px-4 pt-4 space-y-4">
        {/* Banner with Overview */}
        <div className="bg-gradient-to-r from-blue-900 to-indigo-950 text-white rounded-[12px] p-4 sm:p-5 shadow-sm space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-semibold text-blue-200 uppercase tracking-wider block">
                Academic Curriculum Repository
              </span>
              <h2 className="text-base sm:text-lg font-bold">
                {paper.subject} — Student Question Bank & Solutions
              </h2>
            </div>
            <div className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-[8px] text-xs font-semibold">
              <BookOpen size={14} className="text-blue-300" />
              <span>{rawQuestions.length} Questions Available</span>
            </div>
          </div>
          <p className="text-xs text-blue-100/90 leading-relaxed max-w-2xl">
            Only the questions selected by your instructor are included here. You can filter by MCQs, 2-mark conceptual questions (Part A), or comprehensive 16-mark questions (Part B with two 8-mark subparts), and click on any question to view its official solution and marking scheme.
          </p>
        </div>

        {/* Filter Bar & Category Pills */}
        <div className="bg-white border border-[#E2E8F0] rounded-[10px] p-3 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Category tabs */}
            <div className="flex flex-wrap items-center gap-1.5 bg-[#F1F5F9] p-1 rounded-[8px] text-xs font-semibold">
              <button
                onClick={() => setActiveTab("all")}
                className={`px-3 py-1 rounded-[6px] cursor-pointer transition-all ${
                  activeTab === "all"
                    ? "bg-white text-[#1D4ED8] shadow-sm font-bold"
                    : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                All Questions ({counts.all})
              </button>
              <button
                onClick={() => setActiveTab("mcq")}
                className={`px-3 py-1 rounded-[6px] cursor-pointer transition-all ${
                  activeTab === "mcq"
                    ? "bg-white text-[#1D4ED8] shadow-sm font-bold"
                    : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                MCQs · 1 Mark ({counts.mcq})
              </button>
              <button
                onClick={() => setActiveTab("2m")}
                className={`px-3 py-1 rounded-[6px] cursor-pointer transition-all ${
                  activeTab === "2m"
                    ? "bg-white text-[#1D4ED8] shadow-sm font-bold"
                    : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                2 Marks · Part A ({counts.twoM})
              </button>
              <button
                onClick={() => setActiveTab("16m")}
                className={`px-3 py-1 rounded-[6px] cursor-pointer transition-all ${
                  activeTab === "16m"
                    ? "bg-white text-[#1D4ED8] shadow-sm font-bold"
                    : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                16 Marks · Part B ({counts.sixteenM})
              </button>
            </div>

            {/* Quick Action Toggle */}
            <button
              onClick={handleToggleExpandAll}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] hover:text-[#1E40AF] cursor-pointer px-2 py-1 rounded hover:bg-blue-50"
            >
              {expandAll ? <EyeOff size={13} /> : <Eye size={13} />}
              {expandAll ? "Collapse All Solutions" : "Expand All Solutions"}
            </button>
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8] w-3.5 h-3.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search question text, keywords, or formulas..."
              className="w-full h-8 pl-8 pr-3 text-xs border border-[#E2E8F0] rounded-[6px] focus:outline-none focus:border-[#1D4ED8] focus:ring-1 focus:ring-[#1D4ED8]/20 bg-[#F8FAFC]"
            />
          </div>
        </div>

        {/* Questions List */}
        <div className="space-y-3">
          {filteredQuestions.length === 0 ? (
            <div className="bg-white border border-[#E2E8F0] rounded-[8px] p-8 text-center text-[#64748B]">
              <BookOpen className="w-8 h-8 text-[#94A3B8] mx-auto mb-2 opacity-50" />
              <p className="text-xs font-medium">No questions found matching this filter.</p>
            </div>
          ) : (
            filteredQuestions.map((q, idx) => {
              const qId = q.question_id || q.id;
              const isSolutionOpen = expandedSolutions[qId] || expandAll;
              const isMcqQ = isMCQ(q);
              const is2mQ = is2M(q);
              const is16mQ = is16M(q);
              const studentChoice = studentChoices[qId];

              return (
                <div
                  key={qId}
                  className="bg-white border border-[#E2E8F0] rounded-[10px] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-3 transition-all hover:border-[#CBD5E1]"
                >
                  {/* Card Header: Badges & Marks */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1F5F9] pb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#F1F5F9] text-[#334155] border border-[#E2E8F0]">
                        Q{idx + 1}
                      </span>

                      {isMcqQ && (
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                          MCQ · 1 Mark
                        </span>
                      )}

                      {is2mQ && (
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Part A · 2 Marks
                        </span>
                      )}

                      {is16mQ && (
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200">
                          Part B · 16 Marks (8M + 8M)
                        </span>
                      )}

                      {q.difficulty && (
                        <span className="text-[10px] text-[#64748B] font-medium hidden sm:inline">
                          Level: {q.difficulty}
                        </span>
                      )}
                    </div>

                    <div className="text-xs font-bold text-[#0F172A]">
                      {q.marks || (is16mQ ? 16 : is2mQ ? 2 : 1)} Mark{(q.marks > 1 || is16mQ || is2mQ) ? "s" : ""}
                    </div>
                  </div>

                  {/* Question Content */}
                  <div className="text-xs sm:text-sm font-semibold text-[#0F172A] leading-relaxed whitespace-pre-line">
                    {q.question_text || q.questionText}
                  </div>

                  {/* Interactive Options if MCQ */}
                  {isMcqQ && Array.isArray(q.options) && q.options.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[11px] font-medium text-[#64748B]">
                        Click an option to test your knowledge:
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt) => {
                          const optLabel = opt.label || opt.id;
                          const isSelected = studentChoice === optLabel;
                          const isCorrect =
                            opt.is_correct ||
                            optLabel === (q.answer || q.correct_answer || q.correctAnswer);

                          let buttonStyle = "bg-[#F8FAFC] border-[#E2E8F0] text-[#334155] hover:bg-[#F1F5F9]";
                          if (studentChoice) {
                            if (isSelected) {
                              buttonStyle = isCorrect
                                ? "bg-emerald-50 border-emerald-500 text-emerald-800 ring-1 ring-emerald-500 font-bold"
                                : "bg-rose-50 border-rose-500 text-rose-800 font-semibold";
                            } else if (isCorrect) {
                              buttonStyle = "bg-emerald-50/60 border-emerald-300 text-emerald-700 font-medium";
                            }
                          }

                          return (
                            <button
                              key={optLabel}
                              type="button"
                              onClick={() => handleSelectMCQ(qId, optLabel)}
                              className={`flex items-start gap-2.5 p-2.5 rounded-[8px] border text-left text-xs transition-all cursor-pointer ${buttonStyle}`}
                            >
                              <span className="font-bold shrink-0">{optLabel}.</span>
                              <span className="flex-1">{opt.option_text || opt.text}</span>
                              {studentChoice && isCorrect && (
                                <Check size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                              )}
                              {studentChoice && isSelected && !isCorrect && (
                                <X size={14} className="text-rose-600 shrink-0 mt-0.5" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Expand Solution Button & Card */}
                  <div className="pt-1 border-t border-[#F8FAFC]">
                    <button
                      type="button"
                      onClick={() => toggleSolution(qId)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-xs font-semibold cursor-pointer transition-all ${
                        isSolutionOpen
                          ? "bg-[#DCFCE7] text-[#15803D] hover:bg-[#BBF7D0]"
                          : "bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0] hover:text-[#0F172A]"
                      }`}
                    >
                      {isSolutionOpen ? <EyeOff size={13} /> : <Eye size={13} />}
                      <span>{isSolutionOpen ? "Hide Solution" : "View Model Answer & Marking Scheme"}</span>
                    </button>

                    {isSolutionOpen && (
                      <div className="mt-2.5 bg-gradient-to-br from-[#F0FDF4] to-[#F8FAFC] border border-[#86EFAC] rounded-[8px] p-3.5 space-y-2 text-xs">
                        {(q.answer || q.correct_answer || q.correctAnswer) && (
                          <div className="space-y-0.5">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#15803D] block">
                              Model Answer / Solution:
                            </span>
                            <div className="font-medium text-[#14532D] leading-relaxed whitespace-pre-line">
                              {q.answer || q.correct_answer || q.correctAnswer}
                            </div>
                          </div>
                        )}

                        {q.explanation && (
                          <div className="space-y-0.5 pt-1.5 border-t border-[#DCFCE7]">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#166534] block">
                              Step-by-Step Working & Marking Rubric:
                            </span>
                            <div className="text-[#1E3A1A] leading-relaxed whitespace-pre-line">
                              {q.explanation}
                            </div>
                          </div>
                        )}

                        {!q.answer && !q.correct_answer && !q.correctAnswer && !q.explanation && (
                          <p className="text-[11px] text-[#64748B] italic">
                            Comprehensive solution guide will be reviewed by the course instructor during lecture.
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
}

function QuizScreen({ paper, studentName, onSubmitted, onBack }) {
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [activeQuestionIdx, setActiveQuestionIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(() => {
    const mins = paper.duration_minutes || (paper.questions ? Math.max(10, paper.questions.length * 2) : 20);
    return mins * 60;
  });

  const questions = paper.questions || [];
  const totalQuestions = questions.length;
  const answeredCount = Object.keys(answers).filter((k) => answers[k] && String(answers[k]).trim().length > 0).length;
  const progressPct = totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

  // Countdown timer
  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const setAnswer = (questionId, value) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const clearAnswer = (questionId) => {
    setAnswers((prev) => {
      const copy = { ...prev };
      delete copy[questionId];
      return copy;
    });
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    setError("");
    try {
      const payload = {
        student_name: studentName,
        answers: questions.map((q) => ({
          question_id: q.question_id || q.id,
          response: answers[q.question_id || q.id] || ""
        }))
      };

      let resultData;
      try {
        resultData = await submitAttempt(paper.id, payload);
      } catch (apiErr) {
        // Fallback local grading if backend offline
        const localResults = questions.map((q) => {
          const resp = answers[q.question_id || q.id] || "";
          const correct = q.answer || q.correct_answer || (q.options?.find((o) => o.is_correct)?.label);
          const isCorrect = resp && correct && String(resp).trim().toLowerCase().startsWith(String(correct).trim().toLowerCase());
          return {
            question_id: q.question_id || q.id,
            question_text: q.question_text,
            student_response: resp,
            correct_answer: correct || "Verified in Class",
            explanation: q.explanation || "Reviewed by course instructor.",
            correct: Boolean(isCorrect),
            marks_awarded: isCorrect ? (q.marks || 1) : 0,
            marks_total: q.marks || 1
          };
        });
        const score = localResults.reduce((sum, r) => sum + r.marks_awarded, 0);
        const totalMarks = localResults.reduce((sum, r) => sum + r.marks_total, 0);
        resultData = {
          student_name: studentName,
          score,
          total_marks: totalMarks,
          percentage: totalMarks > 0 ? Math.round((score / totalMarks) * 100) : 0,
          results: localResults
        };
      }

      // Save to local storage for teacher gradebook fallback
      try {
        const key = `edugen_attempts_${paper.id}`;
        const existing = JSON.parse(localStorage.getItem(key) || "[]");
        existing.unshift({
          id: Date.now(),
          student_name: studentName,
          score: resultData.score,
          total_marks: resultData.total_marks,
          percentage: resultData.percentage,
          submitted_at: new Date().toLocaleTimeString(),
          details: { answers: payload.answers, results: resultData.results }
        });
        localStorage.setItem(key, JSON.stringify(existing));
      } catch (e) {}

      onSubmitted(resultData);
    } catch (err) {
      setError(err.message || "Failed to submit quiz");
    } finally {
      setSubmitting(false);
    }
  };

  const scrollToQuestion = (idx) => {
    setActiveQuestionIdx(idx);
    const el = document.getElementById(`q-card-${idx}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24">
      {/* Sticky Test Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#E2E8F0] shadow-[0_1px_3px_rgba(15,23,42,0.04)] px-4 py-2.5">
        <div className="max-w-3xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              onClick={onBack}
              className="text-xs text-[#64748B] hover:text-[#0F172A] cursor-pointer flex items-center gap-1 font-semibold"
            >
              &larr; Exit
            </button>
            <div className="h-4 w-px bg-[#E2E8F0]" />
            <div>
              <h1 className="text-xs sm:text-sm font-bold text-[#0F172A] truncate max-w-[200px] sm:max-w-xs">
                {paper.title}
              </h1>
              <p className="text-[10px] text-[#64748B]">
                {paper.subject || "Online Test"}{paper.class_name ? ` · ${formatCollegeStd(paper.class_name)}` : ""}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Countdown Clock */}
            <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] text-xs font-mono font-bold border ${
              timeLeft < 300
                ? "bg-rose-50 text-rose-700 border-rose-200 animate-pulse"
                : "bg-blue-50 text-[#1D4ED8] border-blue-200"
            }`}>
              <Radio size={13} className={timeLeft < 300 ? "text-rose-600" : "text-[#1D4ED8]"} />
              <span>{formatTime(timeLeft)}</span>
            </div>

            {/* Student Name Chip */}
            <div className="hidden sm:flex items-center gap-1.5 bg-[#F1F5F9] border border-[#E2E8F0] rounded-full px-2.5 py-0.5 text-xs text-[#334155] font-semibold">
              <span className="h-2 w-2 rounded-full bg-[#16A34A]" />
              <span>{studentName}</span>
            </div>
          </div>
        </div>

        {/* Progress Bar & Answered Counter */}
        <div className="max-w-3xl mx-auto mt-2 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#64748B]">
            <span>Progress: {answeredCount} of {totalQuestions} Answered</span>
            <span className="text-[#1D4ED8]">{progressPct}% Complete</span>
          </div>
          <div className="w-full bg-[#E2E8F0] h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-[#1D4ED8] h-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </header>

      {/* Main Quiz Body */}
      <main className="max-w-3xl mx-auto px-4 pt-4 space-y-4">
        {/* Question Palette Navigation Pills */}
        <div className="bg-white border border-[#E2E8F0] rounded-[8px] p-2.5 shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] block mb-1.5">
            Question Palette (Click to jump):
          </span>
          <div className="flex flex-wrap gap-1.5">
            {questions.map((q, idx) => {
              const qId = q.question_id || q.id;
              const hasAns = Boolean(answers[qId] && String(answers[qId]).trim().length > 0);
              const isActive = activeQuestionIdx === idx;
              return (
                <button
                  key={qId}
                  type="button"
                  onClick={() => scrollToQuestion(idx)}
                  className={`h-7 min-w-[28px] px-2 rounded text-xs font-bold cursor-pointer transition-all ${
                    isActive
                      ? "ring-2 ring-[#1D4ED8] bg-[#1D4ED8] text-white"
                      : hasAns
                      ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                      : "bg-[#F1F5F9] text-[#64748B] border border-[#E2E8F0] hover:bg-[#E2E8F0]"
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>

        {/* Question Cards */}
        <div className="space-y-3.5">
          {questions.map((q, idx) => {
            const qId = q.question_id || q.id;
            const currentVal = answers[qId] || "";
            const isMCQ =
              q.question_type === QUESTION_TYPES.MCQ ||
              q.question_type === "MCQ" ||
              (Array.isArray(q.options) && q.options.length > 0) ||
              Number(q.marks) === 1;

            return (
              <div
                key={qId}
                id={`q-card-${idx}`}
                onClick={() => setActiveQuestionIdx(idx)}
                className={`bg-white border rounded-[10px] p-4 sm:p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-3.5 transition-all ${
                  activeQuestionIdx === idx
                    ? "border-[#1D4ED8] ring-1 ring-[#1D4ED8]/20 shadow-md"
                    : "border-[#E2E8F0] hover:border-[#CBD5E1]"
                }`}
              >
                {/* Header: Number & Type */}
                <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
                      Question {idx + 1}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                      {isMCQ ? "Multiple Choice" : q.question_type || "Question"}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-[#0F172A]">
                    {q.marks || 1} Mark{(q.marks > 1) ? "s" : ""}
                  </span>
                </div>

                {/* Question Text */}
                <div className="text-xs sm:text-sm font-semibold text-[#0F172A] leading-relaxed whitespace-pre-line">
                  {q.question_text || q.questionText}
                </div>

                {/* MCQ Interactive Options */}
                {isMCQ && Array.isArray(q.options) && q.options.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt) => {
                        const optLabel = opt.label || opt.id;
                        const optText = opt.option_text || opt.text || "";
                        const fullValue = `${optLabel}. ${optText}`;
                        const isSelected =
                          currentVal === fullValue ||
                          currentVal === optLabel ||
                          currentVal.startsWith(`${optLabel}.`);

                        return (
                          <div
                            key={optLabel}
                            onClick={() => setAnswer(qId, fullValue)}
                            className={`flex items-start gap-2.5 p-3 rounded-[8px] border text-left text-xs transition-all cursor-pointer select-none ${
                              isSelected
                                ? "bg-[#EFF6FF] border-[#1D4ED8] text-[#1D4ED8] ring-1 ring-[#1D4ED8] font-bold shadow-xs"
                                : "bg-[#F8FAFC] border-[#E2E8F0] text-[#334155] hover:bg-[#F1F5F9] hover:border-[#CBD5E1]"
                            }`}
                          >
                            <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold border transition-colors ${
                              isSelected
                                ? "bg-[#1D4ED8] text-white border-[#1D4ED8]"
                                : "bg-white text-[#64748B] border-[#CBD5E1]"
                            }`}>
                              {optLabel}
                            </span>
                            <span className="flex-1 mt-0.5 leading-snug">
                              {optText}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {currentVal && (
                      <div className="flex justify-end pt-1">
                        <button
                          type="button"
                          onClick={() => clearAnswer(qId)}
                          className="text-[11px] text-[#64748B] hover:text-[#DC2626] font-medium cursor-pointer transition-colors"
                        >
                          Clear Selection
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* True / False Options */}
                {q.question_type === QUESTION_TYPES.TRUE_FALSE && (
                  <div className="flex gap-3 pt-1">
                    {["True", "False"].map((val) => {
                      const isSelected = currentVal === val;
                      return (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setAnswer(qId, val)}
                          className={`flex-1 py-2.5 px-4 rounded-[8px] border text-xs font-bold transition-all cursor-pointer ${
                            isSelected
                              ? "bg-[#1D4ED8] text-white border-[#1D4ED8] shadow-sm"
                              : "bg-[#F8FAFC] text-[#334155] border-[#E2E8F0] hover:bg-[#F1F5F9]"
                          }`}
                        >
                          {val}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Short / Descriptive Textarea */}
                {!isMCQ && q.question_type !== QUESTION_TYPES.TRUE_FALSE && (
                  <div className="space-y-1.5 pt-1">
                    <textarea
                      value={currentVal}
                      onChange={(e) => setAnswer(qId, e.target.value)}
                      rows={q.marks >= 16 ? 5 : 3}
                      className="w-full border border-[#CBD5E1] rounded-[8px] p-2.5 text-xs text-[#0F172A] focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15 font-sans"
                      placeholder="Type your response here..."
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {error && (
          <div className="p-3 rounded-[8px] bg-rose-50 border border-rose-200 text-xs text-rose-700">
            {error}
          </div>
        )}
      </main>

      {/* Floating Bottom Action Bar */}
      <footer className="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-[#E2E8F0] shadow-[0_-4px_16px_rgba(15,23,42,0.06)] px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-3">
          <div className="text-xs text-[#64748B]">
            <span className="font-bold text-[#0F172A]">{answeredCount}</span> of {totalQuestions} answered
            {totalQuestions - answeredCount > 0 && (
              <span className="text-[#D97706] ml-1.5 font-medium hidden sm:inline">
                ({totalQuestions - answeredCount} remaining)
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="bg-[#1D4ED8] hover:bg-[#1E40AF] text-white px-5 py-2 rounded-[6px] text-xs font-bold cursor-pointer transition-all disabled:opacity-60 shadow-sm flex items-center gap-1.5"
            >
              {submitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  <span>Grading & Submitting...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 size={14} />
                  <span>Submit Test & View Results</span>
                </>
              )}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

function ResultScreen({ result, onDone }) {
  const score = result.score ?? 0;
  const total = result.total_marks ?? 10;
  const percentage = result.percentage ?? (total > 0 ? Math.round((score / total) * 100) : 0);
  const results = result.results || [];

  const correctCount = results.filter((r) => r.correct === true).length;
  const incorrectCount = results.filter((r) => r.correct === false).length;

  let gradeTitle = "Outstanding Performance! 🌟";
  let gradeBadge = "bg-emerald-100 text-emerald-800 border-emerald-300";
  if (percentage < 40) {
    gradeTitle = "Needs Improvement ✍️";
    gradeBadge = "bg-rose-100 text-rose-800 border-rose-300";
  } else if (percentage < 60) {
    gradeTitle = "Good Effort! 👍";
    gradeBadge = "bg-amber-100 text-amber-800 border-amber-300";
  } else if (percentage < 80) {
    gradeTitle = "Very Good! 🎯";
    gradeBadge = "bg-blue-100 text-blue-800 border-blue-300";
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] px-4 py-8">
      <div className="max-w-2xl mx-auto space-y-5">
        {/* Celebration Hero Card */}
        <div className="bg-white border border-[#E2E8F0] rounded-[12px] shadow-[0_4px_20px_rgba(15,23,42,0.06)] p-6 text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-[#1D4ED8]">
            <CheckCircle2 size={28} />
          </div>

          <div className="space-y-1">
            <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold border ${gradeBadge}`}>
              {gradeTitle}
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-[#0F172A]">
              Test Submitted Successfully!
            </h1>
            <p className="text-xs text-[#64748B]">
              Student: <strong className="text-[#0F172A]">{result.student_name || "Student"}</strong> · Results sent to course instructor.
            </p>
          </div>

          {/* Big Score Display */}
          <div className="my-3 py-3 px-6 rounded-[10px] bg-gradient-to-b from-[#EFF6FF] to-white border border-[#BFDBFE] inline-block">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8] block">
              Your Final Score
            </span>
            <div className="text-4xl sm:text-5xl font-black text-[#0F172A] font-mono my-1">
              {score} <span className="text-lg sm:text-2xl font-medium text-[#64748B]">/ {total}</span>
            </div>
            <span className="text-xs font-bold text-[#1D4ED8]">{percentage}% Score</span>
          </div>

          {/* Summary Pills */}
          <div className="grid grid-cols-3 gap-2 max-w-sm mx-auto pt-1">
            <div className="p-2 rounded-[6px] bg-[#F8FAFC] border border-[#E2E8F0]">
              <span className="text-[10px] text-[#64748B] block">Total</span>
              <strong className="text-xs text-[#0F172A]">{results.length || total}</strong>
            </div>
            <div className="p-2 rounded-[6px] bg-emerald-50 border border-emerald-200">
              <span className="text-[10px] text-emerald-700 block">Correct</span>
              <strong className="text-xs text-emerald-800">+{correctCount}</strong>
            </div>
            <div className="p-2 rounded-[6px] bg-rose-50 border border-rose-200">
              <span className="text-[10px] text-rose-700 block">Incorrect</span>
              <strong className="text-xs text-rose-800">{incorrectCount}</strong>
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={onDone}
              className="w-full sm:w-auto px-6 py-2 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white rounded-[6px] text-xs font-bold cursor-pointer transition-all shadow-sm"
            >
              Return to Student Portal
            </button>
          </div>
        </div>

        {/* Detailed Question Review */}
        {results.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs sm:text-sm font-bold text-[#0F172A]">
                Comprehensive Question Review & Explanations:
              </h2>
              <span className="text-[11px] text-[#64748B]">
                {correctCount} of {results.length} Correct
              </span>
            </div>

            <div className="space-y-3">
              {results.map((r, idx) => (
                <div
                  key={idx}
                  className={`bg-white border rounded-[10px] p-4 shadow-xs space-y-2.5 ${
                    r.correct
                      ? "border-emerald-300"
                      : "border-rose-300"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-semibold text-xs sm:text-sm text-[#0F172A] leading-snug">
                      Q{idx + 1}. {r.question_text}
                    </div>
                    <span className={`shrink-0 flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded ${
                      r.correct
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-rose-100 text-rose-800"
                    }`}>
                      {r.correct ? "✓ Correct (+1)" : "✕ Incorrect (0)"}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs pt-1">
                    <div className="flex items-start gap-2">
                      <span className="font-medium text-[#64748B] min-w-[100px]">Your Answer:</span>
                      <span className={`font-semibold ${r.correct ? "text-emerald-800" : "text-rose-800"}`}>
                        {r.student_response || "(Not answered)"}
                      </span>
                    </div>

                    {!r.correct && r.correct_answer && (
                      <div className="flex items-start gap-2">
                        <span className="font-medium text-[#64748B] min-w-[100px]">Correct Answer:</span>
                        <span className="font-bold text-emerald-800">
                          {r.correct_answer}
                        </span>
                      </div>
                    )}
                  </div>

                  {r.explanation && (
                    <div className="mt-2 p-2.5 rounded-[6px] bg-[#F8FAFC] border border-[#E2E8F0] text-[11px] text-[#334155] leading-relaxed">
                      <strong className="text-[#0F172A] block mb-0.5">Explanation & Working:</strong>
                      {r.explanation}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function QuickCardsScreen({ paper, onBack }) {
  const [cards, setCards] = useState(null);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getQuickCards(paper.id)
      .then(setCards)
      .catch((err) => setError(err.message));
  }, [paper.id]);

  if (error) {
    return <div className="p-6 text-xs text-[#DC2626] text-center">{error}</div>;
  }

  if (!cards) {
    return <div className="p-6 text-xs text-[#64748B] text-center">Loading QuickCards...</div>;
  }

  if (cards.length === 0) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] px-4 py-6">
        <div className="max-w-md mx-auto space-y-3">
          <button onClick={onBack} className="text-xs text-[#64748B] hover:text-[#0F172A] cursor-pointer">&larr; Back</button>
          <p className="text-xs text-[#64748B] text-center">No QuickCards available for this paper.</p>
        </div>
      </div>
    );
  }

  const card = cards[index];

  const step = (delta) => {
    setFlipped(false);
    setIndex((i) => (i + delta + cards.length) % cards.length);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] px-4 py-6 flex flex-col items-center">
      <div className="w-full max-w-md space-y-3">
        <button onClick={onBack} className="text-xs text-[#64748B] hover:text-[#0F172A] cursor-pointer">&larr; Back</button>
        <p className="text-xs text-[#94A3B8] text-center">Card {index + 1} of {cards.length}</p>

        <div
          onClick={() => setFlipped((f) => !f)}
          className="bg-white border border-[#E2E8F0] rounded-[8px] shadow-[0_4px_16px_rgba(15,23,42,0.06)] p-5 min-h-[180px] flex items-center justify-center text-center cursor-pointer select-none"
        >
          <p className="text-xs sm:text-sm font-medium text-[#0F172A]">{flipped ? card.answer : card.question_text}</p>
        </div>
        <p className="text-[11px] text-[#94A3B8] text-center">Tap card to flip</p>

        <div className="flex gap-2">
          <button onClick={() => step(-1)} className="flex-1 border border-[#E2E8F0] rounded-[6px] py-1.5 text-xs text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer">
            Prev
          </button>
          <button onClick={() => step(1)} className="flex-1 bg-[#1D4ED8] text-white rounded-[6px] py-1.5 text-xs font-semibold cursor-pointer hover:bg-[#1E40AF]">
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

function QuickCardsLiveStudentScreen({ sessionCode, onExit }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [flipped, setFlipped] = useState(false);
  const [shakeLocked, setShakeLocked] = useState(false);
  const [lockWarning, setLockWarning] = useState(false);
  const [selfPaced, setSelfPaced] = useState(false);
  const [selfPacedIndex, setSelfPacedIndex] = useState(0);

  // Live polling every 1.2s
  useEffect(() => {
    let mounted = true;
    const fetchSession = async () => {
      try {
        const data = await getQuickCardsSession(sessionCode);
        if (!mounted) return;
        setSession((prev) => {
          // If question changed on teacher side, reset local flip
          if (prev && prev.currentIndex !== data.currentIndex) {
            setFlipped(false);
          }
          // If teacher re-locked, reset flip
          if (data.isAnswerRevealed === false && prev?.isAnswerRevealed === true) {
            setFlipped(false);
          }
          return data;
        });
        setLoading(false);
        setError("");
      } catch (err) {
        if (!mounted) return;
        setError(err.message || `QuickCards session "${sessionCode}" not found.`);
        setLoading(false);
      }
    };

    fetchSession();
    const interval = setInterval(fetchSession, 1200);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, [sessionCode]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3 bg-white border border-[#E2E8F0] p-6 rounded-[12px] shadow-sm max-w-sm w-full text-center">
          <div className="h-10 w-10 flex items-center justify-center">
            <img src="/logo.png" alt="EduGen" className="h-full w-full object-contain" />
          </div>
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-[#0F172A]">Connecting to QuickCards...</h2>
            <p className="text-xs text-[#64748B]">Joining session <span className="font-semibold text-[#1D4ED8]">{sessionCode}</span></p>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#94A3B8] pt-2">
            <span className="h-2 w-2 rounded-full bg-[#1D4ED8] animate-ping" />
            Loading deck cards
          </div>
        </div>
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-4">
        <div className="bg-white border border-[#FECACA] p-6 rounded-[12px] shadow-sm max-w-sm w-full text-center space-y-3.5">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#FEE2E2] text-[#DC2626]">
            <AlertCircle size={22} />
          </div>
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-[#0F172A]">QuickCards Session Error</h2>
            <p className="text-xs text-[#DC2626]">{error || "Unable to connect."}</p>
          </div>
          <p className="text-xs text-[#64748B]">
            Ask your teacher for an active QuickCards link or valid session code.
          </p>
          <button
            onClick={onExit}
            className="w-full bg-[#1D4ED8] hover:bg-[#1E40AF] text-white rounded-[6px] py-2 text-xs font-semibold cursor-pointer transition-all"
          >
            Back to Student Portal
          </button>
        </div>
      </div>
    );
  }

  const activeCards = session.cards || [];

  if (activeCards.length === 0) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-4">
        <div className="bg-white border border-[#E2E8F0] p-6 rounded-[12px] shadow-sm max-w-sm w-full text-center space-y-3">
          <p className="text-xs text-[#64748B]">This session currently contains no cards.</p>
          <button
            onClick={onExit}
            className="text-xs text-[#1D4ED8] hover:underline font-semibold cursor-pointer"
          >
            &larr; Return to Home
          </button>
        </div>
      </div>
    );
  }

  // If session is ended by teacher
  if (session.status === "FINISHED" && !selfPaced) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-4 py-8">
        <div className="max-w-md w-full bg-white border border-[#E2E8F0] rounded-[12px] shadow-[0_8px_30px_rgba(15,23,42,0.08)] p-6 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#DCFCE7] text-[#16A34A]">
            <CheckCircle2 size={28} />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#0F172A]">Live Test Completed!</h2>
            <p className="text-xs text-[#64748B] mt-1">
              Your teacher has completed the live session for:
            </p>
            <p className="text-xs font-bold text-[#0F172A] mt-0.5">{session.materialTitle}</p>
          </div>
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-[8px] p-3 text-xs text-[#475569]">
            Total Cards Practiced: <span className="font-bold text-[#0F172A]">{activeCards.length}</span>
          </div>
          <div className="flex flex-col gap-2 pt-1">
            <button
              onClick={() => {
                setSelfPaced(true);
                setSelfPacedIndex(0);
              }}
              className="w-full bg-[#1D4ED8] hover:bg-[#1E40AF] text-white rounded-[6px] py-2.5 text-xs font-semibold cursor-pointer transition-all shadow-sm flex items-center justify-center gap-1.5"
            >
              <BookOpen size={14} /> Review All Cards at Your Own Pace
            </button>
            <button
              onClick={onExit}
              className="w-full border border-[#E2E8F0] hover:bg-[#F1F5F9] text-[#475569] rounded-[6px] py-2 text-xs font-medium cursor-pointer transition-all"
            >
              Exit to Student Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentIndex = selfPaced ? selfPacedIndex : Math.min(session.currentIndex || 0, activeCards.length - 1);
  const currentCard = activeCards[currentIndex] || activeCards[0];
  const questionText = currentCard?.front || currentCard?.question_text || currentCard?.question || "No question content";
  const answerText = currentCard?.back || currentCard?.answer || "No answer content";
  const cardTag = currentCard?.tag || session.subject || "Key Concept";
  const isAllowedToFlip = selfPaced || session.isAnswerRevealed;

  const handleCardClick = () => {
    if (!isAllowedToFlip) {
      setShakeLocked(true);
      setLockWarning(true);
      setTimeout(() => setShakeLocked(false), 450);
      setTimeout(() => setLockWarning(false), 3000);
      return;
    }
    setFlipped((f) => !f);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] px-4 py-5 flex flex-col items-center">
      <div className="w-full max-w-xl space-y-3.5">
        {/* Top Navigation & Status Bar */}
        <div className="flex items-center justify-between">
          <button
            onClick={onExit}
            className="text-xs text-[#64748B] hover:text-[#0F172A] flex items-center gap-1 cursor-pointer"
          >
            <ChevronLeft size={14} /> Exit
          </button>

          {/* Live Indicator or Self-Paced badge */}
          {!selfPaced ? (
            <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#F0FDF4] border border-[#BBF7D0] text-[11px] font-semibold text-[#15803D]">
              <span className="h-2 w-2 rounded-full bg-[#16A34A] animate-pulse" />
              Live Class Sync ({session.sessionCode})
            </div>
          ) : (
            <div className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[11px] font-semibold text-[#1D4ED8]">
              Self-Paced Review Mode
            </div>
          )}
        </div>

        {/* Material & Progress Header */}
        <div className="bg-white border border-[#E2E8F0] rounded-[10px] p-3.5 shadow-sm space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#94A3B8] block">
                QuickCards Material
              </span>
              <h1 className="text-xs sm:text-sm font-bold text-[#0F172A] line-clamp-1">
                {session.materialTitle}
              </h1>
            </div>
            <div className="text-right">
              <span className="text-xs font-bold text-[#1D4ED8]">
                Card {currentIndex + 1} of {activeCards.length}
              </span>
            </div>
          </div>

          {/* Progress bar */}
          <div className="w-full bg-[#F1F5F9] h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-[#1D4ED8] h-full transition-all duration-300"
              style={{ width: `${((currentIndex + 1) / activeCards.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Status Notification Banner */}
        <div className="flex items-center justify-center">
          {isAllowedToFlip ? (
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#F0FDF4] text-[#15803D] border border-[#86EFAC] shadow-xs">
              <Unlock size={13} />
              <span>Teacher Unlocked Answer • Tap card or button to flip</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#EFF6FF] text-[#1E40AF] border border-[#BFDBFE] shadow-xs">
              <Lock size={13} />
              <span>Question Only • Answer is locked by teacher</span>
            </div>
          )}
        </div>

        {/* Lock Shake Toast Warning */}
        {lockWarning && !isAllowedToFlip && (
          <div className="p-2 rounded-[6px] bg-[#FEF2F2] border border-[#FECACA] text-center text-xs font-medium text-[#DC2626] animate-fadeIn flex items-center justify-center gap-1.5">
            <Lock size={12} /> The answer is locked. Your teacher will reveal it when ready!
          </div>
        )}

        {/* Interactive Flashcard Stage */}
        <div
          onClick={handleCardClick}
          className={`relative min-h-[260px] sm:min-h-[290px] w-full rounded-[14px] border p-6 sm:p-8 flex flex-col justify-between text-center select-none transition-all duration-300 shadow-[0_6px_20px_rgba(15,23,42,0.05)] cursor-pointer ${
            shakeLocked ? "animate-lock-shake" : ""
          } ${
            flipped && isAllowedToFlip
              ? "bg-gradient-to-b from-[#F0FDF4] to-white border-[#86EFAC] ring-2 ring-[#86EFAC]/30"
              : isAllowedToFlip
              ? "bg-white border-[#93C5FD] hover:border-[#1D4ED8] ring-1 ring-[#93C5FD]/30"
              : "bg-white border-[#CBD5E1] hover:border-[#94A3B8]"
          }`}
        >
          {/* Card Top Pill: Tag & State */}
          <div className="flex items-center justify-between w-full">
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#F1F5F9] text-[#475569] border border-[#E2E8F0]">
              {cardTag}
            </span>

            {isAllowedToFlip ? (
              <span className="text-[11px] font-semibold text-[#16A34A] flex items-center gap-1">
                <RotateCw size={12} /> {flipped ? "Answer" : "Question (Click to Flip)"}
              </span>
            ) : (
              <span className="text-[11px] font-semibold text-[#64748B] flex items-center gap-1">
                <Lock size={12} /> Locked
              </span>
            )}
          </div>

          {/* Card Body Content */}
          <div className="my-auto py-4 space-y-3">
            {flipped && isAllowedToFlip ? (
              <div className="space-y-2 animate-fadeIn">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#15803D] block">
                  Official Answer
                </span>
                <p className="text-base sm:text-lg font-bold text-[#15803D] leading-relaxed">
                  {answerText}
                </p>
                <div className="pt-2 text-[11px] text-[#64748B] border-t border-[#DCFCE7] max-w-sm mx-auto">
                  <span className="font-semibold text-[#475569]">Question:</span> "{questionText}"
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] block">
                  Class Question
                </span>
                <h2 className="text-base sm:text-xl font-bold text-[#0F172A] leading-relaxed">
                  {questionText}
                </h2>
                {!isAllowedToFlip && (
                  <p className="text-xs text-[#94A3B8] pt-2">
                    Formulate your answer now. The answer card will unlock when your teacher allows it.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Card Bottom Hint / Button */}
          <div className="pt-2 flex items-center justify-center">
            {isAllowedToFlip ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setFlipped((f) => !f);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[6px] bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-semibold cursor-pointer shadow-xs transition-all"
              >
                <RotateCw size={12} />
                {flipped ? "Show Question" : "Flip Card for Answer"}
              </button>
            ) : (
              <div className="text-[11px] text-[#94A3B8] flex items-center gap-1">
                <Lock size={11} /> Waiting for teacher to allow flipping
              </div>
            )}
          </div>
        </div>

        {/* Self-Paced Navigation Controls (Only shown if session finished) */}
        {selfPaced && (
          <div className="flex gap-2 pt-1">
            <button
              onClick={() => {
                setFlipped(false);
                setSelfPacedIndex((i) => Math.max(0, i - 1));
              }}
              disabled={selfPacedIndex === 0}
              className="flex-1 border border-[#E2E8F0] rounded-[6px] py-2 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC] disabled:opacity-40 cursor-pointer"
            >
              &larr; Previous Card
            </button>
            <button
              onClick={() => {
                setFlipped(false);
                setSelfPacedIndex((i) => Math.min(activeCards.length - 1, i + 1));
              }}
              disabled={selfPacedIndex === activeCards.length - 1}
              className="flex-1 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white rounded-[6px] py-2 text-xs font-semibold disabled:opacity-40 cursor-pointer"
            >
              Next Card &rarr;
            </button>
          </div>
        )}

        {/* Real-time Footer Explanation */}
        {!selfPaced && (
          <p className="text-[11px] text-[#94A3B8] text-center flex items-center justify-center gap-1.5">
            <Radio size={12} className="text-[#1D4ED8]" /> Synced live with your teacher. Cards and answers advance automatically.
          </p>
        )}
      </div>
    </div>
  );
}

function StartQuizPromptScreen({ paper, onStart, onBack }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Please enter your name or register number to begin.");
      return;
    }
    onStart(name.trim());
  };

  const qCount = paper?.questions?.length || 0;
  const marks = paper?.total_marks || paper?.questions?.reduce((s, q) => s + (q.marks || 1), 0) || 10;
  const duration = paper?.duration_minutes || Math.max(10, qCount * 2);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] px-4 py-8">
      <div className="max-w-md w-full bg-white border border-[#E2E8F0] rounded-[12px] shadow-[0_8px_30px_rgba(15,23,42,0.06)] p-6 space-y-4">
        <div className="text-center space-y-1.5 pb-1">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-[#1D4ED8] mb-2">
            <Radio size={24} className="animate-pulse" />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#1D4ED8] bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
            Online Interactive MCQ Assessment
          </span>
          <h1 className="text-base sm:text-lg font-black text-[#0F172A] mt-1">
            {paper.title}
          </h1>
          <p className="text-xs text-[#64748B]">
            {paper.subject || "Academic Course"}{paper.class_name ? ` · ${formatCollegeStd(paper.class_name)}` : ""}
          </p>
        </div>

        {/* Test Overview Chips */}
        <div className="grid grid-cols-3 gap-2 py-2 border-y border-[#F1F5F9] text-center">
          <div className="p-2 rounded-[6px] bg-[#F8FAFC]">
            <span className="text-[10px] text-[#64748B] block">Questions</span>
            <strong className="text-xs text-[#0F172A]">{qCount} MCQs</strong>
          </div>
          <div className="p-2 rounded-[6px] bg-[#F8FAFC]">
            <span className="text-[10px] text-[#64748B] block">Total Marks</span>
            <strong className="text-xs text-[#0F172A]">{marks} Pts</strong>
          </div>
          <div className="p-2 rounded-[6px] bg-[#F8FAFC]">
            <span className="text-[10px] text-[#64748B] block">Duration</span>
            <strong className="text-xs text-[#0F172A]">{duration} Mins</strong>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 pt-1">
          <div>
            <label className="block text-xs font-bold text-[#334155] mb-1">
              Your Full Name / Register Number:
            </label>
            <input
              type="text"
              autoFocus
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError("");
              }}
              placeholder="e.g. John Doe / 24CS102"
              className="w-full h-9.5 border border-[#CBD5E1] rounded-[6px] px-3 text-xs sm:text-sm text-[#0F172A] focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
            />
            {error && <p className="text-[11px] text-[#DC2626] mt-1">{error}</p>}
          </div>

          <button
            type="submit"
            className="w-full h-9.5 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white rounded-[6px] text-xs font-bold cursor-pointer transition-all shadow-sm flex items-center justify-center gap-1.5"
          >
            <span>Start Online Test & Timer</span> &rarr;
          </button>
        </form>

        <p className="text-[11px] text-[#94A3B8] text-center">
          Answers are auto-graded and results are submitted directly to your instructor.
        </p>
      </div>
    </div>
  );
}

function StudentApp() {
  const params = new URLSearchParams(window.location.search);
  const qbFromUrl = params.get("qb") || params.get("bank") || (params.get("code")?.toUpperCase().startsWith("QB") ? params.get("code") : "");
  const sessionFromUrl = params.get("session") || (params.get("code")?.toUpperCase().startsWith("QC") ? params.get("code") : "");
  const modeFromUrl = params.get("mode") || "";
  const nameFromUrl = params.get("name") || "";
  const paperCodeFromUrl = !qbFromUrl && !sessionFromUrl ? (params.get("code") || params.get("test") || params.get("paper") || "") : "";
  const isDirectBank = Boolean(qbFromUrl) || params.get("view") === "bank";
  const isDirectPaper = Boolean(paperCodeFromUrl);

  const initialScreen = () => {
    if (sessionFromUrl) return "quickcards-live";
    if (isDirectBank) return "loading-bank";
    if (isDirectPaper) return "loading-paper";
    return "entry";
  };

  const [screen, setScreen] = useState(initialScreen);
  const [liveSessionCode, setLiveSessionCode] = useState(sessionFromUrl);
  const [paper, setPaper] = useState(null);
  const [studentName, setStudentName] = useState(nameFromUrl);
  const [result, setResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  // Handle direct Question Bank URL
  useEffect(() => {
    if (isDirectBank && qbFromUrl) {
      const codeClean = qbFromUrl.replace(/^QB-?/i, "");
      getQuestionBank(codeClean)
        .then((data) => {
          setPaper(data);
          setScreen("question-bank");
        })
        .catch(() => {
          try {
            const cached =
              localStorage.getItem(`edugen_shared_qb_${codeClean}`) ||
              localStorage.getItem("edugen_shared_qb_latest");
            if (cached) {
              setPaper(JSON.parse(cached));
              setScreen("question-bank");
              return;
            }
          } catch (e) {}
          setErrorMessage(`Question Bank "${qbFromUrl}" not found.`);
          setScreen("entry");
        });
    }
  }, [isDirectBank, qbFromUrl]);

  // Handle direct Online Interactive Test / Paper URL
  useEffect(() => {
    if (isDirectPaper && paperCodeFromUrl) {
      const cleanPaperId = paperCodeFromUrl.replace(/\D/g, "") || paperCodeFromUrl;
      getPaper(cleanPaperId)
        .then((data) => {
          setPaper(data);
          if (studentName) {
            setScreen("quiz");
          } else {
            setScreen("start-quiz-prompt");
          }
        })
        .catch(() => {
          // Check local cached paper from teacher generation
          try {
            const allSaved = localStorage.getItem("edugen_paper_builder_data");
            if (allSaved) {
              const parsed = JSON.parse(allSaved);
              const mapped = {
                id: cleanPaperId,
                title: parsed.paperTitle || parsed.assessmentName || "Autonomous Examination",
                subject: parsed.subject || "Core Subject",
                class_name: parsed.classGrade || "II/IV/B",
                duration_minutes: 30,
                total_marks: parsed.totalMarks || 10,
                questions: parsed.allQuestions || []
              };
              setPaper(mapped);
              if (studentName) {
                setScreen("quiz");
              } else {
                setScreen("start-quiz-prompt");
              }
              return;
            }
          } catch (e) {}
          setErrorMessage(`Test paper "${paperCodeFromUrl}" not found or expired.`);
          setScreen("entry");
        });
    }
  }, [isDirectPaper, paperCodeFromUrl]);

  const handleExitToEntry = () => {
    if (window.location.search) {
      window.history.replaceState({}, "", window.location.pathname);
    }
    setLiveSessionCode("");
    setScreen("entry");
  };

  switch (screen) {
    case "loading-bank":
    case "loading-paper":
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
          <div className="text-center space-y-3">
            <Loader2 className="w-8 h-8 text-[#1D4ED8] animate-spin mx-auto" />
            <p className="text-xs font-semibold text-[#0F172A]">
              {screen === "loading-paper" ? "Connecting to Online Assessment..." : "Loading Question Bank..."}
            </p>
          </div>
        </div>
      );

    case "start-quiz-prompt":
      return (
        <StartQuizPromptScreen
          paper={paper}
          onStart={(name) => {
            setStudentName(name);
            setScreen("quiz");
          }}
          onBack={handleExitToEntry}
        />
      );

    case "question-bank":
      return (
        <StudentQuestionBankScreen
          paper={paper}
          onTakeQuiz={() => setScreen("quiz")}
          onBack={handleExitToEntry}
        />
      );

    case "quickcards-live":
      return (
        <QuickCardsLiveStudentScreen
          sessionCode={liveSessionCode}
          onExit={handleExitToEntry}
        />
      );

    case "menu":
      return (
        <MenuScreen
          paper={paper}
          onPick={setScreen}
          onBack={() => setScreen("entry")}
        />
      );

    case "quiz":
      return (
        <QuizScreen
          paper={paper}
          studentName={studentName || "Student"}
          onBack={() => (isDirectPaper ? setScreen("start-quiz-prompt") : isDirectBank ? setScreen("question-bank") : setScreen("menu"))}
          onSubmitted={(res) => {
            setResult(res);
            setScreen("result");
          }}
        />
      );

    case "quickcards":
      return <QuickCardsScreen paper={paper} onBack={() => setScreen("menu")} />;

    case "result":
      return (
        <ResultScreen
          result={result}
          onDone={() => (isDirectPaper ? setScreen("start-quiz-prompt") : isDirectBank ? setScreen("question-bank") : setScreen("menu"))}
        />
      );

    default:
      return (
        <EntryScreen
          onEnterPaper={({ paper, studentName }) => {
            setPaper(paper);
            setStudentName(studentName);
            setScreen("menu");
          }}
          onEnterQuestionBank={({ paper, studentName }) => {
            setPaper(paper);
            setStudentName(studentName);
            setScreen("question-bank");
          }}
          onEnterQuickCards={(code) => {
            setLiveSessionCode(code);
            setScreen("quickcards-live");
          }}
        />
      );
  }
}

export default StudentApp;


