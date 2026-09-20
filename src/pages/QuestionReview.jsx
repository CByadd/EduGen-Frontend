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
      <div className="space-y-6">
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button
              size="sm"
              variant="ghost"
              icon={ArrowLeft}
              onClick={() => navigateTo("generate-assessment")}
            >
              Back
            </Button>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-[#171A1F]">
                Question Review & Editing
              </h1>
              <p className="text-sm text-[#5F6672]">
                Review, edit, or regenerate each question before assembling the final examination paper.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              icon={CheckCheck}
              onClick={handleApproveAll}
            >
              Approve All
            </Button>
            <Button
              variant="primary"
              icon={ArrowRight}
              onClick={handleProceedToBuilder}
              disabled={generatedQuestions.length === 0 || generatedQuestions.some((question) => !question.approved)}
            >
              Assemble Question Paper
            </Button>
          </div>
        </div>

        {/* Workflow Banner */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[12px] border border-[#CCE2FE] bg-[#EDF5FF] p-4 text-xs text-[#2563A8]">
          <div className="flex items-center gap-2">
            <Sparkles size={16} />
            <span className="font-medium">
              Reviewing {generatedQuestions.length} AI-generated questions for{" "}
              <strong>{currentConfig.subject} ({currentConfig.classGrade})</strong>
            </span>
          </div>
          <span>
            {generatedQuestions.filter((q) => q.approved).length} of {generatedQuestions.length} Approved
          </span>
        </div>

        {/* Questions List */}
        {generatedQuestions.length === 0 ? (
          <div className="rounded-[16px] border border-dashed border-[#D1D5DB] bg-white p-12 text-center">
            <p className="text-sm text-[#5F6672]">
              No generated questions currently in review.
            </p>
            <div className="mt-4">
              <Button
                variant="primary"
                onClick={() => navigateTo("generate-assessment")}
              >
                Generate Questions
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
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
          <div className="flex items-center justify-between border-t border-[#E5E7EB] pt-6">
            <Button
              variant="ghost"
              icon={ArrowLeft}
              onClick={() => navigateTo("generate-assessment")}
            >
              Back to Configuration
            </Button>

            <Button
              variant="primary"
              size="lg"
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
