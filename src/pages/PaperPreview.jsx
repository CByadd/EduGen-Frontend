import PageContainer from "../components/Layouts/PageContainer";
import PaperPreviewComponent from "../components/edugen/PaperPreview";
import { useEduGen } from "../Data/MockData";

function PaperPreview() {
  const { activeAssessment, navigateTo, navParams } = useEduGen();

  return (
    <PageContainer maxWidth="max-w-4xl">
      <PaperPreviewComponent
        assessment={activeAssessment}
        onBack={() => navigateTo(navParams.returnTo || "assessments")}
      />
    </PageContainer>
  );
}

export default PaperPreview;
