function Card({
  children,
  className = "",
  size = "md", // 'sm' | 'md' | 'lg'
  onClick,
  hoverable = false,
  selected = false,
  as: Component = "div",
  ...props
}) {
  const paddingStyles = {
    sm: "p-4",
    md: "p-5 sm:p-6",
    lg: "p-6 sm:p-8",
  };

  const radiusStyles = {
    sm: "rounded-[8px]",
    md: "rounded-[12px]",
    lg: "rounded-[16px]",
  };

  return (
    <Component
      onClick={onClick}
      className={`border bg-white transition-all duration-150 ${
        radiusStyles[size] || radiusStyles.md
      } ${paddingStyles[size] || paddingStyles.md} ${
        selected
          ? "border-[#3157D5] ring-2 ring-[#EEF2FF]"
          : "border-[#E5E7EB]"
      } ${
        hoverable
          ? "cursor-pointer hover:border-[#D1D5DB] hover:shadow-[0_4px_12px_rgba(0,0,0,0.05)]"
          : "shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
      } ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}

export default Card;
