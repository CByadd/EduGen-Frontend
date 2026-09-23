function Badge({
  children,
  variant = "neutral", // 'primary' | 'success' | 'warning' | 'error' | 'info' | 'neutral' | 'dark'
  size = "sm", // 'xs' | 'sm' | 'md'
  dot = false,
  className = "",
}) {
  const variantStyles = {
    primary: "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]",
    success: "bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]",
    warning: "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]",
    error: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]",
    info: "bg-[#F0F9FF] text-[#0369A1] border-[#BAE6FD]",
    neutral: "bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]",
    dark: "bg-[#0F172A] text-white border-[#0F172A]",
  };

  const dotColors = {
    primary: "bg-[#1D4ED8]",
    success: "bg-[#16A34A]",
    warning: "bg-[#D97706]",
    error: "bg-[#DC2626]",
    info: "bg-[#0284C7]",
    neutral: "bg-[#64748B]",
    dark: "bg-white",
  };

  const sizeStyles = {
    xs: "px-1.5 py-0.5 text-[10px] font-medium tracking-tight rounded-[3px]",
    sm: "px-2 py-0.5 text-[11px] font-medium tracking-tight rounded-[4px]",
    md: "px-2.5 py-0.5 text-xs font-medium rounded-[4px]",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 border leading-none ${
        variantStyles[variant] || variantStyles.neutral
      } ${sizeStyles[size] || sizeStyles.sm} ${className}`}
    >
      {dot && (
        <span
          className={`h-1.5 w-1.5 rounded-full shrink-0 ${
            dotColors[variant] || dotColors.neutral
          }`}
        />
      )}
      {children}
    </span>
  );
}

export default Badge;
