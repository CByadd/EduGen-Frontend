import {
  Sparkles,
  CheckCircle2,
  Loader2,
  Cpu,
  Pause,
  Play,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Terminal,
  ArrowRight,
  ArrowLeft,
  Clock,
  Zap,
} from "lucide-react";
import PageContainer from "../components/Layouts/PageContainer";
import Progress from "../components/UI/Progess";
import Button from "../components/UI/Button";
import { useEduGen } from "../Data/MockData";

function AIGeneration() {
  const {
    generationProgress,
    generationStage,
    generationSpeed,
    generationEta,
    generationLogs,
    isGenerationPaused,
    generationError,
    cancelGeneration,
    pauseGeneration,
    resumeGeneration,
    retryGeneration,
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
      <div className="py-8 sm:py-12 space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#EEF2FF] text-[#3157D5] mb-2">
            <Sparkles size={24} className={generationProgress < 100 && !isGenerationPaused ? "animate-pulse" : ""} />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#171A1F]">
            {generationProgress === 100
              ? "Generation Complete"
              : isGenerationPaused
              ? "Generation Paused"
              : "Generating Assessment..."}
          </h1>
          <p className="text-sm text-[#5F6672]">
            Creating curriculum-aligned questions for {currentConfig.subject} ({currentConfig.classGrade})
          </p>
        </div>

        {generationError ? (
          <div className="rounded-[16px] border border-[#FCA5A5] bg-[#FEF2F2] p-6 sm:p-8 space-y-5">
            <div className="flex items-start gap-3">
              <AlertTriangle className="text-[#DC2626] shrink-0 mt-0.5" size={22} />
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-[#991B1B]">
                  Generation Error Occurred
                </h3>
                <p className="text-xs text-[#B91C1C] leading-relaxed">
                  {generationError}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button
                variant="primary"
                size="sm"
                icon={RefreshCw}
                onClick={retryGeneration}
              >
                Retry Generation
              </Button>
              <Button
                variant="secondary"
                size="sm"
                icon={ArrowLeft}
                onClick={() => navigateTo("assessment-config")}
              >
                Back to Config
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigateTo("settings")}
              >
                Review AI Settings
              </Button>
            </div>
          </div>
        ) : (
          <div className="rounded-[16px] border border-[#E5E7EB] bg-white p-6 sm:p-8 shadow-[0_1px_2px_rgba(0,0,0,0.04)] space-y-6">
            {/* Progress bar and status */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm font-semibold">
                <span className="text-[#171A1F]">
                  {isGenerationPaused ? "Paused — " + generationStage : (generationStage || "Processing...")}
                </span>
                <span className="text-[#3157D5]">{generationProgress}%</span>
              </div>
              <Progress value={generationProgress} height="h-3" />
            </div>

            {/* Real-time inference metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              <div className="rounded-[10px] border border-[#E5E7EB] bg-[#F7F8FA] p-2.5 text-center">
                <div className="flex items-center justify-center gap-1 text-[11px] text-[#5F6672]">
                  <Zap size={12} className="text-[#E67E22]" />
                  <span>Speed</span>
                </div>
                <div className="text-xs font-semibold text-[#171A1F] mt-0.5">
                  {generationSpeed}
                </div>
              </div>

              <div className="rounded-[10px] border border-[#E5E7EB] bg-[#F7F8FA] p-2.5 text-center">
                <div className="flex items-center justify-center gap-1 text-[11px] text-[#5F6672]">
                  <Clock size={12} className="text-[#3157D5]" />
                  <span>Est. Time</span>
                </div>
                <div className="text-xs font-semibold text-[#171A1F] mt-0.5">
                  {generationEta}
                </div>
              </div>

              <div className="rounded-[10px] border border-[#E5E7EB] bg-[#F7F8FA] p-2.5 text-center col-span-2 sm:col-span-2">
                <div className="flex items-center justify-center gap-1 text-[11px] text-[#5F6672]">
                  <Cpu size={12} className="text-[#218739]" />
                  <span>Execution</span>
                </div>
                <div className="text-xs font-semibold text-[#171A1F] truncate mt-0.5">
                  {settings.aiModel}
                </div>
              </div>
            </div>

            {/* Stage Checklist */}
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

            {/* Generation log and token stream */}
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-[11px] text-[#5F6672]">
                <span className="flex items-center gap-1.5 font-medium text-[#171A1F]">
                  <Terminal size={13} className="text-[#3157D5]" />
                  LLM Stream & Generation Log
                </span>
                <span className="flex items-center gap-1 text-[11px] text-[#218739]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#218739] animate-ping" />
                  On-device streaming
                </span>
              </div>
              <div className="rounded-[10px] border border-[#E5E7EB] bg-[#1E232D] p-3 text-[11px] font-mono text-[#E5E7EB] max-h-36 overflow-y-auto space-y-1">
                {generationLogs?.length > 0 ? (
                  generationLogs.map((log, i) => (
                    <div key={i} className="leading-relaxed text-[#CBD5E1]">
                      {log}
                    </div>
                  ))
                ) : (
                  <div className="text-[#64748B]">Initializing local inference stream...</div>
                )}
              </div>
            </div>

            {/* Inference controls */}
            {generationProgress < 100 && (
              <div className="flex items-center justify-between pt-3 border-t border-[#E5E7EB]">
                <Button
                  size="sm"
                  variant="secondary"
                  icon={isGenerationPaused ? Play : Pause}
                  onClick={isGenerationPaused ? resumeGeneration : pauseGeneration}
                >
                  {isGenerationPaused ? "Resume Generation" : "Pause Generation"}
                </Button>

                <Button
                  size="sm"
                  variant="ghost"
                  className="text-[#DC2626] hover:bg-[#FEE2E2]"
                  icon={XCircle}
                  onClick={cancelGeneration}
                >
                  Cancel Generation
                </Button>
              </div>
            )}

            {/* Completion Actions */}
            {generationProgress === 100 && (
              <div className="pt-2 space-y-2">
                <Button
                  variant="primary"
                  fullWidth
                  size="md"
                  icon={ArrowRight}
                  onClick={() => navigateTo("question-review")}
                >
                  Proceed to Review Generated Questions
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </PageContainer>
  );
}

export default AIGeneration;
