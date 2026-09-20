function Progress({
  value = 0,
  max = 100,
  showLabel = false,
  label,
  height = "h-2",
  className = "",
}) {
  const percentage = Math.min(Math.max(Math.round((value / max) * 100), 0), 100);

  return (
    <div className={`w-full space-y-1.5 ${className}`}>
      {(showLabel || label) && (
        <div className="flex items-center justify-between text-xs font-medium text-[#5F6672]">
          <span>{label}</span>
          <span>{percentage}%</span>
        </div>
      )}
      <div className={`w-full overflow-hidden rounded-full bg-[#EEF2FF] ${height}`}>
        <div
          className="h-full rounded-full bg-[#3157D5] transition-all duration-300 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

export { Progress };
export default Progress;
