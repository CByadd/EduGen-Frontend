import {
  LayoutDashboard,
  Sparkles,
  Library,
  FileText,
  BookOpen,
  Settings,
  Layers,
  WifiOff,
  Radio,
} from "lucide-react";
import { useEduGen } from "../../Data/MockData";

function Sidebar({ isOpen = true, collapsed = false, onClose }) {
  const { currentPage, navigateTo } = useEduGen();

  const workspaceNav = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "generate", label: "Make MCQ / Test", icon: Sparkles },
    { id: "paper-builder", label: "Build Paper", icon: FileText },
    { id: "question-bank", label: "Question Bank", icon: Library },
    { id: "assessments", label: "My Assessments", icon: FileText },
  ];

  const contentNav = [
    { id: "materials", label: "Upload & Materials", icon: BookOpen },
    { id: "quickcards", label: "QuickCards", icon: Layers },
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
    if (id === "assessments" && ["assessments", "paper-preview"].includes(currentPage)) {
      return true;
    }
    if (id === "paper-builder" && currentPage === "paper-builder") {
      return true;
    }
    if (id === "quickcards" && currentPage === "quickcards") {
      return true;
    }
    return false;
  };

  return (
    <aside
      className={`fixed top-0 bottom-0 left-0 z-40 flex ${collapsed ? "w-[60px]" : "w-[220px]"} flex-col border-r border-[#E2E8F0] bg-white transition-[width,transform] duration-150 md:translate-x-0 ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      {/* Brand Header — Transparent Logo without box */}
      <div className={`flex h-[52px] items-center border-b border-[#E2E8F0] ${collapsed ? "justify-center px-1" : "px-4"}`}>
        <button
          type="button"
          onClick={() => handleNav("dashboard")}
          aria-label="Go to dashboard"
          title={collapsed ? "EduGen Dashboard" : undefined}
          className="flex items-center gap-2.5 text-left focus:outline-none cursor-pointer"
        >
          <div className="flex h-7 w-7 items-center justify-center shrink-0">
            <img
              src="/logo.png"
              alt="EduGen"
              className="h-full w-full object-contain"
            />
          </div>
          {!collapsed && (
            <div className="leading-tight">
              <span className="block text-sm font-bold tracking-tight text-[#0F172A]">
                EduGen
              </span>
              <span className="block text-[10px] font-medium text-[#94A3B8]">
                AI Assessment Studio
              </span>
            </div>
          )}
        </button>
      </div>

      {/* Nav groups */}
      <div className={`flex-1 overflow-y-auto py-3 ${collapsed ? "px-1.5 space-y-3" : "px-2.5 space-y-4"}`}>
        <div>
          {!collapsed && (
            <p className="mb-1 px-2 text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
              Workspace
            </p>
          )}
          <nav className="space-y-0.5">
            {workspaceNav.map((item) => {
              const Icon = item.icon;
              const active = isNavActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  aria-label={item.label}
                  title={collapsed ? item.label : undefined}
                  className={`flex w-full items-center rounded-[5px] py-1.5 text-xs font-medium transition-all cursor-pointer ${
                    collapsed ? "justify-center px-1.5" : "justify-between px-2.5"
                  } ${
                    active
                      ? "bg-[#EFF6FF] text-[#1D4ED8] font-bold"
                      : "text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                  }`}
                >
                  <div className={`flex items-center ${collapsed ? "justify-center" : "gap-2.5"}`}>
                    <Icon size={15} className={active ? "text-[#1D4ED8]" : "text-[#64748B]"} />
                    {!collapsed && <span>{item.label}</span>}
                  </div>
                  {!collapsed && active && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#1D4ED8]" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div>
          {!collapsed && (
            <p className="mb-1 px-2 text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
              Content
            </p>
          )}
          <nav className="space-y-0.5">
            {contentNav.map((item) => {
              const Icon = item.icon;
              const active = isNavActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  aria-label={item.label}
                  title={collapsed ? item.label : undefined}
                  className={`flex w-full items-center rounded-[5px] py-1.5 text-xs font-medium transition-all cursor-pointer ${
                    collapsed ? "justify-center px-1.5" : "justify-between px-2.5"
                  } ${
                    active
                      ? "bg-[#EFF6FF] text-[#1D4ED8] font-bold"
                      : "text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                  }`}
                >
                  <div className={`flex items-center ${collapsed ? "justify-center" : "gap-2.5"}`}>
                    <Icon size={15} className={active ? "text-[#1D4ED8]" : "text-[#64748B]"} />
                    {!collapsed && <span>{item.label}</span>}
                  </div>
                  {!collapsed && active && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#1D4ED8]" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div>
          {!collapsed && (
            <p className="mb-1 px-2 text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
              System
            </p>
          )}
          <nav className="space-y-0.5">
            {systemNav.map((item) => {
              const Icon = item.icon;
              const active = isNavActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  aria-label={item.label}
                  title={collapsed ? item.label : undefined}
                  className={`flex w-full items-center rounded-[5px] py-1.5 text-xs font-medium transition-all cursor-pointer ${
                    collapsed ? "justify-center px-1.5" : "justify-between px-2.5"
                  } ${
                    active
                      ? "bg-[#EFF6FF] text-[#1D4ED8] font-bold"
                      : "text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                  }`}
                >
                  <div className={`flex items-center ${collapsed ? "justify-center" : "gap-2.5"}`}>
                    <Icon size={15} className={active ? "text-[#1D4ED8]" : "text-[#64748B]"} />
                    {!collapsed && <span>{item.label}</span>}
                  </div>
                  {!collapsed && active && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#1D4ED8]" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Compact Offline Engine Status at Sidebar Bottom */}
      <div className="border-t border-[#E2E8F0] p-2">
        <div
          className={`rounded-[5px] border border-[#E2E8F0] bg-[#F8FAFC] ${
            collapsed ? "flex justify-center p-2" : "p-2.5"
          }`}
          title={collapsed ? "Local AI Engine: Active" : undefined}
        >
          {collapsed ? (
            <WifiOff size={14} className="text-[#16A34A]" />
          ) : (
            <>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" />
                  <span className="text-[11px] font-semibold text-[#0F172A]">Local Engine</span>
                </div>
                <span className="text-[10px] font-semibold text-[#16A34A]">Ready</span>
              </div>
              <p className="mt-0.5 text-[10px] text-[#94A3B8]">
                Private & on-device
              </p>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
