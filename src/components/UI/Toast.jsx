import { Check, CircleAlert, Info } from "lucide-react";

function Toast({
  message,
  type = "info", // 'success' | 'warning' | 'error' | 'info'
  isVisible = false,
  onClose,
}) {
  if (!isVisible || !message) return null;

  const icons = {
    success: <Check size={16} className="text-[#218739]" />,
    warning: <CircleAlert size={16} className="text-[#A66A00]" />,
    error: <CircleAlert size={16} className="text-[#C83B3B]" />,
    info: <Info size={16} className="text-[#2563A8]" />,
  };

  const borders = {
    success: "border-[#C8EAD0] bg-[#EAF7ED] text-[#218739]",
    warning: "border-[#FFE7B3] bg-[#FFF7E6] text-[#A66A00]",
    error: "border-[#F8C8C8] bg-[#FDEEEE] text-[#C83B3B]",
    info: "border-[#CCE2FE] bg-[#EDF5FF] text-[#2563A8]",
  };

  return (
    <aside
      aria-label="Notification"
      className="fixed bottom-6 right-6 z-50 animate-bounce duration-150"
    >
      <div
        className={`flex items-center gap-3 rounded-[8px] border px-4 py-3 shadow-[0_8px_24px_rgba(0,0,0,0.06)] ${
          borders[type] || borders.info
        }`}
      >
        <span className="shrink-0">{icons[type] || icons.info}</span>
        <p className="text-sm font-medium text-[#171A1F]">{message}</p>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="ml-2 text-xs text-[#8A919C] hover:text-[#171A1F]"
          >
            ✕
          </button>
        )}
      </div>
    </aside>
  );
}

export default Toast;
