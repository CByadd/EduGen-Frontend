import AppLayout from "../components/Layouts/AppLayout";
import Splash from "../pages/Splash";
import Welcome from "../pages/Welcome";
import Dashboard from "../pages/Dashboard";
import Materials from "../pages/Materials";
import AddMaterial from "../pages/AddMaterial";
import ContentPreview from "../pages/ContentPreview";
import GenerateAssessment from "../pages/GenerateAssessment";
import AIGeneration from "../pages/AIGeneration";
import QuestionReview from "../pages/QuestionReview";
import QuestionBank from "../pages/QuestionBank";
import PaperBuilder from "../pages/PaperBuilder";
import PaperPreview from "../pages/PaperPreview";
import Assessments from "../pages/Assessments";
import Settings from "../pages/Settings";
import { useEduGen } from "../Data/MockData";

function AppRoutes() {
  const { currentPage, navigateTo } = useEduGen();

  if (currentPage === "splash") {
    return <Splash onReady={() => navigateTo("dashboard")} />;
  }

  if (currentPage === "welcome") {
    return <Welcome />;
  }

  const renderCurrentPage = () => {
    switch (currentPage) {
      case "dashboard":
        return <Dashboard />;
      case "materials":
        return <Materials />;
      case "add-material":
        return <AddMaterial />;
      case "content-preview":
        return <ContentPreview />;
      case "generate":
      case "generate-assessment":
        return <GenerateAssessment />;
      case "ai-generation":
        return <AIGeneration />;
      case "question-review":
        return <QuestionReview />;
      case "question-bank":
        return <QuestionBank />;
      case "paper-builder":
        return <PaperBuilder />;
      case "paper-preview":
        return <PaperPreview />;
      case "assessments":
        return <Assessments />;
      case "settings":
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return <AppLayout>{renderCurrentPage()}</AppLayout>;
}

export default AppRoutes;
