function Badge({
  children,
  variant = "neutral", // 'primary' | 'success' | 'warning' | 'error' | 'info' | 'neutral'
  size = "md", // 'sm' | 'md'
  dot = false,
  className = "",
}) {
  const variantStyles = {
    primary: "bg-[#EEF2FF] text-[#3157D5] border-[#DCE4FF]",
    success: "bg-[#EAF7ED] text-[#218739] border-[#C8EAD0]",
    warning: "bg-[#FFF7E6] text-[#A66A00] border-[#FFE7B3]",
    error: "bg-[#FDEEEE] text-[#C83B3B] border-[#F8C8C8]",
    info: "bg-[#EDF5FF] text-[#2563A8] border-[#CCE2FE]",
    neutral: "bg-[#F1F3F5] text-[#5F6672] border-[#E5E7EB]",
  };

  const dotColors = {
    primary: "bg-[#3157D5]",
    success: "bg-[#218739]",
    warning: "bg-[#A66A00]",
    error: "bg-[#C83B3B]",
    info: "bg-[#2563A8]",
    neutral: "bg-[#5F6672]",
  };

  const sizeStyles = {
    sm: "px-2 py-0.5 text-xs font-medium",
    md: "px-2.5 py-1 text-xs font-medium",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border ${
        variantStyles[variant] || variantStyles.neutral
      } ${sizeStyles[size]} ${className}`}
    >
      {dot && (
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            dotColors[variant] || dotColors.neutral
          }`}
        />
      )}
      {children}
    </span>
  );
}

export default Badge;
