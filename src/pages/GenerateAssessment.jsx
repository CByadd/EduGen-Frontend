import { Sparkles, FileText, Plus, Minus } from "lucide-react";
import PageContainer from "../components/Layouts/PageContainer";
import FormField from "../components/UI/FormField";
import Select from "../components/UI/Select";
import Button from "../components/UI/Button";
import { useEduGen } from "../Data/MockData";

function GenerateAssessment() {
  const {
    currentConfig,
    updateConfig,
    materials,
    setSelectedMaterialId,
    startAIGeneration,
    navigateTo,
  } = useEduGen();

  const activeMat = materials.find((m) => m.id === currentConfig.materialId) || materials[0];

  const handleMaterialChange = (matId) => {
    const mat = materials.find((m) => m.id === matId);
    if (mat) {
      setSelectedMaterialId(matId);
      updateConfig({
        materialId: mat.id,
        subject: mat.subject,
        classGrade: mat.classGrade,
        topic: mat.topic,
        title: `${mat.classGrade} ${mat.subject} Assessment`,
      });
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

  return (
    <PageContainer maxWidth="max-w-3xl">
      <div className="space-y-6">
        {/* Step Indicator (Design System Section 17) */}
        <div className="rounded-[12px] border border-[#E5E7EB] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <div className="flex items-center justify-between text-xs font-semibold text-[#8A919C]">
            <div className="flex items-center gap-2 text-[#3157D5]">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#3157D5] text-white text-[11px]">
                1
              </span>
              <span>Content</span>
            </div>
            <div className="h-0.5 flex-1 bg-[#EEF2FF] mx-3" />
            <div className="flex items-center gap-2 text-[#3157D5]">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#3157D5] text-white text-[11px]">
                2
              </span>
              <span>Questions Config</span>
            </div>
            <div className="h-0.5 flex-1 bg-[#E5E7EB] mx-3" />
            <div className="flex items-center gap-2 text-[#8A919C]">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#F1F3F5] text-[#8A919C] text-[11px]">
                3
              </span>
              <span>Review & Build</span>
            </div>
          </div>
        </div>

        {/* Selected Learning Material Card (Section 17) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold text-[#171A1F]">
              Grounding Learning Material
            </label>
            <button
              type="button"
              onClick={() => navigateTo("add-material")}
              className="text-xs font-medium text-[#3157D5] hover:underline flex items-center gap-1"
            >
              <Plus size={14} /> Add New Material
            </button>
          </div>

          <div className="rounded-[12px] border border-[#E5E7EB] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF2FF] text-[#3157D5]">
                  <FileText size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#171A1F]">
                    {activeMat?.title}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-[#8A919C]">
                    <span>{activeMat?.fileSize || "4.2 MB"}</span>
                    <span>•</span>
                    <span className="text-[#218739] font-medium">✓ Content processed locally</span>
                  </div>
                </div>
              </div>

              <Select
                className="max-w-[200px]"
                value={activeMat?.id || ""}
                onChange={(e) => handleMaterialChange(e.target.value)}
                options={materials.map((m) => ({ value: m.id, label: m.title }))}
              />
            </div>
          </div>
        </div>

        {/* Assessment Settings / Question Configuration (Section 18) */}
        <div className="rounded-[16px] border border-[#E5E7EB] bg-white p-6 sm:p-8 shadow-[0_1px_2px_rgba(0,0,0,0.04)] space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-[#171A1F]">
              Assessment Configuration
            </h2>
            <p className="text-xs text-[#5F6672] mt-0.5">
              Specify question distribution, difficulty, and criteria for the local model.
            </p>
          </div>

          {/* Assessment Title */}
          <FormField
            id="assessmentTitle"
            label="Assessment Title"
            placeholder="e.g. Mathematics — Unit Assessment 2026"
            value={currentConfig.title}
            onChange={(e) => updateConfig({ title: e.target.value })}
            required
          />

          {/* Subject & Class */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#171A1F]">
                Subject
              </label>
              <Select
                value={currentConfig.subject}
                onChange={(e) => updateConfig({ subject: e.target.value })}
                options={["Mathematics", "Science", "English", "Social Science", "Hindi"]}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#171A1F]">
                Class / Grade
              </label>
              <Select
                value={currentConfig.classGrade}
                onChange={(e) => updateConfig({ classGrade: e.target.value })}
                options={["Class 6", "Class 7", "Class 8", "Class 9", "Class 10"]}
              />
            </div>
          </div>

          {/* Topic */}
          <FormField
            id="topic"
            label="Topic / Chapter"
            placeholder="e.g. Linear Equations"
            value={currentConfig.topic}
            onChange={(e) => updateConfig({ topic: e.target.value })}
            required
          />

          {/* Difficulty Selection */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-[#171A1F]">
              Difficulty Level
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: "Easy", desc: "Foundational & direct concepts" },
                { id: "Medium", desc: "Application & standard problems" },
                { id: "Hard", desc: "Complex & analytical thinking" },
              ].map((lvl) => {
                const isSelected = currentConfig.difficulty === lvl.id;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => updateConfig({ difficulty: lvl.id })}
                    className={`rounded-[8px] border p-3 text-left transition-all ${
                      isSelected
                        ? "border-[#3157D5] bg-[#EEF2FF] text-[#3157D5]"
                        : "border-[#E5E7EB] bg-white text-[#5F6672] hover:border-[#D1D5DB]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-3 w-3 rounded-full border flex items-center justify-center ${
                          isSelected ? "border-[#3157D5] bg-[#3157D5]" : "border-[#8A919C]"
                        }`}
                      >
                        {isSelected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                      </span>
                      <span className="text-sm font-semibold">{lvl.id}</span>
                    </div>
                    <p className="text-[11px] text-[#8A919C] mt-1 pl-5">{lvl.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Question Types Checkboxes */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-[#171A1F]">
              Question Types to Include
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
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
                    className={`flex items-center gap-2.5 rounded-[8px] border p-3 text-xs font-medium cursor-pointer transition-colors ${
                      isChecked
                        ? "border-[#3157D5] bg-[#EEF2FF]/40 text-[#171A1F]"
                        : "border-[#E5E7EB] bg-white text-[#5F6672] hover:bg-[#F7F8FA]"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleQuestionType(type.id)}
                      className="h-4 w-4 rounded border-[#D1D5DB] text-[#3157D5] focus:ring-[#EEF2FF]"
                    />
                    <span>{type.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Number of Questions & Marks */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-[#171A1F]">
                Number of Questions
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => adjustCount(-1)}
                  className="flex h-10 w-10 items-center justify-center rounded-[8px] border border-[#E5E7EB] bg-white text-[#171A1F] hover:bg-[#F1F3F5]"
                >
                  <Minus size={16} />
                </button>
                <div className="flex-1 text-center font-semibold text-lg text-[#171A1F] border border-[#E5E7EB] h-10 rounded-[8px] flex items-center justify-center bg-[#F7F8FA]">
                  {currentConfig.questionCount || 20}
                </div>
                <button
                  type="button"
                  onClick={() => adjustCount(1)}
                  className="flex h-10 w-10 items-center justify-center rounded-[8px] border border-[#E5E7EB] bg-white text-[#171A1F] hover:bg-[#F1F3F5]"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-[#171A1F]">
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
          <div className="pt-4 border-t border-[#E5E7EB]">
            <Button
              variant="primary"
              size="lg"
              fullWidth
              icon={Sparkles}
              onClick={startAIGeneration}
            >
              Generate Questions (Offline AI)
            </Button>
            <p className="text-center text-xs text-[#8A919C] mt-2">
              ⚡ Uses local LLM running on your device • Instant generation without latency
            </p>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}

export default GenerateAssessment;
