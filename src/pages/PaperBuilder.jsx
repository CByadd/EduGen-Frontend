import { useState } from "react";
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Eye,
} from "lucide-react";
import PageContainer from "../components/Layouts/PageContainer";
import FormField from "../components/UI/FormField";
import Select from "../components/UI/Select";
import Button from "../components/UI/Button";
import Badge from "../components/UI/Badge";
import { useEduGen } from "../Data/MockData";

function PaperBuilder() {
  const {
    paperBuilderData,
    setPaperBuilderData,
    questionBank,
    setQuestionBank,
    assessments,
    setAssessments,
    setActiveAssessmentId,
    activeAssessmentId,
    navigateTo,
    showToast,
  } = useEduGen();

  const [paperMeta, setPaperMeta] = useState({
    paperTitle: paperBuilderData.paperTitle || "HINDUSTHAN SCHOOL",
    assessmentName: paperBuilderData.assessmentName || "UNIT ASSESSMENT – 2026",
    subject: paperBuilderData.subject || "Mathematics",
    classGrade: paperBuilderData.classGrade || "Class VIII",
    duration: paperBuilderData.duration || "1 Hour",
    instructions: paperBuilderData.instructions || "1. All questions are compulsory.\n2. Write clear and legible answers.\n3. Verify all equations before submission.",
  });

  const [sections, setSections] = useState(paperBuilderData.sections || []);
  const [dragState, setDragState] = useState(null);

  const [prevBuilderData, setPrevBuilderData] = useState(paperBuilderData);
  if (paperBuilderData !== prevBuilderData) {
    setPrevBuilderData(paperBuilderData);
    setPaperMeta({
      paperTitle: paperBuilderData.paperTitle || "HINDUSTHAN SCHOOL",
      assessmentName: paperBuilderData.assessmentName || "UNIT ASSESSMENT – 2026",
      subject: paperBuilderData.subject || "Mathematics",
      classGrade: paperBuilderData.classGrade || "Class VIII",
      duration: paperBuilderData.duration || "1 Hour",
      instructions: paperBuilderData.instructions || "1. All questions are compulsory.\n2. Write clear and legible answers.\n3. Verify all equations before submission.",
    });
    if (paperBuilderData.sections) {
      setSections(paperBuilderData.sections);
    }
  }

  const getQuestion = (id) => questionBank.find((q) => q.id === id);

  const calculateTotalMarks = () => {
    return sections.reduce((sum, sec) => {
      const secQuestions = sec.questionIds.map(getQuestion).filter(Boolean);
      return (
        sum +
        secQuestions.reduce(
          (acc, q) => acc + (q.marks || sec.marksPerQuestion || 1),
          0
        )
      );
    }, 0);
  };

  const calculateTotalQuestions = () => {
    return sections.reduce((sum, sec) => sum + sec.questionIds.length, 0);
  };

  const handleAddSection = () => {
    const newSection = {
      id: `sec-${Date.now()}`,
      name: `Section ${String.fromCharCode(65 + sections.length)} — Custom Questions`,
      marksPerQuestion: 2,
      questionIds: [],
    };
    setSections([...sections, newSection]);
    showToast("New section added to paper", "info");
  };

  const handleRemoveSection = (sectionId) => {
    if (sections.length <= 1) {
      showToast("Paper must have at least one section", "warning");
      return;
    }
    setSections(sections.filter((s) => s.id !== sectionId));
    showToast("Section removed", "info");
  };

  const handleMoveQuestion = (sectionId, qIndex, direction) => {
    setSections(
      sections.map((sec) => {
        if (sec.id !== sectionId) return sec;
        const newIds = [...sec.questionIds];
        const targetIndex = qIndex + direction;
        if (targetIndex < 0 || targetIndex >= newIds.length) return sec;
        const [moved] = newIds.splice(qIndex, 1);
        newIds.splice(targetIndex, 0, moved);
        return { ...sec, questionIds: newIds };
      })
    );
  };

  const handleRemoveQuestion = (sectionId, qId) => {
    setSections(
      sections.map((sec) => {
        if (sec.id !== sectionId) return sec;
        return {
          ...sec,
          questionIds: sec.questionIds.filter((id) => id !== qId),
        };
      })
    );
    showToast("Question removed from section", "info");
  };

  const handleMarksChange = (questionId, marks) => {
    setQuestionBank(
      questionBank.map((question) =>
        question.id === questionId ? { ...question, marks: Math.max(1, Number(marks) || 1) } : question
      )
    );
  };

  const handleDropQuestion = (sectionId, targetIndex) => {
    if (!dragState) return;
    setSections((current) => {
      const sourceSection = current.find((section) => section.id === dragState.sectionId);
      if (!sourceSection) return current;
      const movingId = sourceSection.questionIds[dragState.qIndex];
      return current.map((section) => {
        let questionIds = section.questionIds.filter((id) => id !== movingId);
        if (section.id === sectionId) {
          const insertAt = Math.min(targetIndex, questionIds.length);
          questionIds = [...questionIds.slice(0, insertAt), movingId, ...questionIds.slice(insertAt)];
        }
        return { ...section, questionIds };
      });
    });
    setDragState(null);
  };

  const handleSaveAndPreview = () => {
    if (!paperMeta.paperTitle.trim() || !paperMeta.assessmentName.trim() || !paperMeta.duration.trim() || !sections.some((section) => section.questionIds.length)) {
      showToast("Add paper details and at least one question before previewing", "warning");
      return;
    }
    const totalMarks = calculateTotalMarks();
    const questionIds = sections.flatMap((section) => section.questionIds);
    const existing = assessments.find((assessment) => assessment.id === activeAssessmentId);
    const newAssessment = {
      id: existing?.id || `asm-${Date.now()}`,
      title: `${paperMeta.subject} — ${paperMeta.assessmentName}`,
      paperTitle: paperMeta.paperTitle.trim(),
      subject: paperMeta.subject,
      classGrade: paperMeta.classGrade,
      topic: "Comprehensive Syllabus",
      duration: paperMeta.duration,
      instructions: paperMeta.instructions,
      totalMarks,
      questionCount: calculateTotalQuestions(),
      status: "Generated",
      createdAt: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      currentVersion: "A",
      versions: {
        A: questionIds,
        B: [...questionIds].reverse(),
        C: questionIds.length > 2 ? [...questionIds.slice(1), questionIds[0]] : [...questionIds],
      },
      sections,
    };

    setAssessments([newAssessment, ...assessments.filter((assessment) => assessment.id !== newAssessment.id)]);
    setActiveAssessmentId(newAssessment.id);
    setPaperBuilderData({ ...paperMeta, sections });
    showToast("Question paper assembled and saved", "success");
    navigateTo("paper-preview", { returnTo: "paper-builder" });
  };

  return (
    <PageContainer>
      <div className="space-y-6">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#171A1F]">
              Question Paper Builder
            </h1>
            <p className="text-sm text-[#5F6672]">
              Organize sections, assign marks, and sequence questions for the examination.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              icon={Plus}
              onClick={handleAddSection}
            >
              Add Section
            </Button>
            <Button
              variant="primary"
              icon={Eye}
              onClick={handleSaveAndPreview}
            >
              Preview Paper ({calculateTotalMarks()} Marks)
            </Button>
          </div>
        </div>

        {/* Paper Meta Configuration Card */}
        <div className="rounded-[16px] border border-[#E5E7EB] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)] space-y-4">
          <h2 className="text-base font-semibold text-[#171A1F]">
            Paper Header & Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              id="paperTitle"
              label="School / Institution Name"
              value={paperMeta.paperTitle}
              onChange={(e) => setPaperMeta({ ...paperMeta, paperTitle: e.target.value })}
            />
            <FormField
              id="assessmentName"
              label="Assessment / Exam Title"
              value={paperMeta.assessmentName}
              onChange={(e) => setPaperMeta({ ...paperMeta, assessmentName: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-[#171A1F]">Subject</label>
              <Select
                value={paperMeta.subject}
                onChange={(e) => setPaperMeta({ ...paperMeta, subject: e.target.value })}
                options={["Mathematics", "Science", "English", "Social Science", "Hindi"]}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-[#171A1F]">Class / Grade</label>
              <Select
                value={paperMeta.classGrade}
                onChange={(e) => setPaperMeta({ ...paperMeta, classGrade: e.target.value })}
                options={["Class VI", "Class VII", "Class VIII", "Class IX", "Class X"]}
              />
            </div>

            <FormField
              id="duration"
              label="Duration"
              placeholder="e.g. 1 Hour"
              value={paperMeta.duration}
              onChange={(e) => setPaperMeta({ ...paperMeta, duration: e.target.value })}
            />
          </div>

          <FormField
            id="instructions"
            label="General Instructions for Students"
            multiline
            rows={2}
            value={paperMeta.instructions}
            onChange={(e) => setPaperMeta({ ...paperMeta, instructions: e.target.value })}
          />
        </div>

        {/* Sections list */}
        <div className="space-y-4">
          {sections.map((section) => {
            const sectionQuestions = section.questionIds.map(getQuestion).filter(Boolean);
            const sectionMarks = sectionQuestions.reduce(
              (acc, q) => acc + (q.marks || section.marksPerQuestion || 1),
              0
            );

            return (
              <div
                key={section.id}
                className="rounded-[16px] border border-[#E5E7EB] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)] space-y-4"
              >
                {/* Section Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-4">
                  <div className="flex-1 min-w-[240px]">
                    <input
                      type="text"
                      value={section.name}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSections(
                          sections.map((s) => (s.id === section.id ? { ...s, name: val } : s))
                        );
                      }}
                      className="text-base font-semibold text-[#171A1F] border-b border-transparent hover:border-[#D1D5DB] focus:border-[#3157D5] outline-none px-1 py-0.5 w-full bg-transparent"
                    />
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-[#3157D5] bg-[#EEF2FF] px-2.5 py-1 rounded-full">
                      {sectionQuestions.length} Questions • {sectionMarks} Marks
                    </span>

                    <button
                      type="button"
                      onClick={() => handleRemoveSection(section.id)}
                      className="text-[#8A919C] hover:text-[#C83B3B] p-1 rounded transition-colors"
                      title="Delete section"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {/* Question Items in this section */}
                {sectionQuestions.length === 0 ? (
                  <p className="text-xs text-[#8A919C] py-4 text-center italic">
                    No questions in this section yet. Add from question bank below or drag questions.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {sectionQuestions.map((q, qIdx) => (
                      <div
                        key={q.id}
                        draggable
                        onDragStart={() => setDragState({ sectionId: section.id, qIndex: qIdx })}
                        onDragOver={(event) => event.preventDefault()}
                        onDrop={() => handleDropQuestion(section.id, qIdx)}
                        className="flex items-center justify-between gap-3 rounded-[8px] border border-[#E5E7EB] bg-[#F7F8FA] p-3 text-xs cursor-grab"
                      >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <span className="font-bold text-[#171A1F] shrink-0">
                            {qIdx + 1}.
                          </span>
                          <p className="truncate text-[#171A1F] font-medium">
                            {q.questionText}
                          </p>
                          <Badge variant="neutral" size="sm" className="shrink-0">
                            {q.questionType}
                          </Badge>
                          <input
                            type="number"
                            min="1"
                            max="20"
                            value={q.marks || section.marksPerQuestion || 1}
                            onChange={(e) => handleMarksChange(q.id, e.target.value)}
                            className="w-14 rounded border border-[#E5E7EB] bg-white px-1.5 py-1 text-xs font-semibold text-[#5F6672]"
                            aria-label="Question marks"
                          />
                        </div>

                        {/* Order & Remove Controls */}
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={qIdx === 0}
                            onClick={() => handleMoveQuestion(section.id, qIdx, -1)}
                            className="p-1 text-[#8A919C] hover:text-[#171A1F] disabled:opacity-30"
                            title="Move Up"
                          >
                            <ArrowUp size={14} />
                          </button>
                          <button
                            type="button"
                            disabled={qIdx === sectionQuestions.length - 1}
                            onClick={() => handleMoveQuestion(section.id, qIdx, 1)}
                            className="p-1 text-[#8A919C] hover:text-[#171A1F] disabled:opacity-30"
                            title="Move Down"
                          >
                            <ArrowDown size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveQuestion(section.id, q.id)}
                            className="p-1 text-[#8A919C] hover:text-[#C83B3B]"
                            title="Remove"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom Total Marks Bar */}
        <div className="flex items-center justify-between rounded-[12px] border border-[#E5E7EB] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <div>
            <span className="text-xs text-[#8A919C] uppercase tracking-wider font-semibold">
              Paper Summary
            </span>
            <div className="flex items-center gap-4 mt-1 text-sm font-semibold text-[#171A1F]">
              <span>Sections: {sections.length}</span>
              <span>•</span>
              <span>Questions: {calculateTotalQuestions()}</span>
              <span>•</span>
              <span className="text-[#3157D5]">Total Marks: {calculateTotalMarks()}</span>
            </div>
          </div>

          <Button
            variant="primary"
            size="lg"
            icon={Eye}
            onClick={handleSaveAndPreview}
          >
            Preview Question Paper
          </Button>
        </div>
      </div>
    </PageContainer>
  );
}

export default PaperBuilder;
