import { useState, useEffect, useRef } from "react";
import {
  Layers,
  Sparkles,
  Plus,
  Shuffle,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  BookOpen,
  Loader2,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Award,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Play,
  Grid,
  FileText,
  Trash2,
  Check,
  Share2,
  Copy,
  ExternalLink,
  Radio,
  Users,
  AlertCircle,
  Link as LinkIcon,
  SlidersHorizontal,
  FileUp,
  Upload,
} from "lucide-react";
import PageContainer from "../components/Layouts/PageContainer";
import Button from "../components/UI/Button";
import Badge from "../components/UI/Badge";
import Select from "../components/UI/Select";
import Modal from "../components/UI/Modal";
import FormField from "../components/UI/FormField";
import { useEduGen } from "../Data/MockData";
import {
  createQuickCardsSession,
  controlQuickCardsSession
} from "../student/studentApi";

const STORAGE_KEY = "edugen_quickcard_decks_v2";

const getStoredDecks = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

const saveStoredDeck = (matId, cards, matTitle) => {
  try {
    const decks = getStoredDecks();
    decks[String(matId)] = {
      cards,
      materialTitle: matTitle || "Curriculum Document",
      lastUpdated: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(decks));
  } catch (e) {
    console.warn("Failed to save QuickCards deck to storage:", e);
  }
};

