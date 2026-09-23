import { ChevronDown } from "lucide-react";

function Select({
  id,
  name,
  value,
  onChange,
  options = [],
  placeholder,
  disabled = false,
  required = false,
  className = "",
  error,
  ...props
}) {
  return (
    <div className="relative w-full">
      <select
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled}
        required={required}
        className={`w-full h-8.5 appearance-none rounded-[6px] border bg-white px-3 py-1.5 pr-8 text-xs sm:text-[13px] text-[#0F172A] outline-none transition-all duration-150 disabled:cursor-not-allowed disabled:bg-[#F1F5F9] disabled:text-[#CBD5E1] shadow-[0_1px_2px_rgba(15,23,42,0.02)] cursor-pointer ${
          error
            ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-2 focus:ring-[#FEF2F2]"
            : "border-[#E2E8F0] hover:border-[#CBD5E1] focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
        } ${className}`}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((opt) => {
          const optValue = typeof opt === "object" ? opt.value : opt;
          const optLabel = typeof opt === "object" ? opt.label : opt;
          return (
            <option key={optValue} value={optValue}>
              {optLabel}
            </option>
          );
        })}
      </select>
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2.5 text-[#94A3B8]">
        <ChevronDown size={14} />
      </div>
      {error && <p className="mt-1 text-[11px] text-[#DC2626]">{error}</p>}
    </div>
  );
}

export default Select;
