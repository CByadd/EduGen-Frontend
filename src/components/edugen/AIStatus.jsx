import { WifiOff, Loader2 } from "lucide-react";

function AIStatus({ status = "ready", detail, className = "" }) {
  if (status === "processing") {
    return (
      <div className={`rounded-[12px] border border-[#CCE2FE] bg-[#EDF5FF] p-4 ${className}`}>
        <div className="flex items-center gap-2.5">
          <Loader2 size={18} className="animate-spin text-[#2563A8]" />
          <span className="text-sm font-semibold text-[#171A1F]">
            Generating Assessment
          </span>
        </div>
        <p className="mt-1.5 text-xs text-[#5F6672]">
          {detail || "Analyzing your learning material locally..."}
        </p>
      </div>
    );
  }

  if (status === "offline") {
    return (
      <div className={`rounded-[12px] border border-[#E5E7EB] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] ${className}`}>
        <div className="flex items-center gap-2">
          <WifiOff size={16} className="text-[#5F6672]" />
          <span className="text-sm font-semibold text-[#171A1F]">
            Offline Mode Active
          </span>
        </div>
        <p className="mt-1 text-xs text-[#5F6672]">
          All AI processing happens securely on this device without internet connectivity.
        </p>
      </div>
    );
  }

  // Default: AI Ready
  return (
    <div className={`rounded-[12px] border border-[#E5E7EB] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] ${className}`}>
      <div className="flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-[#218739]" />
        <span className="text-sm font-semibold text-[#171A1F]">
          AI Model Ready
        </span>
      </div>
      <p className="mt-1 text-xs text-[#5F6672]">
        Running locally • No internet required
      </p>
    </div>
  );
}

export default AIStatus;
