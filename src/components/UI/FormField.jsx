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
  rows = 4,
  error,
}) {
  const commonClasses =
    "w-full rounded-[8px] border border-[#E5E7EB] bg-white px-3 py-2.5 " +
    "text-sm text-[#171A1F] placeholder:text-[#8A919C] " +
    "outline-none transition-colors duration-150 " +
    "focus:border-[#3157D5] focus:ring-2 focus:ring-[#EEF2FF]";

  return (
    <div className="space-y-1.5 w-full">
      {label && (
        <label
          htmlFor={id}
          className="block text-sm font-medium text-[#171A1F]"
        >
          {label}
          {required && <span className="text-[#C83B3B] ml-0.5">*</span>}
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
          className={`${commonClasses} resize-none ${
            error ? "border-[#C83B3B] focus:border-[#C83B3B] focus:ring-[#FDEEEE]" : ""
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
          className={`${commonClasses} ${
            error ? "border-[#C83B3B] focus:border-[#C83B3B] focus:ring-[#FDEEEE]" : ""
          }`}
        />
      )}

      {error && <p className="text-xs text-[#C83B3B] mt-1">{error}</p>}
    </div>
  );
}

export default FormField;
