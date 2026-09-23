function Tabs({
  tabs = [],
  activeTab,
  onChange,
  className = "",
}) {
  return (
    <div className={`flex items-center gap-1 border-b border-[#E2E8F0] ${className}`}>
      {tabs.map((tab) => {
        const id = typeof tab === "object" ? tab.id : tab;
        const label = typeof tab === "object" ? tab.label : tab;
        const count = typeof tab === "object" ? tab.count : undefined;
        const isActive = activeTab === id;

        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            className={`relative flex items-center gap-1.5 px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
              isActive
                ? "text-[#1D4ED8]"
                : "text-[#64748B] hover:text-[#0F172A]"
            }`}
          >
            <span>{label}</span>
            {count !== undefined && (
              <span
                className={`rounded-[3px] px-1.5 py-0.2 text-[10px] font-semibold leading-none ${
                  isActive
                    ? "bg-[#EFF6FF] text-[#1D4ED8]"
                    : "bg-[#F1F5F9] text-[#64748B]"
                }`}
              >
                {count}
              </span>
            )}
            {isActive && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1D4ED8]" />
            )}
          </button>
        );
      })}
    </div>
  );
}

export default Tabs;
