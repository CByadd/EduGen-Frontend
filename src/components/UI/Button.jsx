function Button({
  children,
  type = "button",
  variant = "primary", // 'primary' | 'secondary' | 'ghost' | 'destructive'
  size = "md", // 'sm' | 'md' | 'lg'
  onClick,
  disabled = false,
  loading = false,
  icon: Icon,
  className = "",
  fullWidth = false,
}) {
  const baseClasses =
    "inline-flex items-center justify-center font-medium transition-colors duration-150 " +
    "focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50 " +
    "rounded-[8px] select-none";

  const sizeClasses = {
    sm: "h-8 px-3 text-xs gap-1.5",
    md: "h-10 px-4 text-sm gap-2",
    lg: "h-12 px-5 text-base gap-2.5",
  };

  const variantClasses = {
    primary:
      "bg-[#3157D5] text-white hover:bg-[#2748B8] active:bg-[#1E3A8A] focus:ring-[#EEF2FF]",
    secondary:
      "bg-white text-[#171A1F] border border-[#E5E7EB] hover:bg-[#F1F3F5] hover:border-[#D1D5DB] active:bg-[#E5E7EB] focus:ring-[#EEF2FF]",
    ghost:
      "bg-transparent text-[#5F6672] hover:bg-[#F1F3F5] hover:text-[#171A1F] active:bg-[#E5E7EB] focus:ring-[#EEF2FF]",
    destructive:
      "bg-[#C83B3B] text-white hover:bg-[#A92A2A] active:bg-[#8B1E1E] focus:ring-[#FDEEEE]",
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
        <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : Icon ? (
        <Icon size={size === "sm" ? 14 : 16} className="shrink-0" />
      ) : null}
      {children}
    </button>
  );
}

export default Button;
