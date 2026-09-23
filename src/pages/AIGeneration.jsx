import { useEffect } from "react";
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

  useEffect(() => {
    if (generationProgress === 100) {
      const timer = setTimeout(() => {
        navigateTo("paper-preview", { returnTo: "generate-assessment" });
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [generationProgress, navigateTo]);

  const stages = [
    { title: "Analyzing learning material", threshold: 10 },
    { title: "Identifying concepts & learning objectives", threshold: 38 },
    { title: "Generating questions & distractors", threshold: 68 },
    { title: "Validating answers & pedagogical alignment", threshold: 92 },
  ];

  return (
    <PageContainer maxWidth="max-w-2xl">
      <div className="py-4 sm:py-6 space-y-4">
        <div className="text-center space-y-1">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] bg-[#EFF6FF] text-[#1D4ED8] mb-1">
            <Sparkles size={20} className={generationProgress < 100 && !isGenerationPaused ? "animate-pulse" : ""} />
          </div>
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[#0F172A]">
            {generationProgress === 100
              ? "Generation Complete"
              : isGenerationPaused
              ? "Generation Paused"
              : "Generating Assessment..."}
          </h1>
          <p className="text-xs text-[#64748B]">
            Creating curriculum-aligned questions for {currentConfig.subject} ({currentConfig.classGrade})
          </p>
        </div>

        {generationError ? (
          <div className="rounded-[8px] border border-[#FECACA] bg-[#FEF2F2] p-4 sm:p-5 space-y-3">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="text-[#DC2626] shrink-0 mt-0.5" size={18} />
              <div className="space-y-0.5">
                <h3 className="text-sm font-semibold text-[#991B1B]">
                  Generation Error Occurred
                </h3>
                <p className="text-xs text-[#B91C1C] leading-relaxed">
                  {generationError}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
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
                onClick={() => navigateTo("generate-assessment")}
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
          <div className="rounded-[8px] border border-[#E2E8F0] bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
            {/* Progress bar and status */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-[#0F172A]">
                  {isGenerationPaused ? "Paused — " + generationStage : (generationStage || "Processing...")}
                </span>
                <span className="text-[#1D4ED8] font-bold">{generationProgress}%</span>
              </div>
              <Progress value={generationProgress} height="h-2" />
            </div>

            {/* Real-time inference metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="rounded-[6px] border border-[#E2E8F0] bg-[#F8FAFC] p-2 text-center">
                <div className="flex items-center justify-center gap-1 text-[10px] text-[#64748B]">
                  <Zap size={11} className="text-[#D97706]" />
                  <span>Speed</span>
                </div>
                <div className="text-xs font-bold text-[#0F172A] mt-0.5">
                  {generationSpeed}
                </div>
              </div>

              <div className="rounded-[6px] border border-[#E2E8F0] bg-[#F8FAFC] p-2 text-center">
                <div className="flex items-center justify-center gap-1 text-[10px] text-[#64748B]">
                  <Clock size={11} className="text-[#1D4ED8]" />
                  <span>Est. Time</span>
                </div>
                <div className="text-xs font-bold text-[#0F172A] mt-0.5">
                  {generationEta}
                </div>
              </div>

              <div className="rounded-[6px] border border-[#E2E8F0] bg-[#F8FAFC] p-2 text-center col-span-2 sm:col-span-2">
                <div className="flex items-center justify-center gap-1 text-[10px] text-[#64748B]">
                  <Cpu size={11} className="text-[#16A34A]" />
                  <span>Runtime Model</span>
                </div>
                <div className="text-xs font-bold text-[#0F172A] truncate mt-0.5">
                  {settings.aiModel}
                </div>
              </div>
            </div>

            {/* Stage Checklist */}
            <div className="space-y-2 pt-1">
              {stages.map((stg, idx) => {
                const isDone = generationProgress >= stg.threshold + 25 || generationProgress === 100;
                const isCurrent = generationProgress >= stg.threshold && !isDone;

                return (
                  <div
                    key={idx}
                    className={`flex items-center gap-2.5 text-xs transition-colors ${
                      isDone
                        ? "text-[#15803D] font-medium"
                        : isCurrent
                        ? "text-[#1D4ED8] font-semibold"
                        : "text-[#94A3B8]"
                    }`}
                  >
                    {isDone ? (
                      <CheckCircle2 size={14} className="text-[#16A34A] shrink-0" />
                    ) : isCurrent ? (
                      <Loader2 size={14} className="animate-spin text-[#1D4ED8] shrink-0" />
                    ) : (
                      <span className="h-3.5 w-3.5 rounded-full border border-[#CBD5E1] flex items-center justify-center text-[9px] shrink-0">
                        {idx + 1}
                      </span>
                    )}
                    <span>{stg.title}</span>
                  </div>
                );
              })}
            </div>

            {/* Generation log and token stream */}
            <div className="space-y-1 pt-1">
              <div className="flex items-center justify-between text-[11px] text-[#64748B]">
                <span className="flex items-center gap-1.5 font-semibold text-[#0F172A]">
                  <Terminal size={12} className="text-[#1D4ED8]" />
                  LLM Stream & Generation Log
                </span>
                <span className="flex items-center gap-1 text-[10px] text-[#16A34A]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A] animate-ping" />
                  On-device streaming
                </span>
              </div>
              <div className="rounded-[6px] border border-[#CBD5E1] bg-[#0F172A] p-2.5 text-[11px] font-mono text-[#E2E8F0] max-h-32 overflow-y-auto space-y-0.5">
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
              <div className="flex items-center justify-between pt-2.5 border-t border-[#E2E8F0]">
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
                  className="text-[#DC2626] hover:bg-[#FEF2F2]"
                  icon={XCircle}
                  onClick={cancelGeneration}
                >
                  Cancel Generation
                </Button>
              </div>
            )}

            {/* Completion Actions */}
            {generationProgress === 100 && (
              <div className="pt-2">
                <Button
                  variant="primary"
                  fullWidth
                  size="md"
                  icon={ArrowRight}
                  onClick={() => navigateTo("paper-preview", { returnTo: "generate-assessment" })}
                >
                  Preview Question Paper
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
