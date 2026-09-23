import { useState, useEffect } from "react";
import { Download, Printer, Save, ArrowLeft, Shuffle, Settings, Check, Eye, EyeOff, Radio, Users, Globe } from "lucide-react";
import QuestionPaperPreview from "./QuestionPaperPreview";
import ConductTestModal from "./ConductTestModal";
import Button from "../UI/Button";
import Tabs from "../UI/Tabs";
import { useEduGen, formatCollegeStd, COLLEGE_CLASSES } from "../../Data/MockData";
import { downloadPaperPdf, downloadAnswerKeyPdf, getPaperPreview } from "../../services/api";

function PaperPreview({ assessment, onBack }) {
  const {
    teacherProfile,
    questionBank,
    showToast,
    updateAssessmentStatus,
    generateAssessmentVersion,
    paperBuilderData,
  } = useEduGen();

  const [activeVersion, setActiveVersion] = useState("B");
  const [backendSections, setBackendSections] = useState(null);
  const [paperFormat, setPaperFormat] = useState("autonomous"); // "autonomous" or "standard"
  const [showModelAnswers, setShowModelAnswers] = useState(true); // default true matching user's photo
  const [showSettingsDrawer, setShowSettingsDrawer] = useState(false);
  const [isConductModalOpen, setIsConductModalOpen] = useState(false);
  const [conductModalTab, setConductModalTab] = useState("submissions");

  // College Details matching the Hindusthan College Autonomous Exam Paper
  const [collegeDetails, setCollegeDetails] = useState({
    paperTitle: assessment?.paperTitle || "HINDUSTHAN COLLEGE OF TECHNOLOGY, SALEM",
    autonomousTag: "(AUTONOMOUS)",
    department: assessment?.department || "Department of Computer Science and Engineering",
    academicYear: "Academic year: 2025-26 – EVEN Semester",
    yearSemSec: formatCollegeStd(assessment?.classGrade || paperBuilderData?.classGrade) || "II/IV/B",
    timeDuration: assessment?.duration || "3 hours",
    totalMarks: assessment?.totalMarks || 100,
    examDateSession: "14.05.2026/AN",
    assessmentName: assessment?.title || "MODEL EXAMINATION",
    courseCode: assessment?.courseCode || "24TCS403",
    subject: assessment?.subject || "Theory of Computation",
    logoUrl: "/college_logo.png",
  });

  const versions = [
    { id: "A", label: "Set A" },
    { id: "B", label: "Set B" },
    { id: "C", label: "Set C" },
  ];

  const handlePrint = () => {
    showToast("Opening academic print dialog. Select 'Save as PDF' to save high-res PDF.", "info");
    setTimeout(() => {
      window.print();
    }, 250);
  };

  const getActivePaperId = () => {
    const cand = paperBuilderData?.paperId || assessment?.paperId || assessment?.numericId;
    if (cand && !isNaN(Number(cand))) {
      return Number(cand);
    }
    const idNum = parseInt(assessment?.id, 10);
    if (!isNaN(idNum)) {
      return idNum;
    }
    return 1;
  };

  useEffect(() => {
    const paperId = getActivePaperId();
    if (!paperId) return;

    const currentSections = assessment?.sections || paperBuilderData?.sections || [];
    const hasQuestions = currentSections.some((s) => s.questions && s.questions.length > 0);
    if (hasQuestions) return;

    let isMounted = true;
    getPaperPreview(paperId)
      .then((res) => {
        if (isMounted && res?.success && res.data?.sections?.length > 0) {
          setBackendSections(res.data.sections);
        }
      })
      .catch((err) => {
        console.warn("Could not load backend paper preview:", err);
      });

    return () => {
      isMounted = false;
    };
  }, [assessment?.id, assessment?.paperId, paperBuilderData?.paperId]);

  const handleExportPDF = async () => {
    const paperId = getActivePaperId();
    updateAssessmentStatus(assessment?.id, "Exported");
    showToast("Generating and downloading examination paper PDF...", "info");
    try {
      await downloadPaperPdf(paperId, `${collegeDetails.courseCode || "exam"}-${collegeDetails.subject || "paper"}-Set-${activeVersion}.pdf`);
      showToast("Examination PDF downloaded successfully!", "success");
    } catch (err) {
      showToast(`Export failed: ${err.message}`, "error");
    }
  };

  const handleExportAnswerKey = async () => {
    const paperId = getActivePaperId();
    showToast("Generating and downloading answer key PDF...", "info");
    try {
      await downloadAnswerKeyPdf(paperId, `answer-key-${collegeDetails.courseCode || "exam"}-Set-${activeVersion}.pdf`);
      showToast("Answer key PDF downloaded successfully!", "success");
    } catch (err) {
      showToast(`Export failed: ${err.message}`, "error");
    }
  };

  const handleSaveLocally = () => {
    updateAssessmentStatus(assessment?.id, "Generated");
    showToast("Assessment paper saved locally", "success");
  };

  const getVersionSections = () => {
    const baseSections =
      backendSections && backendSections.length > 0
        ? backendSections
        : assessment?.sections && assessment.sections.length > 0
        ? assessment.sections
        : paperBuilderData?.sections && paperBuilderData.sections.length > 0
        ? paperBuilderData.sections
        : [];
    const versionIds = assessment?.versions?.[activeVersion];
    if (!versionIds?.length) return baseSections;
    const order = new Map(versionIds.map((id, index) => [id, index]));
    return baseSections.map((section) => ({
      ...section,
      questionIds: [...(section.questionIds || [])].sort(
        (left, right) => (order.get(left) ?? 0) - (order.get(right) ?? 0)
      ),
    }));
  };

  return (
    <div className="space-y-3.5 sm:space-y-4">
      {/* Top Action Bar (hidden in print) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2.5 rounded-[8px] border border-[#E2E8F0] bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.02)]">
        <div className="flex items-center gap-2">
          {onBack && (
            <Button size="sm" variant="ghost" icon={ArrowLeft} onClick={onBack}>
              Back
            </Button>
          )}
          <div className="flex items-center gap-2">
            <img
              src={collegeDetails.logoUrl}
              alt="Logo"
              className="h-8 w-8 object-contain"
            />
            <div>
              <h2 className="text-sm font-bold text-[#0F172A]">
                Autonomous College Examination Preview
              </h2>
              <p className="text-[11px] text-[#64748B]">
                Hindusthan College of Technology (Autonomous) OBE / NBA Format
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            size="sm"
            variant="secondary"
            icon={Radio}
            onClick={() => {
              setConductModalTab("submissions");
              setIsConductModalOpen(true);
            }}
            className="border-emerald-300 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 font-bold"
          >
            Online MCQ Test & Results
          </Button>

          <Button
            size="sm"
            variant="secondary"
            icon={Settings}
            onClick={() => setShowSettingsDrawer(!showSettingsDrawer)}
          >
            {showSettingsDrawer ? "Close Header Editor" : "Edit Paper Details"}
          </Button>

          <Button
            size="sm"
            variant={showModelAnswers ? "primary" : "secondary"}
            icon={showModelAnswers ? Eye : EyeOff}
            onClick={() => setShowModelAnswers(!showModelAnswers)}
          >
            {showModelAnswers ? "Model Answers Visible" : "Questions Only"}
          </Button>

          <Button
            size="sm"
            variant="secondary"
            icon={Printer}
            onClick={handlePrint}
          >
            Print / Save PDF
          </Button>

          <Button
            size="sm"
            variant="secondary"
            icon={Download}
            onClick={handleExportAnswerKey}
          >
            Answer Key (PDF)
          </Button>

          <Button
            size="sm"
            variant="primary"
            icon={Download}
            onClick={handleExportPDF}
          >
            Download Exam (PDF)
          </Button>
        </div>
      </div>

      {/* Collapsible Header Details Editor */}
      {showSettingsDrawer && (
        <div className="no-print rounded-[8px] border border-blue-200 bg-blue-50/50 p-4 shadow-sm text-xs font-sans space-y-3">
          <div className="flex items-center justify-between border-b border-blue-200 pb-2">
            <h3 className="font-bold text-[#0F172A] text-sm flex items-center gap-2">
              <Settings className="w-4 h-4 text-blue-600" />
              Customize Autonomous College Header & Assessment Details
            </h3>
            <span className="text-[11px] text-blue-700 font-medium">
              Changes update live in preview below
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            <div>
              <label className="block font-semibold text-gray-700 mb-1">
                College / Institution Name
              </label>
              <input
                type="text"
                value={collegeDetails.paperTitle}
                onChange={(e) =>
                  setCollegeDetails({ ...collegeDetails, paperTitle: e.target.value })
                }
                className="w-full rounded border border-gray-300 bg-white p-1.5 text-xs text-gray-900 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">
                Autonomous Subtitle
              </label>
              <input
                type="text"
                value={collegeDetails.autonomousTag}
                onChange={(e) =>
                  setCollegeDetails({ ...collegeDetails, autonomousTag: e.target.value })
                }
                className="w-full rounded border border-gray-300 bg-white p-1.5 text-xs text-gray-900 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">
                Department
              </label>
              <input
                type="text"
                value={collegeDetails.department}
                onChange={(e) =>
                  setCollegeDetails({ ...collegeDetails, department: e.target.value })
                }
                className="w-full rounded border border-gray-300 bg-white p-1.5 text-xs text-gray-900 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">
                Academic Year & Semester
              </label>
              <input
                type="text"
                value={collegeDetails.academicYear}
                onChange={(e) =>
                  setCollegeDetails({ ...collegeDetails, academicYear: e.target.value })
                }
                className="w-full rounded border border-gray-300 bg-white p-1.5 text-xs text-gray-900 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block font-semibold text-gray-700">
                  Year / Sem / Section
                </label>
                <span className="text-[10px] text-blue-600 font-medium">College Level</span>
              </div>
              <input
                list="drawer-college-classes"
                type="text"
                value={collegeDetails.yearSemSec}
                onChange={(e) =>
                  setCollegeDetails({ ...collegeDetails, yearSemSec: e.target.value })
                }
                placeholder="e.g. II/IV/B"
                className="w-full rounded border border-gray-300 bg-white p-1.5 text-xs text-gray-900 focus:outline-none focus:border-blue-500"
              />
              <datalist id="drawer-college-classes">
                {(COLLEGE_CLASSES || []).map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">
                Duration (Time)
              </label>
              <input
                type="text"
                value={collegeDetails.timeDuration}
                onChange={(e) =>
                  setCollegeDetails({ ...collegeDetails, timeDuration: e.target.value })
                }
                className="w-full rounded border border-gray-300 bg-white p-1.5 text-xs text-gray-900 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">
                Max Marks
              </label>
              <input
                type="number"
                value={collegeDetails.totalMarks}
                onChange={(e) =>
                  setCollegeDetails({ ...collegeDetails, totalMarks: Number(e.target.value) })
                }
                className="w-full rounded border border-gray-300 bg-white p-1.5 text-xs text-gray-900 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">
                Date & Session
              </label>
              <input
                type="text"
                value={collegeDetails.examDateSession}
                onChange={(e) =>
                  setCollegeDetails({ ...collegeDetails, examDateSession: e.target.value })
                }
                className="w-full rounded border border-gray-300 bg-white p-1.5 text-xs text-gray-900 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">
                Exam Title Banner
              </label>
              <input
                type="text"
                value={collegeDetails.assessmentName}
                onChange={(e) =>
                  setCollegeDetails({ ...collegeDetails, assessmentName: e.target.value })
                }
                className="w-full rounded border border-gray-300 bg-white p-1.5 text-xs text-gray-900 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">
                Course Code
              </label>
              <input
                type="text"
                value={collegeDetails.courseCode}
                onChange={(e) =>
                  setCollegeDetails({ ...collegeDetails, courseCode: e.target.value })
                }
                className="w-full rounded border border-gray-300 bg-white p-1.5 text-xs text-gray-900 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">
                Subject Name
              </label>
              <input
                type="text"
                value={collegeDetails.subject}
                onChange={(e) =>
                  setCollegeDetails({ ...collegeDetails, subject: e.target.value })
                }
                className="w-full rounded border border-gray-300 bg-white p-1.5 text-xs text-gray-900 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">
                Logo Path / URL
              </label>
              <input
                type="text"
                value={collegeDetails.logoUrl}
                onChange={(e) =>
                  setCollegeDetails({ ...collegeDetails, logoUrl: e.target.value })
                }
                className="w-full rounded border border-gray-300 bg-white p-1.5 text-xs text-gray-900 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>
        </div>
      )}

      {/* Format Selector and Versions Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] bg-white px-3 py-2 rounded-[8px] shadow-[0_1px_2px_rgba(15,23,42,0.02)]">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-md text-xs font-semibold">
            <button
              onClick={() => setPaperFormat("autonomous")}
              className={`px-2.5 py-1 rounded transition-colors ${
                paperFormat === "autonomous"
                  ? "bg-white text-blue-700 shadow-sm font-bold"
                  : "text-gray-600 hover:text-black"
              }`}
            >
              Autonomous OBE Table (Photo Format)
            </button>
            <button
              onClick={() => setPaperFormat("standard")}
              className={`px-2.5 py-1 rounded transition-colors ${
                paperFormat === "standard"
                  ? "bg-white text-blue-700 shadow-sm font-bold"
                  : "text-gray-600 hover:text-black"
              }`}
            >
              Standard Paper
            </button>
          </div>

          <div className="h-4 w-px bg-gray-300 hidden sm:block" />

          <Tabs
            tabs={versions}
            activeTab={activeVersion}
            onChange={setActiveVersion}
          />
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            size="xs"
            variant="secondary"
            icon={Shuffle}
            onClick={() => {
              generateAssessmentVersion(assessment?.id, "B");
              setActiveVersion("B");
            }}
          >
            Set B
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
            Set C
          </Button>
        </div>
      </div>

      {/* The Academic Examination Sheet */}
      <QuestionPaperPreview
        paperTitle={collegeDetails.paperTitle}
        autonomousTag={collegeDetails.autonomousTag}
        department={collegeDetails.department}
        academicYear={collegeDetails.academicYear}
        yearSemSec={collegeDetails.yearSemSec}
        timeDuration={collegeDetails.timeDuration}
        totalMarks={collegeDetails.totalMarks}
        examDateSession={collegeDetails.examDateSession}
        assessmentName={collegeDetails.assessmentName}
        courseCode={collegeDetails.courseCode}
        subject={collegeDetails.subject}
        version={activeVersion}
        logoUrl={collegeDetails.logoUrl}
        showModelAnswers={showModelAnswers}
        format={paperFormat}
        instructions={assessment?.instructions}
        sections={getVersionSections()}
        allQuestions={[
          ...(assessment?.allQuestions || []),
          ...(paperBuilderData?.allQuestions || []),
          ...((assessment?.sections || []).flatMap((s) => s.questions || [])),
          ...((paperBuilderData?.sections || []).flatMap((s) => s.questions || [])),
          ...((backendSections || []).flatMap((s) => s.questions || [])),
          ...questionBank,
        ]}
      />

      {/* Online MCQ Test & Live Results Modal */}
      <ConductTestModal
        isOpen={isConductModalOpen}
        onClose={() => setIsConductModalOpen(false)}
        defaultAssessmentId={assessment?.id || paperBuilderData?.assessmentId}
        initialTab={conductModalTab}
      />
    </div>
  );
}

export default PaperPreview;
