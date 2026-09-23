import { useState, useRef } from "react";
import { Upload, FileText, Type, Check, ArrowLeft, BookOpen, Sparkles, Loader2, CheckCircle2, ChevronRight, SlidersHorizontal } from "lucide-react";
import PageContainer from "../components/Layouts/PageContainer";
import FormField from "../components/UI/FormField";
import Button from "../components/UI/Button";
import TextArea from "../components/UI/TextArea";
import { useEduGen } from "../Data/MockData";

function AddMaterial() {
  const { addMaterial, materials, setSelectedMaterialId, navigateTo, navParams, showToast, availableSubjects } = useEduGen();
  const returnTo = navParams.returnTo || "materials";

  const [sourceType, setSourceType] = useState("upload-pdf"); // 'upload-pdf' | 'upload-docx' | 'paste-text' | 'existing'
  const [pastedText, setPastedText] = useState("");

  // Processing & Automation State
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStage, setProcessingStage] = useState(""); // 'extracting' | 'analyzing' | 'saving' | 'done'
  const [extractedResult, setExtractedResult] = useState(null);

  // Optional manual override toggle (collapsed by default)
  const [showManualOverride, setShowManualOverride] = useState(false);
  const [customTitle, setCustomTitle] = useState("");
  const [customSubject, setCustomSubject] = useState("");
  const [customTopic, setCustomTopic] = useState("");
  const [customClass, setCustomClass] = useState("");

  const [selectedExistingId, setSelectedExistingId] = useState(materials[0]?.id || "");
  const fileInputRef = useRef(null);

  // ========================================================
  // ZERO MANUAL STEPS: Automatic File Ingestion & AI Save
  // ========================================================
  const handleAutoProcessFile = async (file) => {
    if (!file) return;

    const lowerName = file.name.toLowerCase();
    const isValidFormat = lowerName.endsWith(".pdf") || lowerName.endsWith(".docx") || lowerName.endsWith(".doc") || lowerName.endsWith(".txt") || lowerName.endsWith(".md");

    if (!isValidFormat) {
      showToast("Please upload a PDF, DOCX, TXT, or MD file", "error");
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      showToast("File size exceeds 50MB limit", "error");
      return;
    }

    setIsProcessing(true);
    setProcessingStage("extracting");

    try {
      // Step 1: Uploading & Text Extraction
      await new Promise((r) => setTimeout(r, 400));
      setProcessingStage("analyzing");

      // Step 2 & 3: Send to backend which uses Groq Hybrid AI to auto-classify subject, topic, title & save
      const created = await addMaterial({
        file,
        title: customTitle.trim() || undefined,
        subject: customSubject.trim() || undefined,
        topic: customTopic.trim() || undefined,
        classGrade: customClass.trim() || undefined,
      });

      if (created) {
        setProcessingStage("done");
        setExtractedResult(created);

        // Automatically navigate to content preview after brief confirmation
        setTimeout(() => {
          navigateTo("content-preview", { returnTo: "add-material", completionTarget: returnTo });
        }, 1200);
      } else {
        setIsProcessing(false);
      }
    } catch (err) {
      console.error("Auto upload error:", err);
      showToast(`Upload failed: ${err.message}`, "error");
      setIsProcessing(false);
    }
  };

  // Process Pasted Text with Zero Manual Steps
  const handleAutoProcessPastedText = async () => {
    if (!pastedText.trim() || pastedText.trim().length < 20) {
      showToast("Paste some learning material text to process", "warning");
      return;
    }

    setIsProcessing(true);
    setProcessingStage("analyzing");

    try {
      const created = await addMaterial({
        extractedContent: pastedText,
        title: customTitle.trim() || undefined,
        subject: customSubject.trim() || undefined,
        topic: customTopic.trim() || undefined,
        classGrade: customClass.trim() || undefined,
        fileName: "Pasted_Notes.txt",
        fileType: "TEXT",
      });

      if (created) {
        setProcessingStage("done");
        setExtractedResult(created);
        setTimeout(() => {
          navigateTo("content-preview", { returnTo: "add-material", completionTarget: returnTo });
        }, 1200);
      } else {
        setIsProcessing(false);
      }
    } catch (err) {
      console.error("Auto text save error:", err);
      showToast(`Processing failed: ${err.message}`, "error");
      setIsProcessing(false);
    }
  };

  const handleSelectExisting = (e) => {
    e.preventDefault();
    if (!materials.some((m) => m.id === selectedExistingId)) {
      showToast("Select an existing learning material", "error");
      return;
    }
    setSelectedMaterialId(selectedExistingId);
    navigateTo("content-preview", { returnTo: "add-material", completionTarget: returnTo });
  };

  return (
    <PageContainer maxWidth="max-w-[1240px]">
      <div className="space-y-3.5 sm:space-y-4">
        {/* Header */}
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
              Add Learning Material
            </h1>
            <p className="text-xs text-[#64748B]">
              Simply upload your file — AI automatically extracts the text, detects the subject & topic, and saves it.
            </p>
          </div>
        </div>

        {/* Processing Overlay / Active Card */}
        {isProcessing ? (
          <div className="rounded-[8px] border border-[#BFDBFE] bg-white p-6 sm:p-8 shadow-[0_4px_20px_rgba(29,78,216,0.08)] text-center space-y-4 animate-in fade-in duration-200">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EFF6FF] text-[#1D4ED8]">
              {processingStage === "done" ? (
                <CheckCircle2 size={28} className="text-[#16A34A]" />
              ) : (
                <Sparkles size={24} className="animate-spin text-[#1D4ED8]" />
              )}
            </div>

            <div>
              <h3 className="text-base font-bold text-[#0F172A]">
                {processingStage === "extracting" && "1. Reading & Extracting Document Text..."}
                {processingStage === "analyzing" && "2. AI Auto-Sorting Subject, Topic & Concepts..."}
                {processingStage === "done" && "✓ Material Processed & Saved Successfully!"}
              </h3>
              <p className="text-xs text-[#64748B] mt-1">
                {processingStage === "extracting" && "Parsing document structure and text content."}
                {processingStage === "analyzing" && "Groq Hybrid AI is categorizing the curriculum and generating chunks."}
                {processingStage === "done" && (
                  <span className="font-semibold text-[#16A34A]">
                    Saved: {extractedResult?.title} • {extractedResult?.subject} ({extractedResult?.topic})
                  </span>
                )}
              </p>
            </div>

            {/* Progress indicators */}
            <div className="max-w-xs mx-auto space-y-2 pt-2 text-left text-xs">
              <div className="flex items-center gap-2">
                <div className={`h-2 w-2 rounded-full ${processingStage !== "extracting" ? "bg-[#16A34A]" : "bg-[#1D4ED8] animate-pulse"}`} />
                <span className={processingStage !== "extracting" ? "text-[#0F172A] font-medium" : "text-[#1D4ED8] font-semibold"}>
                  Extract text from document
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className={`h-2 w-2 rounded-full ${processingStage === "done" ? "bg-[#16A34A]" : processingStage === "analyzing" ? "bg-[#1D4ED8] animate-pulse" : "bg-[#CBD5E1]"}`} />
                <span className={processingStage === "done" ? "text-[#0F172A] font-medium" : processingStage === "analyzing" ? "text-[#1D4ED8] font-semibold" : "text-[#94A3B8]"}>
                  Auto-sort Subject, Topic & Grade Level
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className={`h-2 w-2 rounded-full ${processingStage === "done" ? "bg-[#16A34A]" : "bg-[#CBD5E1]"}`} />
                <span className={processingStage === "done" ? "text-[#16A34A] font-semibold" : "text-[#94A3B8]"}>
                  Save to workspace & generate assessment
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-[8px] border border-[#E2E8F0] bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.02)] space-y-4">
            {/* Source Selection Buttons */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#334155]">
                Choose Input Method
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => setSourceType("upload-pdf")}
                  className={`flex flex-col items-center justify-center rounded-[6px] border p-2.5 text-center transition-all cursor-pointer ${
                    sourceType === "upload-pdf"
                      ? "border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8] font-bold shadow-xs"
                      : "border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1]"
                  }`}
                >
                  <Upload size={16} className="mb-1" />
                  <span className="text-xs">Upload PDF</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSourceType("upload-docx")}
                  className={`flex flex-col items-center justify-center rounded-[6px] border p-2.5 text-center transition-all cursor-pointer ${
                    sourceType === "upload-docx"
                      ? "border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8] font-bold shadow-xs"
                      : "border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1]"
                  }`}
                >
                  <FileText size={16} className="mb-1" />
                  <span className="text-xs">Upload DOCX</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSourceType("paste-text")}
                  className={`flex flex-col items-center justify-center rounded-[6px] border p-2.5 text-center transition-all cursor-pointer ${
                    sourceType === "paste-text"
                      ? "border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8] font-bold shadow-xs"
                      : "border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1]"
                  }`}
                >
                  <Type size={16} className="mb-1" />
                  <span className="text-xs">Paste Text</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSourceType("existing")}
                  className={`flex flex-col items-center justify-center rounded-[6px] border p-2.5 text-center transition-all cursor-pointer ${
                    sourceType === "existing"
                      ? "border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8] font-bold shadow-xs"
                      : "border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1]"
                  }`}
                >
                  <BookOpen size={16} className="mb-1" />
                  <span className="text-xs">Existing ({materials.length})</span>
                </button>
              </div>
            </div>

            {/* ZERO-CLICK FILE DROPZONE */}
            {sourceType === "upload-pdf" || sourceType === "upload-docx" ? (
              <div className="space-y-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  id="file-auto-upload"
                  accept={sourceType === "upload-docx" ? ".docx" : ".pdf"}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleAutoProcessFile(file);
                  }}
                  className="hidden"
                />

                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const file = e.dataTransfer.files?.[0];
                    if (file) handleAutoProcessFile(file);
                  }}
                  className="flex flex-col items-center justify-center rounded-[8px] border-2 border-dashed border-[#BFDBFE] bg-[#F8FAFC] hover:bg-[#EFF6FF]/40 hover:border-[#1D4ED8] p-8 sm:p-10 transition-all cursor-pointer text-center group"
                >
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#EFF6FF] text-[#1D4ED8] group-hover:scale-110 transition-transform">
                    <Upload size={22} />
                  </div>
                  <h3 className="text-sm font-bold text-[#0F172A]">
                    Click to select or drag & drop {sourceType === "upload-docx" ? "DOCX" : "PDF"} file here
                  </h3>
                  <p className="text-xs text-[#64748B] mt-1 max-w-sm">
                    No manual typing required. AI reads the document, detects the subject & topic, and saves it automatically.
                  </p>
                  <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E2E8F0] text-[11px] font-semibold text-[#1D4ED8] shadow-xs">
                    <Sparkles size={13} />
                    <span>Instant Zero-Click Auto-Processing</span>
                  </div>
                </div>
              </div>
            ) : sourceType === "paste-text" ? (
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-[#334155]">
                    Paste Curriculum Text
                  </label>
                  <TextArea
                    rows={6}
                    placeholder="Paste chapter notes, book review, study guide, or syllabus text here..."
                    value={pastedText}
                    onChange={(e) => setPastedText(e.target.value)}
                  />
                </div>
                <Button
                  size="md"
                  onClick={handleAutoProcessPastedText}
                  icon={Sparkles}
                  disabled={!pastedText.trim() || isProcessing}
                  className="w-full sm:w-auto"
                >
                  Auto-Extract & Save with AI
                </Button>
              </div>
            ) : (
              /* Existing Materials Selector */
              <form onSubmit={handleSelectExisting} className="space-y-3">
                <label className="block text-xs font-semibold text-[#334155]">
                  Choose from Saved Materials
                </label>
                {materials.length === 0 ? (
                  <div className="rounded-[6px] border border-dashed border-[#CBD5E1] p-6 text-center text-xs text-[#64748B]">
                    No materials saved yet. Upload a PDF or DOCX to automatically extract and save your first material.
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-[6px] max-h-60 overflow-y-auto">
                      {materials.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setSelectedExistingId(m.id)}
                          className={`w-full flex items-center justify-between p-3 text-left transition-colors cursor-pointer ${
                            selectedExistingId === m.id ? "bg-[#EFF6FF]" : "hover:bg-[#F8FAFC]"
                          }`}
                        >
                          <div>
                            <p className="text-xs font-bold text-[#0F172A]">{m.title}</p>
                            <p className="text-[11px] text-[#64748B]">
                              {m.subject} • {m.topic} • {m.classGrade}
                            </p>
                          </div>
                          {selectedExistingId === m.id && (
                            <Check size={16} className="text-[#1D4ED8]" />
                          )}
                        </button>
                      ))}
                    </div>
                    <Button type="submit" size="md" icon={ChevronRight}>
                      Proceed to Assessment
                    </Button>
                  </div>
                )}
              </form>
            )}

            {/* Optional Manual Overrides Accordion (For advanced users only) */}
            {sourceType !== "existing" && (
              <div className="pt-2 border-t border-[#F1F5F9]">
                <button
                  type="button"
                  onClick={() => setShowManualOverride(!showManualOverride)}
                  className="inline-flex items-center gap-1.5 text-xs text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                >
                  <SlidersHorizontal size={13} />
                  <span>{showManualOverride ? "Hide optional overrides" : "Optional: Pre-specify custom subject / title"}</span>
                </button>

                {showManualOverride && (
                  <div className="mt-2.5 p-3 rounded-[6px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-2.5 animate-in fade-in duration-150">
                    <p className="text-[11px] text-[#64748B]">
                      Leave empty to let AI auto-detect everything, or enter overrides below:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <FormField
                        id="customTitle"
                        label="Override Title"
                        placeholder="Auto-detected from file if blank"
                        value={customTitle}
                        onChange={(e) => setCustomTitle(e.target.value)}
                      />
                      <FormField
                        id="customSubject"
                        label="Override Subject"
                        placeholder="Auto-detected if blank"
                        value={customSubject}
                        onChange={(e) => setCustomSubject(e.target.value)}
                      />
                      <FormField
                        id="customTopic"
                        label="Override Topic"
                        placeholder="Auto-detected if blank"
                        value={customTopic}
                        onChange={(e) => setCustomTopic(e.target.value)}
                      />
                      <FormField
                        id="customClass"
                        label="Override Target Level"
                        placeholder="e.g. Higher Ed / Grade 10"
                        value={customClass}
                        onChange={(e) => setCustomClass(e.target.value)}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </PageContainer>
  );
}

export default AddMaterial;
