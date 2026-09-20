function TextArea({
  id,
  name,
  value,
  onChange,
  placeholder,
  rows = 4,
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
        className={`w-full rounded-[8px] border bg-white px-3 py-2.5 text-sm text-[#171A1F] placeholder:text-[#8A919C] outline-none transition-colors duration-150 disabled:cursor-not-allowed disabled:bg-[#F1F3F5] disabled:text-[#B8BEC7] ${
          error
            ? "border-[#C83B3B] focus:border-[#C83B3B] focus:ring-2 focus:ring-[#FDEEEE]"
            : "border-[#E5E7EB] focus:border-[#3157D5] focus:ring-2 focus:ring-[#EEF2FF]"
        } ${className}`}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-[#C83B3B]">{error}</p>}
    </div>
  );
}

export default TextArea;
