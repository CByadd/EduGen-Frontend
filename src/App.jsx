import { useCallback, useState } from "react";
import { EduGenProvider, useEduGen } from "./Data/MockData";
import AppRoutes from "./routes/AppRoutes";
import Splash from "./pages/Splash";
import Toast from "./components/UI/Toast";

function AppShell() {
  const { toast } = useEduGen();

  return (
    <>
      <AppRoutes />
      <Toast isVisible={toast.show} message={toast.message} type={toast.type} />
    </>
  );
}

function App() {
  const [booting, setBooting] = useState(true);
  const handleReady = useCallback(() => {
    setTimeout(() => setBooting(false), 250);
  }, []);

  if (booting) {
    return <Splash onReady={handleReady} />;
  }

  return (
    <EduGenProvider>
      <AppShell />
    </EduGenProvider>
  );
}

export default App;
