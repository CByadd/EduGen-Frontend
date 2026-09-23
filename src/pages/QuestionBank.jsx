import { useState, useMemo } from "react";
import {
  Search,
  Plus,
  Layers,
  Sparkles,
  BookOpen,
  Radio,
  FileText,
  CheckSquare,
  Square,
  Award,
  ChevronRight,
  Filter,
  Loader2,
  Check,
  Send,
  Zap,
  Link,
  Copy,
  ExternalLink,
  QrCode,
  Globe,
  Eye
} from "lucide-react";
import PageContainer from "../components/Layouts/PageContainer";
import QuestionCard from "../components/edugen/QuestionCard";
import Button from "../components/UI/Button";
import Input from "../components/UI/Input";
import Select from "../components/UI/Select";
import Modal from "../components/UI/Modal";
import FormField from "../components/UI/FormField";
import Badge from "../components/UI/Badge";
import ConductTestModal from "../components/edugen/ConductTestModal";
import { useEduGen, formatCollegeStd } from "../Data/MockData";

function QuestionBank() {
  const {
    materials,
    questionBank,
    addQuestionToBank,
    addQuestionsToPaper,
    createStudentTestFromSelectedQuestions,
    generateFromUploadedMaterial,
    navigateTo,
    showToast,
    availableSubjects,
    availableClasses,
    availableTopics,
  } = useEduGen();

  // Filters & State
  const [selectedMaterialFilter, setSelectedMaterialFilter] = useState("all");
  const [marksCategory, setMarksCategory] = useState("all"); // 'all' | 'mcq' | '2m' | '16m' | 'other'
  const [searchQuery, setSearchQuery] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [classFilter, setClassFilter] = useState("all");
  const [difficultyFilter, setDifficultyFilter] = useState("all");
  const [topicFilter, setTopicFilter] = useState("all");

  const [selectedIds, setSelectedIds] = useState([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [isConductModalOpen, setIsConductModalOpen] = useState(false);
  const [conductAssessmentId, setConductAssessmentId] = useState("");

  // Share Question Bank state
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [shareScope, setShareScope] = useState("selected"); // 'selected' | 'material'
  const [shareLinkData, setShareLinkData] = useState(null);
  const [isGeneratingShareLink, setIsGeneratingShareLink] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [forwardedDomain, setForwardedDomain] = useState("");

  // AI Generator state
  const [genMaterialId, setGenMaterialId] = useState(materials[0]?.id || "");
  const [genCategory, setGenCategory] = useState("2m"); // 'mcq' | '2m' | '16m' | 'autonomous_set'
  const [genCount, setGenCount] = useState(6);
  const [genPrompt, setGenPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  // Custom question modal state
  const [newQuestion, setNewQuestion] = useState({
    questionText: "",
    questionType: "Short Answer",
    difficulty: "Medium",
    marks: 2,
    subject: availableSubjects[0] || "Computer Science",
    classGrade: "II/IV/B",
    topic: availableTopics[0] || "Theory of Computation",
    correctAnswer: "",
    explanation: "",
    options: [
      { id: "A", text: "" },
      { id: "B", text: "" },
      { id: "C", text: "" },
      { id: "D", text: "" },
    ],
  });

  // Material-based filtering helper
  const materialQuestionsCount = useMemo(() => {
    const map = new Map();
    questionBank.forEach((q) => {
      const matId = q.materialId ? String(q.materialId) : "unlinked";
      map.set(matId, (map.get(matId) || 0) + 1);
    });
    return map;
  }, [questionBank]);

  // Marks classification helpers
  const isMCQ = (q) =>
    q.questionType === "MCQ" || (Array.isArray(q.options) && q.options.length > 0) || Number(q.marks) === 1;

  const is2M = (q) =>
    Number(q.marks) === 2 ||
    /short/i.test(q.questionType) ||
    /define|state|what is/i.test(q.questionText || "");

  const is16M = (q) =>
    Number(q.marks) >= 16 ||
    /16\s*m|descriptive|long/i.test(q.questionType || "") ||
    /\(i\)|\(ii\)|two 8 mark/i.test(q.questionText || "");

  // Base list filtered by selected material
  const questionsByMaterial = useMemo(() => {
    if (selectedMaterialFilter === "all") return questionBank;
    return questionBank.filter(
      (q) => String(q.materialId) === String(selectedMaterialFilter)
    );
  }, [questionBank, selectedMaterialFilter]);

  // Counts for Category Tabs
  const counts = useMemo(() => {
    let mcq = 0;
    let twoM = 0;
    let sixteenM = 0;
    let other = 0;

    questionsByMaterial.forEach((q) => {
      if (is16M(q)) sixteenM++;
      else if (is2M(q)) twoM++;
      else if (isMCQ(q)) mcq++;
      else other++;
    });

    return {
      all: questionsByMaterial.length,
      mcq,
      twoM,
      sixteenM,
      other,
    };
  }, [questionsByMaterial]);

  // Filtered Questions with All Criteria
  const filteredQuestions = useMemo(() => {
    return questionsByMaterial.filter((q) => {
      // 1. Marks / Type Category Filter
      if (marksCategory === "mcq" && !isMCQ(q)) return false;
      if (marksCategory === "2m" && !is2M(q)) return false;
      if (marksCategory === "16m" && !is16M(q)) return false;
      if (marksCategory === "other" && (isMCQ(q) || is2M(q) || is16M(q))) return false;

      // 2. Search Query
      const qText = (q.questionText || "").toLowerCase();
      const qTopic = (q.topic || "").toLowerCase();
      const qSearch = searchQuery.toLowerCase();
      const matchesSearch = !searchQuery || qText.includes(qSearch) || qTopic.includes(qSearch);

      // 3. Dropdowns
      const matchesSubject = subjectFilter === "all" || q.subject === subjectFilter;
      const matchesClass = classFilter === "all" || formatCollegeStd(q.classGrade) === formatCollegeStd(classFilter);
      const matchesDiff = difficultyFilter === "all" || q.difficulty === difficultyFilter;
      const matchesTopic = topicFilter === "all" || q.topic === topicFilter;

      return matchesSearch && matchesSubject && matchesClass && matchesDiff && matchesTopic;
    });
  }, [
    questionsByMaterial,
    marksCategory,
    searchQuery,
    subjectFilter,
    classFilter,
    difficultyFilter,
    topicFilter,
  ]);

  const handleToggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedIds.length === filteredQuestions.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredQuestions.map((q) => q.id));
    }
  };

  const handleAddSelectedToPaper = () => {
    if (selectedIds.length === 0) {
      showToast("Please select at least one question first", "warning");
      return;
    }
    if (addQuestionsToPaper(selectedIds)) navigateTo("paper-builder");
  };

  // Launch Student Test with ONLY the selected questions
  const handlePublishStudentTest = async () => {
    if (selectedIds.length === 0) {
      showToast("Please select questions to include in the student test", "warning");
      return;
    }

    const firstQ = questionBank.find((q) => String(q.id) === String(selectedIds[0]));
    const subjectName = firstQ?.subject || "Subject";
    const testTitle = `${subjectName} Assessment (${selectedIds.length} Questions)`;

    showToast("Preparing live student test with ONLY selected questions...", "info");
    const result = await createStudentTestFromSelectedQuestions(selectedIds, testTitle);

    if (result && result.paperId) {
      setConductAssessmentId(String(result.assessment.id || result.paperId));
      setIsConductModalOpen(true);
    }
  };

  // Open Share Question Bank Modal
  const handleOpenShareModal = async (scopeOverride) => {
    const scope = scopeOverride || (selectedIds.length > 0 ? "selected" : "material");
    setShareScope(scope);

    const targetIds =
      scope === "selected" && selectedIds.length > 0
        ? selectedIds
        : questionsByMaterial.map((q) => q.id);

    if (targetIds.length === 0) {
      showToast("No questions available to share in this view", "warning");
      return;
    }

    setIsGeneratingShareLink(true);
    setIsShareModalOpen(true);

    try {
      const firstQ = questionBank.find((q) => String(q.id) === String(targetIds[0]));
      const subjectName = firstQ?.subject || "Subject";
      const title = `${subjectName} Question Bank (${targetIds.length} Questions)`;

      const result = await createStudentTestFromSelectedQuestions(targetIds, title);
      if (result) {
        setShareLinkData({
          paperId: result.paperId,
          paperCode: result.paperCode,
          bankLink: result.bankLink,
          studentLink: result.studentLink,
          questionCount: targetIds.length,
          questions: targetIds
            .map((id) => questionBank.find((q) => String(q.id) === String(id)))
            .filter(Boolean),
        });
      }
    } catch (err) {
      console.error("Error creating student share link:", err);
      showToast("Failed to generate student link", "error");
    } finally {
      setIsGeneratingShareLink(false);
    }
  };

  const handleCopyShareLink = () => {
    if (!shareLinkData) return;
    const origin = forwardedDomain.trim()
      ? forwardedDomain.replace(/\/$/, "")
      : window.location.origin;
    const fullUrl = `${origin}/student?qb=${shareLinkData.paperCode}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedLink(true);
    showToast("Student Question Bank link copied to clipboard!", "success");
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyShareCode = () => {
    if (!shareLinkData) return;
    const accessCode = `QB-${shareLinkData.paperCode}`;
    navigator.clipboard.writeText(accessCode);
    setCopiedCode(true);
    showToast(`Access code ${accessCode} copied!`, "success");
    setTimeout(() => setCopiedCode(false), 2000);
  };

  // AI Question Generation inside Question Bank
  const handleGenerateQuestions = async () => {
    const targetMat = materials.find((m) => String(m.id) === String(genMaterialId)) || materials[0];
    if (!targetMat) {
      showToast("Please select a study material first", "warning");
      return;
    }

    setIsGenerating(true);
    let promptText = genPrompt.trim();

    if (genCategory === "2m") {
      promptText = `Generate exactly ${genCount || 6} concise 2-mark short answer/conceptual questions testing definitions, core formulas, and principles with model answers. ${promptText}`;
    } else if (genCategory === "16m") {
      promptText = `Generate exactly ${genCount || 3} comprehensive 16-mark engineering exam questions. Format each 16-mark question split into two 8-mark sub-parts: (i) [8 Marks] and (ii) [8 Marks] with comprehensive step-by-step model answers and marking rubrics. ${promptText}`;
    } else if (genCategory === "autonomous_set") {
      promptText = `Create an Autonomous College Pattern test: PART-A consists of 6 questions of 2 marks each (12 marks). PART-B consists of 3 questions of 16 marks each (48 marks, each split into two 8-mark sub-parts (i) and (ii)). Total 60 marks with Bloom's level and Course Outcomes. ${promptText}`;
    } else if (genCategory === "mcq") {
      promptText = `Generate ${genCount || 5} multiple choice questions (1 mark each) with 4 options and clear explanations. ${promptText}`;
    }

    try {
      const generated = await generateFromUploadedMaterial({
        materialId: targetMat.id,
        type: genCategory === "mcq" ? "mcq" : "questions",
        count: genCount,
        prompt: promptText,
      });

      if (generated) {
        setIsGenerateModalOpen(false);
        setGenPrompt("");
        showToast("New questions generated and added to Question Bank!", "success");

        // Automatically switch filter to the target material and category
        setSelectedMaterialFilter(String(targetMat.id));
        if (genCategory === "2m") setMarksCategory("2m");
        else if (genCategory === "16m") setMarksCategory("16m");
        else if (genCategory === "mcq") setMarksCategory("mcq");

        // Select the newly generated questions if available
        if (generated.questions && Array.isArray(generated.questions)) {
          const newIds = generated.questions.map((q) => q.id);
          setSelectedIds(newIds);
        }
      }
    } catch (err) {
      console.error("AI question generation error:", err);
      showToast(`Generation failed: ${err.message}`, "error");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveNewQuestion = (e) => {
    e.preventDefault();
    const saved = addQuestionToBank({
      ...newQuestion,
      id: `q-${Date.now()}`,
      marks: Number(newQuestion.marks),
      classGrade: formatCollegeStd(newQuestion.classGrade),
      topic: newQuestion.topic,
      explanation: newQuestion.explanation,
    });
    if (!saved) return;
    setIsAddModalOpen(false);
    setNewQuestion({
      questionText: "",
      questionType: "Short Answer",
      difficulty: "Medium",
      marks: 2,
      subject: "Computer Science",
      classGrade: "II/IV/B",
      topic: "Theory of Computation",
      correctAnswer: "",
      explanation: "",
      options: [
        { id: "A", text: "" },
        { id: "B", text: "" },
        { id: "C", text: "" },
        { id: "D", text: "" },
      ],
    });
  };

  return (
    <PageContainer>
      <div className="space-y-4">
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[#0F172A] flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#1D4ED8]" />
              Question Bank
            </h1>
            <p className="text-xs text-[#64748B]">
              Browse syllabus materials, filter by marks (MCQs, 2M, 16M), and publish tests for students.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              icon={Plus}
              onClick={() => setIsAddModalOpen(true)}
            >
              Add Custom Question
            </Button>

            <Button
              variant="secondary"
              size="sm"
              icon={Sparkles}
              onClick={() => setIsGenerateModalOpen(true)}
              className="text-[#1D4ED8] border-blue-200 bg-blue-50/50 hover:bg-blue-100"
            >
              AI Question Generator
            </Button>

            <Button
              variant="primary"
              size="sm"
              icon={Link}
              onClick={() => handleOpenShareModal()}
              className="bg-[#15803D] hover:bg-[#166534] text-white border-none shadow-[0_2px_8px_rgba(21,128,61,0.25)]"
            >
              Generate Student Link {selectedIds.length > 0 ? `(${selectedIds.length} Selected)` : ""}
            </Button>

            <Button
              variant="primary"
              size="sm"
              icon={Radio}
              onClick={handlePublishStudentTest}
              disabled={selectedIds.length === 0}
              className="shadow-[0_2px_8px_rgba(29,78,216,0.25)]"
            >
              Publish Student Test ({selectedIds.length})
            </Button>
          </div>
        </div>

        {/* 1. AVAILABLE STUDY MATERIALS CAROUSEL / SELECTOR */}
        <div className="rounded-[10px] border border-[#E2E8F0] bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.02)] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#0F172A] flex items-center gap-1.5 uppercase tracking-wide text-[11px]">
              <FileText size={13} className="text-[#1D4ED8]" />
              Available Study Materials ({materials.length}):
            </span>
            <span className="text-[11px] text-[#64748B]">
              Select a material to view its questions or generate new ones
            </span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
            {/* All Materials Chip */}
            <button
              type="button"
              onClick={() => setSelectedMaterialFilter("all")}
              className={`shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-[8px] border text-xs transition-all cursor-pointer ${
                selectedMaterialFilter === "all"
                  ? "bg-[#1D4ED8] text-white border-[#1D4ED8] shadow-sm font-semibold"
                  : "bg-[#F8FAFC] text-[#334155] border-[#E2E8F0] hover:bg-[#F1F5F9]"
              }`}
            >
              <span>All Materials</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  selectedMaterialFilter === "all"
                    ? "bg-white/20 text-white"
                    : "bg-[#E2E8F0] text-[#475569]"
                }`}
              >
                {questionBank.length}
              </span>
            </button>

            {/* Individual Material Chips */}
            {materials.map((mat) => {
              const qCount = materialQuestionsCount.get(String(mat.id)) || 0;
              const isSelected = String(selectedMaterialFilter) === String(mat.id);

              return (
                <button
                  key={mat.id}
                  type="button"
                  onClick={() => setSelectedMaterialFilter(String(mat.id))}
                  className={`shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-[8px] border text-xs transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[#1D4ED8] text-white border-[#1D4ED8] shadow-sm font-semibold"
                      : "bg-[#F8FAFC] text-[#334155] border-[#E2E8F0] hover:bg-[#EFF6FF] hover:border-[#BFDBFE]"
                  }`}
                >
                  <FileText size={13} className={isSelected ? "text-white" : "text-[#1D4ED8]"} />
                  <span className="font-medium max-w-[180px] truncate">{mat.title}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                      isSelected ? "bg-white/20 text-white" : "bg-[#E2E8F0] text-[#64748B]"
                    }`}
                  >
                    {qCount}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. DYNAMIC QUESTION CATEGORY / MARKS SEGMENTED TABS (MCQ, 2M, 16M) */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-2">
          <div className="flex items-center gap-1.5 bg-[#F1F5F9] p-1 rounded-[8px] text-xs font-semibold">
            <button
              onClick={() => setMarksCategory("all")}
              className={`px-3 py-1.5 rounded-[6px] transition-all cursor-pointer flex items-center gap-1.5 ${
                marksCategory === "all"
                  ? "bg-white text-[#1D4ED8] shadow-sm font-bold"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              <span>All Questions</span>
              <span className="text-[10px] bg-gray-200 text-gray-700 rounded-full px-1.5 py-0.2">
                {counts.all}
              </span>
            </button>

            <button
              onClick={() => setMarksCategory("mcq")}
              className={`px-3 py-1.5 rounded-[6px] transition-all cursor-pointer flex items-center gap-1.5 ${
                marksCategory === "mcq"
                  ? "bg-white text-[#1D4ED8] shadow-sm font-bold"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              <span>MCQs (1 Mark)</span>
              <span className="text-[10px] bg-blue-100 text-blue-800 rounded-full px-1.5 py-0.2">
                {counts.mcq}
              </span>
            </button>

            <button
              onClick={() => setMarksCategory("2m")}
              className={`px-3 py-1.5 rounded-[6px] transition-all cursor-pointer flex items-center gap-1.5 ${
                marksCategory === "2m"
                  ? "bg-white text-[#1D4ED8] shadow-sm font-bold"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              <Award size={12} className="text-amber-600" />
              <span>2 Marks (Part A)</span>
              <span className="text-[10px] bg-amber-100 text-amber-800 rounded-full px-1.5 py-0.2">
                {counts.twoM}
              </span>
            </button>

            <button
              onClick={() => setMarksCategory("16m")}
              className={`px-3 py-1.5 rounded-[6px] transition-all cursor-pointer flex items-center gap-1.5 ${
                marksCategory === "16m"
                  ? "bg-white text-[#1D4ED8] shadow-sm font-bold"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              <Zap size={12} className="text-purple-600" />
              <span>16 Marks (Part B / 8M+8M)</span>
              <span className="text-[10px] bg-purple-100 text-purple-800 rounded-full px-1.5 py-0.2">
                {counts.sixteenM}
              </span>
            </button>

            {counts.other > 0 && (
              <button
                onClick={() => setMarksCategory("other")}
                className={`px-3 py-1.5 rounded-[6px] transition-all cursor-pointer flex items-center gap-1.5 ${
                  marksCategory === "other"
                    ? "bg-white text-[#1D4ED8] shadow-sm font-bold"
                    : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                <span>Other Marks</span>
                <span className="text-[10px] bg-gray-200 text-gray-700 rounded-full px-1.5 py-0.2">
                  {counts.other}
                </span>
              </button>
            )}
          </div>

          {/* Quick Action when items selected */}
          {selectedIds.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#1D4ED8]">
                {selectedIds.length} Selected
              </span>
              <Button
                variant="secondary"
                size="xs"
                icon={Link}
                onClick={() => handleOpenShareModal("selected")}
                className="text-emerald-700 bg-emerald-50 border-emerald-300 hover:bg-emerald-100 font-semibold"
              >
                Share Student Link ({selectedIds.length})
              </Button>
              <Button
                variant="primary"
                size="xs"
                icon={Radio}
                onClick={handlePublishStudentTest}
              >
                Test Selected ({selectedIds.length})
              </Button>
              <Button
                variant="secondary"
                size="xs"
                icon={Layers}
                onClick={handleAddSelectedToPaper}
              >
                Add to Paper
              </Button>
            </div>
          )}
        </div>

        {/* 3. SEARCH AND DETAILED FILTER BAR */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 rounded-[8px] border border-[#E2E8F0] bg-white p-2.5 shadow-[0_1px_2px_rgba(15,23,42,0.02)]">
          <Input
            placeholder="Search questions or keywords..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            icon={Search}
          />

          <Select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            options={[
              { value: "all", label: "All Subjects" },
              ...(availableSubjects || []).map((s) => ({ value: s, label: s })),
            ]}
          />

          <Select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            options={[
              { value: "all", label: "All Classes / Years" },
              ...(availableClasses || []).map((c) => ({
                value: c,
                label: formatCollegeStd(c),
              })),
            ]}
          />

          <Select
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
            options={[
              { value: "all", label: "All Topics" },
              ...[...new Set(questionBank.map((q) => q.topic).filter(Boolean))].map((topic) => ({
                value: topic,
                label: topic,
              })),
            ]}
          />

          <Select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            options={[
              { value: "all", label: "All Difficulties" },
              { value: "Easy", label: "Easy" },
              { value: "Medium", label: "Medium" },
              { value: "Hard", label: "Hard" },
            ]}
          />
        </div>

        {/* 4. SELECTION BAR */}
        <div className="flex items-center justify-between px-1 text-xs text-[#64748B]">
          <label className="flex items-center gap-2 cursor-pointer font-semibold text-[#0F172A]">
            <input
              type="checkbox"
              checked={
                filteredQuestions.length > 0 &&
                selectedIds.length === filteredQuestions.length
              }
              onChange={handleSelectAll}
              className="h-4 w-4 rounded border-[#CBD5E1] text-[#1D4ED8] focus:ring-[#EFF6FF] cursor-pointer"
            />
            <span>Select All ({filteredQuestions.length})</span>
          </label>

          <div className="flex items-center gap-3">
            <span>{selectedIds.length} questions selected</span>
            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="text-[11px] text-red-600 hover:underline cursor-pointer"
              >
                Clear Selection
              </button>
            )}
          </div>
        </div>

        {/* 5. QUESTION CARDS LIST */}
        {filteredQuestions.length === 0 ? (
          <div className="rounded-[8px] border border-dashed border-[#CBD5E1] bg-white p-8 text-center space-y-2">
            <p className="text-xs font-semibold text-[#0F172A]">
              No questions found for the selected category or filters.
            </p>
            <p className="text-[11px] text-[#64748B]">
              Click "AI Question Generator" to generate questions for this material.
            </p>
            <Button
              size="sm"
              variant="secondary"
              icon={Sparkles}
              onClick={() => setIsGenerateModalOpen(true)}
              className="mt-2"
            >
              Generate Questions with AI
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredQuestions.map((q, idx) => {
              const isSelected = selectedIds.includes(q.id);
              const isLong16 = Number(q.marks) >= 16;
              const isTwo = Number(q.marks) === 2;

              return (
                <div
                  key={q.id}
                  className={`transition-all rounded-[8px] ${
                    isSelected ? "ring-2 ring-[#1D4ED8]" : ""
                  }`}
                >
                  <QuestionCard
                    question={{
                      ...q,
                      classGrade: formatCollegeStd(q.classGrade),
                    }}
                    index={idx}
                    selectable
                    selected={isSelected}
                    onToggleSelect={handleToggleSelect}
                    onEdit={(id, updated) => addQuestionToBank({ ...q, ...updated, id })}
                    onAddToPaper={() => {
                      if (!selectedIds.includes(q.id)) {
                        setSelectedIds([...selectedIds, q.id]);
                      }
                      showToast("Question selected for assessment", "success");
                    }}
                  />
                </div>
              );
            })}
          </div>
        )}

        {/* MODAL 1: AI Question Generator for Material */}
        <Modal
          isOpen={isGenerateModalOpen}
          onClose={() => setIsGenerateModalOpen(false)}
          title="AI Question Generator (MCQs, 2M, 16M)"
          maxWidth="max-w-lg"
          footer={
            <>
              <Button size="sm" variant="ghost" onClick={() => setIsGenerateModalOpen(false)}>
                Cancel
              </Button>
              <Button
                size="sm"
                variant="primary"
                icon={Sparkles}
                onClick={handleGenerateQuestions}
                disabled={isGenerating || materials.length === 0}
              >
                {isGenerating ? "Generating..." : "Generate Questions"}
              </Button>
            </>
          }
        >
          <div className="space-y-3.5 text-xs">
            {isGenerating && (
              <div className="rounded-[8px] bg-[#EFF6FF] border border-[#BFDBFE] p-3 space-y-2">
                <div className="flex items-center gap-2 font-semibold text-[#1D4ED8]">
                  <Loader2 size={16} className="animate-spin text-[#1D4ED8]" />
                  <span>Generating curriculum-aligned questions with AI...</span>
                </div>
                <div className="h-1 rounded-full blue-gradient-bar w-full overflow-hidden" />
              </div>
            )}

            {/* Target Material */}
            <div className="space-y-1">
              <label className="font-semibold text-[#334155]">Target Material</label>
              <Select
                value={genMaterialId}
                onChange={(e) => setGenMaterialId(e.target.value)}
                options={materials.map((m) => ({
                  value: m.id,
                  label: `${m.title} (${m.subject || "General"})`,
                }))}
              />
            </div>

            {/* Question Format */}
            <div className="space-y-1">
              <label className="font-semibold text-[#334155]">Question Category & Format</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setGenCategory("2m");
                    setGenCount(6);
                  }}
                  className={`p-2.5 rounded-[6px] border text-left cursor-pointer transition-all ${
                    genCategory === "2m"
                      ? "border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8] font-bold"
                      : "border-gray-200 hover:bg-gray-50 text-gray-700"
                  }`}
                >
                  <p className="font-bold text-xs">2 Marks Questions</p>
                  <p className="text-[10px] text-gray-500 font-normal">
                    Part A: 6 short conceptual / definition questions
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setGenCategory("16m");
                    setGenCount(3);
                  }}
                  className={`p-2.5 rounded-[6px] border text-left cursor-pointer transition-all ${
                    genCategory === "16m"
                      ? "border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8] font-bold"
                      : "border-gray-200 hover:bg-gray-50 text-gray-700"
                  }`}
                >
                  <p className="font-bold text-xs">16 Marks Questions</p>
                  <p className="text-[10px] text-gray-500 font-normal">
                    Part B: 3 long questions with (i) & (ii) 8M parts
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setGenCategory("autonomous_set");
                    setGenCount(9);
                  }}
                  className={`p-2.5 rounded-[6px] border text-left cursor-pointer transition-all ${
                    genCategory === "autonomous_set"
                      ? "border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8] font-bold"
                      : "border-gray-200 hover:bg-gray-50 text-gray-700"
                  }`}
                >
                  <p className="font-bold text-xs">Autonomous Exam Set</p>
                  <p className="text-[10px] text-gray-500 font-normal">
                    6 × 2M + 3 × 16M (60 Marks Total)
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setGenCategory("mcq");
                    setGenCount(5);
                  }}
                  className={`p-2.5 rounded-[6px] border text-left cursor-pointer transition-all ${
                    genCategory === "mcq"
                      ? "border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8] font-bold"
                      : "border-gray-200 hover:bg-gray-50 text-gray-700"
                  }`}
                >
                  <p className="font-bold text-xs">Multiple Choice (MCQ)</p>
                  <p className="text-[10px] text-gray-500 font-normal">
                    1 Mark each with 4 options
                  </p>
                </button>
              </div>
            </div>

            {/* Question Count */}
            {genCategory !== "autonomous_set" && (
              <div className="space-y-1">
                <label className="font-semibold text-[#334155]">Number of Questions</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={genCount}
                  onChange={(e) => setGenCount(Number(e.target.value))}
                  className="w-full h-8.5 rounded border border-gray-300 px-2.5 text-xs text-gray-900 focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>
            )}

            {/* Custom Guidelines Prompt */}
            <div className="space-y-1">
              <label className="font-semibold text-[#334155]">
                Custom Topic Focus or Guidelines (Optional)
              </label>
              <textarea
                rows={2}
                value={genPrompt}
                onChange={(e) => setGenPrompt(e.target.value)}
                placeholder="e.g. Focus on Chomsky Normal Form, PDA transition rules, and pumping lemma..."
                className="w-full rounded border border-gray-300 p-2 text-xs text-gray-900 focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>
          </div>
        </Modal>

        {/* MODAL 2: Add Custom Question */}
        <Modal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title="Add Custom Question to Bank"
          footer={
            <>
              <Button size="sm" variant="ghost" onClick={() => setIsAddModalOpen(false)}>
                Cancel
              </Button>
              <Button size="sm" variant="primary" type="submit" form="add-question-form">
                Save Question
              </Button>
            </>
          }
        >
          <form id="add-question-form" onSubmit={handleSaveNewQuestion} className="space-y-3 text-xs">
            <FormField
              id="newQText"
              label="Question Statement"
              placeholder="e.g. Define deterministic pushdown automata or (i) ... (ii) ..."
              value={newQuestion.questionText}
              onChange={(e) =>
                setNewQuestion({ ...newQuestion, questionText: e.target.value })
              }
              multiline
              rows={3}
              required
            />

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="font-semibold text-[#334155]">Question Type</label>
                <Select
                  value={newQuestion.questionType}
                  onChange={(e) => {
                    const t = e.target.value;
                    let m = 2;
                    if (t === "MCQ") m = 1;
                    else if (t === "Descriptive") m = 16;
                    setNewQuestion({ ...newQuestion, questionType: t, marks: m });
                  }}
                  options={["Short Answer", "Descriptive", "MCQ", "True / False"]}
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-[#334155]">Marks</label>
                <input
                  type="number"
                  value={newQuestion.marks}
                  onChange={(e) =>
                    setNewQuestion({ ...newQuestion, marks: Number(e.target.value) })
                  }
                  className="w-full h-8.5 rounded border border-gray-300 px-2 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="font-semibold text-[#334155]">Subject</label>
                <input
                  type="text"
                  value={newQuestion.subject}
                  onChange={(e) =>
                    setNewQuestion({ ...newQuestion, subject: e.target.value })
                  }
                  className="w-full h-8.5 rounded border border-gray-300 px-2 text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-[#334155]">Year / Sem / Sec</label>
                <input
                  type="text"
                  value={newQuestion.classGrade}
                  onChange={(e) =>
                    setNewQuestion({ ...newQuestion, classGrade: e.target.value })
                  }
                  placeholder="e.g. II/IV/B"
                  className="w-full h-8.5 rounded border border-gray-300 px-2 text-xs"
                />
              </div>
            </div>

            <FormField
              id="newQExplanation"
              label="Model Answer / Solution / Key"
              placeholder="Enter model answer or grading rubric..."
              value={newQuestion.explanation}
              onChange={(e) =>
                setNewQuestion({ ...newQuestion, explanation: e.target.value })
              }
              multiline
              rows={2}
            />
          </form>
        </Modal>

        {/* MODAL 3: Live Conduct Test Modal with ONLY selected questions */}
        <ConductTestModal
          isOpen={isConductModalOpen}
          onClose={() => setIsConductModalOpen(false)}
          defaultAssessmentId={conductAssessmentId}
        />

        {/* MODAL 4: Share Student Question Bank Link */}
        <Modal
          isOpen={isShareModalOpen}
          onClose={() => setIsShareModalOpen(false)}
          title="Share Question Bank (Student Access Link)"
          maxWidth="max-w-2xl"
          footer={
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-2 text-xs text-[#64748B]">
                <Globe size={13} className="text-[#16A34A]" />
                <span>Instant Student Access · No Teacher Account Needed for Students</span>
              </div>
              <Button size="sm" variant="secondary" onClick={() => setIsShareModalOpen(false)}>
                Done
              </Button>
            </div>
          }
        >
          <div className="space-y-4 text-xs">
            {/* Scope Selection */}
            <div className="rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0] p-3 space-y-2">
              <span className="font-bold text-[#0F172A] block">
                Choose Questions to Include in Student Link:
              </span>
              <div className="flex flex-col sm:flex-row gap-2">
                <label
                  onClick={() => handleOpenShareModal("selected")}
                  className={`flex-1 flex items-center gap-2.5 p-2.5 rounded-[6px] border cursor-pointer transition-all ${
                    shareScope === "selected"
                      ? "bg-white border-[#1D4ED8] ring-1 ring-[#1D4ED8]/20 text-[#0F172A]"
                      : "bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B] hover:bg-white"
                  }`}
                >
                  <input
                    type="radio"
                    name="shareScope"
                    checked={shareScope === "selected"}
                    onChange={() => handleOpenShareModal("selected")}
                    className="text-[#1D4ED8]"
                  />
                  <div>
                    <div className="font-semibold text-xs text-[#0F172A]">
                      Selected Questions Only
                    </div>
                    <div className="text-[11px] text-[#64748B]">
                      {selectedIds.length > 0
                        ? `${selectedIds.length} question(s) currently checked`
                        : "0 selected (select checkboxes first)"}
                    </div>
                  </div>
                </label>

                <label
                  onClick={() => handleOpenShareModal("material")}
                  className={`flex-1 flex items-center gap-2.5 p-2.5 rounded-[6px] border cursor-pointer transition-all ${
                    shareScope === "material"
                      ? "bg-white border-[#1D4ED8] ring-1 ring-[#1D4ED8]/20 text-[#0F172A]"
                      : "bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B] hover:bg-white"
                  }`}
                >
                  <input
                    type="radio"
                    name="shareScope"
                    checked={shareScope === "material"}
                    onChange={() => handleOpenShareModal("material")}
                    className="text-[#1D4ED8]"
                  />
                  <div>
                    <div className="font-semibold text-xs text-[#0F172A]">
                      Entire Material Question Bank
                    </div>
                    <div className="text-[11px] text-[#64748B]">
                      {questionsByMaterial.length} questions in current view
                    </div>
                  </div>
                </label>
              </div>
            </div>

            {isGeneratingShareLink ? (
              <div className="py-8 text-center space-y-2">
                <Loader2 className="w-6 h-6 text-[#1D4ED8] animate-spin mx-auto" />
                <p className="font-medium text-[#64748B]">Generating shareable student package...</p>
              </div>
            ) : shareLinkData ? (
              <>
                {/* Generated Link Input & Actions */}
                <div className="space-y-1.5">
                  <label className="font-bold text-[#0F172A] flex items-center justify-between">
                    <span>Direct Student Access Link:</span>
                    <span className="text-[11px] font-normal text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      Live & Accessible
                    </span>
                  </label>

                  {/* Network / Custom domain override */}
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[11px] text-[#64748B] shrink-0">Host / IP (Optional):</span>
                    <input
                      type="text"
                      value={forwardedDomain}
                      onChange={(e) => setForwardedDomain(e.target.value)}
                      placeholder="e.g. http://192.168.1.5:5173 or https://tunnel.app"
                      className="flex-1 h-7 border border-[#E2E8F0] rounded px-2 text-[11px] text-[#0F172A] bg-white placeholder-[#94A3B8]"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex-1 flex items-center bg-[#F8FAFC] border border-[#CBD5E1] rounded-[6px] px-3 py-2 overflow-hidden">
                      <span className="font-mono text-xs text-[#1E293B] truncate select-all">
                        {forwardedDomain.trim()
                          ? `${forwardedDomain.replace(/\/$/, "")}/student?qb=${shareLinkData.paperCode}`
                          : `${window.location.origin}/student?qb=${shareLinkData.paperCode}`}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={handleCopyShareLink}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-semibold cursor-pointer shadow-xs transition-colors shrink-0"
                    >
                      {copiedLink ? <Check size={14} /> : <Copy size={14} />}
                      <span>{copiedLink ? "Copied!" : "Copy Link"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const origin = forwardedDomain.trim()
                          ? forwardedDomain.replace(/\/$/, "")
                          : window.location.origin;
                        window.open(`${origin}/student?qb=${shareLinkData.paperCode}`, "_blank");
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#0F172A] text-xs font-semibold cursor-pointer shadow-xs transition-colors shrink-0"
                    >
                      <ExternalLink size={14} />
                      <span>Open Preview</span>
                    </button>
                  </div>
                </div>

                {/* Access Code & QR Code Row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  {/* Code Card */}
                  <div className="rounded-[8px] border border-[#E2E8F0] p-3 bg-white space-y-1.5 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] block">
                        Student Access Code
                      </span>
                      <div className="text-xl font-extrabold text-[#1D4ED8] font-mono tracking-wider pt-1">
                        QB-{shareLinkData.paperCode}
                      </div>
                      <p className="text-[11px] text-[#64748B] pt-0.5">
                        Students can also enter this code at <strong>/student</strong>
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleCopyShareCode}
                      className="inline-flex items-center justify-center gap-1 px-2.5 py-1 rounded bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#334155] text-xs font-medium cursor-pointer transition-colors w-full"
                    >
                      {copiedCode ? <Check size={12} /> : <Copy size={12} />}
                      <span>{copiedCode ? "Code Copied!" : "Copy Code"}</span>
                    </button>
                  </div>

                  {/* Summary of Questions Included */}
                  <div className="rounded-[8px] border border-[#E2E8F0] p-3 bg-white space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] block">
                      Questions Included
                    </span>
                    <div className="space-y-1 text-xs">
                      <div className="flex justify-between font-bold text-[#0F172A]">
                        <span>Total Questions:</span>
                        <span className="text-[#1D4ED8]">{shareLinkData.questionCount}</span>
                      </div>
                      <div className="flex justify-between text-[#475569]">
                        <span>• MCQs (1 Mark):</span>
                        <span className="font-semibold">
                          {shareLinkData.questions?.filter(q => q.questionType === "MCQ" || (q.options && q.options.length > 0) || Number(q.marks) === 1).length || 0}
                        </span>
                      </div>
                      <div className="flex justify-between text-[#475569]">
                        <span>• 2 Marks (Part A):</span>
                        <span className="font-semibold">
                          {shareLinkData.questions?.filter(q => Number(q.marks) === 2 || /short/i.test(q.questionType || "")).length || 0}
                        </span>
                      </div>
                      <div className="flex justify-between text-[#475569]">
                        <span>• 16 Marks (Part B):</span>
                        <span className="font-semibold">
                          {shareLinkData.questions?.filter(q => Number(q.marks) >= 16 || /16\s*m|descriptive|long/i.test(q.questionType || "") || /\(i\)|\(ii\)/i.test(q.questionText || "")).length || 0}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* QR Code Card */}
                  <div className="rounded-[8px] border border-[#E2E8F0] p-3 bg-white flex flex-col items-center justify-center text-center space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                      Scan to Open on Mobile
                    </span>
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=110x110&data=${encodeURIComponent(
                        forwardedDomain.trim()
                          ? `${forwardedDomain.replace(/\/$/, "")}/student?qb=${shareLinkData.paperCode}`
                          : `${window.location.origin}/student?qb=${shareLinkData.paperCode}`
                      )}`}
                      alt="Student QR Code"
                      className="w-22 h-22 rounded border border-[#E2E8F0]"
                    />
                    <span className="text-[10px] text-[#94A3B8]">Classroom projector ready</span>
                  </div>
                </div>

                {/* Info Note */}
                <div className="p-2.5 rounded-[6px] bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-start gap-2">
                  <Check size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    <strong>Isolated Student Access:</strong> Students who visit this link will strictly see only these <strong>{shareLinkData.questionCount} selected questions</strong>, with full interactive solutions, MCQs with instant feedback, and 16M comprehensive problems formatted with (i) and (ii) subparts.
                  </p>
                </div>
              </>
            ) : null}
          </div>
        </Modal>
      </div>
    </PageContainer>
  );
}

export default QuestionBank;
