import { useState, useEffect } from "react";
import {
  Globe,
  Copy,
  Check,
  QrCode,
  Users,
  ExternalLink,
  Wifi,
  Radio,
  RefreshCw,
  Download,
  Search,
  ChevronDown,
  ChevronUp,
  Award,
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle
} from "lucide-react";
import Modal from "../UI/Modal";
import Button from "../UI/Button";
import Badge from "../UI/Badge";
import Select from "../UI/Select";
import { useEduGen, formatCollegeStd } from "../../Data/MockData";

function ConductTestModal({ isOpen, onClose, defaultAssessmentId, initialTab = "share" }) {
  const { assessments, showToast } = useEduGen();
  const [selectedId, setSelectedId] = useState(
    defaultAssessmentId || assessments[0]?.id || ""
  );

  useEffect(() => {
    if (defaultAssessmentId) {
      setSelectedId(defaultAssessmentId);
    }
  }, [defaultAssessmentId]);

  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [forwardedUrl, setForwardedUrl] = useState("");
  const [attempts, setAttempts] = useState([]);
  const [stats, setStats] = useState(null);
  const [loadingAttempts, setLoadingAttempts] = useState(false);
  const [activeTab, setActiveTab] = useState(initialTab || "share");
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [searchStudent, setSearchStudent] = useState("");
  const [expandedAttemptId, setExpandedAttemptId] = useState(null);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab, isOpen]);

  const activeAssessment = assessments.find((a) => a.id === selectedId) || assessments[0];
  const paperCode = activeAssessment?.numericId || activeAssessment?.paperId || activeAssessment?.id?.replace(/\D/g, "") || "1";

  const hostUrl = window.location.origin;
  const baseUrl = forwardedUrl.trim() ? forwardedUrl.replace(/\/$/, "") : hostUrl;
  const interactiveQuizLink = `${baseUrl}/student?code=${paperCode}&mode=quiz`;
  const generalStudentLink = `${baseUrl}/student`;

  const fetchAttempts = async () => {
    if (!activeAssessment) return;
    setLoadingAttempts(true);
    try {
      const res = await fetch(`/api/student/papers/${paperCode}/attempts`);
      if (res.ok) {
        const json = await res.json();
        const data = json.data || [];
        setAttempts(data);
        setStats(json.stats || null);
      }
    } catch {
      // Local fallback if backend unavailable
      try {
        const localCached = localStorage.getItem(`edugen_attempts_${paperCode}`);
        if (localCached) {
          const parsed = JSON.parse(localCached);
          setAttempts(parsed);
        }
      } catch (e) {}
    } finally {
      setLoadingAttempts(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchAttempts();
    }
  }, [isOpen, selectedId]);

  // Live Auto-Refresh polling every 3.5s when active on submissions tab
  useEffect(() => {
    if (!isOpen || activeTab !== "submissions" || !autoRefresh) return;
    const interval = setInterval(() => {
      fetchAttempts();
    }, 3500);
    return () => clearInterval(interval);
  }, [isOpen, activeTab, autoRefresh, selectedId]);

  const handleCopyQuizLink = () => {
    navigator.clipboard.writeText(interactiveQuizLink);
    setCopiedLink(true);
    showToast("Interactive Student MCQ Quiz link copied!", "success");
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(paperCode);
    setCopiedCode(true);
    showToast(`Test Code ${paperCode} copied!`, "success");
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleExportCSV = () => {
    if (!attempts || attempts.length === 0) {
      showToast("No submissions to export", "warning");
      return;
    }
    const headers = ["Student Name", "Score", "Total Marks", "Percentage", "Submitted At"];
    const rows = attempts.map((a) => [
      `"${(a.student_name || "Anonymous").replace(/"/g, '""')}"`,
      a.score ?? 0,
      a.total_marks ?? 0,
      `${a.percentage ?? 0}%`,
      `"${a.submitted_at || a.created_at || ""}"`
    ]);
    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Results_${activeAssessment?.title?.replace(/\s+/g, "_") || "Quiz"}_Code_${paperCode}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Student results exported to CSV!", "success");
  };

  const filteredAttempts = attempts.filter((att) => {
    if (!searchStudent.trim()) return true;
    return (att.student_name || "").toLowerCase().includes(searchStudent.toLowerCase());
  });

  const computedStats = () => {
    if (stats) return stats;
    const total = attempts.length;
    if (total === 0) return { totalSubmissions: 0, avgScore: 0, maxScore: 0, minScore: 0 };
    const scores = attempts.map((a) => a.score || 0);
    const avg = Number((scores.reduce((a, b) => a + b, 0) / total).toFixed(1));
    return {
      totalSubmissions: total,
      avgScore: avg,
      maxScore: Math.max(...scores),
      minScore: Math.min(...scores),
    };
  };

  const currentStats = computedStats();
  const passCount = attempts.filter((a) => (a.percentage || 0) >= 50).length;
  const passRate = attempts.length > 0 ? Math.round((passCount / attempts.length) * 100) : 0;

  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Online Interactive MCQ Test & Live Results"
      maxWidth="max-w-4xl"
      footer={
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-2 text-xs text-[#64748B]">
            <Radio size={13} className="text-[#16A34A] animate-pulse" />
            <span>Live Student Sync Enabled · Code: <strong className="font-mono text-[#0F172A]">{paperCode}</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              icon={ExternalLink}
              onClick={() => window.open(interactiveQuizLink, "_blank")}
            >
              Preview Student Quiz
            </Button>
            <Button size="sm" variant="primary" onClick={onClose}>
              Done
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Paper Selector Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0]">
          <div className="min-w-0">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
              Active Assessment:
            </span>
            <div className="text-xs font-bold text-[#0F172A] truncate">
              {activeAssessment?.title}
            </div>
          </div>
          <Select
            className="w-full sm:w-[320px] text-xs"
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            options={assessments.map((a) => ({
              value: a.id,
              label: `${a.title} (${formatCollegeStd(a.classGrade)})`,
            }))}
          />
        </div>

        {/* Tab switcher */}
        <div className="flex items-center gap-1 border-b border-[#E2E8F0] text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab("share")}
            className={`pb-2.5 px-3 cursor-pointer border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === "share"
                ? "border-[#1D4ED8] text-[#1D4ED8]"
                : "border-transparent text-[#64748B] hover:text-[#0F172A]"
            }`}
          >
            <Globe size={14} />
            <span>1. Share Online MCQ Link</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("submissions")}
            className={`pb-2.5 px-3 cursor-pointer border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === "submissions"
                ? "border-[#1D4ED8] text-[#1D4ED8]"
                : "border-transparent text-[#64748B] hover:text-[#0F172A]"
            }`}
          >
            <Users size={14} />
            <span>2. Live Student Results & Gradebook</span>
            <span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[10px] text-[#1D4ED8] font-bold">
              {attempts.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("port-forward")}
            className={`pb-2.5 px-3 cursor-pointer border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === "port-forward"
                ? "border-[#1D4ED8] text-[#1D4ED8]"
                : "border-transparent text-[#64748B] hover:text-[#0F172A]"
            }`}
          >
            <Wifi size={14} />
            <span>3. Network / Ngrok Setup</span>
          </button>
        </div>

        {/* TAB 1: Share with Students */}
        {activeTab === "share" && (
          <div className="space-y-4">
            {/* Hero Quiz Link Banner */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-[10px] bg-gradient-to-br from-[#EFF6FF] via-[#F8FAFC] to-white border border-[#BFDBFE] p-5 shadow-[0_2px_8px_rgba(29,78,216,0.06)]">
              <div className="space-y-1.5 text-center sm:text-left">
                <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-blue-100 text-[#1D4ED8] text-[10px] font-bold uppercase tracking-wider">
                  <Radio size={11} className="animate-pulse" /> Direct Online Interactive MCQ Link
                </div>
                <h3 className="text-base sm:text-lg font-bold text-[#0F172A]">
                  Ready for Students to Take Online
                </h3>
                <p className="text-xs text-[#475569] max-w-lg">
                  Send this interactive link to your students. They can take the timed MCQ test on mobile or laptop, get instant grading, and their results appear live on your dashboard!
                </p>
              </div>

              <div className="flex flex-col items-center bg-white border border-[#CBD5E1] rounded-[8px] p-3 shadow-xs min-w-[130px] text-center">
                <span className="text-[10px] font-bold uppercase text-[#64748B]">Test Code</span>
                <span className="text-2xl font-black font-mono text-[#1D4ED8] tracking-wider my-0.5">{paperCode}</span>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="text-[10px] font-semibold text-[#1D4ED8] hover:underline cursor-pointer flex items-center gap-1"
                >
                  {copiedCode ? <Check size={11} /> : <Copy size={11} />}
                  <span>{copiedCode ? "Copied" : "Copy Code"}</span>
                </button>
              </div>
            </div>

            {/* Direct Link Box with 1-Click Copy */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-[#0F172A]">
                Shareable Student Quiz URL (Click to copy & distribute):
              </label>
              <div className="flex items-center gap-2">
                <input
                  readOnly
                  value={interactiveQuizLink}
                  className="flex-1 h-9.5 rounded-[6px] border border-[#CBD5E1] bg-white px-3 text-xs text-[#0F172A] font-mono shadow-xs focus:outline-none"
                />
                <Button
                  size="sm"
                  variant="primary"
                  icon={copiedLink ? Check : Copy}
                  onClick={handleCopyQuizLink}
                  className="shrink-0"
                >
                  {copiedLink ? "Copied Link!" : "Copy Student Link"}
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  icon={ExternalLink}
                  onClick={() => window.open(interactiveQuizLink, "_blank")}
                  className="shrink-0"
                >
                  Open Quiz
                </Button>
              </div>
              <p className="text-[11px] text-[#64748B]">
                Students directly open the test without needing to type or search codes.
              </p>
            </div>

            {/* Instructions Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="p-3 rounded-[8px] border border-[#E2E8F0] bg-white space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F172A]">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-100 text-[#1D4ED8] text-[11px]">1</span>
                  Distribute Link
                </div>
                <p className="text-[11px] text-[#64748B] leading-relaxed">
                  Post in Google Classroom, Teams, WhatsApp, or write the test code on the board.
                </p>
              </div>

              <div className="p-3 rounded-[8px] border border-[#E2E8F0] bg-white space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F172A]">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-[#15803D] text-[11px]">2</span>
                  Student Answers
                </div>
                <p className="text-[11px] text-[#64748B] leading-relaxed">
                  Students select answers interactively with instant validation and timers.
                </p>
              </div>

              <div className="p-3 rounded-[8px] border border-[#E2E8F0] bg-white space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F172A]">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-purple-100 text-[#7E22CE] text-[11px]">3</span>
                  Live Gradebook
                </div>
                <p className="text-[11px] text-[#64748B] leading-relaxed">
                  Submissions stream into the <strong>Live Results</strong> tab with scores and question breakdowns.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Live Submissions & Gradebook */}
        {activeTab === "submissions" && (
          <div className="space-y-3.5">
            {/* Stat Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-3 rounded-[8px] bg-white border border-[#E2E8F0] shadow-xs">
                <div className="flex items-center justify-between text-[#64748B]">
                  <span className="text-[10px] font-bold uppercase tracking-wider">Submissions</span>
                  <Users size={14} className="text-[#1D4ED8]" />
                </div>
                <div className="text-xl font-black text-[#0F172A] mt-1">
                  {currentStats.totalSubmissions}
                </div>
                <span className="text-[10px] text-[#64748B]">Total students</span>
              </div>

              <div className="p-3 rounded-[8px] bg-white border border-[#E2E8F0] shadow-xs">
                <div className="flex items-center justify-between text-[#64748B]">
                  <span className="text-[10px] font-bold uppercase tracking-wider">Class Average</span>
                  <TrendingUp size={14} className="text-[#15803D]" />
                </div>
                <div className="text-xl font-black text-[#15803D] mt-1">
                  {currentStats.avgScore} <span className="text-xs font-normal text-[#64748B]">pts</span>
                </div>
                <span className="text-[10px] text-[#64748B]">Mean score</span>
              </div>

              <div className="p-3 rounded-[8px] bg-white border border-[#E2E8F0] shadow-xs">
                <div className="flex items-center justify-between text-[#64748B]">
                  <span className="text-[10px] font-bold uppercase tracking-wider">Highest Score</span>
                  <Award size={14} className="text-[#D97706]" />
                </div>
                <div className="text-xl font-black text-[#D97706] mt-1">
                  {currentStats.maxScore} <span className="text-xs font-normal text-[#64748B]">pts</span>
                </div>
                <span className="text-[10px] text-[#64748B]">Top performance</span>
              </div>

              <div className="p-3 rounded-[8px] bg-white border border-[#E2E8F0] shadow-xs">
                <div className="flex items-center justify-between text-[#64748B]">
                  <span className="text-[10px] font-bold uppercase tracking-wider">Pass Rate</span>
                  <CheckCircle2 size={14} className="text-[#2563EB]" />
                </div>
                <div className="text-xl font-black text-[#2563EB] mt-1">
                  {passRate}%
                </div>
                <span className="text-[10px] text-[#64748B]">Score &ge; 50%</span>
              </div>
            </div>

            {/* Filter & Live Status Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
              <div className="flex items-center gap-2 flex-1 min-w-[200px] max-w-xs">
                <div className="relative w-full">
                  <Search size={13} className="absolute left-2.5 top-2.5 text-[#94A3B8]" />
                  <input
                    type="text"
                    placeholder="Search student..."
                    value={searchStudent}
                    onChange={(e) => setSearchStudent(e.target.value)}
                    className="w-full h-8 pl-8 pr-2 text-xs rounded-[6px] border border-[#CBD5E1] bg-white text-[#0F172A] focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAutoRefresh(!autoRefresh)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] text-xs font-semibold cursor-pointer border transition-colors ${
                    autoRefresh
                      ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                      : "bg-[#F1F5F9] text-[#64748B] border-[#E2E8F0]"
                  }`}
                >
                  <span className={`h-2 w-2 rounded-full ${autoRefresh ? "bg-emerald-500 animate-ping" : "bg-gray-400"}`} />
                  <span>{autoRefresh ? "Live Sync Active (3.5s)" : "Auto-Sync Paused"}</span>
                </button>

                <Button
                  size="xs"
                  variant="secondary"
                  icon={RefreshCw}
                  onClick={fetchAttempts}
                  disabled={loadingAttempts}
                >
                  {loadingAttempts ? "Refreshing..." : "Refresh"}
                </Button>

                <Button
                  size="xs"
                  variant="primary"
                  icon={Download}
                  onClick={handleExportCSV}
                  disabled={attempts.length === 0}
                >
                  Export CSV
                </Button>
              </div>
            </div>

            {/* Results Gradebook Table */}
            {filteredAttempts.length === 0 ? (
              <div className="p-8 text-center border border-dashed border-[#CBD5E1] rounded-[8px] bg-[#F8FAFC] space-y-2">
                <Users className="w-8 h-8 text-[#94A3B8] mx-auto opacity-50" />
                <p className="text-xs font-bold text-[#0F172A]">No Student Submissions Yet</p>
                <p className="text-[11px] text-[#64748B] max-w-sm mx-auto">
                  Share the link or code <strong>{paperCode}</strong> with your students. As soon as a student submits their online test, their name and score will appear here automatically.
                </p>
                <Button
                  size="xs"
                  variant="secondary"
                  icon={ExternalLink}
                  onClick={() => window.open(interactiveQuizLink, "_blank")}
                  className="mt-2"
                >
                  Open Student Quiz to Test
                </Button>
              </div>
            ) : (
              <div className="rounded-[8px] border border-[#E2E8F0] bg-white overflow-hidden shadow-xs">
                <div className="overflow-x-auto max-h-72 overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F8FAFC] text-[10px] font-bold uppercase tracking-wider text-[#64748B] border-b border-[#E2E8F0] sticky top-0">
                      <tr>
                        <th className="py-2.5 px-3">Student Name</th>
                        <th className="py-2.5 px-3">Score</th>
                        <th className="py-2.5 px-3">Percentage</th>
                        <th className="py-2.5 px-3">Submitted At</th>
                        <th className="py-2.5 px-3 text-right">Question Breakdown</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F1F5F9]">
                      {filteredAttempts.map((att) => {
                        const isExpanded = expandedAttemptId === att.id;
                        const pct = att.percentage ?? 0;
                        const details = att.details || {};
                        const results = details.results || [];

                        let badgeColor = "bg-rose-50 text-rose-700 border-rose-200";
                        if (pct >= 80) badgeColor = "bg-emerald-50 text-emerald-700 border-emerald-200";
                        else if (pct >= 60) badgeColor = "bg-blue-50 text-blue-700 border-blue-200";
                        else if (pct >= 40) badgeColor = "bg-amber-50 text-amber-700 border-amber-200";

                        return (
                          <tbody key={att.id}>
                            <tr className="hover:bg-[#F8FAFC] transition-colors">
                              <td className="py-2.5 px-3 font-semibold text-[#0F172A] flex items-center gap-2">
                                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[#1D4ED8] font-bold text-[10px]">
                                  {att.student_name?.[0]?.toUpperCase() || "S"}
                                </div>
                                <span>{att.student_name}</span>
                              </td>
                              <td className="py-2.5 px-3 font-bold text-[#0F172A]">
                                {att.score} / {att.total_marks || 10}
                              </td>
                              <td className="py-2.5 px-3">
                                <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border ${badgeColor}`}>
                                  {pct}%
                                </span>
                              </td>
                              <td className="py-2.5 px-3 text-[#64748B] text-[11px]">
                                {att.submitted_at || att.created_at || "Just now"}
                              </td>
                              <td className="py-2.5 px-3 text-right">
                                {results.length > 0 ? (
                                  <button
                                    type="button"
                                    onClick={() => setExpandedAttemptId(isExpanded ? null : att.id)}
                                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                                  >
                                    <span>{isExpanded ? "Hide Details" : "View Breakdown"}</span>
                                    {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                                  </button>
                                ) : (
                                  <span className="text-[10px] text-[#94A3B8]">Summary only</span>
                                )}
                              </td>
                            </tr>

                            {/* Detailed Question Review Accordion */}
                            {isExpanded && results.length > 0 && (
                              <tr>
                                <td colSpan={5} className="bg-[#F8FAFC] p-3 border-t border-b border-[#E2E8F0]">
                                  <div className="space-y-2">
                                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                                      Detailed Question Analysis for {att.student_name}:
                                    </div>
                                    <div className="grid grid-cols-1 gap-2">
                                      {results.map((r, idx) => (
                                        <div
                                          key={idx}
                                          className={`p-2.5 rounded-[6px] border text-xs bg-white ${
                                            r.correct
                                              ? "border-emerald-200"
                                              : "border-rose-200"
                                          }`}
                                        >
                                          <div className="flex items-start justify-between gap-2">
                                            <div className="font-semibold text-[#0F172A] leading-snug">
                                              Q{idx + 1}. {r.question_text}
                                            </div>
                                            <div className="shrink-0 flex items-center gap-1 text-[11px] font-bold">
                                              {r.correct ? (
                                                <span className="text-emerald-700 flex items-center gap-1">
                                                  <CheckCircle2 size={13} /> +{r.marks_awarded} mark
                                                </span>
                                              ) : (
                                                <span className="text-rose-700 flex items-center gap-1">
                                                  <XCircle size={13} /> 0 marks
                                                </span>
                                              )}
                                            </div>
                                          </div>

                                          <div className="mt-1.5 flex flex-wrap gap-4 text-[11px]">
                                            <div>
                                              <span className="text-[#64748B]">Student Answer: </span>
                                              <span className={r.correct ? "font-bold text-emerald-700" : "font-bold text-rose-700"}>
                                                {r.student_response || "(No answer)"}
                                              </span>
                                            </div>

                                            {!r.correct && r.correct_answer && (
                                              <div>
                                                <span className="text-[#64748B]">Correct Answer: </span>
                                                <span className="font-bold text-emerald-800">
                                                  {r.correct_answer}
                                                </span>
                                              </div>
                                            )}
                                          </div>

                                          {r.explanation && (
                                            <div className="mt-1 text-[10px] text-[#475569] italic bg-gray-50 p-1.5 rounded border border-gray-100">
                                              Explanation: {r.explanation}
                                            </div>
                                          )}
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </tbody>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Network / Port Forwarding Guide */}
        {activeTab === "port-forward" && (
          <div className="space-y-3">
            <div className="rounded-[8px] border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs space-y-2">
              <h4 className="font-semibold text-[#0F172A] flex items-center gap-1.5">
                <Wifi size={14} className="text-[#1D4ED8]" />
                How to give students access to this test:
              </h4>

              <div className="space-y-1.5 text-[11px] text-[#475569] leading-relaxed">
                <div className="p-2.5 bg-white rounded-[6px] border border-[#E2E8F0]">
                  <strong className="text-[#0F172A]">Option A — Local Wi-Fi / LAN (Zero setup):</strong>
                  <p className="mt-0.5">
                    If students are on the same school Wi-Fi or classroom network, they can directly access your IP:
                    <code className="ml-1 bg-[#F1F5F9] px-1 py-0.5 rounded text-[#1D4ED8]">
                      http://&lt;your-local-ip&gt;:5173/student?code={paperCode}&mode=quiz
                    </code>
                  </p>
                </div>

                <div className="p-2.5 bg-white rounded-[6px] border border-[#E2E8F0]">
                  <strong className="text-[#0F172A]">Option B — Free Public Link via Ngrok:</strong>
                  <p className="mt-0.5">
                    Run <code className="bg-[#F1F5F9] px-1 py-0.5 rounded text-[#1D4ED8]">ngrok http 5173</code> in your terminal.
                    Paste your public ngrok link below to auto-generate student links!
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#334155]">
                Custom Port-Forwarded / Ngrok URL (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. https://xyz123.ngrok-free.app"
                value={forwardedUrl}
                onChange={(e) => setForwardedUrl(e.target.value)}
                className="w-full h-8.5 rounded-[6px] border border-[#E2E8F0] px-2.5 text-xs text-[#0F172A] focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
              />
              <p className="text-[10px] text-[#94A3B8]">
                Entering your forwarded URL updates the student link and QR code automatically.
              </p>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

export default ConductTestModal;
