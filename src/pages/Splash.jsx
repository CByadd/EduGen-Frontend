import { useEffect, useState } from "react";
import Progress from "../components/UI/Progess";
import { WifiOff } from "lucide-react";

function Splash({ onReady }) {
  const [progress, setProgress] = useState(12);
  const [stage, setStage] = useState("Starting local AI engine...");

  useEffect(() => {
    const steps = [
      { at: 400, progress: 34, stage: "Loading local model into memory..." },
      { at: 900, progress: 62, stage: "Preparing offline assessment tools..." },
      { at: 1400, progress: 88, stage: "Verifying on-device processing..." },
      { at: 1800, progress: 100, stage: "AI model ready" },
    ];
    const timers = steps.map((step) =>
      setTimeout(() => {
        setProgress(step.progress);
        setStage(step.stage);
        if (step.progress === 100) onReady?.();
      }, step.at)
    );
    return () => timers.forEach(clearTimeout);
  }, [onReady]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F7F8FA] px-4">
      <section className="w-full max-w-md rounded-[16px] border border-[#E5E7EB] bg-white p-8 text-center shadow-[0_8px_24px_rgba(0,0,0,0.06)]">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-[#3157D5] text-white">
          <span className="text-lg font-bold tracking-wider">EG</span>
        </div>
        <h1 className="text-2xl font-semibold text-[#171A1F]">EduGen</h1>
        <p className="mt-1 text-sm text-[#5F6672]">Offline Intelligence for Better Assessments</p>

        <div className="mt-6 space-y-2 text-left">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-[#171A1F]">{stage}</span>
            <span className="text-[#3157D5]">{progress}%</span>
          </div>
          <Progress value={progress} height="h-2.5" />
        </div>

        <div className="mt-5 flex items-center justify-center gap-2 rounded-[8px] border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-2 text-xs text-[#5F6672]">
          <WifiOff size={14} className="text-[#218739]" />
          <span>Offline status: local processing only</span>
        </div>
      </section>
    </main>
  );
}

export default Splash;
