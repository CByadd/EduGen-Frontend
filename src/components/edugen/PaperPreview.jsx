import { useState } from "react";
import { Download, Printer, Save, ArrowLeft, Shuffle } from "lucide-react";
import QuestionPaperPreview from "./QuestionPaperPreview";
import Button from "../UI/Button";
import Tabs from "../UI/Tabs";
import { useEduGen } from "../../Data/MockData";

function PaperPreview({ assessment, onBack }) {
  const {
    teacherProfile,
    questionBank,
    showToast,
    updateAssessmentStatus,
    generateAssessmentVersion,
  } = useEduGen();
  const [activeVersion, setActiveVersion] = useState("A");

  const versions = [
    { id: "A", label: "Version A" },
    { id: "B", label: "Version B (Shuffled)" },
    { id: "C", label: "Version C (Alternate)" },
  ];

  const handlePrint = () => {
    window.print();
  };

  const handleExportPDF = () => {
    updateAssessmentStatus(assessment?.id, "Exported");
    showToast("Use your browser's Save as PDF option in the print dialog", "info");
    window.print();
  };

  const handleSaveLocally = () => {
    updateAssessmentStatus(assessment?.id, "Generated");
    showToast("Assessment paper saved locally", "success");
  };

  const getVersionSections = () => {
    const baseSections = assessment?.sections || [];
    const versionIds = assessment?.versions?.[activeVersion];
    if (!versionIds?.length) return baseSections;
    const order = new Map(versionIds.map((id, index) => [id, index]));
    return baseSections.map((section) => ({
      ...section,
      questionIds: [...(section.questionIds || [])].sort((left, right) => (order.get(left) ?? 0) - (order.get(right) ?? 0)),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar (hidden in print) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4 rounded-[12px] border border-[#E5E7EB] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <div className="flex items-center gap-3">
          {onBack && (
            <Button size="sm" variant="ghost" icon={ArrowLeft} onClick={onBack}>
              Back
            </Button>
          )}
          <div>
            <h2 className="text-base font-semibold text-[#171A1F]">
              Examination Paper Preview
            </h2>
            <p className="text-xs text-[#5F6672]">
              Academic print-ready layout for school examinations
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="secondary"
            icon={Save}
            onClick={handleSaveLocally}
          >
            Save Locally
          </Button>
          <Button
            size="sm"
            variant="secondary"
            icon={Printer}
            onClick={handlePrint}
          >
            Print
          </Button>
          <Button
            size="sm"
            variant="primary"
            icon={Download}
            onClick={handleExportPDF}
          >
            Export PDF
          </Button>
        </div>
      </div>

      {/* Paper versions and generator actions */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] bg-white px-4 py-2 rounded-[8px]">
        <div className="flex items-center gap-4">
          <Tabs
            tabs={versions}
            activeTab={activeVersion}
            onChange={setActiveVersion}
          />
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="xs"
            variant="secondary"
            icon={Shuffle}
            onClick={() => {
              generateAssessmentVersion(assessment?.id, "B");
              setActiveVersion("B");
            }}
          >
            Generate Version B
          </Button>
          <Button
            size="xs"
            variant="secondary"
            icon={Shuffle}
            onClick={() => {
              generateAssessmentVersion(assessment?.id, "C");
              setActiveVersion("C");
            }}
          >
            Generate Version C
          </Button>
        </div>
      </div>

      {/* The Academic Examination Sheet */}
      <QuestionPaperPreview
        paperTitle={assessment?.paperTitle || teacherProfile.schoolName || "HINDUSTHAN SCHOOL"}
        assessmentName={assessment?.title || "UNIT ASSESSMENT – 2026"}
        subject={assessment?.subject || "Mathematics"}
        classGrade={assessment?.classGrade || "Class VIII"}
        timeDuration={assessment?.duration || "1 Hour"}
        totalMarks={assessment?.totalMarks || 30}
        version={activeVersion}
        instructions={assessment?.instructions}
        sections={getVersionSections().length ? getVersionSections() : [
          {
            id: "sec-a",
            name: "SECTION A — Multiple Choice Questions",
            instructions: "Choose the correct option (1 mark each)",
            marksPerQuestion: 1,
            questionIds: ["q-1", "q-2"],
          },
          {
            id: "sec-b",
            name: "SECTION B — Short Answer Questions",
            instructions: "Answer in 2-3 sentences with necessary steps (2 marks each)",
            marksPerQuestion: 2,
            questionIds: ["q-3"],
          },
          {
            id: "sec-c",
            name: "SECTION C — Descriptive Questions",
            instructions: "Show detailed calculation and definitions (5 marks each)",
            marksPerQuestion: 5,
            questionIds: ["q-4"],
          },
        ]}
        allQuestions={questionBank}
      />
    </div>
  );
}

export default PaperPreview;
