import { useEffect, useRef, useState } from "react";
import { Bell, Menu, PanelLeftClose, PanelLeftOpen, User, ChevronDown } from "lucide-react";
import { useEduGen } from "../../Data/MockData";

function Header({ onToggleSidebar, onToggleSidebarCollapse, sidebarCollapsed }) {
  const { currentPage, teacherProfile, navigateTo } = useEduGen();
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationsRead, setNotificationsRead] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setProfileOpen(false);
        setNotificationsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const getPageTitle = (page) => {
    switch (page) {
      case "dashboard":
        return "Dashboard";
      case "generate":
      case "generate-assessment":
        return "Create Assessment";
      case "ai-generation":
        return "AI Question Generation";
      case "question-review":
        return "Question Review";
      case "materials":
        return "Learning Materials";
      case "add-material":
        return "Add Learning Material";
      case "content-preview":
        return "Content Preview";
      case "question-bank":
        return "Question Bank";
      case "paper-builder":
        return "Question Paper Builder";
      case "paper-preview":
        return "Paper Preview";
      case "assessments":
        return "My Assessments";
      case "settings":
        return "Settings";
      case "welcome":
        return "Teacher Profile";
      default:
        return "EduGen";
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-[#E5E7EB] bg-white px-4 sm:px-8">
      {/* Left: Mobile Menu & Current Page Title */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Open navigation menu"
          className="rounded-lg p-2 text-[#5F6672] hover:bg-[#F1F3F5] md:hidden"
        >
          <Menu size={20} />
        </button>
        <button
          type="button"
          onClick={onToggleSidebarCollapse}
          aria-label={sidebarCollapsed ? "Expand navigation" : "Collapse navigation"}
          title={sidebarCollapsed ? "Expand navigation" : "Collapse navigation"}
          className="hidden rounded-lg p-2 text-[#5F6672] transition-colors hover:bg-[#F1F3F5] md:inline-flex"
        >
          {sidebarCollapsed ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}
        </button>
        <h1 className="text-lg font-semibold text-[#171A1F]">
          {getPageTitle(currentPage)}
        </h1>
      </div>

      {/* Right: Offline Indicator, Notifications, Teacher Profile */}
      <div ref={menuRef} className="flex items-center gap-3 sm:gap-4">
        {/* Offline Badge */}
        <div className="hidden sm:flex items-center gap-1.5 rounded-full bg-[#EAF7ED] px-3 py-1 text-xs font-medium text-[#218739] border border-[#C8EAD0]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#218739]" />
          <span>Local Engine Active</span>
        </div>

        {/* Notifications Popover */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            aria-expanded={notificationsOpen}
            aria-label="Toggle notifications"
            className="relative rounded-lg p-2 text-[#5F6672] hover:bg-[#F1F3F5] hover:text-[#171A1F] transition-colors"
            title="Notifications"
          >
            <Bell size={18} />
            {!notificationsRead && (
              <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[#3157D5]" />
            )}
          </button>

          {notificationsOpen && (
            <div className="absolute right-0 mt-2 w-72 rounded-[12px] border border-[#E5E7EB] bg-white p-4 shadow-[0_8px_24px_rgba(0,0,0,0.06)] z-50">
              <div className="flex items-center justify-between pb-2 border-b border-[#E5E7EB]">
                <span className="text-xs font-semibold text-[#171A1F]">Notifications</span>
                <button
                  type="button"
                  onClick={() => setNotificationsRead(true)}
                  className="text-[11px] text-[#3157D5]"
                >
                  Mark all read
                </button>
              </div>
              <div className="mt-2 space-y-2">
                <div className="rounded-md bg-[#F7F8FA] p-2 text-xs text-[#5F6672]">
                  <p className="font-medium text-[#171A1F]">Offline Model Ready</p>
                  <p className="text-[11px] text-[#8A919C] mt-0.5">Llama-3-8B loaded locally into memory.</p>
                </div>
                <div className="rounded-md bg-[#F7F8FA] p-2 text-xs text-[#5F6672]">
                  <p className="font-medium text-[#171A1F]">Material Processed</p>
                  <p className="text-[11px] text-[#8A919C] mt-0.5">Linear Equations in One Variable ready.</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Teacher Profile Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setProfileOpen(!profileOpen)}
            aria-expanded={profileOpen}
            aria-label="Open teacher profile menu"
            className="flex items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs font-medium text-[#171A1F] hover:bg-[#F1F3F5] transition-colors"
          >
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#EEF2FF] text-[#3157D5]">
              <User size={13} />
            </div>
            <span className="hidden sm:inline-block max-w-[120px] truncate">
              {teacherProfile.teacherName || "Teacher"}
            </span>
            <ChevronDown size={14} className="text-[#8A919C]" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-[12px] border border-[#E5E7EB] bg-white p-2 shadow-[0_8px_24px_rgba(0,0,0,0.06)] z-50">
              <div className="px-3 py-2 border-b border-[#E5E7EB] mb-1">
                <p className="text-xs font-semibold text-[#171A1F] truncate">
                  {teacherProfile.teacherName}
                </p>
                <p className="text-[11px] text-[#8A919C] truncate">
                  {teacherProfile.schoolName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  navigateTo("welcome", { returnTo: currentPage });
                  setProfileOpen(false);
                }}
                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-xs text-[#5F6672] hover:bg-[#F1F3F5] hover:text-[#171A1F]"
              >
                Edit Profile
              </button>
              <button
                type="button"
                onClick={() => {
                  navigateTo("settings", { returnTo: currentPage });
                  setProfileOpen(false);
                }}
                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-xs text-[#5F6672] hover:bg-[#F1F3F5] hover:text-[#171A1F]"
              >
                Preferences & AI Settings
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
