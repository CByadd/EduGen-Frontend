import { useState } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";

function AppLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] antialiased">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#0F172A]/40 backdrop-blur-[2px] md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <Sidebar
        isOpen={sidebarOpen}
        collapsed={sidebarCollapsed}
        onClose={() => setSidebarOpen(false)}
      />

      <div
        className={`flex flex-col transition-all duration-150 ${
          sidebarCollapsed ? "md:pl-[60px]" : "md:pl-[220px]"
        }`}
      >
        <Header
          sidebarCollapsed={sidebarCollapsed}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          onToggleSidebarCollapse={() => setSidebarCollapsed((collapsed) => !collapsed)}
        />
        <main className="flex-1 pb-12">
          {children}
        </main>
      </div>
    </div>
  );
}

export default AppLayout;
