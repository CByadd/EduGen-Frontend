import React, { Component, useCallback, useState } from "react";
import { EduGenProvider, useEduGen } from "./Data/MockData";
import AppRoutes from "./routes/AppRoutes";
import Splash from "./pages/Splash";
import Toast from "./components/UI/Toast";
import StudentApp from "./student/StudentApp";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6 text-center">
          <div className="max-w-md bg-white border border-[#E2E8F0] p-6 rounded-[12px] shadow-sm space-y-3">
            <h2 className="text-base font-bold text-[#0F172A]">Something went wrong</h2>
            <p className="text-xs text-[#64748B]">
              {this.state.error?.message || "An unexpected error occurred."}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, error: null });
                window.location.reload();
              }}
              className="px-4 py-2 bg-[#1A73E8] hover:bg-[#1557B0] text-white text-xs font-semibold rounded-[6px] transition-colors"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function AppShell() {
  const { toast } = useEduGen();

  return (
    <>
      <AppRoutes />
      <Toast isVisible={toast?.show} message={toast?.message} type={toast?.type} />
    </>
  );
}

function App() {
  const [booting, setBooting] = useState(true);
  const handleReady = useCallback(() => {
    setTimeout(() => setBooting(false), 250);
  }, []);

  if (window.location.pathname.startsWith("/student")) {
    return <StudentApp />;
  }

  if (booting) {
    return <Splash onReady={handleReady} />;
  }

  return (
    <ErrorBoundary>
      <EduGenProvider>
        <AppShell />
      </EduGenProvider>
    </ErrorBoundary>
  );
}

export default App;
