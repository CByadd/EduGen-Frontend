import { useState, useRef } from "react";
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Eye,
  Sparkles,
  BookOpen,
  Loader2,
  RotateCcw,
  FileText,
  Wand2,
  Target,
  Compass,
  Clock,
  SlidersHorizontal,
  CheckCircle2,
  Check,
  FileUp,
  Upload,
  Award,
} from "lucide-react";
import PageContainer from "../components/Layouts/PageContainer";
import FormField from "../components/UI/FormField";
import Select from "../components/UI/Select";
import Button from "../components/UI/Button";
import Badge from "../components/UI/Badge";
import { useEduGen, formatCollegeStd, COLLEGE_CLASSES } from "../Data/MockData";

const PROMPT_PRESETS = [
  {
    label: "Autonomous College Pattern (6 × 2M + 3 × 16M)",
    icon: Award,
    text: "Create an Autonomous College OBE Examination Paper: PART-A consists of 6 questions of 2 marks each (12 marks) — these must be SHORT ANSWER type (definitions, state, explain briefly) — NO MCQ, NO multiple choice options. PART-B consists of 3 comprehensive questions of 16 marks each (48 marks, total 60 marks). For Part B, each 16-mark question should either be a full 16-mark problem or split into two 8-mark sub-parts: (i) [8 Marks] and (ii) [8 Marks] with Bloom's Taxonomy Level (BL: L1, L2, L3, L4) and Course Outcome (CO1-CO5) mapped.",
  },
  {
    label: "Balanced 25-Mark Unit Test",
    icon: Sparkles,
    text: "Create a balanced 25-mark unit test: Section A (5 MCQs, 1 mark each), Section B (3 short conceptual questions, 3 marks each), and Section C (2 analytical/problem-solving questions, 5 marks each) with clear scoring rubrics."
  },
  {
    label: "50-Mark Midterm Examination",
    icon: Target,
    text: "Create a comprehensive 50-mark midterm examination: Section A (10 MCQs, 1 mark each), Section B (6 short explanation and definition questions, 3 marks each), and Section C (4 long structured descriptive problems, 5 marks each)."
  },
  {
    label: "Conceptual & Analytical Focus",
    icon: Compass,
    text: "Generate an exam paper emphasizing deep conceptual clarity, critical thinking, practical application, and real-world problem solving from the source material."
  },
  {
    label: "Quick 15-Mark Class Quiz",
    icon: Clock,
    text: "Create a fast 15-mark quiz: 5 MCQs and 2 concise short-answer questions testing core definitions and recall."
  },
  {
    label: "Case Study & Applied Questions",
    icon: FileText,
    text: "Create an exam paper focusing on real-world scenarios, case studies, and application questions grounded strictly in the uploaded material."
  }
];


