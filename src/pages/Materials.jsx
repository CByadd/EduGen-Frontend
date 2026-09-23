import { useState } from "react";
import { Plus, Search, BookOpen } from "lucide-react";
import PageContainer from "../components/Layouts/PageContainer";
import MaterialCard from "../components/edugen/MaterialCard";
import Button from "../components/UI/Button";
import Input from "../components/UI/Input";
import Select from "../components/UI/Select";
import { useEduGen } from "../Data/MockData";

function Materials() {
  const { materials, navigateTo, setSelectedMaterialId, updateConfig, availableSubjects, availableClasses, removeMaterial } = useEduGen();
  const [searchQuery, setSearchQuery] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [classFilter, setClassFilter] = useState("all");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const filteredMaterials = materials.filter((mat) => {
    const matchesSearch =
      mat.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mat.topic.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSubject = subjectFilter === "all" || mat.subject === subjectFilter;
    const matchesClass = classFilter === "all" || mat.classGrade === classFilter;
    return matchesSearch && matchesSubject && matchesClass;
  });

  const handlePreview = (mat) => {
    setSelectedMaterialId(mat.id);
    navigateTo("content-preview");
  };

  const handleSelectForAssessment = (mat) => {
    setSelectedMaterialId(mat.id);
    updateConfig({
      materialId: mat.id,
      title: `${mat.classGrade} ${mat.subject} Assessment`,
      subject: mat.subject,
      classGrade: mat.classGrade,
      topic: mat.topic,
    });
    navigateTo("generate-assessment");
  };

  const handleDeleteClick = (mat) => {
    setConfirmDeleteId(mat.id);
  };

  const handleDeleteConfirm = async (id) => {
    setConfirmDeleteId(null);
    await removeMaterial(id);
  };

  return (
    <PageContainer>
      <div className="space-y-3.5 sm:space-y-4">
        {/* Page Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[#0F172A]">
              Learning Materials
            </h1>
            <p className="text-xs text-[#64748B]">
              Manage textbooks, lesson notes, and curriculum chapters used for offline generation.
            </p>
          </div>

          <Button
            variant="primary"
            size="sm"
            icon={Plus}
            onClick={() => navigateTo("add-material")}
          >
            Add Learning Material
          </Button>
        </div>

        {/* Filter / Search Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 rounded-[8px] border border-[#E2E8F0] bg-white p-2.5 sm:p-3 shadow-[0_1px_2px_rgba(15,23,42,0.02)]">
          <Input
            placeholder="Search materials by title or topic..."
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
              { value: "all", label: "All Classes" },
              ...(availableClasses || []).map((c) => ({ value: c, label: c })),
            ]}
          />
        </div>

        {/* Materials Grid or Empty State */}
        {filteredMaterials.length === 0 ? (
          <div className="rounded-[8px] border border-dashed border-[#CBD5E1] bg-white p-8 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#F8FAFC] text-[#94A3B8] mb-2">
              <BookOpen size={18} />
            </div>
            <h3 className="text-sm font-semibold text-[#0F172A]">
              No learning materials found
            </h3>
            <p className="mt-0.5 text-xs text-[#64748B] max-w-xs mx-auto">
              Upload a textbook, document, or paste notes to start generating assessments.
            </p>
            <div className="mt-3">
              <Button
                variant="primary"
                size="sm"
                icon={Plus}
                onClick={() => navigateTo("add-material")}
              >
                Add Material
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredMaterials.map((material) => (
              <div key={material.id} className="relative">
                <MaterialCard
                  material={material}
                  onPreview={handlePreview}
                  onSelect={handleSelectForAssessment}
                  onDelete={handleDeleteClick}
                />
                {/* Inline delete confirm overlay */}
                {confirmDeleteId === material.id && (
                  <div className="absolute inset-0 flex items-center justify-center rounded-[8px] bg-white/95 backdrop-blur-sm border border-red-200 z-10">
                    <div className="text-center px-4">
                      <p className="text-sm font-semibold text-[#0F172A] mb-1">Delete this material?</p>
                      <p className="text-xs text-[#64748B] mb-3">This will remove all related questions and papers.</p>
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-3 py-1.5 text-xs font-medium text-[#475569] border border-[#E2E8F0] rounded-[5px] hover:bg-[#F8FAFC] cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteConfirm(material.id)}
                          className="px-3 py-1.5 text-xs font-semibold text-white bg-red-600 rounded-[5px] hover:bg-red-700 cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </PageContainer>
  );
}

export default Materials;
