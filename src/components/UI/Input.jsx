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
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[#8A919C]">
          <Icon size={16} />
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
        className={`w-full rounded-[8px] border bg-white px-3 py-2 text-sm text-[#171A1F] placeholder:text-[#8A919C] outline-none transition-colors duration-150 disabled:cursor-not-allowed disabled:bg-[#F1F3F5] disabled:text-[#B8BEC7] ${
          Icon ? "pl-9" : ""
        } ${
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

export default Input;