function PaperBuilder() {
  const {
    materials,
    selectedMaterialId,
    setSelectedMaterialId,
    generateFromUploadedMaterial,
    addMaterial,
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
    availableSubjects,
    availableClasses,
  } = useEduGen();

  // Mode: "generate" (default, minimal) vs "manual" (detailed sections & questions)
  const [builderMode, setBuilderMode] = useState("generate");

  const [activeMatId, setActiveMatId] = useState(() => {
    return selectedMaterialId || materials[0]?.id || "";
  });

  const [userPrompt, setUserPrompt] = useState("");
  const [isGeneratingPaper, setIsGeneratingPaper] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const [paperMeta, setPaperMeta] = useState({
    paperTitle: paperBuilderData.paperTitle || "EXAMINATION PAPER",
    assessmentName: paperBuilderData.assessmentName || "UNIT ASSESSMENT",
    subject: paperBuilderData.subject || availableSubjects[0] || "General",
    classGrade: formatCollegeStd(paperBuilderData.classGrade) || "II/IV/B",
    duration: paperBuilderData.duration || "1 Hour",
    instructions: paperBuilderData.instructions || "1. All questions are compulsory.\n2. Write clear and legible answers.\n3. Verify all equations before submission.",
  });

  const [sections, setSections] = useState(paperBuilderData.sections || []);
  const [dragState, setDragState] = useState(null);

  const activeMaterialObj =
    materials.find((m) => String(m.id) === String(activeMatId)) || materials[0];

  // Direct file ingestion on Paper Builder
  const handleDirectFile = async (file) => {
    if (!file) return;
    setIsUploading(true);
    try {
      const created = await addMaterial({ file });
      if (created) {
        setActiveMatId(created.id);
        setSelectedMaterialId(created.id);
      }
    } catch (err) {
      console.error("Direct upload error:", err);
      showToast(`Upload failed: ${err.message}`, "error");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleDirectFile(e.dataTransfer.files[0]);
    }
  };

  // 1-Click Prompt-Grounded Exam Paper Auto-Builder
  const handleAutoGeneratePaper = async (targetId = activeMatId, promptOverride) => {
    const mat = materials.find((m) => String(m.id) === String(targetId)) || materials[0];
    if (!mat) {
      showToast("Please select or upload a learning material first", "warning");
      navigateTo("add-material");
      return;
    }

    const effectivePrompt = promptOverride !== undefined ? promptOverride : userPrompt;

    setIsGeneratingPaper(true);
    try {
      const generated = await generateFromUploadedMaterial({
        materialId: mat.id,
        type: "paper",
        prompt: effectivePrompt,
      });

      if (generated) {
        setPaperMeta({
          paperId: generated.paperId,
          paperTitle: generated.paperTitle || `${mat.title.toUpperCase()} EXAMINATION`,
          assessmentName: generated.assessmentName || (effectivePrompt ? `${mat.topic || "Custom"} Examination` : "SEMESTER EXAMINATION"),
          subject: generated.subject || mat.subject || "General",
          classGrade: generated.classGrade || mat.classGrade || "General",
          duration: generated.duration || "1 Hour",
          instructions: generated.instructions || "1. All questions are compulsory.\n2. Write clear and legible answers.\n3. Verify all calculations before submission.",
        });

        if (generated.sections && generated.sections.length > 0) {
          setSections(generated.sections);
        }

        // Navigate directly to the generated question paper preview
        navigateTo("paper-preview", { returnTo: "paper-builder" });
      }
    } catch (err) {
      console.error("Auto paper generation failed:", err);
    } finally {
      setIsGeneratingPaper(false);
    }
  };

  const [prevBuilderData, setPrevBuilderData] = useState(paperBuilderData);
  if (paperBuilderData !== prevBuilderData) {
    setPrevBuilderData(paperBuilderData);
    setPaperMeta({
      paperId: paperBuilderData.paperId,
      paperTitle: paperBuilderData.paperTitle || "EXAMINATION PAPER",
      assessmentName: paperBuilderData.assessmentName || "UNIT ASSESSMENT",
      subject: paperBuilderData.subject || "General",
      classGrade: paperBuilderData.classGrade || "General",
      duration: paperBuilderData.duration || "1 Hour",
      instructions: paperBuilderData.instructions || "1. All questions are compulsory.\n2. Write clear and legible answers.\n3. Verify all equations before submission.",
    });
    if (paperBuilderData.sections) {
      setSections(paperBuilderData.sections);
    }
  }

  const getQuestion = (id, section) => {
    if (id === undefined || id === null) return null;
    const strId = String(id).trim();
    if (section?.questions && Array.isArray(section.questions)) {
      const foundInSec = section.questions.find(
        (q) => String(q.id) === strId || String(q.question_id) === strId || String(q.numericId) === strId
      );
      if (foundInSec) return foundInSec;
    }
    return questionBank.find(
      (q) => String(q.id) === strId || String(q.question_id) === strId || String(q.numericId) === strId
    );
  };

  const calculateTotalMarks = () => {
    return sections.reduce((sum, sec) => {
      const secQuestions = (
        (sec.questions && sec.questions.length > 0)
          ? sec.questions
          : (sec.questionIds || []).map((id) => getQuestion(id, sec))
      ).filter(Boolean);
      return (
        sum +
        secQuestions.reduce(
          (acc, q) => acc + (Number(q.marks) || Number(sec.marksPerQuestion) || 1),
          0
        )
      );
    }, 0);
  };

  const calculateTotalQuestions = () => {
    return sections.reduce((sum, sec) => {
      const count = (sec.questions && sec.questions.length > 0)
        ? sec.questions.length
        : (sec.questionIds || []).length;
      return sum + count;
    }, 0);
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
    const activePaperId = paperMeta.paperId || paperBuilderData?.paperId || existing?.paperId || existing?.numericId;
    const newAssessment = {
      id: existing?.id || `asm-${Date.now()}`,
      paperId: activePaperId,
      numericId: activePaperId,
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
    setPaperBuilderData({ ...paperMeta, paperId: activePaperId, sections });
    showToast("Question paper assembled and saved", "success");
    navigateTo("paper-preview", { returnTo: "paper-builder" });
  };

  return (
    <PageContainer maxWidth="max-w-[1360px]">
      <div className="space-y-4 sm:space-y-5">
        {/* Mode Selector Tabs: Generate (Default) vs Manual */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3.5">
          <div>
            <h1 className="text-base sm:text-lg font-bold text-[#0F172A] tracking-tight">
              {builderMode === "generate" ? "Generate Question Paper" : "Question Paper Builder"}
            </h1>
            <p className="text-xs text-[#64748B]">
              {builderMode === "generate"
                ? "AI will auto-build a structured examination paper strictly from your selected material using your prompt."
                : "Organize sections, assign marks, and sequence questions for the examination."}
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-auto">
            {builderMode === "manual" && (
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  icon={Plus}
                  onClick={handleAddSection}
                >
                  Add Section
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  icon={Eye}
                  onClick={handleSaveAndPreview}
                >
                  Preview Paper ({calculateTotalMarks()} Marks)
                </Button>
              </div>
            )}

            <div className="inline-flex p-1 rounded-[8px] bg-[#F1F5F9] border border-[#E2E8F0]">
              <button
                type="button"
                onClick={() => setBuilderMode("generate")}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-[6px] transition-all cursor-pointer ${
                  builderMode === "generate"
                    ? "bg-white text-[#1D4ED8] shadow-[0_1px_3px_rgba(15,23,42,0.08)] border border-[#E2E8F0]"
                    : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                <Sparkles size={14} className={builderMode === "generate" ? "text-[#1D4ED8]" : "text-[#64748B]"} />
                <span>Generate</span>
              </button>
              <button
                type="button"
                onClick={() => setBuilderMode("manual")}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-[6px] transition-all cursor-pointer ${
                  builderMode === "manual"
                    ? "bg-white text-[#1D4ED8] shadow-[0_1px_3px_rgba(15,23,42,0.08)] border border-[#E2E8F0]"
                    : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                <SlidersHorizontal size={14} className={builderMode === "manual" ? "text-[#1D4ED8]" : "text-[#64748B]"} />
                <span>Manual</span>
              </button>
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* CONDITIONAL WORKSPACE: GENERATE (AI ONLY) VS MANUAL     */}
        {/* ======================================================== */}
        {builderMode === "generate" ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start max-w-6xl mx-auto py-2 sm:py-4">
            {/* 1. COMPACT SELECTED MATERIAL (KEPT ON THE SIDE) */}
            <div className="lg:col-span-4 lg:sticky lg:top-4 space-y-3">
              <div className="rounded-[10px] border border-[#E2E8F0] bg-white p-3.5 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-3">
                <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0F172A]">
                    <BookOpen size={14} className="text-[#1A73E8]" />
                    <span>Selected Material</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-[11px] font-semibold text-[#1A73E8] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Plus size={11} /> {materials.length === 0 ? "Upload" : "Change"}
                  </button>
                </div>

                {/* Hidden file input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.doc,.txt,.md"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      handleDirectFile(e.target.files[0]);
                    }
                  }}
                />

                {materials.length === 0 ? (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`rounded-[8px] border-2 border-dashed p-4 text-center cursor-pointer transition-all ${
                      isDragging
                        ? "border-[#1A73E8] bg-[#EFF6FF]"
                        : "border-[#CBD5E1] bg-[#F8FAFC] hover:border-[#94A3B8] hover:bg-[#F1F5F9]"
                    }`}
                  >
                    {isUploading ? (
                      <div className="space-y-1.5 py-2">
                        <Loader2 size={20} className="mx-auto text-[#1A73E8] animate-spin" />
                        <p className="text-xs font-semibold text-[#0F172A]">Ingesting Material...</p>
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        <FileUp size={18} className="mx-auto text-[#1A73E8]" />
                        <p className="text-xs font-bold text-[#0F172A]">Upload study material</p>
                        <p className="text-[10px] text-[#64748B]">PDF, DOCX, TXT up to 50MB</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {materials.length > 1 && (
                      <div className="space-y-1">
                        <label className="text-[10px] font-semibold text-[#64748B]">
                          Switch Material:
                        </label>
                        <Select
                          className="w-full bg-white text-xs font-medium"
                          value={activeMatId}
                          onChange={(e) => {
                            setActiveMatId(e.target.value);
                            setSelectedMaterialId(e.target.value);
                          }}
                          options={materials.map((m) => ({
                            value: m.id,
                            label: `${m.title} (${m.subject || "General"})`,
                          }))}
                        />
                      </div>
                    )}

                    {/* Active Document Compact Card */}
                    <div className="rounded-[8px] border border-[#BFDBFE] bg-gradient-to-br from-[#EFF6FF]/70 to-white p-3 space-y-2">
                      <div className="flex items-start justify-between gap-1.5">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[5px] bg-[#1A73E8] text-white">
                            <FileText size={14} />
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-xs font-bold text-[#0F172A] truncate">
                              {activeMaterialObj?.title}
                            </h4>
                            <p className="text-[10px] text-[#64748B] truncate">
                              {activeMaterialObj?.fileName} • {activeMaterialObj?.fileSize || "Processed"}
                            </p>
                          </div>
                        </div>
                        <Badge variant="success" size="xs">
                          ✓ Grounded
                        </Badge>
                      </div>

                      <div className="flex flex-wrap items-center gap-1 text-[10px]">
                        <span className="rounded bg-white px-1.5 py-0.5 font-medium text-[#1E40AF] border border-[#BFDBFE]">
                          {activeMaterialObj?.subject || "General"}
                        </span>
                        <span className="rounded bg-white px-1.5 py-0.5 font-medium text-[#334155] border border-[#E2E8F0]">
                          {activeMaterialObj?.topic || "Core Concepts"}
                        </span>
                        <span className="rounded bg-white px-1.5 py-0.5 text-[#64748B] border border-[#E2E8F0]">
                          {activeMaterialObj?.wordCount || 0} words
                        </span>
                      </div>

                      {activeMaterialObj?.extractedContent && (
                        <div className="rounded-[5px] bg-white border border-[#E2E8F0] p-2 text-[10px] text-[#475569] leading-relaxed line-clamp-2 italic">
                          "{activeMaterialObj.extractedContent.slice(0, 160)}..."
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 2. HERO PROMPT STUDIO WITH SMOOTH BLUE GRADIENT ANIMATION */}
            <div className="lg:col-span-8 space-y-4">
              <div
                className={`rounded-[14px] p-[2px] transition-all duration-500 ${
                  isGeneratingPaper
                    ? "blue-gradient-border-animated"
                    : "bg-transparent border border-[#CBD5E1]/80 hover:border-[#94A3B8]"
                }`}
              >
                <div className="rounded-[12px] bg-white p-4 sm:p-5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <label htmlFor="userPromptBox" className="block text-xs sm:text-sm font-bold text-[#0F172A]">
                        Teacher's Exam Guidelines & Prompt
                      </label>
                      <p className="text-[11px] text-[#64748B] mt-0.5">
                        Type your exam guidelines, marks breakdown, and question types in natural language.
                      </p>
                    </div>
                    {userPrompt && (
                      <button
                        type="button"
                        onClick={() => setUserPrompt("")}
                        className="text-[11px] font-medium text-[#64748B] hover:text-[#DC2626] flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <RotateCcw size={11} /> Clear
                      </button>
                    )}
                  </div>

                  <textarea
                    id="userPromptBox"
                    rows={4}
                    value={userPrompt}
                    onChange={(e) => setUserPrompt(e.target.value)}
                    placeholder="e.g. Create a 50-mark midterm exam focusing on Newton's laws with 10 MCQs, 4 short explanation questions, and 2 long numerical/derivation problems with grading rubrics..."
                    className="w-full rounded-[10px] border border-[#CBD5E1] bg-[#F8FAFC] p-3.5 text-xs sm:text-sm text-[#0F172A] placeholder-[#94A3B8] focus:bg-white focus:border-[#1A73E8] focus:ring-2 focus:ring-[#1A73E8]/15 focus:outline-none transition-all resize-y leading-relaxed"
                    disabled={isGeneratingPaper}
                  />

                  {/* Centered Prompt Presets Pills */}
                  <div className="space-y-1.5 pt-0.5">
                    <span className="text-[11px] font-semibold text-[#64748B] text-center block">
                      Prompt Presets:
                    </span>
                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      {PROMPT_PRESETS.map((p, idx) => {
                        const IconComponent = p.icon;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setUserPrompt(p.text)}
                            className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-[6px] bg-[#F1F5F9] text-[#334155] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] hover:border-[#BFDBFE] border border-[#E2E8F0] transition-all cursor-pointer"
                          >
                            <IconComponent size={12} className="text-[#1D4ED8]" />
                            <span>{p.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Smooth Blue Gradient Loading Bar (No Gradient on Text) */}
                  {isGeneratingPaper && (
                    <div className="rounded-[8px] bg-[#EFF6FF] border border-[#BFDBFE] p-3 space-y-2 animate-in fade-in duration-300">
                      <div className="flex items-center justify-center gap-2 text-xs font-semibold text-[#1A73E8]">
                        <Loader2 size={15} className="animate-spin text-[#1A73E8]" />
                        <span className="font-bold text-[#1D4ED8]">
                          Generating exam paper with AI strictly from selected material...
                        </span>
                      </div>
                      <div className="h-1 rounded-full blue-gradient-bar w-full overflow-hidden" />
                    </div>
                  )}

                  {/* Integrated Generate Action Button */}
                  <div className="pt-1 space-y-2">
                    <button
                      type="button"
                      disabled={isGeneratingPaper || !activeMaterialObj}
                      onClick={() => handleAutoGeneratePaper(activeMatId)}
                      className={`w-full py-3 px-5 rounded-[8px] font-bold text-xs sm:text-sm text-white shadow-md transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer ${
                        isGeneratingPaper
                          ? "blue-gradient-bg animate-pulse cursor-wait"
                          : "bg-[#1A73E8] hover:bg-[#1557B0] hover:shadow-lg active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
                      }`}
                    >
                      {isGeneratingPaper ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          <span>Generating Exam Paper...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles size={16} />
                          <span>Generate Paper from Prompt</span>
                        </>
                      )}
                    </button>

                    <p className="text-center text-[11px] text-[#94A3B8] flex items-center justify-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" /> Grounded strictly in your uploaded material with zero hallucinations
                    </p>
                  </div>
                </div>
              </div>

              {/* 4. ACTIVE DRAFT BANNER (If paper has sections/questions) */}
              {sections.some((s) => (s.questionIds && s.questionIds.length > 0) || (s.questions && s.questions.length > 0)) && (
                <div className="rounded-[10px] border border-[#BFDBFE] bg-gradient-to-r from-[#EFF6FF] to-white p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in duration-200">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 size={16} className="text-[#16A34A]" />
                      <h4 className="text-xs sm:text-sm font-bold text-[#0F172A]">
                        Exam Paper Ready: {paperMeta.paperTitle || paperMeta.assessmentName}
                      </h4>
                    </div>
                    <p className="text-[11px] text-[#64748B]">
                      {paperMeta.subject} • {paperMeta.classGrade} • {calculateTotalMarks()} Marks • {calculateTotalQuestions()} Questions • {sections.length} Sections
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      variant="secondary"
                      size="sm"
                      icon={SlidersHorizontal}
                      onClick={() => setBuilderMode("manual")}
                    >
                      Edit in Manual Mode
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      icon={Eye}
                      onClick={handleSaveAndPreview}
                    >
                      Preview Paper
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* ======================================================== */
          /* MANUAL MODE: FULL PAPER HEADER & SECTIONS BUILDER        */
          /* ======================================================== */
          <div className="space-y-4">
            {/* Quick switcher helper banner */}
            <div className="flex items-center justify-between rounded-[8px] border border-[#BFDBFE] bg-[#EFF6FF] px-4 py-2.5 text-xs text-[#1D4ED8]">
              <div className="flex items-center gap-2">
                <Sparkles size={15} />
                <span>
                  Editing manually. Need AI to automatically create or re-structure sections from prompt?
                </span>
              </div>
              <button
                type="button"
                onClick={() => setBuilderMode("generate")}
                className="font-bold underline hover:text-[#1E40AF] cursor-pointer"
              >
                Switch to Generate Mode →
              </button>
            </div>

            {/* Paper Meta Configuration Card */}
            <div className="rounded-[8px] border border-[#E2E8F0] bg-white p-3.5 sm:p-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)] space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#475569]">
                Paper Header & Academic Details
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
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

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#334155]">Subject</label>
                  <div className="relative">
                    <input
                      list="pb-subjects"
                      value={paperMeta.subject}
                      onChange={(e) => setPaperMeta({ ...paperMeta, subject: e.target.value })}
                      placeholder="e.g. Psychology, Physics"
                      className="w-full h-8.5 rounded-[6px] border border-[#E2E8F0] px-2.5 text-xs text-[#0F172A] focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15 outline-none"
                    />
                    <datalist id="pb-subjects">
                      {(availableSubjects || []).map((s) => (
                        <option key={s} value={s} />
                      ))}
                    </datalist>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#334155]">Year / Sem / Section (College Level)</label>
                  <div className="relative">
                    <input
                      list="pb-classes"
                      value={paperMeta.classGrade}
                      onChange={(e) => setPaperMeta({ ...paperMeta, classGrade: e.target.value })}
                      placeholder="e.g. II/IV/B"
                      className="w-full h-8.5 rounded-[6px] border border-[#E2E8F0] px-2.5 text-xs text-[#0F172A] focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15 outline-none"
                    />
                    <datalist id="pb-classes">
                      {(COLLEGE_CLASSES || []).map((c) => (
                        <option key={c} value={c} />
                      ))}
                    </datalist>
                  </div>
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
            <div className="space-y-3">
              {sections.map((section) => {
                const sectionQuestions = section.questionIds.map(getQuestion).filter(Boolean);
                const sectionMarks = sectionQuestions.reduce(
                  (acc, q) => acc + (q.marks || section.marksPerQuestion || 1),
                  0
                );

                return (
                  <div
                    key={section.id}
                    className="rounded-[8px] border border-[#E2E8F0] bg-white p-3.5 sm:p-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)] space-y-2.5"
                  >
                    {/* Section Header */}
                    <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#E2E8F0] pb-2.5">
                      <div className="flex-1 min-w-[200px]">
                        <input
                          type="text"
                          value={section.name}
                          onChange={(e) => {
                            const val = e.target.value;
                            setSections(
                              sections.map((s) => (s.id === section.id ? { ...s, name: val } : s))
                            );
                          }}
                          className="text-xs sm:text-sm font-bold text-[#0F172A] border-b border-transparent hover:border-[#CBD5E1] focus:border-[#1D4ED8] outline-none px-1 py-0.5 w-full bg-transparent"
                        />
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1 text-[11px] font-semibold text-[#64748B]">
                          <span>Default Marks:</span>
                          <input
                            type="number"
                            min="1"
                            max="20"
                            value={section.marksPerQuestion}
                            onChange={(e) => {
                              const val = Math.max(1, Number(e.target.value) || 1);
                              setSections(
                                sections.map((s) =>
                                  s.id === section.id ? { ...s, marksPerQuestion: val } : s
                                )
                              );
                            }}
                            className="w-11 h-6 rounded border border-[#CBD5E1] bg-white px-1 text-center font-bold text-[#0F172A]"
                          />
                        </div>

                        <Badge variant="neutral" size="xs">
                          {sectionQuestions.length} Questions • {sectionMarks} Marks
                        </Badge>

                        <button
                          type="button"
                          onClick={() => handleRemoveSection(section.id)}
                          className="p-1 text-[#94A3B8] hover:text-[#DC2626] transition-colors cursor-pointer"
                          title="Remove Section"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    {/* Questions in Section */}
                    {sectionQuestions.length === 0 ? (
                      <div className="rounded-[6px] border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-5 text-center text-xs text-[#64748B]">
                        No questions in this section yet. Add from Question Bank or switch to Generate mode to auto-populate.
                      </div>
                    ) : (
                      <div
                        className="space-y-1.5"
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => handleDropQuestion(section.id, section.questionIds.length)}
                      >
                        {sectionQuestions.map((q, qIdx) => (
                          <div
                            key={q.id}
                            draggable
                            onDragStart={() => setDragState({ sectionId: section.id, qIndex: qIdx })}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => {
                              e.stopPropagation();
                              handleDropQuestion(section.id, qIdx);
                            }}
                            className="flex items-start gap-2.5 rounded-[6px] border border-[#E2E8F0] bg-white p-2.5 hover:border-[#BFDBFE] transition-colors cursor-move"
                          >
                            <span className="font-bold text-xs text-[#64748B] w-6 shrink-0 mt-0.5">
                              {qIdx + 1}.
                            </span>

                            <div className="flex-1 min-w-0">
                              <p className="text-xs text-[#0F172A] font-medium leading-relaxed">
                                {q.questionText}
                              </p>
                              <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[10px] text-[#64748B]">
                                <span className="rounded bg-[#F1F5F9] px-1.5 py-0.5 font-semibold text-[#475569]">
                                  {q.questionType}
                                </span>
                                <span className="rounded bg-[#F1F5F9] px-1.5 py-0.5">
                                  {q.difficulty}
                                </span>
                                {q.topic && <span>{q.topic}</span>}
                              </div>
                            </div>

                            {/* Marks Input */}
                            <div className="flex items-center gap-1 shrink-0">
                              <span className="text-[10px] text-[#94A3B8]">Marks:</span>
                              <input
                                type="number"
                                min="1"
                                max="20"
                                value={q.marks || section.marksPerQuestion || 1}
                                onChange={(e) => handleMarksChange(q.id, e.target.value)}
                                className="w-12 h-6 rounded border border-[#CBD5E1] bg-white px-1.5 text-[11px] font-semibold text-[#475569] text-center"
                                aria-label="Question marks"
                              />
                            </div>

                            {/* Order & Remove Controls */}
                            <div className="flex items-center gap-0.5 shrink-0">
                              <button
                                type="button"
                                disabled={qIdx === 0}
                                onClick={() => handleMoveQuestion(section.id, qIdx, -1)}
                                className="p-1 text-[#94A3B8] hover:text-[#0F172A] disabled:opacity-30 cursor-pointer"
                                title="Move Up"
                              >
                                <ArrowUp size={13} />
                              </button>
                              <button
                                type="button"
                                disabled={qIdx === sectionQuestions.length - 1}
                                onClick={() => handleMoveQuestion(section.id, qIdx, 1)}
                                className="p-1 text-[#94A3B8] hover:text-[#0F172A] disabled:opacity-30 cursor-pointer"
                                title="Move Down"
                              >
                                <ArrowDown size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveQuestion(section.id, q.id)}
                                className="p-1 text-[#94A3B8] hover:text-[#DC2626] cursor-pointer"
                                title="Remove"
                              >
                                <Trash2 size={13} />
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
            <div className="flex items-center justify-between rounded-[8px] border border-[#E2E8F0] bg-white p-3.5 sm:p-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)]">
              <div>
                <span className="text-[10px] text-[#94A3B8] uppercase tracking-wider font-bold">
                  Paper Summary
                </span>
                <div className="flex items-center gap-2.5 mt-0.5 text-xs font-semibold text-[#0F172A]">
                  <span>Sections: {sections.length}</span>
                  <span>•</span>
                  <span>Questions: {calculateTotalQuestions()}</span>
                  <span>•</span>
                  <span className="text-[#1D4ED8]">Total: {calculateTotalMarks()} Marks</span>
                </div>
              </div>

              <Button
                variant="primary"
                size="md"
                icon={Eye}
                onClick={handleSaveAndPreview}
              >
                Preview Question Paper
              </Button>
            </div>
          </div>
        )}
      </div>
    </PageContainer>
  );
}

export default PaperBuilder;
