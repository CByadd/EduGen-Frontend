import { EduGenProvider } from "./Data/MockData";
import AppRoutes from "./routes/AppRoutes";

function App() {
  return (
    <EduGenProvider>
      <AppRoutes />
    </EduGenProvider>
  );
}

export default App;