function QuickCards() {
  const {
    materials,
    selectedMaterialId,
    setSelectedMaterialId,
    generateFromUploadedMaterial,
    addMaterial,
    showToast,
    navigateTo,
    availableTopics,
  } = useEduGen();

  // Active Material ID
  const [activeMatId, setActiveMatId] = useState(() => {
    return selectedMaterialId || materials[0]?.id || "";
  });

  const activeMaterial =
    materials.find((m) => String(m.id) === String(activeMatId)) || materials[0];

  // Mode: "generate" (default, minimal) vs "deck" (study/test flashcard deck)
  const [generatorMode, setGeneratorMode] = useState("generate");

  // Direct file ingestion
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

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
      console.error("Direct upload error in QuickCards:", err);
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

  // Decks state
  const [cards, setCards] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);

  // View & Mode States
  const [mode, setMode] = useState("study"); // "study" | "test"
  const [viewStyle, setViewStyle] = useState("stage"); // "stage" | "grid"

  // Study Mode States
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Classroom Test Mode States
  const [testIndex, setTestIndex] = useState(0);
  const [isAnswerRevealed, setIsAnswerRevealed] = useState(false);
  const [testScores, setTestScores] = useState({}); // { [index]: boolean }
  const [testCompleted, setTestCompleted] = useState(false);

  // Live Student Session States
  const [liveSession, setLiveSession] = useState(null);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isStartingLive, setIsStartingLive] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  // Generation & Modals
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGenModalOpen, setIsGenModalOpen] = useState(false);
  const [genCount, setGenCount] = useState(8);
  const [genPrompt, setGenPrompt] = useState("");

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newCard, setNewCard] = useState({
    front: "",
    back: "",
    tag: availableTopics[0] || "Core Concept",
  });

  // Load cards whenever active material changes
  useEffect(() => {
    if (!activeMaterial) return;

    const decks = getStoredDecks();
    const saved = decks[String(activeMaterial.id)];

    if (saved && Array.isArray(saved.cards) && saved.cards.length > 0) {
      setCards(saved.cards);
      setLastUpdated(saved.lastUpdated);
    } else {
      setCards([]);
      setLastUpdated(null);
    }

    setCurrentIndex(0);
    setFlipped(false);
    setMode("study");
    setTestCompleted(false);
    setTestIndex(0);
    setIsAnswerRevealed(false);
    setTestScores({});
  }, [activeMatId, activeMaterial]);

  // Handle Material Selector change
  const handleMaterialChange = (newId) => {
    setActiveMatId(newId);
    setSelectedMaterialId(newId);
  };

  // Generate New Cards for the active material
  const handleGenerateNewDeck = async () => {
    if (!activeMaterial) {
      showToast("Please upload or select a material first", "warning");
      navigateTo("add-material");
      return;
    }

    setIsGenerating(true);
    try {
      const generated = await generateFromUploadedMaterial({
        materialId: activeMaterial.id,
        type: "quickcards",
        count: genCount,
        prompt: genPrompt,
      });

      if (generated && generated.length > 0) {
        setCards(generated);
        setLastUpdated(new Date().toISOString());
        saveStoredDeck(activeMaterial.id, generated, activeMaterial.title);
        setCurrentIndex(0);
        setFlipped(false);
        setMode("study");
        setTestCompleted(false);
        setIsGenModalOpen(false);
        setGenPrompt("");
        setGeneratorMode("deck");
        showToast(`Generated ${generated.length} fresh QuickCards for ${activeMaterial.title}!`, "success");
      }
    } catch (err) {
      console.error("QuickCards generation error:", err);
    } finally {
      setIsGenerating(false);
    }
  };

  // Navigation in Study Mode
  const handleNext = () => {
    setFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % cards.length);
  };

  const handlePrev = () => {
    setFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
  };

  const handleShuffle = () => {
    setFlipped(false);
    const shuffled = [...cards].sort(() => Math.random() - 0.5);
    setCards(shuffled);
    setCurrentIndex(0);
    if (activeMaterial) {
      saveStoredDeck(activeMaterial.id, shuffled, activeMaterial.title);
    }
    showToast("Cards shuffled!", "info");
  };

  // Add Manual Card
  const handleAddCard = (e) => {
    e.preventDefault();
    if (!newCard.front.trim() || !newCard.back.trim()) {
      showToast("Please enter both front and back content", "warning");
      return;
    }
    const created = {
      id: `c-${Date.now()}`,
      front: newCard.front.trim(),
      back: newCard.back.trim(),
      tag: newCard.tag.trim() || activeMaterial?.topic || "Core Concept",
    };
    const updated = [...cards, created];
    setCards(updated);
    if (activeMaterial) {
      saveStoredDeck(activeMaterial.id, updated, activeMaterial.title);
    }
    setIsAddModalOpen(false);
    setNewCard({ front: "", back: "", tag: availableTopics[0] || "Core Concept" });
    showToast("New QuickCard added to deck!", "success");
  };

  // Delete a single card
  const handleDeleteCard = (cardId) => {
    const updated = cards.filter((c) => c.id !== cardId);
    setCards(updated);
    if (activeMaterial) {
      saveStoredDeck(activeMaterial.id, updated, activeMaterial.title);
    }
    if (currentIndex >= updated.length) {
      setCurrentIndex(Math.max(0, updated.length - 1));
    }
    showToast("Card removed from deck", "info");
  };

  // Clear entire deck for this material
  const handleClearDeck = () => {
    if (window.confirm(`Clear all QuickCards for "${activeMaterial?.title}"? You can regenerate them anytime.`)) {
      setCards([]);
      if (activeMaterial) {
        saveStoredDeck(activeMaterial.id, [], activeMaterial.title);
      }
      showToast("Deck cleared", "info");
    }
  };

  // ----------------------------------------------------
  // Classroom Live Test Mode Controls
  // ----------------------------------------------------
  const handleStartTest = async (openShareModalDirectly = false) => {
    if (cards.length === 0) {
      showToast("Please generate or add cards before starting a test", "warning");
      return;
    }

    setIsStartingLive(true);
    try {
      const session = await createQuickCardsSession({
        materialId: activeMaterial?.id || "custom",
        materialTitle: activeMaterial?.title || "QuickCards Deck",
        subject: activeMaterial?.subject || activeMaterial?.topic || "Study Deck",
        cards: cards,
      });

      setLiveSession(session);
      setMode("test");
      setTestIndex(0);
      setIsAnswerRevealed(false);
      setTestScores({});
      setTestCompleted(false);

      if (openShareModalDirectly) {
        setIsShareModalOpen(true);
      }
      showToast(`Live Test started! Session: ${session.sessionCode}`, "success");
    } catch (err) {
      console.error("Live test creation error:", err);
      // Fallback to local test mode
      setMode("test");
      setTestIndex(0);
      setIsAnswerRevealed(false);
      setTestScores({});
      setTestCompleted(false);
      showToast("Classroom Test Mode started locally.", "info");
    } finally {
      setIsStartingLive(false);
    }
  };

  const handleOpenShareModal = async () => {
    if (cards.length === 0) {
      showToast("Please generate or add cards first", "warning");
      return;
    }
    if (!liveSession) {
      await handleStartTest(true);
    } else {
      setIsShareModalOpen(true);
    }
  };

  const handleRevealAnswer = async () => {
    setIsAnswerRevealed(true);
    if (liveSession?.sessionCode) {
      try {
        await controlQuickCardsSession(liveSession.sessionCode, {
          isAnswerRevealed: true,
        });
      } catch (err) {
        console.warn("Sync reveal error:", err);
      }
    }
  };

  const handleHideAnswer = async () => {
    setIsAnswerRevealed(false);
    if (liveSession?.sessionCode) {
      try {
        await controlQuickCardsSession(liveSession.sessionCode, {
          isAnswerRevealed: false,
        });
      } catch (err) {
        console.warn("Sync hide error:", err);
      }
    }
  };

  const handleNextQuestion = async () => {
    if (testIndex + 1 < cards.length) {
      const nextIdx = testIndex + 1;
      setTestIndex(nextIdx);
      setIsAnswerRevealed(false);
      if (liveSession?.sessionCode) {
        try {
          await controlQuickCardsSession(liveSession.sessionCode, {
            currentIndex: nextIdx,
            isAnswerRevealed: false,
          });
        } catch (err) {
          console.warn("Sync next question error:", err);
        }
      }
    } else {
      setTestCompleted(true);
      if (liveSession?.sessionCode) {
        try {
          await controlQuickCardsSession(liveSession.sessionCode, {
            status: "FINISHED",
          });
        } catch (err) {
          console.warn("Sync finish error:", err);
        }
      }
    }
  };

  const handlePrevQuestion = async () => {
    if (testIndex > 0) {
      const prevIdx = testIndex - 1;
      setTestIndex(prevIdx);
      setIsAnswerRevealed(false);
      if (liveSession?.sessionCode) {
        try {
          await controlQuickCardsSession(liveSession.sessionCode, {
            currentIndex: prevIdx,
            isAnswerRevealed: false,
          });
        } catch (err) {
          console.warn("Sync prev question error:", err);
        }
      }
    }
  };

  const handleRecordTestScore = async (isCorrect) => {
    const newScores = { ...testScores, [testIndex]: isCorrect };
    setTestScores(newScores);
    await handleNextQuestion();
  };

  const handleExitTest = async () => {
    if (liveSession?.sessionCode) {
      try {
        await controlQuickCardsSession(liveSession.sessionCode, {
          status: "FINISHED",
        });
      } catch (err) {
        console.warn("Sync finish error:", err);
      }
    }
    setMode("study");
    setIsAnswerRevealed(false);
    setTestCompleted(false);
    setLiveSession(null);
  };

  const handleRestartTest = async () => {
    setTestIndex(0);
    setIsAnswerRevealed(false);
    setTestScores({});
    setTestCompleted(false);
    if (liveSession?.sessionCode) {
      try {
        await controlQuickCardsSession(liveSession.sessionCode, {
          currentIndex: 0,
          isAnswerRevealed: false,
          status: "ACTIVE",
        });
      } catch (err) {
        console.warn("Sync restart error:", err);
      }
    }
  };

  const studentShareUrl = liveSession?.sessionCode
    ? `${window.location.origin}/student?session=${liveSession.sessionCode}`
    : "";

  const handleCopyLink = () => {
    if (!studentShareUrl) return;
    navigator.clipboard.writeText(studentShareUrl);
    setLinkCopied(true);
    showToast("Student link copied! Share it with your class.", "success");
    setTimeout(() => setLinkCopied(false), 2500);
  };


  // Computed test metrics
  const totalCorrect = Object.values(testScores).filter(Boolean).length;
  const totalAnswered = Object.keys(testScores).length;
  const currentCard = cards[currentIndex] || cards[0];
  const currentTestCard = cards[testIndex] || cards[0];

  return (
    <PageContainer>
      <div className="space-y-4 sm:space-y-5">
        {/* ======================================================== */}
        {/* TOP HEADER: GENERATE (DEFAULT) VS DECK & STUDY */}
        {/* ======================================================== */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3.5">
          <div>
            <h1 className="text-base sm:text-lg font-bold text-[#0F172A] tracking-tight flex items-center gap-2">
              <Layers className="text-[#1D4ED8]" size={20} />
              {generatorMode === "generate" ? "Generate QuickCards" : "QuickCards Deck & Study"}
            </h1>
            <p className="text-xs text-[#64748B]">
              {generatorMode === "generate"
                ? "AI will auto-generate rapid-revision flashcards strictly from your selected material using your prompt."
                : "Study saved flashcards, test recall with classroom test mode, or share student live sessions."}
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-auto">
            {generatorMode === "deck" && cards.length > 0 && mode === "study" && (
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  icon={Radio}
                  onClick={handleOpenShareModal}
                  disabled={isStartingLive}
                  className="font-semibold text-xs border-[#BFDBFE] text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] shadow-xs"
                >
                  Student Live Link
                </Button>
                <Button
                  size="sm"
                  variant="primary"
                  icon={Play}
                  disabled={isStartingLive}
                  onClick={() => handleStartTest(false)}
                  className="font-semibold text-xs bg-[#16A34A] hover:bg-[#15803D] text-white shadow-sm"
                >
                  {isStartingLive ? "Starting..." : "Start Test"}
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  icon={Plus}
                  onClick={() => setIsAddModalOpen(true)}
                >
                  Add Card
                </Button>
              </div>
            )}

            {generatorMode === "deck" && mode === "test" && (
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  icon={Share2}
                  onClick={() => setIsShareModalOpen(true)}
                  className="font-semibold text-xs border-[#BFDBFE] text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE]"
                >
                  Share Link ({liveSession?.sessionCode || "Live"})
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  icon={RotateCcw}
                  onClick={handleExitTest}
                >
                  Exit Test Mode
                </Button>
              </div>
            )}

            <div className="inline-flex p-1 rounded-[8px] bg-[#F1F5F9] border border-[#E2E8F0]">
              <button
                type="button"
                onClick={() => setGeneratorMode("generate")}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-[6px] transition-all cursor-pointer ${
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
                onClick={() => setGeneratorMode("deck")}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-[6px] transition-all cursor-pointer ${
                  generatorMode === "deck"
                    ? "bg-white text-[#1D4ED8] shadow-[0_1px_3px_rgba(15,23,42,0.08)] border border-[#E2E8F0]"
                    : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                <Layers size={14} className={generatorMode === "deck" ? "text-[#1D4ED8]" : "text-[#64748B]"} />
                <span>Deck & Study</span>
              </button>
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* CONDITIONAL WORKSPACE: GENERATE (AI ONLY) VS DECK & STUDY */}
        {/* ======================================================== */}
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
                          value={activeMatId}
                          onChange={(e) => handleMaterialChange(e.target.value)}
                          options={materials.map((m) => {
                            const decks = getStoredDecks();
                            const hasSaved = decks[String(m.id)]?.cards?.length || 0;
                            return {
                              value: m.id,
                              label: `${m.title} (${m.subject || "General"}${hasSaved ? ` · ${hasSaved} cards` : ""})`,
                            };
                          })}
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
                              {activeMaterial?.title}
                            </h4>
                            <p className="text-[10px] text-[#64748B] truncate">
                              {activeMaterial?.fileName} • {activeMaterial?.fileSize || "Processed"}
                            </p>
                          </div>
                        </div>
                        <Badge variant="success" size="xs">
                          ✓ Grounded
                        </Badge>
                      </div>

                      <div className="flex flex-wrap items-center gap-1 text-[10px]">
                        <span className="rounded bg-white px-1.5 py-0.5 font-medium text-[#1E40AF] border border-[#BFDBFE]">
                          {activeMaterial?.subject || "General"}
                        </span>
                        <span className="rounded bg-white px-1.5 py-0.5 font-medium text-[#334155] border border-[#E2E8F0]">
                          {activeMaterial?.topic || "Core Concepts"}
                        </span>
                        <span className="rounded bg-white px-1.5 py-0.5 text-[#64748B] border border-[#E2E8F0]">
                          {activeMaterial?.wordCount || 0} words
                        </span>
                      </div>

                      {activeMaterial?.extractedContent && (
                        <div className="rounded-[5px] bg-white border border-[#E2E8F0] p-2 text-[10px] text-[#475569] leading-relaxed line-clamp-2 italic">
                          "{activeMaterial.extractedContent.slice(0, 160)}..."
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
                  isGenerating
                    ? "blue-gradient-border-animated"
                    : "bg-transparent border border-[#CBD5E1]/80 hover:border-[#94A3B8]"
                }`}
              >
                <div className="rounded-[12px] bg-white p-4 sm:p-5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <label htmlFor="genPromptBox" className="block text-xs sm:text-sm font-bold text-[#0F172A]">
                        QuickCards Guidelines & Focus
                      </label>
                      <p className="text-[11px] text-[#64748B] mt-0.5">
                        Describe what concepts, formulas, or questions you want on these flashcards.
                      </p>
                    </div>
                    {genPrompt && (
                      <button
                        type="button"
                        onClick={() => setGenPrompt("")}
                        className="text-[11px] font-medium text-[#64748B] hover:text-[#DC2626] flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <RotateCcw size={11} /> Clear
                      </button>
                    )}
                  </div>

                  <textarea
                    id="genPromptBox"
                    rows={4}
                    value={genPrompt}
                    onChange={(e) => setGenPrompt(e.target.value)}
                    placeholder="e.g. Generate 8 flashcards on Newton's Laws with clear definitions on the front, formulas and practical examples on the back..."
                    className="w-full rounded-[10px] border border-[#CBD5E1] bg-[#F8FAFC] p-3.5 text-xs sm:text-sm text-[#0F172A] placeholder-[#94A3B8] focus:bg-white focus:border-[#1A73E8] focus:ring-2 focus:ring-[#1A73E8]/15 focus:outline-none transition-all resize-y leading-relaxed"
                    disabled={isGenerating}
                  />

                  {/* Number of Cards Selector (Centered) */}
                  <div className="space-y-1.5 pt-0.5">
                    <span className="text-[11px] font-semibold text-[#64748B] text-center block">
                      Number of Cards:
                    </span>
                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      {[5, 8, 10, 15, 20].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setGenCount(num)}
                          className={`text-[11px] font-semibold px-3 py-1 rounded-[6px] border transition-all cursor-pointer ${
                            genCount === num
                              ? "bg-[#1A73E8] text-white border-[#1A73E8] shadow-xs"
                              : "bg-[#F1F5F9] text-[#334155] border-[#E2E8F0] hover:bg-[#E2E8F0]"
                          }`}
                        >
                          {num} Cards
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Quick Suggestions Pills (Centered) */}
                  <div className="space-y-1.5 pt-0.5">
                    <span className="text-[11px] font-semibold text-[#64748B] text-center block">
                      Quick Suggestions:
                    </span>
                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      {[
                        "10 Core Definitions",
                        "Key Formulas & Units",
                        "Conceptual Q&A",
                        "High-Yield Exam Prep",
                        "Critical Laws & Principles",
                      ].map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={() => setGenPrompt(suggestion)}
                          className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-[6px] bg-[#F1F5F9] text-[#334155] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] hover:border-[#BFDBFE] border border-[#E2E8F0] transition-all cursor-pointer"
                        >
                          + {suggestion}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Smooth Blue Gradient Loading Bar (No Gradient on Text) */}
                  {isGenerating && (
                    <div className="rounded-[8px] bg-[#EFF6FF] border border-[#BFDBFE] p-3 space-y-2 animate-in fade-in duration-300">
                      <div className="flex items-center justify-center gap-2 text-xs font-semibold text-[#1A73E8]">
                        <Loader2 size={15} className="animate-spin text-[#1A73E8]" />
                        <span className="font-bold text-[#1D4ED8]">
                          Synthesizing QuickCards with AI strictly from selected material...
                        </span>
                      </div>
                      <div className="h-1 rounded-full blue-gradient-bar w-full overflow-hidden" />
                    </div>
                  )}

                  {/* Integrated Generate Action Button */}
                  <div className="pt-1 space-y-2">
                    <button
                      type="button"
                      disabled={isGenerating || !activeMaterial}
                      onClick={handleGenerateNewDeck}
                      className={`w-full py-3 px-5 rounded-[8px] font-bold text-xs sm:text-sm text-white shadow-md transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer ${
                        isGenerating
                          ? "blue-gradient-bg animate-pulse cursor-wait"
                          : "bg-[#1A73E8] hover:bg-[#1557B0] hover:shadow-lg active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
                      }`}
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          <span>Synthesizing QuickCards...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles size={16} />
                          <span>Generate {genCount} QuickCards with AI</span>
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

            {/* 4. ACTIVE DECK SUMMARY (If cards exist) */}
            {cards.length > 0 && (
              <div className="rounded-[10px] border border-[#BFDBFE] bg-gradient-to-r from-[#EFF6FF] to-white p-4 shadow-xs flex flex-wrap items-center justify-between gap-3 animate-in fade-in duration-200">
                <div className="space-y-1 min-w-0 flex-1 basis-[220px]">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-[#16A34A] shrink-0" />
                    <h4 className="text-xs sm:text-sm font-bold text-[#0F172A] break-words">
                      Active Deck Ready: {cards.length} Cards for {activeMaterial?.title}
                    </h4>
                  </div>
                  <p className="text-[11px] text-[#64748B] break-words">
                    Subject: {activeMaterial?.subject || "General"} • {cards.length} flashcards saved in local memory
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-wrap shrink-0">
                  <Button
                    variant="primary"
                    size="sm"
                    icon={Eye}
                    onClick={() => setGeneratorMode("deck")}
                  >
                    Open Study Deck ({cards.length})
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={Play}
                    onClick={() => {
                      setGeneratorMode("deck");
                      handleStartTest(false);
                    }}
                  >
                    Start Test
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* ======================================================== */
          /* DECK & STUDY MODE: FULL FLASHCARD STAGE & TEST INTERFACE */
          /* ======================================================== */
          <div className="space-y-4">
            {/* Quick helper banner */}
            <div className="flex items-center justify-between rounded-[8px] border border-[#BFDBFE] bg-[#EFF6FF] px-4 py-2.5 text-xs text-[#1D4ED8]">
              <div className="flex items-center gap-2">
                <Sparkles size={15} />
                <span>
                  Viewing flashcards. Want AI to generate a fresh or different set from your material?
                </span>
              </div>
              <button
                type="button"
                onClick={() => setGeneratorMode("generate")}
                className="font-bold underline hover:text-[#1E40AF] cursor-pointer"
              >
                Switch to Generate Mode →
              </button>
            </div>

            {/* MATERIAL SELECTION & REVISION SHELF BAR */}
            <div className="rounded-[12px] border border-[#BFDBFE] bg-gradient-to-r from-[#EFF6FF] via-[#F8FAFC] to-[#EFF6FF] p-4 shadow-[0_2px_10px_rgba(29,78,216,0.06)] space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Material Dropdown */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1 min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#1E40AF] shrink-0">
                <BookOpen size={16} />
                <span>Select Learning Material:</span>
              </div>

              {materials.length > 0 ? (
                <Select
                  className="w-full sm:w-[340px] bg-white font-medium text-xs shadow-xs"
                  value={activeMatId}
                  onChange={(e) => handleMaterialChange(e.target.value)}
                  options={materials.map((m) => {
                    const decks = getStoredDecks();
                    const hasSaved = decks[String(m.id)]?.cards?.length || 0;
                    return {
                      value: m.id,
                      label: `${m.title} (${m.subject || "General"}${hasSaved ? ` · ${hasSaved} cards` : ""})`,
                    };
                  })}
                />
              ) : (
                <span className="text-xs text-[#DC2626] italic font-medium">
                  No uploaded materials found. Please upload a document first.
                </span>
              )}
            </div>

            {/* Deck Action Buttons */}
            <div className="flex items-center gap-2 shrink-0">
              <Button
                size="sm"
                variant="primary"
                icon={isGenerating ? Loader2 : Sparkles}
                disabled={isGenerating || materials.length === 0}
                onClick={() => setIsGenModalOpen(true)}
                className="shadow-sm font-semibold text-xs"
              >
                {isGenerating ? (
                  <span className="flex items-center gap-1.5">
                    <Loader2 size={13} className="animate-spin" />
                    Generating Cards...
                  </span>
                ) : (
                  <span>Generate New Cards</span>
                )}
              </Button>

              {cards.length > 0 && mode === "study" && (
                <>
                  <Button
                    size="sm"
                    variant="secondary"
                    icon={Shuffle}
                    onClick={handleShuffle}
                    title="Shuffle card order"
                  >
                    Shuffle
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    icon={Trash2}
                    onClick={handleClearDeck}
                    title="Clear saved deck"
                    className="text-[#94A3B8] hover:text-[#DC2626]"
                  />
                </>
              )}
            </div>
          </div>

          {/* Active Material Grounding Details */}
          {activeMaterial && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#DBEAFE]/80 text-[11px] text-[#475569]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-[#0F172A] flex items-center gap-1">
                  <FileText size={13} className="text-[#1D4ED8]" />
                  {activeMaterial.title}
                </span>
                <span className="rounded bg-white px-2 py-0.5 border border-[#BFDBFE] text-[#1E40AF] font-medium">
                  {activeMaterial.subject || "General"}
                </span>
                <span className="rounded bg-white px-2 py-0.5 border border-[#E2E8F0] text-[#334155]">
                  {activeMaterial.topic || "Core Concepts"}
                </span>
                <span className="text-[#64748B]">
                  {activeMaterial.wordCount || 0} words
                </span>
              </div>

              <div>
                {cards.length > 0 ? (
                  <Badge variant="success" size="xs">
                    {cards.length} Saved Cards
                  </Badge>
                ) : (
                  <Badge variant="warning" size="xs">
                    No Cards Created Yet
                  </Badge>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ======================================================== */}
        {/* MAIN BODY: TEST MODE vs STUDY MODE */}
        {/* ======================================================== */}

        {/* ---------------------------------------------------- */}
        {/* A. EMPTY DECK STATE (NO CARDS FOR THIS MATERIAL) */}
        {/* ---------------------------------------------------- */}
        {cards.length === 0 ? (
          <div className="rounded-[12px] border-2 border-dashed border-[#CBD5E1] bg-white p-8 sm:p-12 text-center max-w-2xl mx-auto space-y-4 shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EFF6FF] text-[#1D4ED8]">
              <Layers size={28} />
            </div>

            <div>
              <h3 className="text-base sm:text-lg font-bold text-[#0F172A]">
                No QuickCards created for "{activeMaterial?.title || "this material"}" yet
              </h3>
              <p className="text-xs sm:text-sm text-[#64748B] mt-1 max-w-md mx-auto leading-relaxed">
                Automatically synthesize a high-yield rapid-revision flashcard deck grounded strictly in this document with zero manual typing.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
              <Button
                size="md"
                variant="primary"
                icon={isGenerating ? Loader2 : Sparkles}
                disabled={isGenerating || !activeMaterial}
                onClick={handleGenerateNewDeck}
                className="font-semibold shadow-sm"
              >
                {isGenerating ? "Generating Flashcards via AI..." : "Generate 8 QuickCards from Material"}
              </Button>
              <Button
                size="md"
                variant="secondary"
                icon={Plus}
                onClick={() => setIsAddModalOpen(true)}
              >
                Create Manual Card
              </Button>
            </div>
          </div>
        ) : mode === "test" ? (
          /* ---------------------------------------------------- */
          /* B. CLASSROOM TEST MODE (QUESTION ONLY, TEACHER FLIPS) */
          /* ---------------------------------------------------- */
          <div className="max-w-2xl mx-auto space-y-4">
            {!testCompleted ? (
              <>
                {/* 1. Live Student Broadcast & Share Bar */}
                <div className="rounded-[10px] border border-[#BFDBFE] bg-gradient-to-r from-[#EFF6FF] via-white to-[#EFF6FF] p-3.5 shadow-xs space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="flex h-2.5 w-2.5 rounded-full bg-[#16A34A] animate-ping" />
                      <span className="font-bold text-[#1E40AF] uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                        <Radio size={13} className="text-[#1D4ED8]" /> Live Student Deck Connected
                      </span>
                      {liveSession?.sessionCode && (
                        <span className="px-2 py-0.5 rounded bg-white font-mono font-bold text-[#1D4ED8] border border-[#BFDBFE] shadow-xs">
                          {liveSession.sessionCode}
                        </span>
                      )}
                    </div>

                    {/* What students currently see */}
                    <div className="text-[11px]">
                      {!isAnswerRevealed ? (
                        <span className="text-[#1E40AF] bg-white px-2.5 py-0.5 rounded-full border border-[#BFDBFE] font-medium flex items-center gap-1 shadow-xs">
                          <Lock size={11} /> Student screen: Question Only (Locked)
                        </span>
                      ) : (
                        <span className="text-[#15803D] bg-white px-2.5 py-0.5 rounded-full border border-[#86EFAC] font-medium flex items-center gap-1 shadow-xs">
                          <Unlock size={11} /> Student screen: Answer Unlocked (Allowed to Flip)
                        </span>
                      )}
                    </div>
                  </div>

                  {studentShareUrl && (
                    <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 pt-0.5">
                      <div className="flex-1 min-w-0 bg-white border border-[#CBD5E1] rounded-[6px] px-2.5 py-1.5 text-xs font-mono text-[#334155] truncate select-all">
                        {studentShareUrl}
                      </div>
                      <Button
                        size="sm"
                        variant="secondary"
                        icon={linkCopied ? Check : Copy}
                        onClick={handleCopyLink}
                        className={`text-xs shrink-0 ${linkCopied ? "text-[#16A34A] border-[#BBF7D0]" : ""}`}
                      >
                        {linkCopied ? "Copied!" : "Copy Link"}
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        icon={ExternalLink}
                        onClick={() => window.open(studentShareUrl, "_blank")}
                        className="text-xs shrink-0 font-medium"
                        title="Open Student View in a new tab to test"
                      >
                        Open Student View
                      </Button>
                    </div>
                  )}
                </div>

                {/* 2. Live Test Status Header */}
                <div className="rounded-[10px] border border-[#BBF7D0] bg-gradient-to-r from-[#F0FDF4] via-white to-[#F0FDF4] p-3.5 sm:p-4 shadow-sm space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-2.5 w-2.5 rounded-full bg-[#16A34A] animate-pulse" />
                      <span className="text-xs font-bold text-[#15803D] uppercase tracking-wider">
                        Classroom Test Mode
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs">
                      <span className="font-semibold text-[#0F172A]">
                        Question {testIndex + 1} of {cards.length}
                      </span>
                      <span className="text-[#16A34A] font-bold bg-white px-2 py-0.5 rounded border border-[#BBF7D0] flex items-center gap-1">
                        <Check size={11} className="text-[#16A34A]" /> Correct: {totalCorrect}
                      </span>
                      <span className="text-[#DC2626] font-bold bg-white px-2 py-0.5 rounded border border-[#FECACA] flex items-center gap-1">
                        <XCircle size={11} className="text-[#DC2626]" /> Missed: {totalAnswered - totalCorrect}
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-[#E2E8F0] h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-[#16A34A] h-full transition-all duration-300"
                      style={{ width: `${((testIndex + 1) / cards.length) * 100}%` }}
                    />
                  </div>
                </div>

                {/* 3. Test Flashcard Stage */}
                <div
                  className={`relative min-h-[260px] sm:min-h-[280px] w-full rounded-[14px] border p-6 sm:p-8 flex flex-col items-center justify-center text-center select-none transition-all duration-300 shadow-[0_8px_24px_rgba(15,23,42,0.06)] ${
                    isAnswerRevealed
                      ? "bg-gradient-to-b from-[#F0FDF4] to-white border-[#86EFAC] ring-2 ring-[#86EFAC]/30"
                      : "bg-white border-[#CBD5E1]"
                  }`}
                >
                  {/* Lock / Security Status Badge */}
                  <div className="absolute top-3.5 left-4 flex items-center gap-1.5 text-[11px] font-bold">
                    {isAnswerRevealed ? (
                      <span className="text-[#15803D] flex items-center gap-1 bg-white px-2 py-0.5 rounded-full border border-[#86EFAC] shadow-xs">
                        <Unlock size={12} /> Students Allowed to Flip & View Answer
                      </span>
                    ) : (
                      <span className="text-[#1E40AF] flex items-center gap-1 bg-[#EFF6FF] px-2.5 py-0.5 rounded-full border border-[#BFDBFE] shadow-xs">
                        <Lock size={12} /> Students See Question Only • Answer Locked
                      </span>
                    )}
                  </div>

                  <div className="absolute top-3.5 right-4">
                    <Badge variant="primary" size="xs">
                      {currentTestCard?.tag || "Concept"}
                    </Badge>
                  </div>

                  {/* Question or Revealed Answer Content */}
                  <div className="my-auto py-6 max-w-lg space-y-3">
                    {!isAnswerRevealed ? (
                      <div className="space-y-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] block">
                          Classroom Question
                        </span>
                        <h2 className="text-base sm:text-xl font-bold text-[#0F172A] leading-relaxed">
                          {currentTestCard?.front}
                        </h2>
                        <p className="text-xs text-[#94A3B8] italic pt-1">
                          Students see only this question. When ready, click "Reveal Answer" below to allow them to flip.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2 animate-fadeIn">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#15803D] block">
                          Official Answer & Explanation
                        </span>
                        <p className="text-base sm:text-lg font-semibold text-[#15803D] leading-relaxed">
                          {currentTestCard?.back}
                        </p>
                        <p className="text-xs text-[#64748B] pt-1">
                          Question: "{currentTestCard?.front}"
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Card Bottom Hint */}
                  <div className="absolute bottom-3 text-[11px] text-[#94A3B8]">
                    {isAnswerRevealed
                      ? "Students can now flip the card on their devices. Score and advance below."
                      : "Students cannot flip the card until you click Reveal Answer to Class."}
                  </div>
                </div>

                {/* 4. Teacher Action Controls Bar */}
                <div className="rounded-[10px] border border-[#E2E8F0] bg-white p-3.5 shadow-sm space-y-3">
                  {!isAnswerRevealed ? (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          icon={ChevronLeft}
                          disabled={testIndex === 0}
                          onClick={handlePrevQuestion}
                          className="text-xs"
                        >
                          Prev
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          icon={ChevronRight}
                          onClick={handleNextQuestion}
                          className="text-xs"
                        >
                          Skip Card
                        </Button>
                      </div>

                      <Button
                        size="md"
                        variant="primary"
                        icon={Unlock}
                        onClick={handleRevealAnswer}
                        className="w-full sm:w-auto font-semibold text-xs bg-[#1D4ED8] hover:bg-[#1E40AF] px-5 py-2.5 shadow-sm"
                      >
                        Allow Students to Flip / Reveal Answer
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between text-xs font-semibold text-[#0F172A]">
                        <span>Record Student Performance & Advance:</span>
                        <button
                          type="button"
                          onClick={handleHideAnswer}
                          className="text-[11px] text-[#64748B] hover:text-[#0F172A] flex items-center gap-1 cursor-pointer font-medium"
                        >
                          <Lock size={11} /> Hide Answer on Student Screens
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <Button
                          size="md"
                          variant="primary"
                          icon={CheckCircle2}
                          onClick={() => handleRecordTestScore(true)}
                          className="w-full font-semibold text-xs bg-[#16A34A] hover:bg-[#15803D] text-white shadow-sm"
                        >
                          Students Answered Correctly (+1) &rarr;
                        </Button>
                        <Button
                          size="md"
                          variant="secondary"
                          icon={XCircle}
                          onClick={() => handleRecordTestScore(false)}
                          className="w-full font-semibold text-xs border-[#FECACA] text-[#DC2626] hover:bg-[#FEF2F2]"
                        >
                          Incorrect / Needs Review &rarr;
                        </Button>
                      </div>

                      <div className="flex items-center justify-between pt-1 border-t border-[#F1F5F9] text-xs">
                        <button
                          type="button"
                          onClick={handlePrevQuestion}
                          disabled={testIndex === 0}
                          className="text-[#64748B] hover:text-[#0F172A] disabled:opacity-40 flex items-center gap-1 cursor-pointer"
                        >
                          <ChevronLeft size={13} /> Prev Question
                        </button>
                        <button
                          type="button"
                          onClick={handleNextQuestion}
                          className="text-[#1D4ED8] hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          Next Question without Scoring <ChevronRight size={13} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (

              /* Test Completion Screen */
              <div className="rounded-[14px] border border-[#BBF7D0] bg-white p-6 sm:p-8 text-center space-y-4 shadow-sm">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F0FDF4] text-[#16A34A] shadow-inner">
                  <Award size={36} />
                </div>

                <div className="space-y-1">
                  <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">
                    Classroom Flashcard Test Completed!
                  </h2>
                  <p className="text-xs sm:text-sm text-[#64748B]">
                    Material: <strong>{activeMaterial?.title}</strong>
                  </p>
                </div>

                <div className="rounded-[10px] bg-[#F8FAFC] border border-[#E2E8F0] p-4 max-w-sm mx-auto">
                  <div className="text-2xl sm:text-3xl font-extrabold text-[#15803D]">
                    {totalCorrect} / {cards.length}
                  </div>
                  <div className="text-xs font-semibold text-[#64748B] mt-0.5">
                    {Math.round((totalCorrect / cards.length) * 100)}% Classroom Mastery
                  </div>

                  <div className="mt-2.5 pt-2 border-t border-[#E2E8F0] text-[11px] text-[#475569]">
                    {Math.round((totalCorrect / cards.length) * 100) >= 80 ? (
                      <span className="text-[#15803D] font-medium flex items-center justify-center gap-1.5">
                        <CheckCircle2 size={13} /> Outstanding conceptual retention across the class
                      </span>
                    ) : Math.round((totalCorrect / cards.length) * 100) >= 50 ? (
                      <span className="text-[#D97706] font-medium flex items-center justify-center gap-1.5">
                        <CheckCircle2 size={13} /> Solid understanding with a few concepts to reinforce
                      </span>
                    ) : (
                      <span className="text-[#DC2626] font-medium flex items-center justify-center gap-1.5">
                        <AlertCircle size={13} /> Review recommended for key definitions
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                  <Button
                    size="sm"
                    variant="primary"
                    icon={RotateCcw}
                    onClick={handleRestartTest}
                    className="font-semibold text-xs"
                  >
                    Retake Test
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    icon={BookOpen}
                    onClick={handleExitTest}
                    className="text-xs"
                  >
                    Return to Study Mode
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    icon={Sparkles}
                    onClick={() => {
                      handleExitTest();
                      setIsGenModalOpen(true);
                    }}
                    className="text-xs"
                  >
                    Generate New Deck
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* ---------------------------------------------------- */
          /* C. STUDY / BROWSE MODE (FREE FLIP & GRID VIEW) */
          /* ---------------------------------------------------- */
          <div className="space-y-4">
            {/* View Style Switcher Bar */}
            <div className="flex items-center justify-between text-xs text-[#64748B] max-w-2xl mx-auto px-1">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-[#0F172A]">
                  Deck: {cards.length} Flashcards
                </span>
                {lastUpdated && (
                  <span className="text-[10px] text-[#94A3B8]">
                    • Saved locally
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1 bg-[#F1F5F9] p-0.5 rounded-[6px]">
                <button
                  type="button"
                  onClick={() => setViewStyle("stage")}
                  className={`px-2 py-1 rounded-[4px] font-semibold text-[11px] transition-all cursor-pointer ${
                    viewStyle === "stage"
                      ? "bg-white text-[#1D4ED8] shadow-xs"
                      : "text-[#64748B] hover:text-[#0F172A]"
                  }`}
                >
                  Card Stage
                </button>
                <button
                  type="button"
                  onClick={() => setViewStyle("grid")}
                  className={`px-2 py-1 rounded-[4px] font-semibold text-[11px] transition-all cursor-pointer ${
                    viewStyle === "grid"
                      ? "bg-white text-[#1D4ED8] shadow-xs"
                      : "text-[#64748B] hover:text-[#0F172A]"
                  }`}
                >
                  All Cards Grid ({cards.length})
                </button>
              </div>
            </div>

            {viewStyle === "stage" ? (
              /* Single Flashcard Stage View */
              <div className="max-w-2xl mx-auto space-y-3">
                <div className="flex items-center justify-between text-xs text-[#64748B] px-1">
                  <span className="font-semibold text-[#0F172A]">
                    Card {currentIndex + 1} of {cards.length}
                  </span>
                  <Badge variant="primary" size="xs">
                    {currentCard?.tag || "Concept"}
                  </Badge>
                </div>

                {/* Flip Card Container */}
                <div
                  onClick={() => setFlipped(!flipped)}
                  className={`relative min-h-[240px] sm:min-h-[260px] w-full rounded-[12px] border p-6 sm:p-8 flex flex-col items-center justify-center text-center cursor-pointer select-none transition-all duration-200 shadow-[0_4px_20px_rgba(15,23,42,0.05)] ${
                    flipped
                      ? "bg-gradient-to-b from-[#F0FDF4] to-white border-[#BBF7D0]"
                      : "bg-white border-[#E2E8F0] hover:border-[#CBD5E1]"
                  }`}
                >
                  <span className="absolute top-3.5 left-4 text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
                    {flipped ? "Answer / Explanation" : "Question / Concept"}
                  </span>

                  <p
                    className={`text-base sm:text-lg font-medium max-w-lg leading-relaxed ${
                      flipped ? "text-[#15803D]" : "text-[#0F172A]"
                    }`}
                  >
                    {flipped ? currentCard?.back : currentCard?.front}
                  </p>

                  <span className="absolute bottom-3 text-[11px] text-[#94A3B8] flex items-center gap-1">
                    <RotateCw size={11} />
                    Click card to flip
                  </span>
                </div>

                {/* Stepper buttons */}
                <div className="flex items-center gap-2 pt-1">
                  <Button
                    size="md"
                    variant="secondary"
                    icon={ChevronLeft}
                    fullWidth
                    onClick={handlePrev}
                  >
                    Previous
                  </Button>
                  <Button
                    size="md"
                    variant="primary"
                    icon={ChevronRight}
                    fullWidth
                    onClick={handleNext}
                  >
                    Next Card
                  </Button>
                </div>
              </div>
            ) : (
              /* All Cards Grid View */
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-4xl mx-auto">
                {cards.map((c, idx) => (
                  <div
                    key={c.id || idx}
                    className="rounded-[10px] border border-[#E2E8F0] bg-white p-4 shadow-xs space-y-2 relative group"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#1D4ED8]">
                        Card #{idx + 1}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <Badge variant="primary" size="xs">
                          {c.tag || "Concept"}
                        </Badge>
                        <button
                          type="button"
                          onClick={() => handleDeleteCard(c.id)}
                          className="text-[#94A3B8] hover:text-[#DC2626] p-1 rounded transition-colors cursor-pointer"
                          title="Delete card"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5 pt-1">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-[#94A3B8] block">
                          Question / Term
                        </span>
                        <p className="text-xs sm:text-sm font-semibold text-[#0F172A]">
                          {c.front}
                        </p>
                      </div>

                      <div className="pt-1 border-t border-[#F1F5F9]">
                        <span className="text-[10px] font-bold uppercase text-[#15803D] block">
                          Answer / Explanation
                        </span>
                        <p className="text-xs text-[#475569] leading-relaxed">
                          {c.back}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
          </div>
        )}

        {/* ======================================================== */}
        {/* MODAL: GENERATE NEW CARDS */}
        {/* ======================================================== */}
        <Modal
          isOpen={isGenModalOpen}
          onClose={() => setIsGenModalOpen(false)}
          title={`Generate QuickCards for "${activeMaterial?.title || "Material"}"`}
          footer={
            <>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setIsGenModalOpen(false)}
                disabled={isGenerating}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                variant="primary"
                icon={isGenerating ? Loader2 : Sparkles}
                disabled={isGenerating}
                onClick={handleGenerateNewDeck}
                className="font-semibold text-xs"
              >
                {isGenerating ? "Generating..." : "Generate Fresh Deck"}
              </Button>
            </>
          }
        >
          <div className="space-y-3.5">
            <p className="text-xs text-[#64748B] leading-relaxed">
              AI will extract high-yield concepts, definitions, formulas, and laws grounded strictly in <strong>{activeMaterial?.title}</strong>.
            </p>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#334155]">
                Number of Cards to Generate:
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[4, 8, 12, 16].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setGenCount(num)}
                    className={`py-1.5 text-xs font-bold rounded-[6px] border transition-all cursor-pointer ${
                      genCount === num
                        ? "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]"
                        : "bg-white text-[#475569] border-[#E2E8F0] hover:bg-[#F8FAFC]"
                    }`}
                  >
                    {num} Cards
                  </button>
                ))}
              </div>
            </div>

            <FormField
              id="genPrompt"
              label="Teacher Focus Guidelines (Optional)"
              placeholder="e.g. Focus on definitions, 2nd law formula, and practical friction examples"
              value={genPrompt}
              onChange={(e) => setGenPrompt(e.target.value)}
              multiline
              rows={2}
            />
          </div>
        </Modal>

        {/* ======================================================== */}
        {/* MODAL: ADD MANUAL CARD */}
        {/* ======================================================== */}
        <Modal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title={`Add Manual QuickCard to "${activeMaterial?.title || "Deck"}"`}
          footer={
            <>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setIsAddModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                variant="primary"
                type="submit"
                form="add-card-form"
              >
                Save Flashcard
              </Button>
            </>
          }
        >
          <form id="add-card-form" onSubmit={handleAddCard} className="space-y-3">
            <FormField
              id="cardFront"
              label="Front: Question or Key Term"
              placeholder="e.g. What is inertia?"
              value={newCard.front}
              onChange={(e) => setNewCard({ ...newCard, front: e.target.value })}
              multiline
              rows={2}
              required
            />

            <FormField
              id="cardBack"
              label="Back: Answer or Detailed Explanation"
              placeholder="e.g. The tendency of an object to resist changes in its state of motion or rest."
              value={newCard.back}
              onChange={(e) => setNewCard({ ...newCard, back: e.target.value })}
              multiline
              rows={3}
              required
            />

            <FormField
              id="cardTag"
              label="Topic Tag / Category"
              placeholder="e.g. First Law, Definition, Friction"
              value={newCard.tag}
              onChange={(e) => setNewCard({ ...newCard, tag: e.target.value })}
            />
          </form>
        </Modal>

        {/* ======================================================== */}
        {/* MODAL: SHARE LIVE QUICKCARDS LINK WITH STUDENTS */}
        {/* ======================================================== */}
        <Modal
          isOpen={isShareModalOpen}
          onClose={() => setIsShareModalOpen(false)}
          title="Share Live QuickCards Link with Students"
          footer={
            <>
              <Button
                size="sm"
                variant="secondary"
                icon={ExternalLink}
                onClick={() => window.open(studentShareUrl, "_blank")}
                className="text-xs"
              >
                Open Student View (New Tab)
              </Button>
              <Button
                size="sm"
                variant="primary"
                onClick={() => {
                  setIsShareModalOpen(false);
                  if (mode !== "test") {
                    setMode("test");
                  }
                }}
                className="text-xs font-semibold"
              >
                {mode === "test" ? "Return to Live Controller" : "Begin Live Test Now"}
              </Button>
            </>
          }
        >
          <div className="space-y-4">
            <div className="rounded-[8px] bg-[#EFF6FF] border border-[#BFDBFE] p-3 text-xs text-[#1E40AF] leading-relaxed">
              <span className="font-semibold text-[#1E40AF] flex items-center gap-1.5 mb-1"><Lock size={13} /> Student Screen Security:</span>
              When students open this link, they will <strong>only see the question card</strong>. The card is locked and cannot be flipped until you click <em>"Allow Students to Flip / Reveal Answer"</em> on your dashboard.
            </div>

            {/* Session Code Display */}
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] p-3.5 text-center space-y-1">
              <span className="text-[10px] uppercase font-bold text-[#64748B] tracking-wider block">
                Classroom Session Code
              </span>
              <div className="text-2xl font-mono font-extrabold text-[#1D4ED8] tracking-widest">
                {liveSession?.sessionCode || "CONNECTING..."}
              </div>
              <p className="text-[11px] text-[#94A3B8]">
                Students can also visit <code>/student</code> and enter this access code.
              </p>
            </div>

            {/* Direct Link Box */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#334155]">
                Direct Student Share Link:
              </label>
              <div className="flex items-center gap-2">
                <input
                  readOnly
                  value={studentShareUrl || "Generating link..."}
                  onClick={(e) => e.target.select()}
                  className="flex-1 min-w-0 bg-[#F8FAFC] border border-[#CBD5E1] rounded-[6px] px-3 py-2 text-xs font-mono text-[#0F172A] focus:outline-none"
                />
                <Button
                  size="sm"
                  variant="primary"
                  icon={linkCopied ? Check : Copy}
                  onClick={handleCopyLink}
                  className={`text-xs shrink-0 ${linkCopied ? "bg-[#16A34A] hover:bg-[#15803D]" : ""}`}
                >
                  {linkCopied ? "Copied!" : "Copy Link"}
                </Button>
              </div>
            </div>

            <div className="pt-1 text-xs text-[#64748B] flex items-center justify-between border-t border-[#F1F5F9] pt-2.5">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#16A34A] animate-pulse shrink-0" />
                <span className="text-[11px]">
                  Deck: <strong>{cards.length} cards</strong> ready
                </span>
              </div>
              <span className="text-[11px] text-[#94A3B8] font-medium">
                Real-Time Teacher Sync Active
              </span>
            </div>
          </div>
        </Modal>
      </div>
    </PageContainer>

  );
}

export default QuickCards;
