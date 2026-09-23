function TextArea({
  id,
  name,
  value,
  onChange,
  placeholder,
  rows = 3,
  disabled = false,
  required = false,
  className = "",
  error,
  ...props
}) {
  return (
    <div className="w-full">
      <textarea
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        disabled={disabled}
        required={required}
        className={`w-full rounded-[6px] border bg-white px-3 py-2 text-xs sm:text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] outline-none transition-all duration-150 disabled:cursor-not-allowed disabled:bg-[#F1F5F9] disabled:text-[#CBD5E1] shadow-[0_1px_2px_rgba(15,23,42,0.02)] ${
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

export default TextArea;
