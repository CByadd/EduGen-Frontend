import { useState } from "react";
import {
  Sparkles,
  ArrowRight,
  BookOpen,
  FileText,
  Library,
  Plus,
  Layers,
  Radio,
  Upload,
  CheckCircle2,
} from "lucide-react";
import Button from "../components/UI/Button";
import Badge from "../components/UI/Badge";
import PageContainer from "../components/Layouts/PageContainer";
import AIStatus from "../components/edugen/AIStatus";
import ConductTestModal from "../components/edugen/ConductTestModal";
import { useEduGen } from "../Data/MockData";

function Dashboard() {
  const {
    teacherProfile,
    materials,
    questionBank,
    assessments,
    navigateTo,
    setActiveAssessmentId,
    updateConfig,
  } = useEduGen();

  const [isConductModalOpen, setIsConductModalOpen] = useState(false);

  const handleOpenAssessment = (id) => {
    setActiveAssessmentId(id);
    navigateTo("paper-preview", { returnTo: "dashboard" });
  };

  const handleQuickMakeMCQ = () => {
    updateConfig({
      questionTypes: ["MCQ"],
      questionCount: 15,
      marksPerQuestion: 1,
      difficulty: "Medium",
    });
    navigateTo("generate-assessment");
  };

  return (
    <PageContainer>
      <div className="space-y-4 sm:space-y-5">
        {/* Top Greeting & Status */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[#0F172A]">
              Good day, {teacherProfile.teacherName || "Teacher"}.
            </h1>
            <p className="text-xs text-[#64748B]">
              Offline AI studio to generate questions, assemble papers, create flashcards, and conduct student tests.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              icon={Radio}
              onClick={() => setIsConductModalOpen(true)}
            >
              Conduct Live Test
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={Sparkles}
              onClick={() => navigateTo("generate-assessment")}
            >
              Generate Questions
            </Button>
          </div>
        </div>

        {/* 5 Core Functions Hub — Crystal Clear Quick Actions */}
        <div className="space-y-2">
          <h2 className="text-[11px] font-bold uppercase tracking-wider text-[#94A3B8]">
            Core Functions & Workflows
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {/* 1. Upload Files */}
            <div
              onClick={() => navigateTo("add-material")}
              className="group rounded-[8px] border border-[#E2E8F0] bg-white p-3.5 hover:border-[#1D4ED8] hover:shadow-[0_2px_8px_rgba(15,23,42,0.04)] cursor-pointer transition-all space-y-2"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-7 w-7 items-center justify-center rounded-[5px] bg-[#EFF6FF] text-[#1D4ED8] group-hover:scale-105 transition-transform">
                  <Upload size={15} />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
                  PDF / Word
                </span>
              </div>
              <div>
                <h3 className="text-xs font-bold text-[#0F172A] group-hover:text-[#1D4ED8] transition-colors">
                  Upload Files
                </h3>
                <p className="text-[11px] text-[#64748B] mt-0.5 leading-snug">
                  Upload textbooks, syllabus chapters, or paste lesson notes.
                </p>
              </div>
            </div>

            {/* 2. Make MCQ */}
            <div
              onClick={handleQuickMakeMCQ}
              className="group rounded-[8px] border border-[#E2E8F0] bg-white p-3.5 hover:border-[#1D4ED8] hover:shadow-[0_2px_8px_rgba(15,23,42,0.04)] cursor-pointer transition-all space-y-2"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-7 w-7 items-center justify-center rounded-[5px] bg-[#EFF6FF] text-[#1D4ED8] group-hover:scale-105 transition-transform">
                  <Sparkles size={15} />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#16A34A]">
                  1-Click AI
                </span>
              </div>
              <div>
                <h3 className="text-xs font-bold text-[#0F172A] group-hover:text-[#1D4ED8] transition-colors">
                  Make MCQ Quiz
                </h3>
                <p className="text-[11px] text-[#64748B] mt-0.5 leading-snug">
                  Generate multiple choice questions with verified keys & distractors.
                </p>
              </div>
            </div>

            {/* 3. Make Question Paper */}
            <div
              onClick={() => navigateTo("paper-builder")}
              className="group rounded-[8px] border border-[#E2E8F0] bg-white p-3.5 hover:border-[#1D4ED8] hover:shadow-[0_2px_8px_rgba(15,23,42,0.04)] cursor-pointer transition-all space-y-2"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-7 w-7 items-center justify-center rounded-[5px] bg-[#EFF6FF] text-[#1D4ED8] group-hover:scale-105 transition-transform">
                  <FileText size={15} />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
                  Builder
                </span>
              </div>
              <div>
                <h3 className="text-xs font-bold text-[#0F172A] group-hover:text-[#1D4ED8] transition-colors">
                  Make Question Paper
                </h3>
                <p className="text-[11px] text-[#64748B] mt-0.5 leading-snug">
                  Assemble sections, customize marks, and generate PDF exam sheets.
                </p>
              </div>
            </div>

            {/* 4. Make Cards (QuickCards) */}
            <div
              onClick={() => navigateTo("quickcards")}
              className="group rounded-[8px] border border-[#E2E8F0] bg-white p-3.5 hover:border-[#1D4ED8] hover:shadow-[0_2px_8px_rgba(15,23,42,0.04)] cursor-pointer transition-all space-y-2"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-7 w-7 items-center justify-center rounded-[5px] bg-[#EFF6FF] text-[#1D4ED8] group-hover:scale-105 transition-transform">
                  <Layers size={15} />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#D97706]">
                  Flashcards
                </span>
              </div>
              <div>
                <h3 className="text-xs font-bold text-[#0F172A] group-hover:text-[#1D4ED8] transition-colors">
                  Make QuickCards
                </h3>
                <p className="text-[11px] text-[#64748B] mt-0.5 leading-snug">
                  Create interactive flashcards for fast student revision.
                </p>
              </div>
            </div>

            {/* 5. Conduct Test via Port Forwarding */}
            <div
              onClick={() => setIsConductModalOpen(true)}
              className="group rounded-[8px] border border-[#BFDBFE] bg-gradient-to-b from-[#EFF6FF]/60 to-white p-3.5 hover:border-[#1D4ED8] hover:shadow-[0_2px_8px_rgba(15,23,42,0.04)] cursor-pointer transition-all space-y-2"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-7 w-7 items-center justify-center rounded-[5px] bg-[#1D4ED8] text-white group-hover:scale-105 transition-transform">
                  <Radio size={14} className="animate-pulse" />
                </div>
                <Badge variant="success" size="xs">
                  Port 5173
                </Badge>
              </div>
              <div>
                <h3 className="text-xs font-bold text-[#0F172A] group-hover:text-[#1D4ED8] transition-colors">
                  Conduct Online Test
                </h3>
                <p className="text-[11px] text-[#64748B] mt-0.5 leading-snug">
                  Share paper code with students over LAN / port forwarding.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Overview statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-[8px] border border-[#E2E8F0] bg-white p-3.5 sm:p-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)]">
            <div className="flex items-center justify-between text-xs text-[#64748B]">
              <span className="font-medium">Total Assessments</span>
              <FileText size={15} className="text-[#94A3B8]" />
            </div>
            <p className="mt-1.5 text-2xl font-bold tracking-tight text-[#0F172A]">
              {assessments.length}
            </p>
            <p className="mt-0.5 text-[11px] text-[#64748B] flex items-center gap-1 font-medium">
              <span>{assessments.length > 0 ? "↑ Active syllabus papers" : "Ready to create"}</span>
            </p>
          </div>

          <div className="rounded-[8px] border border-[#E2E8F0] bg-white p-3.5 sm:p-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)]">
            <div className="flex items-center justify-between text-xs text-[#64748B]">
              <span className="font-medium">Question Bank</span>
              <Library size={15} className="text-[#94A3B8]" />
            </div>
            <p className="mt-1.5 text-2xl font-bold tracking-tight text-[#0F172A]">
              {questionBank.length}
            </p>
            <p className="mt-0.5 text-[11px] text-[#64748B]">
              Verified questions
            </p>
          </div>

          <div className="rounded-[8px] border border-[#E2E8F0] bg-white p-3.5 sm:p-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)]">
            <div className="flex items-center justify-between text-xs text-[#64748B]">
              <span className="font-medium">Learning Materials</span>
              <BookOpen size={15} className="text-[#94A3B8]" />
            </div>
            <p className="mt-1.5 text-2xl font-bold tracking-tight text-[#0F172A]">
              {materials.length}
            </p>
            <p className="mt-0.5 text-[11px] text-[#64748B]">
              Uploaded textbooks & notes
            </p>
          </div>
        </div>

        {/* 2-Column Section: Recent Assessments + System Status */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Recent Assessments List (2 cols) */}
          <div className="lg:col-span-2 space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#475569]">
                Recent Assessments
              </h2>
              <button
                type="button"
                onClick={() => navigateTo("assessments")}
                className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
              >
                View all ({assessments.length})
              </button>
            </div>

            <div className="rounded-[8px] border border-[#E2E8F0] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.02)] overflow-hidden">
              {assessments.length === 0 ? (
                <div className="p-6 text-center space-y-2">
                  <FileText size={22} className="mx-auto text-[#94A3B8]" />
                  <p className="text-xs font-semibold text-[#0F172A]">No assessments created yet</p>
                  <p className="text-[11px] text-[#64748B]">
                    Upload a learning material above to generate your first test or quiz.
                  </p>
                  <Button
                    size="xs"
                    icon={Sparkles}
                    onClick={() => navigateTo("add-material")}
                    className="mt-1"
                  >
                    Upload Material to Start
                  </Button>
                </div>
              ) : (
                <div className="divide-y divide-[#E2E8F0]">
                  {assessments.slice(0, 4).map((item) => (
                    <div
                      key={item.id}
                      onClick={() => handleOpenAssessment(item.id)}
                      className="flex items-center justify-between p-3 hover:bg-[#F8FAFC] cursor-pointer transition-colors"
                    >
                      <div className="space-y-0.5 pr-3 min-w-0">
                        <h3 className="text-xs sm:text-[13px] font-semibold text-[#0F172A] truncate">
                          {item.title}
                        </h3>
                        <div className="flex items-center gap-1.5 text-[11px] text-[#64748B]">
                          <span>{item.classGrade}</span>
                          <span>•</span>
                          <span>{item.topic}</span>
                          <span>•</span>
                          <Badge variant="neutral" size="xs">
                            {item.status}
                          </Badge>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-medium text-[#475569]">
                          {item.questionCount || 20} Qs
                        </span>
                        <ArrowRight size={13} className="text-[#94A3B8]" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Quick Info & System Status (1 col) */}
          <div className="space-y-2.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#475569]">
              Live Engine & Portal
            </h2>
            <AIStatus status="ready" />

            <div className="rounded-[8px] border border-[#E2E8F0] bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.02)] space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-[#0F172A]">
                <div className="flex items-center gap-1.5">
                  <Radio size={13} className="text-[#16A34A]" />
                  <span>Student Live Portal</span>
                </div>
                <Badge variant="success" size="xs">Active</Badge>
              </div>
              <p className="text-[11px] text-[#64748B] leading-relaxed">
                Students can open <strong>/student</strong> on local network or port forward to take tests.
              </p>
              <Button
                variant="secondary"
                size="xs"
                fullWidth
                icon={Radio}
                onClick={() => setIsConductModalOpen(true)}
              >
                Open Test Conductor
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Conduct Test Modal */}
      <ConductTestModal
        isOpen={isConductModalOpen}
        onClose={() => setIsConductModalOpen(false)}
      />
    </PageContainer>
  );
}

export default Dashboard;
