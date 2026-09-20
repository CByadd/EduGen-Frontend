import { useState } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";

function AppLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#171A1F] antialiased">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 backdrop-blur-[2px] md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <Sidebar
        isOpen={sidebarOpen}
        collapsed={sidebarCollapsed}
        onClose={() => setSidebarOpen(false)}
      />

      <div className={`flex flex-col transition-all duration-200 ${sidebarCollapsed ? "md:pl-[72px]" : "md:pl-[240px]"}`}>
        <Header
          sidebarCollapsed={sidebarCollapsed}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          onToggleSidebarCollapse={() => setSidebarCollapsed((collapsed) => !collapsed)}
        />
        <main className="flex-1 pb-16">
          {children}
        </main>
      </div>
    </div>
  );
}

export default AppLayout;
