function Tabs({
  tabs = [],
  activeTab,
  onChange,
  className = "",
}) {
  return (
    <div className={`flex items-center gap-1 border-b border-[#E5E7EB] ${className}`}>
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
            className={`relative flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors ${
              isActive
                ? "text-[#3157D5]"
                : "text-[#5F6672] hover:text-[#171A1F]"
            }`}
          >
            <span>{label}</span>
            {count !== undefined && (
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${
                  isActive
                    ? "bg-[#EEF2FF] text-[#3157D5]"
                    : "bg-[#F1F3F5] text-[#5F6672]"
                }`}
              >
                {count}
              </span>
            )}
            {isActive && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#3157D5]" />
            )}
          </button>
        );
      })}
    </div>
  );
}

export default Tabs;
