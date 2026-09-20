import { useState } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import Toast from "../UI/Toast";
import { useEduGen } from "../../Data/MockData";

function AppLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { toast } = useEduGen();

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
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex flex-col md:pl-[240px] transition-all">
        <Header onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        <main className="flex-1 pb-16">
          {children}
        </main>
      </div>

      <Toast
        isVisible={toast.show}
        message={toast.message}
        type={toast.type}
      />
    </div>
  );
}

export default AppLayout;
