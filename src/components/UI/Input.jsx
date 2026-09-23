function Input({
  id,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
  disabled = false,
  required = false,
  className = "",
  error,
  icon: Icon,
  ...props
}) {
  return (
    <div className="relative w-full">
      {Icon && (
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2.5 text-[#94A3B8]">
          <Icon size={14} />
        </div>
      )}
      <input
        id={id}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        className={`w-full h-8.5 rounded-[6px] border bg-white px-3 py-1.5 text-xs sm:text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] outline-none transition-all duration-150 disabled:cursor-not-allowed disabled:bg-[#F1F5F9] disabled:text-[#CBD5E1] shadow-[0_1px_2px_rgba(15,23,42,0.02)] ${
          Icon ? "pl-8" : ""
        } ${
          error
            ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-2 focus:ring-[#FEF2F2]"
            : "border-[#E2E8F0] hover:border-[#CBD5E1] focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
        } ${className}`}
        {...props}
      />
      {error && <p className="mt-1 text-[11px] text-[#DC2626]">{error}</p>}
    </div>
  );
}

export default Input;
