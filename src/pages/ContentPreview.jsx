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
        <div className="rounded-[8px] bg-white p-6 text-center border border-[#E2E8F0]">
          <p className="text-xs text-[#64748B]">No material selected.</p>
          <div className="mt-3">
            <Button size="sm" onClick={() => navigateTo(returnTo)}>Go Back</Button>
          </div>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer maxWidth="max-w-3xl">
      <div className="space-y-3.5 sm:space-y-4">
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Button
              size="sm"
              variant="ghost"
              icon={ArrowLeft}
              onClick={() => navigateTo(returnTo)}
            >
              Back
            </Button>
            <div>
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[#0F172A]">
                Content Preview
              </h1>
              <p className="text-xs text-[#64748B]">
                Inspect and refine extracted learning content before AI generates questions.
              </p>
            </div>
          </div>

          <Button
            variant="primary"
            size="sm"
            icon={ArrowRight}
            onClick={handleContinue}
          >
            Continue to Assessment
          </Button>
        </div>

        {/* Material summary */}
        <div className="rounded-[8px] border border-[#E2E8F0] bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.02)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-[6px] bg-[#EFF6FF] text-[#1D4ED8]">
                <FileText size={16} />
              </div>
              <div>
                <h2 className="text-xs sm:text-sm font-semibold text-[#0F172A]">
                  {activeMaterial.title}
                </h2>
                <div className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] mt-0.5">
                  <span>File: <strong className="text-[#475569]">{activeMaterial.fileName}</strong></span>
                  <span>•</span>
                  <span>Format: <strong className="text-[#475569]">{activeMaterial.fileType}</strong></span>
                  <span>•</span>
                  <span>{activeMaterial.wordCount?.toLocaleString()} words</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Badge variant="success" size="xs" dot>
                {activeMaterial.status || "Processed"}
              </Badge>
            </div>
          </div>
        </div>

        {/* Extracted Text Viewer / Editor */}
        <div className="rounded-[8px] border border-[#E2E8F0] bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.02)] space-y-3">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
            <div>
              <h3 className="text-xs font-semibold text-[#0F172A]">
                Extracted Content
              </h3>
              <p className="text-[11px] text-[#94A3B8]">
                {activeMaterial.wordCount?.toLocaleString() || "4,382"} words processed locally
              </p>
            </div>

            {isEditing ? (
              <Button size="xs" variant="primary" icon={Save} onClick={handleSave}>
                Save Content
              </Button>
            ) : (
              <Button size="xs" variant="secondary" icon={Edit2} onClick={() => setIsEditing(true)}>
                Edit Content
              </Button>
            )}
          </div>

          {isEditing ? (
            <textarea
              rows={12}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full rounded-[6px] border border-[#E2E8F0] bg-[#F8FAFC] p-3 font-mono text-xs text-[#0F172A] outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
            />
          ) : (
            <div className="max-h-[380px] overflow-y-auto rounded-[6px] border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-xs leading-relaxed text-[#0F172A] whitespace-pre-wrap font-sans">
              {content || activeMaterial.extractedContent}
            </div>
          )}

          <div className="flex items-center justify-between pt-2.5 border-t border-[#E2E8F0]">
            <span className="text-[11px] text-[#94A3B8]">
              Teachers retain full control to edit or prune source text.
            </span>
            <Button size="sm" variant="primary" icon={ArrowRight} onClick={handleContinue}>
              Continue to Assessment
            </Button>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}

export default ContentPreview;
