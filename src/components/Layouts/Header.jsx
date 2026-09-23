import { useEffect, useRef, useState } from "react";
import {
  Bell,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Upload,
  Sparkles,
  FileText,
  Layers,
  Radio,
} from "lucide-react";
import { useEduGen } from "../../Data/MockData";
import ConductTestModal from "../edugen/ConductTestModal";

function Header({ onToggleSidebar, onToggleSidebarCollapse, sidebarCollapsed }) {
  const { currentPage, navigateTo } = useEduGen();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationsRead, setNotificationsRead] = useState(false);
  const [isConductModalOpen, setIsConductModalOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const getBreadcrumb = (page) => {
    switch (page) {
      case "dashboard":
        return "Dashboard";
      case "generate":
      case "generate-assessment":
        return "Workspace / Generator";
      case "ai-generation":
        return "Workspace / AI Synthesis";
      case "question-review":
        return "Workspace / Review";
      case "materials":
        return "Content / Materials";
      case "add-material":
        return "Content / Upload";
      case "content-preview":
        return "Content / Preview";
      case "question-bank":
        return "Workspace / Question Bank";
      case "paper-builder":
        return "Workspace / Paper Builder";
      case "paper-preview":
        return "Workspace / Paper Preview";
      case "assessments":
        return "Workspace / Assessments";
      case "quickcards":
        return "Content / QuickCards";
      case "settings":
        return "System / Settings";
      case "welcome":
        return "Profile / Settings";
      default:
        return "Workspace";
    }
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex h-[52px] w-full items-center justify-between border-b border-[#E2E8F0] bg-white px-3 sm:px-5 shadow-[0_1px_2px_rgba(15,23,42,0.02)]">
        {/* Left: Sidebar Toggle & Non-competing Breadcrumb Path */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Open navigation menu"
            className="rounded-[5px] p-1 text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A] md:hidden cursor-pointer"
          >
            <Menu size={17} />
          </button>
          <button
            type="button"
            onClick={onToggleSidebarCollapse}
            aria-label={sidebarCollapsed ? "Expand navigation" : "Collapse navigation"}
            title={sidebarCollapsed ? "Expand navigation" : "Collapse navigation"}
            className="hidden rounded-[5px] p-1 text-[#64748B] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F172A] md:inline-flex cursor-pointer"
          >
            {sidebarCollapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>

          {/* Minimal Breadcrumb Path instead of giant repeating title */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs">
            <span className="text-[#94A3B8] font-normal hidden sm:inline">EduGen</span>
            <span className="text-[#CBD5E1] hidden sm:inline">/</span>
            <span className="font-semibold text-[#0F172A] tracking-tight">
              {getBreadcrumb(currentPage)}
            </span>
          </nav>
        </div>

        {/* Center: Quick Action Shortcuts for Core Workflows */}
        <div className="hidden lg:flex items-center gap-1.5 bg-[#F8FAFC] p-1 rounded-[6px] border border-[#E2E8F0]">
          <button
            type="button"
            onClick={() => navigateTo("add-material")}
            className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#475569] hover:text-[#0F172A] hover:bg-white rounded-[4px] transition-all cursor-pointer"
            title="Upload PDF, DOCX or paste notes"
          >
            <Upload size={12} className="text-[#1D4ED8]" />
            <span>Upload File</span>
          </button>

          <button
            type="button"
            onClick={() => navigateTo("generate-assessment")}
            className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#475569] hover:text-[#0F172A] hover:bg-white rounded-[4px] transition-all cursor-pointer"
            title="Generate MCQs and Questions with AI"
          >
            <Sparkles size={12} className="text-[#1D4ED8]" />
            <span>Make MCQ</span>
          </button>

          <button
            type="button"
            onClick={() => navigateTo("paper-builder")}
            className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#475569] hover:text-[#0F172A] hover:bg-white rounded-[4px] transition-all cursor-pointer"
            title="Build official Question Paper"
          >
            <FileText size={12} className="text-[#1D4ED8]" />
            <span>Make Paper</span>
          </button>

          <button
            type="button"
            onClick={() => navigateTo("quickcards")}
            className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#475569] hover:text-[#0F172A] hover:bg-white rounded-[4px] transition-all cursor-pointer"
            title="Make & study QuickCards flashcards"
          >
            <Layers size={12} className="text-[#1D4ED8]" />
            <span>QuickCards</span>
          </button>

          <button
            type="button"
            onClick={() => setIsConductModalOpen(true)}
            className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-[4px] transition-all cursor-pointer"
            title="Conduct Test via Port Forwarding"
          >
            <Radio size={12} className="text-[#16A34A] animate-pulse" />
            <span>Conduct Test</span>
          </button>
        </div>

        {/* Right: Conduct Test Trigger, Notifications, Teacher Profile */}
        <div ref={menuRef} className="flex items-center gap-2 sm:gap-2.5">
          {/* Conduct Test quick action (mobile / tablet) */}
          <button
            type="button"
            onClick={() => setIsConductModalOpen(true)}
            className="flex lg:hidden items-center gap-1.5 rounded-[5px] bg-[#EFF6FF] border border-[#BFDBFE] px-2.5 py-1 text-xs font-semibold text-[#1D4ED8] hover:bg-[#DBEAFE] transition-all cursor-pointer"
          >
            <Radio size={12} className="text-[#16A34A]" />
            <span>Conduct Test</span>
          </button>

          {/* Notifications Popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setNotificationsOpen(!notificationsOpen)}
              aria-expanded={notificationsOpen}
              aria-label="Toggle notifications"
              className="relative rounded-[5px] p-1.5 text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A] transition-colors cursor-pointer"
              title="Notifications"
            >
              <Bell size={16} />
              {!notificationsRead && (
                <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-[#1D4ED8]" />
              )}
            </button>

            {notificationsOpen && (
              <div className="absolute right-0 mt-1.5 w-72 rounded-[8px] border border-[#E2E8F0] bg-white p-3 shadow-[0_8px_24px_rgba(15,23,42,0.08)] z-50">
                <div className="flex items-center justify-between pb-2 border-b border-[#E2E8F0]">
                  <span className="text-xs font-semibold text-[#0F172A]">Notifications</span>
                  <button
                    type="button"
                    onClick={() => setNotificationsRead(true)}
                    className="text-[11px] font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="mt-2 space-y-1.5">
                  <div className="rounded-[5px] bg-[#F8FAFC] border border-[#E2E8F0] p-2 text-xs text-[#475569]">
                    <p className="font-semibold text-[#0F172A]">Offline AI Engine</p>
                    <p className="text-[11px] text-[#64748B] mt-0.5">Local model loaded and active in memory.</p>
                  </div>
                  <div className="rounded-[5px] bg-[#F8FAFC] border border-[#E2E8F0] p-2 text-xs text-[#475569]">
                    <p className="font-semibold text-[#0F172A]">Student Portal Ready</p>
                    <p className="text-[11px] text-[#64748B] mt-0.5">Port 5173 listening for student test submissions.</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Settings Icon Button — replaces teacher profile dropdown */}
          <button
            type="button"
            onClick={() => navigateTo("settings", { returnTo: currentPage })}
            aria-label="Open settings"
            title="Settings & AI Configuration"
            className="rounded-[5px] p-1.5 text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A] transition-colors cursor-pointer"
          >
            <Settings size={16} />
          </button>
        </div>
      </header>

      {/* Conduct Live Test Modal */}
      <ConductTestModal
        isOpen={isConductModalOpen}
        onClose={() => setIsConductModalOpen(false)}
      />
    </>
  );
}

export default Header;
