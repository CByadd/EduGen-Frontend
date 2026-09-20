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
        className={`w-full appearance-none rounded-[8px] border bg-white px-3 py-2.5 pr-9 text-sm text-[#171A1F] outline-none transition-colors duration-150 disabled:cursor-not-allowed disabled:bg-[#F1F3F5] disabled:text-[#B8BEC7] ${
          error
            ? "border-[#C83B3B] focus:border-[#C83B3B] focus:ring-2 focus:ring-[#FDEEEE]"
            : "border-[#E5E7EB] focus:border-[#3157D5] focus:ring-2 focus:ring-[#EEF2FF]"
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
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-[#8A919C]">
        <ChevronDown size={16} />
      </div>
      {error && <p className="mt-1 text-xs text-[#C83B3B]">{error}</p>}
    </div>
  );
}

export default Select;
