function FormField({
  id,
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
  required = false,
  autoComplete,
  multiline = false,
  rows = 3,
  error,
}) {
  const commonClasses =
    "w-full rounded-[6px] border border-[#E2E8F0] hover:border-[#CBD5E1] bg-white px-3 py-1.5 " +
    "text-xs sm:text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] " +
    "outline-none transition-all duration-150 shadow-[0_1px_2px_rgba(15,23,42,0.02)] " +
    "focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15";

  return (
    <div className="space-y-1 w-full">
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-semibold text-[#334155]"
        >
          {label}
          {required && <span className="text-[#DC2626] ml-0.5">*</span>}
        </label>
      )}

      {multiline ? (
        <textarea
          id={id}
          name={name || id}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          rows={rows}
          className={`${commonClasses} py-2 resize-none ${
            error ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-[#FEF2F2]" : ""
          }`}
        />
      ) : (
        <input
          id={id}
          name={name || id}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          autoComplete={autoComplete}
          className={`${commonClasses} h-8.5 ${
            error ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-[#FEF2F2]" : ""
          }`}
        />
      )}

      {error && <p className="text-[11px] text-[#DC2626] mt-0.5">{error}</p>}
    </div>
  );
}

export default FormField;
