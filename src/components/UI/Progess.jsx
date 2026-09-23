function Progress({
  value = 0,
  max = 100,
  showLabel = false,
  label,
  height = "h-1.5",
  className = "",
}) {
  const percentage = Math.min(Math.max(Math.round((value / max) * 100), 0), 100);

  return (
    <div className={`w-full space-y-1 ${className}`}>
      {(showLabel || label) && (
        <div className="flex items-center justify-between text-[11px] font-medium text-[#64748B]">
          <span>{label}</span>
          <span>{percentage}%</span>
        </div>
      )}
      <div className={`w-full overflow-hidden rounded-full bg-[#E2E8F0] ${height}`}>
        <div
          className="h-full rounded-full bg-[#1D4ED8] transition-all duration-300 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

export { Progress };
export default Progress;
