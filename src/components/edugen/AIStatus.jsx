import { WifiOff, Loader2 } from "lucide-react";

function AIStatus({ status = "ready", detail, className = "" }) {
  if (status === "processing") {
    return (
      <div className={`rounded-[6px] border border-[#BFDBFE] bg-[#EFF6FF] p-3 ${className}`}>
        <div className="flex items-center gap-2">
          <Loader2 size={15} className="animate-spin text-[#1D4ED8]" />
          <span className="text-xs font-semibold text-[#0F172A]">
            Generating Assessment
          </span>
        </div>
        <p className="mt-1 text-[11px] text-[#475569]">
          {detail || "Analyzing your learning material locally..."}
        </p>
      </div>
    );
  }

  if (status === "offline") {
    return (
      <div className={`rounded-[6px] border border-[#E2E8F0] bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.02)] ${className}`}>
        <div className="flex items-center gap-2">
          <WifiOff size={14} className="text-[#64748B]" />
          <span className="text-xs font-semibold text-[#0F172A]">
            Offline Mode Active
          </span>
        </div>
        <p className="mt-1 text-[11px] text-[#64748B]">
          All AI processing happens securely on this device without internet connectivity.
        </p>
      </div>
    );
  }

  // Default: AI Ready
  return (
    <div className={`rounded-[6px] border border-[#E2E8F0] bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.02)] ${className}`}>
      <div className="flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-[#16A34A]" />
        <span className="text-xs font-semibold text-[#0F172A]">
          AI Model Ready
        </span>
      </div>
      <p className="mt-0.5 text-[11px] text-[#64748B]">
        Running locally • No internet required
      </p>
    </div>
  );
}

export default AIStatus;
