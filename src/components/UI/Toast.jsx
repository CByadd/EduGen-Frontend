import { Check, CircleAlert, Info, X } from "lucide-react";

function Toast({
  message,
  type = "info", // 'success' | 'warning' | 'error' | 'info'
  isVisible = false,
  onClose,
}) {
  if (!isVisible || !message) return null;

  const icons = {
    success: <Check size={14} className="text-[#16A34A]" />,
    warning: <CircleAlert size={14} className="text-[#D97706]" />,
    error: <CircleAlert size={14} className="text-[#DC2626]" />,
    info: <Info size={14} className="text-[#1D4ED8]" />,
  };

  const borders = {
    success: "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]",
    warning: "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]",
    error: "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]",
    info: "border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]",
  };

  return (
    <aside
      aria-live="polite"
      aria-label="Notification"
      className="fixed bottom-4 right-4 z-50 animate-in fade-in slide-in-from-bottom-2 duration-150"
    >
      <div
        className={`flex items-center gap-2.5 rounded-[6px] border px-3 py-2 shadow-[0_4px_14px_rgba(15,23,42,0.08)] ${
          borders[type] || borders.info
        }`}
      >
        <span className="shrink-0">{icons[type] || icons.info}</span>
        <p className="text-xs font-medium text-[#0F172A]">{message}</p>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close notification"
            className="ml-2 rounded p-0.5 text-[#94A3B8] hover:text-[#0F172A] transition-colors"
          >
            <X size={12} />
          </button>
        )}
      </div>
    </aside>
  );
}

export default Toast;
