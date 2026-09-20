import { Sparkles, CheckCircle2, Loader2, Cpu } from "lucide-react";
import PageContainer from "../components/Layouts/PageContainer";
import Progress from "../components/UI/Progess";
import Button from "../components/UI/Button";
import { useEduGen } from "../Data/MockData";

function AIGeneration() {
  const {
    generationProgress,
    generationStage,
    currentConfig,
    settings,
    navigateTo,
  } = useEduGen();

  const stages = [
    { title: "Analyzing learning material", threshold: 10 },
    { title: "Identifying concepts & learning objectives", threshold: 38 },
    { title: "Generating questions & distractors", threshold: 68 },
    { title: "Validating answers & pedagogical alignment", threshold: 92 },
  ];

  return (
    <PageContainer maxWidth="max-w-2xl">
      <div className="py-8 sm:py-12 space-y-8">
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#EEF2FF] text-[#3157D5] mb-2">
            <Sparkles size={24} className="animate-pulse" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#171A1F]">
            Generating Assessment...
          </h1>
          <p className="text-sm text-[#5F6672]">
            Creating curriculum-aligned questions for {currentConfig.subject} ({currentConfig.classGrade})
          </p>
        </div>

        <div className="rounded-[16px] border border-[#E5E7EB] bg-white p-6 sm:p-8 shadow-[0_1px_2px_rgba(0,0,0,0.04)] space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm font-semibold">
              <span className="text-[#171A1F]">{generationStage || "Processing..."}</span>
              <span className="text-[#3157D5]">{generationProgress}%</span>
            </div>
            <Progress value={generationProgress} height="h-3" />
          </div>

          <div className="space-y-3 pt-2">
            {stages.map((stg, idx) => {
              const isDone = generationProgress >= stg.threshold + 25 || generationProgress === 100;
              const isCurrent = generationProgress >= stg.threshold && !isDone;

              return (
                <div
                  key={idx}
                  className={`flex items-center gap-3 text-xs transition-colors ${
                    isDone
                      ? "text-[#218739] font-medium"
                      : isCurrent
                      ? "text-[#3157D5] font-semibold"
                      : "text-[#8A919C]"
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2 size={16} className="text-[#218739] shrink-0" />
                  ) : isCurrent ? (
                    <Loader2 size={16} className="animate-spin text-[#3157D5] shrink-0" />
                  ) : (
                    <span className="h-4 w-4 rounded-full border border-[#D1D5DB] flex items-center justify-center text-[10px] shrink-0">
                      {idx + 1}
                    </span>
                  )}
                  <span>{stg.title}</span>
                </div>
              );
            })}
          </div>

          <div className="rounded-[10px] border border-[#E5E7EB] bg-[#F7F8FA] p-3 text-xs space-y-1">
            <div className="flex items-center justify-between font-medium text-[#171A1F]">
              <div className="flex items-center gap-1.5">
                <Cpu size={14} className="text-[#3157D5]" />
                <span>Local Engine: {settings.aiModel}</span>
              </div>
              <span className="text-[#218739] flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-[#218739]" />
                Local Memory Active
              </span>
            </div>
            <p className="text-[11px] text-[#8A919C]">
              No network requests • 100% private and on-device execution
            </p>
          </div>

          {generationProgress === 100 && (
            <div className="pt-2">
              <Button
                variant="primary"
                fullWidth
                size="md"
                onClick={() => navigateTo("question-review")}
              >
                Proceed to Review Generated Questions
              </Button>
            </div>
          )}
        </div>
      </div>
    </PageContainer>
  );
}

export default AIGeneration;
