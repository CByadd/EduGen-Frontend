function Button({
  children,
  type = "button",
  variant = "primary", // 'primary' | 'secondary' | 'ghost' | 'destructive' | 'outline'
  size = "md", // 'xs' | 'sm' | 'md' | 'lg'
  onClick,
  disabled = false,
  loading = false,
  icon: Icon,
  className = "",
  fullWidth = false,
}) {
  const baseClasses =
    "inline-flex items-center justify-center font-medium transition-all duration-150 " +
    "focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50 " +
    "select-none cursor-pointer tracking-tight";

  const sizeClasses = {
    xs: "h-6 px-2 text-[11px] gap-1 rounded-[4px]",
    sm: "h-7 px-2.5 text-xs gap-1.5 rounded-[5px]",
    md: "h-8 px-3 text-xs font-medium gap-1.5 rounded-[6px]",
    lg: "h-9 px-3.5 text-sm font-medium gap-2 rounded-[6px]",
  };

  const variantClasses = {
    primary:
      "bg-[#1D4ED8] text-white hover:bg-[#1E40AF] active:bg-[#1E3A8A] border border-transparent shadow-[0_1px_2px_rgba(29,78,216,0.12)]",
    secondary:
      "bg-white text-[#0F172A] border border-[#E2E8F0] hover:bg-[#F8FAFC] hover:border-[#CBD5E1] active:bg-[#F1F5F9] shadow-[0_1px_2px_rgba(15,23,42,0.03)]",
    ghost:
      "bg-transparent text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A] active:bg-[#E2E8F0]",
    outline:
      "bg-transparent text-[#1D4ED8] border border-[#BFDBFE] hover:bg-[#EFF6FF] active:bg-[#DBEAFE]",
    destructive:
      "bg-[#DC2626] text-white hover:bg-[#B91C1C] active:bg-[#991B1B] border border-transparent shadow-[0_1px_2px_rgba(220,38,38,0.12)]",
  };

  const iconSizes = {
    xs: 12,
    sm: 13,
    md: 14,
    lg: 15,
  };

  const widthClass = fullWidth ? "w-full" : "";

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`${baseClasses} ${sizeClasses[size] || sizeClasses.md} ${
        variantClasses[variant] || variantClasses.primary
      } ${widthClass} ${className}`}
    >
      {loading ? (
        <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : Icon ? (
        <Icon size={iconSizes[size] || 14} className="shrink-0" />
      ) : null}
      {children}
    </button>
  );
}

export default Button;
