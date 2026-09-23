import { useState, useRef } from "react";
import {
  Sparkles,
  FileText,
  Plus,
  Minus,
  Check,
  Layers,
  ListChecks,
  Loader2,
  Upload,
  BookOpen,
  FileUp,
  RotateCcw,
  SlidersHorizontal,
  Radio,
  ExternalLink,
  Copy,
  Users,
  Globe,
  Printer,
} from "lucide-react";
import PageContainer from "../components/Layouts/PageContainer";
import FormField from "../components/UI/FormField";
import Select from "../components/UI/Select";
import Button from "../components/UI/Button";
import Badge from "../components/UI/Badge";
import Modal from "../components/UI/Modal";
import ConductTestModal from "../components/edugen/ConductTestModal";
import { useEduGen, formatCollegeStd, COLLEGE_CLASSES } from "../Data/MockData";

function GenerateAssessment() {
  const {
    currentConfig,
    updateConfig,
    materials,
    selectedMaterialId,
    setSelectedMaterialId,
    startAIGeneration,
    generateFromUploadedMaterial,
    addMaterial,
    navigateTo,
    showToast,
    availableSubjects,
    availableTopics,
    availableClasses,
  } = useEduGen();

  // Mode: "generate" (default, minimal) vs "manual" (detailed rules)
  const [generatorMode, setGeneratorMode] = useState("generate");
  const [questionDescription, setQuestionDescription] = useState("");
  const [isGeneratingQuestions, setIsGeneratingQuestions] = useState(false);
  const [outputFormat, setOutputFormat] = useState("both"); // "both" | "online" | "paper"
  const [generatedQuizInfo, setGeneratedQuizInfo] = useState(null);
  const [isConductModalOpen, setIsConductModalOpen] = useState(false);
  const [copiedModalLink, setCopiedModalLink] = useState(false);

  const [isInstantGenerating, setIsInstantGenerating] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const activeMat = materials.find((m) => m.id === currentConfig.materialId) || materials[0];

  // Handle generating questions from description box (Zero-Manual / AI mode)
  const handleGenerateFromDescription = async () => {
    if (!activeMat) {
      showToast("Please select or upload learning material first", "warning");
      return;
    }

    setIsGeneratingQuestions(true);
    try {
      const promptText = (questionDescription || "").trim();
      const isPaperPrompt = /paper|examination|full test|section\s+[abc]/i.test(promptText);
      const targetType = isPaperPrompt ? "paper" : "mcq";

      const countMatch = promptText.match(/\b(\d+)\s*(?:questions|mcqs|items|problems)?\b/i);
      const requestedCount = countMatch ? Math.max(3, Math.min(25, parseInt(countMatch[1], 10))) : 10;

      const generated = await generateFromUploadedMaterial({
        materialId: activeMat.id,
        type: targetType,
        count: requestedCount,
        difficulty: currentConfig.difficulty || "MEDIUM",
        prompt: promptText || `Generate ${requestedCount} comprehensive questions from this material covering key definitions and concepts.`,
      });

      const paperId = generated?.paperId || generated?.assessment?.numericId || generated?.assessment?.id || 1;
      const cleanPaperId = String(paperId).replace(/\D/g, "") || "1";
      const studentQuizUrl = `${window.location.origin}/student?code=${cleanPaperId}&mode=quiz`;

      if (outputFormat === "paper") {
        navigateTo("paper-preview", { returnTo: "generate-assessment" });
      } else {
        // Dual Output or Online MCQ: Launch interactive test readiness modal!
        setGeneratedQuizInfo({
          paperId: cleanPaperId,
          title: generated?.assessmentName || generated?.paperTitle || `${activeMat.title} MCQ Test`,
          subject: activeMat.subject || "Academic Course",
          classGrade: activeMat.classGrade || "II/IV/B",
          questionCount: generated?.questions?.length || requestedCount,
          url: studentQuizUrl,
        });
      }
    } catch (err) {
      console.error("Generate questions error:", err);
    } finally {
      setIsGeneratingQuestions(false);
    }
  };

  const handleMaterialChange = (matId) => {
    const mat = materials.find((m) => m.id === matId);
    if (mat) {
      setSelectedMaterialId(matId);
      updateConfig({
        materialId: mat.id,
        subject: mat.subject,
        classGrade: mat.classGrade,
        topic: mat.topic,
        title: `${mat.title} Assessment`,
      });
    }
  };

  // Direct file ingestion on the left panel
  const handleDirectFile = async (file) => {
    if (!file) return;
    setIsUploading(true);
    try {
      const created = await addMaterial({ file });
      if (created) {
        setSelectedMaterialId(created.id);
        updateConfig({
          materialId: created.id,
          subject: created.subject,
          classGrade: created.classGrade,
          topic: created.topic,
          title: `${created.title} Assessment`,
        });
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

  const [instantPrompt, setInstantPrompt] = useState("");

  // 1-Click Zero-Manual MCQ Generation
  const handleInstantMCQ = async () => {
    if (!activeMat) {
      showToast("Please select or upload a material first", "warning");
      return;
    }
    setIsInstantGenerating(true);
    try {
      await generateFromUploadedMaterial({
        materialId: activeMat.id,
        type: "mcq",
        count: 5,
        difficulty: currentConfig.difficulty || "MEDIUM",
        prompt: instantPrompt,
      });
      navigateTo("paper-preview", { returnTo: "generate-assessment" });
    } catch (err) {
      console.error("Instant MCQ error:", err);
    } finally {
      setIsInstantGenerating(false);
    }
  };

  // 1-Click Zero-Manual Question Paper Generation
  const handleInstantPaper = async () => {
    if (!activeMat) {
      showToast("Please select or upload a material first", "warning");
      return;
    }
    setIsInstantGenerating(true);
    try {
      await generateFromUploadedMaterial({
        materialId: activeMat.id,
        type: "paper",
        prompt: instantPrompt,
      });
      navigateTo("paper-preview", { returnTo: "generate-assessment" });
    } catch (err) {
      console.error("Instant Paper error:", err);
    } finally {
      setIsInstantGenerating(false);
    }
  };

  const toggleQuestionType = (type) => {
    const types = [...currentConfig.questionTypes];
    if (types.includes(type)) {
      if (types.length > 1) {
        updateConfig({ questionTypes: types.filter((t) => t !== type) });
      }
    } else {
      updateConfig({ questionTypes: [...types, type] });
    }
  };

  const adjustCount = (delta) => {
    const newCount = Math.max(1, Math.min(50, (currentConfig.questionCount || 20) + delta));
    updateConfig({ questionCount: newCount });
  };

  const applyPreset = (presetType) => {
    if (presetType === "mcq") {
      updateConfig({
        questionTypes: ["MCQ"],
        questionCount: 15,
        marksPerQuestion: 1,
        title: `${activeMat?.title || "Curriculum"} MCQ Quiz`,
      });
    } else if (presetType === "standard") {
      updateConfig({
        questionTypes: ["MCQ", "Short Answer"],
        questionCount: 20,
        marksPerQuestion: 1,
        title: `${activeMat?.title || "Curriculum"} Unit Test`,
      });
    } else if (presetType === "full") {
      updateConfig({
        questionTypes: ["MCQ", "Short Answer", "True / False", "Descriptive"],
        questionCount: 25,
        marksPerQuestion: 2,
        title: `${activeMat?.title || "Curriculum"} Comprehensive Paper`,
      });
    }
  };

  const isMCQOnly = currentConfig.questionTypes.length === 1 && currentConfig.questionTypes[0] === "MCQ";

  return (
    <PageContainer maxWidth="max-w-[1360px]">
      <div className="space-y-4 sm:space-y-5">
        {/* Step progress bar */}
        <div className="rounded-[8px] border border-[#E2E8F0] bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.02)]">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#94A3B8]">
            <div className="flex items-center gap-1.5 text-[#16A34A]">
              <span className="flex h-4.5 w-4.5 items-center justify-center rounded-full bg-[#F0FDF4] text-[#16A34A]">
                <Check size={11} strokeWidth={3} aria-hidden="true" />
              </span>
              <span>1. Grounding Material</span>
            </div>
            <div className="h-0.5 flex-1 bg-[#BBF7D0] mx-2.5" />
            <div className="flex items-center gap-1.5 text-[#1D4ED8]" aria-current="step">
              <span className="flex h-4.5 w-4.5 items-center justify-center rounded-full bg-[#1D4ED8] text-white text-[10px]">
                2
              </span>
              <span>2. Question Architecture</span>
            </div>
            <div className="h-0.5 flex-1 bg-[#E2E8F0] mx-2.5" />
            <div className="flex items-center gap-1.5 text-[#94A3B8]">
              <span className="flex h-4.5 w-4.5 items-center justify-center rounded-full bg-[#F1F5F9] text-[#94A3B8] text-[10px]">
                3
              </span>
              <span>3. Review & Build</span>
            </div>
          </div>
        </div>

        {/* Mode Selector Tabs: Generate (Default) vs Manual */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3.5">
          <div>
            <h1 className="text-base sm:text-lg font-bold text-[#0F172A] tracking-tight">
              {generatorMode === "generate" ? "Generate Assessment" : "Question Architecture & Rules"}
            </h1>
            <p className="text-xs text-[#64748B]">
              {generatorMode === "generate"
                ? "AI will generate curriculum-grounded questions directly from your selected material using your description."
                : "Fine-tune question types, counts, and difficulty rules manually."}
            </p>
          </div>

          <div className="inline-flex p-1 rounded-[8px] bg-[#F1F5F9] border border-[#E2E8F0] shrink-0 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setGeneratorMode("generate")}
              className={`flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-[6px] transition-all cursor-pointer ${
                generatorMode === "generate"
                  ? "bg-white text-[#1D4ED8] shadow-[0_1px_3px_rgba(15,23,42,0.08)] border border-[#E2E8F0]"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              <Sparkles size={14} className={generatorMode === "generate" ? "text-[#1D4ED8]" : "text-[#64748B]"} />
              <span>Generate</span>
            </button>
            <button
              type="button"
              onClick={() => setGeneratorMode("manual")}
              className={`flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-[6px] transition-all cursor-pointer ${
                generatorMode === "manual"
                  ? "bg-white text-[#1D4ED8] shadow-[0_1px_3px_rgba(15,23,42,0.08)] border border-[#E2E8F0]"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              <SlidersHorizontal size={14} className={generatorMode === "manual" ? "text-[#1D4ED8]" : "text-[#64748B]"} />
              <span>Manual</span>
            </button>
          </div>
        </div>

        {/* CONDITIONAL WORKSPACE: GENERATE (AI ONLY) VS MANUAL (RULES FORM) */}
        {generatorMode === "generate" ? (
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
                          value={activeMat?.id || ""}
                          onChange={(e) => handleMaterialChange(e.target.value)}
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
                              {activeMat?.title}
                            </h4>
                            <p className="text-[10px] text-[#64748B] truncate">
                              {activeMat?.fileName} • {activeMat?.fileSize || "Processed"}
                            </p>
                          </div>
                        </div>
                        <Badge variant="success" size="xs">
                          ✓ Grounded
                        </Badge>
                      </div>

                      <div className="flex flex-wrap items-center gap-1 text-[10px]">
                        <span className="rounded bg-white px-1.5 py-0.5 font-medium text-[#1E40AF] border border-[#BFDBFE]">
                          {activeMat?.subject || "General"}
                        </span>
                        <span className="rounded bg-white px-1.5 py-0.5 font-medium text-[#334155] border border-[#E2E8F0]">
                          {activeMat?.topic || "Core Concepts"}
                        </span>
                        <span className="rounded bg-white px-1.5 py-0.5 text-[#64748B] border border-[#E2E8F0]">
                          {activeMat?.wordCount || 0} words
                        </span>
                      </div>

                      {activeMat?.extractedContent && (
                        <div className="rounded-[5px] bg-white border border-[#E2E8F0] p-2 text-[10px] text-[#475569] leading-relaxed line-clamp-2 italic">
                          "{activeMat.extractedContent.slice(0, 160)}..."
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
                  isGeneratingQuestions
                    ? "blue-gradient-border-animated"
                    : "bg-transparent border border-[#CBD5E1]/80 hover:border-[#94A3B8]"
                }`}
              >
                <div className="rounded-[12px] bg-white p-4 sm:p-5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <label htmlFor="questionDescriptionBox" className="block text-xs sm:text-sm font-bold text-[#0F172A]">
                        Teacher's Question Guidelines & Prompt
                      </label>
                      <p className="text-[11px] text-[#64748B] mt-0.5">
                        Describe question types, count, target difficulty, or specific topics from this material.
                      </p>
                    </div>
                    {questionDescription && (
                      <button
                        type="button"
                        onClick={() => setQuestionDescription("")}
                        className="text-[11px] font-medium text-[#64748B] hover:text-[#DC2626] flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <RotateCcw size={11} /> Clear
                      </button>
                    )}
                  </div>

                  <textarea
                    id="questionDescriptionBox"
                    rows={4}
                    value={questionDescription}
                    onChange={(e) => setQuestionDescription(e.target.value)}
                    placeholder="e.g. Generate 10 multiple choice questions on Newton's Laws of Motion with answer keys and explanations, or 5 short answer questions on momentum..."
                    className="w-full rounded-[10px] border border-[#CBD5E1] bg-[#F8FAFC] p-3.5 text-xs sm:text-sm text-[#0F172A] placeholder-[#94A3B8] focus:bg-white focus:border-[#1A73E8] focus:ring-2 focus:ring-[#1A73E8]/15 focus:outline-none transition-all resize-y leading-relaxed"
                    disabled={isGeneratingQuestions}
                  />

                  {/* Centered Quick Suggestions Pills */}
                  <div className="space-y-1.5 pt-0.5">
                    <span className="text-[11px] font-semibold text-[#64748B] text-center block">
                      Quick Suggestions:
                    </span>
                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      {[
                        "10 Multiple Choice Questions (MCQs)",
                        "5 Short Answer & Definitions",
                        "Balanced Unit Quiz (10 Questions)",
                        "Challenging Conceptual Questions",
                      ].map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={() => setQuestionDescription(suggestion)}
                          className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-[6px] bg-[#F1F5F9] text-[#334155] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] hover:border-[#BFDBFE] border border-[#E2E8F0] transition-all cursor-pointer"
                        >
                          + {suggestion}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Dual Output Mode Selector */}
                  <div className="space-y-1.5 pt-2 border-t border-[#F1F5F9]">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                        Dual Output Format:
                      </label>
                      <span className="text-[10px] text-[#1D4ED8] font-semibold">
                        {outputFormat === "both" ? "✨ Physical Paper + Online Interactive Quiz" : outputFormat === "online" ? "🌐 Online Interactive Test Only" : "📄 Physical Printable Paper Only"}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div
                        onClick={() => setOutputFormat("both")}
                        className={`p-2.5 rounded-[8px] border text-left cursor-pointer transition-all ${
                          outputFormat === "both"
                            ? "bg-[#EFF6FF] border-[#1D4ED8] text-[#1D4ED8] ring-1 ring-[#1D4ED8] font-bold shadow-xs"
                            : "bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] hover:bg-[#F1F5F9]"
                        }`}
                      >
                        <div className="flex items-center gap-1.5 font-bold text-xs">
                          <Sparkles size={13} className={outputFormat === "both" ? "text-[#1D4ED8]" : "text-[#64748B]"} />
                          <span>Both (Paper + Online)</span>
                        </div>
                        <p className="text-[10px] text-[#64748B] mt-0.5 font-normal leading-tight">
                          Autonomous PDF paper & student test link with live results
                        </p>
                      </div>

                      <div
                        onClick={() => setOutputFormat("online")}
                        className={`p-2.5 rounded-[8px] border text-left cursor-pointer transition-all ${
                          outputFormat === "online"
                            ? "bg-emerald-50 border-[#16A34A] text-[#16A34A] ring-1 ring-[#16A34A] font-bold shadow-xs"
                            : "bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] hover:bg-[#F1F5F9]"
                        }`}
                      >
                        <div className="flex items-center gap-1.5 font-bold text-xs">
                          <Radio size={13} className={outputFormat === "online" ? "text-[#16A34A]" : "text-[#64748B]"} />
                          <span>Online MCQ Test</span>
                        </div>
                        <p className="text-[10px] text-[#64748B] mt-0.5 font-normal leading-tight">
                          Student link, instant auto-grading, and teacher gradebook
                        </p>
                      </div>

                      <div
                        onClick={() => setOutputFormat("paper")}
                        className={`p-2.5 rounded-[8px] border text-left cursor-pointer transition-all ${
                          outputFormat === "paper"
                            ? "bg-purple-50 border-[#7E22CE] text-[#7E22CE] ring-1 ring-[#7E22CE] font-bold shadow-xs"
                            : "bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] hover:bg-[#F1F5F9]"
                        }`}
                      >
                        <div className="flex items-center gap-1.5 font-bold text-xs">
                          <Printer size={13} className={outputFormat === "paper" ? "text-[#7E22CE]" : "text-[#64748B]"} />
                          <span>Physical Paper</span>
                        </div>
                        <p className="text-[10px] text-[#64748B] mt-0.5 font-normal leading-tight">
                          Printable OBE/NBA autonomous exam format with answer key
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Smooth Blue Gradient Loading Bar (No Gradient on Text) */}
                  {isGeneratingQuestions && (
                    <div className="rounded-[8px] bg-[#EFF6FF] border border-[#BFDBFE] p-3 space-y-2 animate-in fade-in duration-300">
                      <div className="flex items-center justify-center gap-2 text-xs font-semibold text-[#1A73E8]">
                        <Loader2 size={15} className="animate-spin text-[#1A73E8]" />
                        <span className="font-bold text-[#1D4ED8]">
                          Generating questions with AI strictly from selected material...
                        </span>
                      </div>
                      <div className="h-1 rounded-full blue-gradient-bar w-full overflow-hidden" />
                    </div>
                  )}

                  {/* Integrated Generate Action Button */}
                  <div className="pt-1 space-y-2">
                    <button
                      type="button"
                      disabled={isGeneratingQuestions || !activeMat}
                      onClick={handleGenerateFromDescription}
                      className={`w-full py-3 px-5 rounded-[8px] font-bold text-xs sm:text-sm text-white shadow-md transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer ${
                        isGeneratingQuestions
                          ? "blue-gradient-bg animate-pulse cursor-wait"
                          : "bg-[#1A73E8] hover:bg-[#1557B0] hover:shadow-lg active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
                      }`}
                    >
                      {isGeneratingQuestions ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          <span>Generating Assessment & Online Quiz...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles size={16} />
                          <span>
                            {outputFormat === "both"
                              ? "Generate Physical Paper & Online Interactive Quiz"
                              : outputFormat === "online"
                              ? "Generate Online Interactive MCQ Quiz"
                              : "Generate Physical Examination Paper"}
                          </span>
                        </>
                      )}
                    </button>

                    <p className="text-center text-[11px] text-[#94A3B8] flex items-center justify-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" /> Grounded strictly in your uploaded material with zero hallucinations
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* ======================================================== */
          /* MANUAL MODE: SIDE-BY-SIDE MAIN WORKSPACE GRID */
          /* ======================================================== */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-start">
          {/* ======================================================== */}
          {/* LEFT PANEL: Grounding Learning Material & Ingestion (5 cols) */}
          {/* ======================================================== */}
          <div className="lg:col-span-5 space-y-3.5">
            <div className="rounded-[10px] border border-[#E2E8F0] bg-white p-4 sm:p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-4">
              <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0F172A]">
                  <BookOpen size={16} className="text-[#1D4ED8]" />
                  <span>Grounding Material</span>
                </div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs font-semibold text-[#1D4ED8] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Plus size={12} /> Upload File
                </button>
              </div>

              {/* Hidden file input for fast ingestion */}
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
                /* Empty state / Direct dropzone */
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`rounded-[10px] border-2 border-dashed p-6 sm:p-8 text-center cursor-pointer transition-all ${
                    isDragging
                      ? "border-[#1D4ED8] bg-[#EFF6FF]"
                      : "border-[#CBD5E1] bg-[#F8FAFC] hover:border-[#94A3B8] hover:bg-[#F1F5F9]"
                  }`}
                >
                  {isUploading ? (
                    <div className="space-y-2 py-4">
                      <Loader2 size={28} className="mx-auto text-[#1D4ED8] animate-spin" />
                      <p className="text-xs font-semibold text-[#0F172A]">Ingesting & Analyzing via AI...</p>
                      <p className="text-[11px] text-[#64748B]">Auto-detecting subject, topics, and chapters</p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#EFF6FF] text-[#1D4ED8]">
                        <FileUp size={20} />
                      </div>
                      <div>
                        <h4 className="text-xs sm:text-sm font-bold text-[#0F172A]">
                          Drop your syllabus or textbook here
                        </h4>
                        <p className="text-[11px] text-[#64748B] mt-0.5">
                          Supports PDF, DOCX, TXT, or MD up to 50MB
                        </p>
                      </div>
                      <Button size="xs" variant="primary" icon={Upload} className="mt-1">
                        Browse from Computer
                      </Button>
                    </div>
                  )}
                </div>
              ) : (
                /* Material Active Details & Switcher */
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-[#64748B]">
                      Active Selected Material:
                    </label>
                    <Select
                      className="w-full bg-white text-xs font-medium"
                      value={activeMat?.id || ""}
                      onChange={(e) => handleMaterialChange(e.target.value)}
                      options={materials.map((m) => ({
                        value: m.id,
                        label: `${m.title} (${m.subject || "General"})`,
                      }))}
                    />
                  </div>

                  {/* Active Document Card */}
                  <div className="rounded-[8px] border border-[#BFDBFE] bg-gradient-to-br from-[#EFF6FF] to-white p-3.5 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] bg-[#1D4ED8] text-white mt-0.5">
                          <FileText size={16} />
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-xs sm:text-sm font-bold text-[#0F172A] truncate">
                            {activeMat?.title}
                          </h4>
                          <p className="text-[11px] text-[#64748B] truncate">
                            {activeMat?.fileName} • {activeMat?.fileSize || "Processed"}
                          </p>
                        </div>
                      </div>
                      <Badge variant="success" size="xs">
                        ✓ Grounded
                      </Badge>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-[#DBEAFE]/80 text-[11px]">
                      <span className="rounded bg-white px-2 py-0.5 font-medium text-[#1E40AF] border border-[#BFDBFE]">
                        {activeMat?.subject || "General"}
                      </span>
                      <span className="rounded bg-white px-2 py-0.5 font-medium text-[#334155] border border-[#E2E8F0]">
                        {activeMat?.topic || "Core Concepts"}
                      </span>
                      <span className="rounded bg-white px-2 py-0.5 text-[#64748B] border border-[#E2E8F0]">
                        {activeMat?.wordCount || 0} words
                      </span>
                    </div>

                    {activeMat?.extractedContent && (
                      <div className="rounded-[6px] bg-white border border-[#E2E8F0] p-2 text-[11px] text-[#475569] leading-relaxed max-h-24 overflow-y-auto italic">
                        "{activeMat.extractedContent.slice(0, 220)}..."
                      </div>
                    )}
                  </div>

                  {/* 1-Click Zero-Manual Generation Buttons */}
                  <div className="rounded-[8px] border border-[#BFDBFE] bg-gradient-to-br from-[#EFF6FF] via-[#F8FAFC] to-white p-3 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#1E40AF] flex items-center gap-1.5">
                        <Sparkles size={13} className="text-[#1D4ED8]" />
                        Instant Generation (0 Manual Config):
                      </span>
                      <span className="text-[10px] font-medium text-[#64748B] bg-white px-1.5 py-0.5 rounded border border-[#BFDBFE]">
                        Prompt-Ready
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <input
                        type="text"
                        value={instantPrompt}
                        onChange={(e) => setInstantPrompt(e.target.value)}
                        placeholder="e.g. Autonomous College Pattern: 6 2-mark questions + 3 16-mark questions (two 8-mark sub-parts) for II/IV/B..."
                        className="w-full h-8 rounded-[6px] border border-[#BFDBFE] bg-white px-2.5 text-xs text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:border-[#1D4ED8] focus:ring-1 focus:ring-[#1D4ED8]"
                      />
                      <div className="flex flex-wrap items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setInstantPrompt("Create an Autonomous College OBE Examination Paper: PART-A consists of 6 questions of 2 marks each (12 marks). PART-B consists of 3 questions of 16 marks each (48 marks, each split into two 8-mark sub-parts (i) and (ii)). Total 60 marks with Bloom's level and Course Outcomes.")}
                          className="text-[10px] font-semibold text-[#1D4ED8] bg-white hover:bg-blue-50 px-2 py-0.5 rounded border border-blue-200 cursor-pointer"
                        >
                          + Autonomous College Pattern (6 × 2M + 3 × 16M)
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <Button
                        size="sm"
                        variant="primary"
                        icon={isInstantGenerating ? Loader2 : Sparkles}
                        disabled={isInstantGenerating}
                        onClick={handleInstantMCQ}
                        className="w-full text-xs shadow-sm"
                      >
                        {isInstantGenerating ? "Generating..." : "Generate MCQs"}
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        icon={FileText}
                        disabled={isInstantGenerating}
                        onClick={handleInstantPaper}
                        className="w-full text-xs font-semibold"
                      >
                        Full Paper from Prompt
                      </Button>
                    </div>
                  </div>

                  {/* Drag drop another file trigger */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`rounded-[6px] border border-dashed p-3 text-center cursor-pointer transition-all ${
                      isDragging ? "border-[#1D4ED8] bg-[#EFF6FF]" : "border-[#CBD5E1] bg-white hover:bg-[#F8FAFC]"
                    }`}
                  >
                    <span className="text-[11px] text-[#64748B] flex items-center justify-center gap-1">
                      <Upload size={12} /> Drop or click to add another document
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ======================================================== */}
          {/* RIGHT PANEL: Step 2: Configure Questions (7 cols) */}
          {/* ======================================================== */}
          <div className="lg:col-span-7 space-y-3.5">
            <div className="rounded-[10px] border border-[#E2E8F0] bg-white p-4 sm:p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-3.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#F1F5F9] pb-3">
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-[#0F172A]">
                    Question Architecture & Rules
                  </h2>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Customize question types, counts, and difficulty levels.
                  </p>
                </div>

                {/* Quick Presets */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => applyPreset("mcq")}
                    className={`px-2.5 py-1 text-[11px] font-semibold rounded-[4px] border transition-all cursor-pointer ${
                      isMCQOnly
                        ? "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]"
                        : "bg-white text-[#475569] border-[#E2E8F0] hover:bg-[#F8FAFC]"
                    }`}
                    title="Only Multiple Choice Questions"
                  >
                    MCQ Quiz
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset("standard")}
                    className="px-2.5 py-1 text-[11px] font-semibold rounded-[4px] border border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC] transition-all cursor-pointer"
                    title="MCQ + Short Answer"
                  >
                    Unit Test
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset("full")}
                    className="px-2.5 py-1 text-[11px] font-semibold rounded-[4px] border border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC] transition-all cursor-pointer"
                    title="All Question Types"
                  >
                    Full Exam
                  </button>
                </div>
              </div>

          {/* Assessment Title */}
          <FormField
            id="assessmentTitle"
            label="Assessment Title"
            placeholder="e.g. Psychology — Unit Assessment"
            value={currentConfig.title}
            onChange={(e) => updateConfig({ title: e.target.value })}
            required
          />

          {/* Dynamic Subject & Class */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#334155]">
                Subject
              </label>
              <div className="relative">
                <input
                  list="subject-options"
                  value={currentConfig.subject}
                  onChange={(e) => updateConfig({ subject: e.target.value })}
                  placeholder="e.g. Psychology, Computer Science"
                  className="w-full h-8.5 border border-[#E2E8F0] rounded-[6px] px-3 py-1.5 text-xs sm:text-sm text-[#0F172A] focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
                />
                <datalist id="subject-options">
                  {(availableSubjects || []).map((s) => (
                    <option key={s} value={s} />
                  ))}
                </datalist>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#334155]">
                Year / Sem / Section (College Level)
              </label>
              <div className="relative">
                <input
                  list="class-options"
                  value={currentConfig.classGrade}
                  onChange={(e) => updateConfig({ classGrade: e.target.value })}
                  placeholder="e.g. II/IV/B"
                  className="w-full h-8.5 border border-[#E2E8F0] rounded-[6px] px-3 py-1.5 text-xs sm:text-sm text-[#0F172A] focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
                />
                <datalist id="class-options">
                  {(COLLEGE_CLASSES || []).map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>
            </div>
          </div>

          {/* Topic */}
          <FormField
            id="topic"
            label="Topic / Chapter"
            placeholder="e.g. Dopamine Detox & Focus"
            value={currentConfig.topic}
            onChange={(e) => updateConfig({ topic: e.target.value })}
            required
          />

          {/* Question Types Checkboxes */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-[#334155]">
                Question Types to Include
              </label>
              {isMCQOnly && (
                <span className="text-[11px] font-bold text-[#16A34A]">
                  ✓ MCQ Mode Active
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: "MCQ", label: "Multiple Choice" },
                { id: "Short Answer", label: "Short Answer" },
                { id: "True / False", label: "True / False" },
                { id: "Descriptive", label: "Descriptive" },
              ].map((type) => {
                const isChecked = currentConfig.questionTypes?.includes(type.id);
                return (
                  <label
                    key={type.id}
                    className={`flex items-center gap-2 rounded-[6px] border px-2.5 py-2 text-xs font-medium cursor-pointer transition-colors ${
                      isChecked
                        ? "border-[#1D4ED8] bg-[#EFF6FF]/60 text-[#0F172A]"
                        : "border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC]"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleQuestionType(type.id)}
                      className="h-3.5 w-3.5 rounded border-[#CBD5E1] text-[#1D4ED8] focus:ring-[#EFF6FF] cursor-pointer"
                    />
                    <span className="truncate">{type.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Difficulty Selection */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#334155]">
              Difficulty Level
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "Easy", desc: "Foundational & direct" },
                { id: "Medium", desc: "Standard application" },
                { id: "Hard", desc: "Complex & analytical" },
              ].map((lvl) => {
                const isSelected = currentConfig.difficulty === lvl.id;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => updateConfig({ difficulty: lvl.id })}
                    className={`rounded-[6px] border p-2.5 text-left transition-all cursor-pointer ${
                      isSelected
                        ? "border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]"
                        : "border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1]"
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`h-2.5 w-2.5 rounded-full border flex items-center justify-center ${
                          isSelected ? "border-[#1D4ED8] bg-[#1D4ED8]" : "border-[#94A3B8]"
                        }`}
                      >
                        {isSelected && <span className="h-1 w-1 rounded-full bg-white" />}
                      </span>
                      <span className="text-xs font-semibold">{lvl.id}</span>
                    </div>
                    <p className="text-[10px] text-[#94A3B8] mt-0.5 pl-4 leading-tight">{lvl.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Number of Questions & Marks */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#334155]">
                Number of Questions
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => adjustCount(-1)}
                  className="flex h-8.5 w-8.5 items-center justify-center rounded-[6px] border border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
                >
                  <Minus size={14} />
                </button>
                <div className="flex-1 text-center font-bold text-sm text-[#0F172A] border border-[#E2E8F0] h-8.5 rounded-[6px] flex items-center justify-center bg-[#F8FAFC]">
                  {currentConfig.questionCount || 20}
                </div>
                <button
                  type="button"
                  onClick={() => adjustCount(1)}
                  className="flex h-8.5 w-8.5 items-center justify-center rounded-[6px] border border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#334155]">
                Marks per Question (Default)
              </label>
              <Select
                value={currentConfig.marksPerQuestion || 1}
                onChange={(e) => updateConfig({ marksPerQuestion: Number(e.target.value) })}
                options={[
                  { value: 1, label: "1 Mark each" },
                  { value: 2, label: "2 Marks each" },
                  { value: 5, label: "5 Marks each" },
                ]}
              />
            </div>
          </div>

          {/* Action Button */}
          <div className="pt-3 border-t border-[#E2E8F0]">
            <Button
              variant="primary"
              size="md"
              fullWidth
              icon={Sparkles}
              onClick={startAIGeneration}
            >
              Generate Questions (Offline AI)
            </Button>
            <p className="text-center text-[11px] text-[#94A3B8] mt-1.5 flex items-center justify-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" /> Local runtime on this device • Private & zero latency
            </p>
          </div>
        </div>
      </div>
    </div>
  )}
</div>

    {/* Online Interactive MCQ Test Ready Modal */}
    {generatedQuizInfo && (
      <Modal
        isOpen={Boolean(generatedQuizInfo)}
        onClose={() => setGeneratedQuizInfo(null)}
        title="Online Interactive MCQ Test & Physical Paper Ready!"
        maxWidth="max-w-2xl"
        footer={
          <div className="flex flex-wrap items-center justify-between gap-2 w-full">
            <Button
              size="sm"
              variant="secondary"
              icon={Printer}
              onClick={() => {
                setGeneratedQuizInfo(null);
                navigateTo("paper-preview", { returnTo: "generate-assessment" });
              }}
            >
              View & Print Physical Paper (PDF)
            </Button>

            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="primary"
                icon={Users}
                onClick={() => {
                  setIsConductModalOpen(true);
                }}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
              >
                View Live Student Results
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setGeneratedQuizInfo(null)}
              >
                Done
              </Button>
            </div>
          </div>
        }
      >
        <div className="space-y-4">
          {/* Header Card */}
          <div className="rounded-[10px] bg-gradient-to-br from-[#EFF6FF] via-[#F8FAFC] to-white border border-[#BFDBFE] p-4 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-blue-100 text-[#1D4ED8] text-[10px] font-bold uppercase tracking-wider">
                  <Radio size={11} className="animate-pulse" /> Live Student Assessment Ready
                </span>
                <h3 className="text-base font-bold text-[#0F172A]">
                  {generatedQuizInfo.title}
                </h3>
                <p className="text-xs text-[#64748B]">
                  {generatedQuizInfo.subject} · {formatCollegeStd(generatedQuizInfo.classGrade)} · {generatedQuizInfo.questionCount} Questions
                </p>
              </div>

              <div className="text-center bg-white border border-[#CBD5E1] rounded-[8px] p-2 min-w-[90px] shadow-xs">
                <span className="text-[10px] font-bold text-[#64748B] uppercase block">Test Code</span>
                <span className="text-xl font-black font-mono text-[#1D4ED8]">{generatedQuizInfo.paperId}</span>
              </div>
            </div>
          </div>

          {/* Student Link Share Box */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#0F172A]">
              Direct Student Quiz Link (Send to your class):
            </label>
            <div className="flex items-center gap-2">
              <input
                readOnly
                value={generatedQuizInfo.url}
                className="flex-1 h-9 rounded-[6px] border border-[#CBD5E1] bg-white px-3 text-xs text-[#0F172A] font-mono shadow-xs focus:outline-none"
              />
              <Button
                size="sm"
                variant="primary"
                icon={copiedModalLink ? Check : Copy}
                onClick={() => {
                  navigator.clipboard.writeText(generatedQuizInfo.url);
                  setCopiedModalLink(true);
                  showToast("Student quiz link copied to clipboard!", "success");
                  setTimeout(() => setCopiedModalLink(false), 2000);
                }}
              >
                {copiedModalLink ? "Copied!" : "Copy Link"}
              </Button>
              <Button
                size="sm"
                variant="secondary"
                icon={ExternalLink}
                onClick={() => window.open(generatedQuizInfo.url, "_blank")}
              >
                Preview Quiz
              </Button>
            </div>
            <p className="text-[11px] text-[#64748B]">
              Students can immediately open this link on their phones or laptops to take the timed interactive test.
            </p>
          </div>

          {/* Features Comparison Pills */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <div className="p-3 rounded-[8px] border border-[#E2E8F0] bg-[#F8FAFC] space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8]">
                <Radio size={14} />
                <span>1. Online Interactive Test</span>
              </div>
              <p className="text-[11px] text-[#475569] leading-relaxed">
                Countdown timer, auto-graded multiple choice questions, and instant student feedback.
              </p>
            </div>

            <div className="p-3 rounded-[8px] border border-[#E2E8F0] bg-[#F8FAFC] space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#15803D]">
                <Users size={14} />
                <span>2. Teacher Live Gradebook</span>
              </div>
              <p className="text-[11px] text-[#475569] leading-relaxed">
                Watch student scores stream in real-time with question-level breakdown and CSV export.
              </p>
            </div>
          </div>
        </div>
      </Modal>
    )}

    {/* Live Results / Conduct Test Modal */}
    <ConductTestModal
      isOpen={isConductModalOpen}
      onClose={() => setIsConductModalOpen(false)}
      defaultAssessmentId={generatedQuizInfo?.paperId}
      initialTab="submissions"
    />
  </PageContainer>
  );
}

export default GenerateAssessment;
