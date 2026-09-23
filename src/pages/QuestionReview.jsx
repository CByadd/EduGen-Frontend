import { CheckCheck, Sparkles, ArrowRight, ArrowLeft } from "lucide-react";
import PageContainer from "../components/Layouts/PageContainer";
import QuestionCard from "../components/edugen/QuestionCard";
import Button from "../components/UI/Button";
import { useEduGen } from "../Data/MockData";

function QuestionReview() {
  const {
    generatedQuestions,
    approveQuestion,
    approveAllQuestions,
    updateGeneratedQuestion,
    deleteGeneratedQuestion,
    regenerateSingleQuestion,
    currentConfig,
    navigateTo,
    preparePaperBuilder,
  } = useEduGen();

  const handleApproveAll = () => {
    if (generatedQuestions.length) approveAllQuestions();
  };

  const handleProceedToBuilder = () => {
    preparePaperBuilder();
  };

  return (
    <PageContainer>
      <div className="space-y-3.5 sm:space-y-4">
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Button
              size="sm"
              variant="ghost"
              icon={ArrowLeft}
              onClick={() => navigateTo("generate-assessment")}
            >
              Back
            </Button>
            <div>
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[#0F172A]">
                Question Review & Editing
              </h1>
              <p className="text-xs text-[#64748B]">
                Review, edit, or regenerate questions before assembling the final examination paper.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              icon={CheckCheck}
              onClick={handleApproveAll}
            >
              Approve All
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={ArrowRight}
              onClick={handleProceedToBuilder}
              disabled={generatedQuestions.length === 0 || generatedQuestions.some((question) => !question.approved)}
            >
              Assemble Paper
            </Button>
          </div>
        </div>

        {/* Workflow Banner */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-[#BFDBFE] bg-[#EFF6FF] px-3.5 py-2 text-xs text-[#1D4ED8]">
          <div className="flex items-center gap-2">
            <Sparkles size={14} />
            <span className="font-medium">
              Reviewing {generatedQuestions.length} questions for{" "}
              <strong>{currentConfig.subject} ({currentConfig.classGrade})</strong>
            </span>
          </div>
          <span className="font-semibold text-[11px]">
            {generatedQuestions.filter((q) => q.approved).length} of {generatedQuestions.length} Approved
          </span>
        </div>

        {/* Questions List */}
        {generatedQuestions.length === 0 ? (
          <div className="rounded-[8px] border border-dashed border-[#CBD5E1] bg-white p-8 text-center">
            <p className="text-xs text-[#64748B]">
              No generated questions currently in review.
            </p>
            <div className="mt-3">
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigateTo("generate-assessment")}
              >
                Generate Questions
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            {generatedQuestions.map((q, idx) => (
              <QuestionCard
                key={q.id}
                question={q}
                index={idx}
                onEdit={(id, updated) => updateGeneratedQuestion(id, updated)}
                onRegenerate={(id) => regenerateSingleQuestion(id)}
                onDelete={(id) => deleteGeneratedQuestion(id)}
                onApprove={(id) => approveQuestion(id)}
              />
            ))}
          </div>
        )}

        {/* Bottom Actions */}
        {generatedQuestions.length > 0 && (
          <div className="flex items-center justify-between border-t border-[#E2E8F0] pt-3.5">
            <Button
              variant="ghost"
              size="sm"
              icon={ArrowLeft}
              onClick={() => navigateTo("generate-assessment")}
            >
              Back to Configuration
            </Button>

            <Button
              variant="primary"
              size="md"
              icon={ArrowRight}
              onClick={handleProceedToBuilder}
              disabled={generatedQuestions.some((question) => !question.approved)}
            >
              Assemble Question Paper
            </Button>
          </div>
        )}
      </div>
    </PageContainer>
  );
}

export default QuestionReview;
