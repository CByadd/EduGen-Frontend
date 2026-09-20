import {
  Sparkles,
  ArrowRight,
  BookOpen,
  FileText,
  Library,
  Plus,
} from "lucide-react";
import Button from "../components/UI/Button";
import Badge from "../components/UI/Badge";
import PageContainer from "../components/Layouts/PageContainer";
import AIStatus from "../components/edugen/AIStatus";
import { useEduGen } from "../Data/MockData";

function Dashboard() {
  const {
    teacherProfile,
    materials,
    questionBank,
    assessments,
    navigateTo,
    setActiveAssessmentId,
  } = useEduGen();

  const handleOpenAssessment = (id) => {
    setActiveAssessmentId(id);
    navigateTo("paper-preview");
  };

  return (
    <PageContainer>
      <div className="space-y-6">
        {/* Top Greeting */}
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-[#171A1F]">
            Good day, {teacherProfile.teacherName || "Teacher"}.
          </h1>
          <p className="text-sm text-[#5F6672]">
            Create assessments and question papers from your teaching material using offline AI.
          </p>
        </div>

        {/* Primary Action Hero Card (Design System Page 13) */}
        <div className="rounded-[16px] border border-[#E5E7EB] bg-gradient-to-r from-white via-white to-[#EEF2FF]/40 p-6 sm:p-8 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <div className="max-w-xl space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#3157D5]">
              <Sparkles size={16} />
              <span>Intelligent Workflow</span>
            </div>
            <h2 className="text-xl font-semibold text-[#171A1F]">
              Create a new assessment
            </h2>
            <p className="text-sm text-[#5F6672] leading-relaxed">
              Generate curriculum-grounded multiple choice, short-answer, and descriptive questions directly from your textbooks and notes.
            </p>
            <div className="pt-2">
              <Button
                variant="primary"
                size="md"
                icon={Plus}
                onClick={() => navigateTo("generate-assessment")}
              >
                Create Assessment
              </Button>
            </div>
          </div>
        </div>

        {/* Statistics Grid (Page 11, 13) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-[12px] border border-[#E5E7EB] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
            <div className="flex items-center justify-between text-xs text-[#5F6672]">
              <span className="font-medium">Total Assessments</span>
              <FileText size={16} className="text-[#8A919C]" />
            </div>
            <p className="mt-2 text-3xl font-semibold text-[#171A1F]">
              {assessments.length}
            </p>
            <p className="mt-1 text-xs text-[#218739] flex items-center gap-1">
              <span>↑ Active syllabus papers</span>
            </p>
          </div>

          <div className="rounded-[12px] border border-[#E5E7EB] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
            <div className="flex items-center justify-between text-xs text-[#5F6672]">
              <span className="font-medium">Question Bank</span>
              <Library size={16} className="text-[#8A919C]" />
            </div>
            <p className="mt-2 text-3xl font-semibold text-[#171A1F]">
              {questionBank.length}
            </p>
            <p className="mt-1 text-xs text-[#5F6672]">
              Saved & verified questions
            </p>
          </div>

          <div className="rounded-[12px] border border-[#E5E7EB] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
            <div className="flex items-center justify-between text-xs text-[#5F6672]">
              <span className="font-medium">Learning Materials</span>
              <BookOpen size={16} className="text-[#8A919C]" />
            </div>
            <p className="mt-2 text-3xl font-semibold text-[#171A1F]">
              {materials.length}
            </p>
            <p className="mt-1 text-xs text-[#5F6672]">
              Uploaded textbooks & notes
            </p>
          </div>
        </div>

        {/* 2-Column Section: Recent Assessments + System Status */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Assessments List (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#171A1F]">
                Recent Assessments
              </h2>
              <button
                type="button"
                onClick={() => navigateTo("assessments")}
                className="text-xs font-medium text-[#3157D5] hover:underline"
              >
                View all ({assessments.length})
              </button>
            </div>

            <div className="rounded-[12px] border border-[#E5E7EB] bg-white divide-y divide-[#E5E7EB] shadow-[0_1px_2px_rgba(0,0,0,0.04)] overflow-hidden">
              {assessments.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleOpenAssessment(item.id)}
                  className="flex items-center justify-between p-4 sm:p-5 hover:bg-[#F7F8FA] cursor-pointer transition-colors"
                >
                  <div className="space-y-1 pr-4">
                    <h3 className="text-sm font-semibold text-[#171A1F]">
                      {item.title}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-[#5F6672]">
                      <span>{item.classGrade}</span>
                      <span>•</span>
                      <span>{item.topic}</span>
                      <span>•</span>
                      <Badge variant="neutral" size="sm">
                        {item.status}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-semibold text-[#5F6672]">
                      {item.questionCount || 20} Questions
                    </span>
                    <ArrowRight size={16} className="text-[#8A919C]" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Offline System & Quick Upload Card (1 col) */}
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-[#171A1F]">
              System Status
            </h2>
            <AIStatus status="ready" />

            <div className="rounded-[12px] border border-[#E5E7EB] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#171A1F]">
                <BookOpen size={16} className="text-[#3157D5]" />
                <span>Quick Content Add</span>
              </div>
              <p className="text-xs text-[#5F6672] leading-relaxed">
                Add textbook chapters or paste lesson notes to feed the question generator.
              </p>
              <Button
                variant="secondary"
                size="sm"
                fullWidth
                icon={Plus}
                onClick={() => navigateTo("add-material")}
              >
                Upload Learning Material
              </Button>
            </div>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}

export default Dashboard;
