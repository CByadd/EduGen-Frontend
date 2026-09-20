import {
  LayoutDashboard,
  Sparkles,
  Library,
  FileText,
  BookOpen,
  Settings,
} from "lucide-react";
import { useEduGen } from "../../Data/MockData";

function Sidebar({ isOpen = true, onClose }) {
  const { currentPage, navigateTo } = useEduGen();

  const workspaceNav = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "generate", label: "Generate Assessment", icon: Sparkles },
    { id: "question-bank", label: "Question Bank", icon: Library },
    { id: "assessments", label: "Assessments", icon: FileText },
  ];

  const contentNav = [
    { id: "materials", label: "Learning Materials", icon: BookOpen },
  ];

  const systemNav = [
    { id: "settings", label: "Settings", icon: Settings },
  ];

  const handleNav = (id) => {
    navigateTo(id);
    if (onClose) onClose();
  };

  const isNavActive = (id) => {
    if (currentPage === id) return true;
    if (id === "generate" && ["generate", "generate-assessment", "ai-generation", "question-review"].includes(currentPage)) {
      return true;
    }
    if (id === "materials" && ["materials", "add-material", "content-preview"].includes(currentPage)) {
      return true;
    }
    if (id === "assessments" && ["assessments", "paper-builder", "paper-preview"].includes(currentPage)) {
      return true;
    }
    return false;
  };

  return (
    <aside
      className={`fixed top-0 bottom-0 left-0 z-40 flex w-[240px] flex-col border-r border-[#E5E7EB] bg-white transition-transform duration-200 md:translate-x-0 ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      {/* Brand Header */}
      <div className="flex h-16 items-center px-6 border-b border-[#E5E7EB]">
        <button
          onClick={() => handleNav("dashboard")}
          className="flex items-center gap-2.5 text-left focus:outline-none"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#3157D5] text-white">
            <span className="text-sm font-bold tracking-wider">EG</span>
          </div>
          <div>
            <span className="block text-base font-semibold tracking-tight text-[#171A1F]">
              EduGen
            </span>
            <span className="block text-[11px] font-medium text-[#8A919C]">
              Offline Intelligence
            </span>
          </div>
        </button>
      </div>

      {/* Navigation Sections */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {/* Workspace */}
        <div>
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[#8A919C] mb-2">
            Workspace
          </p>
          <nav className="space-y-1">
            {workspaceNav.map((item) => {
              const Icon = item.icon;
              const active = isNavActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-[#EEF2FF] text-[#3157D5]"
                      : "text-[#5F6672] hover:bg-[#F1F3F5] hover:text-[#171A1F]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon size={18} className={active ? "text-[#3157D5]" : "text-[#8A919C]"} />
                    <span>{item.label}</span>
                  </div>
                  {active && <span className="h-1.5 w-1.5 rounded-full bg-[#3157D5]" />}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Content */}
        <div>
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[#8A919C] mb-2">
            Content
          </p>
          <nav className="space-y-1">
            {contentNav.map((item) => {
              const Icon = item.icon;
              const active = isNavActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-[#EEF2FF] text-[#3157D5]"
                      : "text-[#5F6672] hover:bg-[#F1F3F5] hover:text-[#171A1F]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon size={18} className={active ? "text-[#3157D5]" : "text-[#8A919C]"} />
                    <span>{item.label}</span>
                  </div>
                  {active && <span className="h-1.5 w-1.5 rounded-full bg-[#3157D5]" />}
                </button>
              );
            })}
          </nav>
        </div>

        {/* System */}
        <div>
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[#8A919C] mb-2">
            System
          </p>
          <nav className="space-y-1">
            {systemNav.map((item) => {
              const Icon = item.icon;
              const active = isNavActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-[#EEF2FF] text-[#3157D5]"
                      : "text-[#5F6672] hover:bg-[#F1F3F5] hover:text-[#171A1F]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon size={18} className={active ? "text-[#3157D5]" : "text-[#8A919C]"} />
                    <span>{item.label}</span>
                  </div>
                  {active && <span className="h-1.5 w-1.5 rounded-full bg-[#3157D5]" />}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Critical Offline AI Status Component (Page 8, 11, 33, 34) */}
      <div className="p-3 border-t border-[#E5E7EB]">
        <div className="rounded-lg border border-[#E5E7EB] bg-[#F7F8FA] p-3">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-[#218739]" />
            <span className="text-xs font-semibold text-[#171A1F]">Offline Mode</span>
          </div>
          <p className="mt-1 text-xs font-medium text-[#3157D5]">
            AI Model Ready
          </p>
          <p className="text-[11px] text-[#8A919C] mt-0.5">
            Running locally • No internet required
          </p>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
