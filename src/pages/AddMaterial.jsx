import { useState } from "react";
import { Upload, FileText, Type, Check, ArrowLeft, BookOpen } from "lucide-react";
import PageContainer from "../components/Layouts/PageContainer";
import FormField from "../components/UI/FormField";
import Button from "../components/UI/Button";
import Select from "../components/UI/Select";
import TextArea from "../components/UI/TextArea";
import { useEduGen } from "../Data/MockData";

function AddMaterial() {
  const { addMaterial, materials, setSelectedMaterialId, navigateTo, navParams, showToast } = useEduGen();
  const returnTo = navParams.returnTo || "materials";

  const [sourceType, setSourceType] = useState("upload-pdf"); // 'upload-pdf' | 'upload-docx' | 'paste-text' | 'existing'
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("Mathematics");
  const [classGrade, setClassGrade] = useState("Class 8");
  const [topic, setTopic] = useState("");
  const [pastedText, setPastedText] = useState("");
  const [fileName, setFileName] = useState("");
  const [selectedExistingId, setSelectedExistingId] = useState(materials[0]?.id || "");

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const expectedExtension = sourceType === "upload-docx" ? ".docx" : ".pdf";
      if (!file.name.toLowerCase().endsWith(expectedExtension) || file.size > 50 * 1024 * 1024) {
        e.target.value = "";
        setFileName("");
        showToast(`Choose a ${expectedExtension.toUpperCase().slice(1)} file up to 50 MB`, "error");
        return;
      }
      setFileName(file.name);
      if (!title) {
        setTitle(file.name.replace(/\.[^/.]+$/, ""));
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (sourceType === "existing") {
      if (!materials.some((material) => material.id === selectedExistingId)) {
        showToast("Select an existing learning material", "error");
        return;
      }
      setSelectedMaterialId(selectedExistingId);
      navigateTo("content-preview", { returnTo: "add-material", completionTarget: returnTo });
      return;
    }

    if ((sourceType === "upload-pdf" || sourceType === "upload-docx") && !fileName) {
      showToast("Choose a file before processing the material", "error");
      return;
    }

    const defaultContent =
      sourceType === "paste-text" && pastedText.trim()
        ? pastedText
        : `CHAPTER CONTENT: ${title || topic}\n\n1. Fundamental Concepts\nDetailed explanation of ${topic || "key concepts"} in ${subject} for ${classGrade}.\nKey formulas, definitions, and applications to be assessed.\n\n2. Worked Examples & Theorems\nStep-by-step problem breakdown, illustrative examples, and conceptual summaries designed for assessment question generation.`;

    const wordCount = defaultContent.trim().split(/\s+/).filter(Boolean).length;

    const material = addMaterial({
      title: title || `${subject} - ${topic || "New Chapter"}`,
      fileName: fileName || `${title || "document"}.${sourceType === "upload-docx" ? "docx" : "pdf"}`,
      fileType: sourceType === "upload-docx" ? "DOCX" : sourceType === "paste-text" ? "TEXT" : "PDF",
      fileSize: "2.4 MB",
      wordCount: wordCount > 0 ? wordCount : 2400,
      subject,
      classGrade,
      topic: topic || "General Concepts",
      extractedContent: defaultContent,
    });

    if (material) {
      navigateTo("content-preview", { returnTo: "add-material", completionTarget: returnTo });
    }
  };

  return (
    <PageContainer maxWidth="max-w-3xl">
      <div className="space-y-6">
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
              Add Learning Material
            </h1>
            <p className="text-sm text-[#5F6672]">
              Upload curriculum resources or paste text to generate assessment questions.
            </p>
          </div>
        </div>

        <div className="rounded-[16px] border border-[#E5E7EB] bg-white p-6 sm:p-8 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Source selection */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-[#171A1F]">
                Material Source
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => setSourceType("upload-pdf")}
                  className={`flex flex-col items-center justify-center rounded-[8px] border p-3.5 text-center transition-all ${
                    sourceType === "upload-pdf"
                      ? "border-[#3157D5] bg-[#EEF2FF] text-[#3157D5] font-semibold"
                      : "border-[#E5E7EB] bg-white text-[#5F6672] hover:border-[#D1D5DB]"
                  }`}
                >
                  <Upload size={18} className="mb-1.5" />
                  <span className="text-xs">Upload PDF</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSourceType("upload-docx")}
                  className={`flex flex-col items-center justify-center rounded-[8px] border p-3.5 text-center transition-all ${
                    sourceType === "upload-docx"
                      ? "border-[#3157D5] bg-[#EEF2FF] text-[#3157D5] font-semibold"
                      : "border-[#E5E7EB] bg-white text-[#5F6672] hover:border-[#D1D5DB]"
                  }`}
                >
                  <FileText size={18} className="mb-1.5" />
                  <span className="text-xs">Upload DOCX</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSourceType("paste-text")}
                  className={`flex flex-col items-center justify-center rounded-[8px] border p-3.5 text-center transition-all ${
                    sourceType === "paste-text"
                      ? "border-[#3157D5] bg-[#EEF2FF] text-[#3157D5] font-semibold"
                      : "border-[#E5E7EB] bg-white text-[#5F6672] hover:border-[#D1D5DB]"
                  }`}
                >
                  <Type size={18} className="mb-1.5" />
                  <span className="text-xs">Paste Text</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSourceType("existing")}
                  className={`flex flex-col items-center justify-center rounded-[8px] border p-3.5 text-center transition-all ${
                    sourceType === "existing"
                      ? "border-[#3157D5] bg-[#EEF2FF] text-[#3157D5] font-semibold"
                      : "border-[#E5E7EB] bg-white text-[#5F6672] hover:border-[#D1D5DB]"
                  }`}
                >
                  <BookOpen size={18} className="mb-1.5" />
                  <span className="text-xs">Existing Material</span>
                </button>
              </div>
            </div>

            {/* Source Content Input */}
            {sourceType === "existing" ? (
              <div className="space-y-2">
                <label className="block text-sm font-medium text-[#171A1F]">
                  Select Existing Material
                </label>
                <Select
                  value={selectedExistingId}
                  onChange={(e) => setSelectedExistingId(e.target.value)}
                  options={materials.map((m) => ({
                    value: m.id,
                    label: `${m.title} (${m.classGrade})`,
                  }))}
                />
              </div>
            ) : sourceType === "paste-text" ? (
              <div className="space-y-2">
                <label className="block text-sm font-medium text-[#171A1F]">
                  Paste Text Content
                </label>
                <TextArea
                  rows={6}
                  placeholder="Paste textbook chapter, syllabus notes, or question prompts here..."
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  required
                />
              </div>
            ) : (
              <div className="space-y-2">
                <label className="block text-sm font-medium text-[#171A1F]">
                  Upload File ({sourceType === "upload-docx" ? "DOCX" : "PDF"})
                </label>
                <div className="flex flex-col items-center justify-center rounded-[12px] border-2 border-dashed border-[#D1D5DB] p-6 hover:border-[#3157D5] transition-colors cursor-pointer bg-[#F7F8FA]">
                  <input
                    type="file"
                    id="file-upload"
                    accept={sourceType === "upload-docx" ? ".docx" : ".pdf"}
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <label
                    htmlFor="file-upload"
                    className="flex flex-col items-center cursor-pointer text-center"
                  >
                    <Upload size={24} className="text-[#8A919C] mb-2" />
                    <span className="text-sm font-medium text-[#171A1F]">
                      {fileName ? fileName : "Click to browse or drop file here"}
                    </span>
                    <span className="text-xs text-[#8A919C] mt-1">
                      {sourceType === "upload-docx" ? "Microsoft Word documents (.docx)" : "PDF documents up to 50MB"}
                    </span>
                  </label>
                </div>
              </div>
            )}

            {/* Metadata Fields */}
            {sourceType !== "existing" && (
              <>
                <FormField
                  id="title"
                  label="Material Title"
                  placeholder="e.g. Chapter 4: Linear Equations in One Variable"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-[#171A1F]">
                      Subject
                    </label>
                    <Select
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      options={["Mathematics", "Science", "English", "Social Science", "Hindi"]}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-[#171A1F]">
                      Class / Grade
                    </label>
                    <Select
                      value={classGrade}
                      onChange={(e) => setClassGrade(e.target.value)}
                      options={["Class 6", "Class 7", "Class 8", "Class 9", "Class 10"]}
                    />
                  </div>
                </div>

                <FormField
                  id="topic"
                  label="Topic / Chapter"
                  placeholder="e.g. Algebra, Circulation, Voice"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  required
                />
              </>
            )}

            <div className="pt-4 border-t border-[#E5E7EB]">
              <Button type="submit" size="md" icon={Check}>
                Process Material
              </Button>
            </div>
          </form>
        </div>
      </div>
    </PageContainer>
  );
}

export default AddMaterial;
