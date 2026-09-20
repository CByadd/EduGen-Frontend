import { useState } from "react";
import { FileText, ArrowRight, ArrowLeft, Edit2, Save } from "lucide-react";
import PageContainer from "../components/Layouts/PageContainer";
import Button from "../components/UI/Button";
import Badge from "../components/UI/Badge";
import { useEduGen } from "../Data/MockData";

function ContentPreview() {
  const {
    activeMaterial,
    updateMaterialContent,
    updateConfig,
    navigateTo,
    navParams,
  } = useEduGen();
  const returnTo = navParams.returnTo || "materials";
  const completionTarget = navParams.completionTarget || "generate-assessment";

  const [isEditing, setIsEditing] = useState(false);
  const [content, setContent] = useState(activeMaterial?.extractedContent || "");
  const [prevMaterialId, setPrevMaterialId] = useState(activeMaterial?.id);

  if (activeMaterial?.id !== prevMaterialId) {
    setPrevMaterialId(activeMaterial?.id);
    setContent(activeMaterial?.extractedContent || "");
    setIsEditing(false);
  }

  const handleSave = () => {
    if (activeMaterial) {
      updateMaterialContent(activeMaterial.id, content);
    }
    setIsEditing(false);
  };

  const handleContinue = () => {
    if (activeMaterial) {
      updateConfig({
        materialId: activeMaterial.id,
        title: `${activeMaterial.classGrade} ${activeMaterial.subject} Assessment`,
        subject: activeMaterial.subject,
        classGrade: activeMaterial.classGrade,
        topic: activeMaterial.topic,
      });
    }
    navigateTo(completionTarget);
  };

  if (!activeMaterial) {
    return (
      <PageContainer>
        <div className="rounded-[12px] bg-white p-8 text-center border border-[#E5E7EB]">
          <p className="text-sm text-[#5F6672]">No material selected.</p>
          <div className="mt-4">
            <Button onClick={() => navigateTo(returnTo)}>Go Back</Button>
          </div>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer maxWidth="max-w-4xl">
      <div className="space-y-6">
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button
              size="sm"
              variant="ghost"
              icon={ArrowLeft}
              onClick={() => navigateTo(returnTo)}
            >
              Back
            </Button>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-[#171A1F]">
                Content Preview
              </h1>
              <p className="text-sm text-[#5F6672]">
                Inspect and refine extracted learning content before AI generates questions.
              </p>
            </div>
          </div>

          <Button
            variant="primary"
            icon={ArrowRight}
            onClick={handleContinue}
          >
            Continue to Assessment
          </Button>
        </div>

        {/* Material summary */}
        <div className="rounded-[12px] border border-[#E5E7EB] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-[8px] bg-[#EEF2FF] text-[#3157D5]">
                <FileText size={20} />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[#171A1F]">
                  {activeMaterial.title}
                </h2>
                <div className="flex items-center gap-2 text-xs text-[#8A919C] mt-0.5">
                  <span>File: <strong className="text-[#5F6672]">{activeMaterial.fileName}</strong></span>
                  <span>•</span>
                  <span>Format: <strong className="text-[#5F6672]">{activeMaterial.fileType}</strong></span>
                  <span>•</span>
                  <span>{activeMaterial.wordCount?.toLocaleString()} words</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Badge variant="success" dot>
                {activeMaterial.status || "Content Processed"}
              </Badge>
            </div>
          </div>
        </div>

        {/* Extracted Text Viewer / Editor */}
        <div className="rounded-[16px] border border-[#E5E7EB] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)] space-y-4">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
            <div>
              <h3 className="text-sm font-semibold text-[#171A1F]">
                Extracted Content
              </h3>
              <p className="text-xs text-[#8A919C]">
                {activeMaterial.wordCount?.toLocaleString() || "4,382"} words processed locally
              </p>
            </div>

            {isEditing ? (
              <Button size="sm" variant="primary" icon={Save} onClick={handleSave}>
                Save Content
              </Button>
            ) : (
              <Button size="sm" variant="secondary" icon={Edit2} onClick={() => setIsEditing(true)}>
                Edit Content
              </Button>
            )}
          </div>

          {isEditing ? (
            <textarea
              rows={16}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full rounded-[8px] border border-[#E5E7EB] bg-[#F7F8FA] p-4 font-mono text-sm text-[#171A1F] outline-none focus:border-[#3157D5] focus:ring-2 focus:ring-[#EEF2FF]"
            />
          ) : (
            <div className="max-h-[420px] overflow-y-auto rounded-[8px] border border-[#E5E7EB] bg-[#F7F8FA] p-4 text-sm leading-relaxed text-[#171A1F] whitespace-pre-wrap font-sans">
              {content || activeMaterial.extractedContent}
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t border-[#E5E7EB]">
            <span className="text-xs text-[#8A919C]">
              Teachers retain full control to edit or prune source text.
            </span>
            <Button variant="primary" icon={ArrowRight} onClick={handleContinue}>
              Continue to Assessment
            </Button>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}

export default ContentPreview;
