import { useState } from "react";
import { Plus, Search, BookOpen } from "lucide-react";
import PageContainer from "../components/Layouts/PageContainer";
import MaterialCard from "../components/edugen/MaterialCard";
import Button from "../components/UI/Button";
import Input from "../components/UI/Input";
import Select from "../components/UI/Select";
import { useEduGen } from "../Data/MockData";

function Materials() {
  const { materials, navigateTo, setSelectedMaterialId, updateConfig } = useEduGen();
  const [searchQuery, setSearchQuery] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [classFilter, setClassFilter] = useState("all");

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

  return (
    <PageContainer>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#171A1F]">
              Learning Materials
            </h1>
            <p className="text-sm text-[#5F6672]">
              Manage textbooks, lesson notes, and curriculum chapters used for offline generation.
            </p>
          </div>

          <Button
            variant="primary"
            icon={Plus}
            onClick={() => navigateTo("add-material")}
          >
            Add Learning Material
          </Button>
        </div>

        {/* Filter / Search Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-[12px] border border-[#E5E7EB] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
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
              { value: "Mathematics", label: "Mathematics" },
              { value: "Science", label: "Science" },
              { value: "English", label: "English" },
              { value: "Social Science", label: "Social Science" },
            ]}
          />

          <Select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            options={[
              { value: "all", label: "All Classes" },
              { value: "Class 6", label: "Class 6" },
              { value: "Class 7", label: "Class 7" },
              { value: "Class 8", label: "Class 8" },
              { value: "Class 9", label: "Class 9" },
              { value: "Class 10", label: "Class 10" },
            ]}
          />
        </div>

        {/* Materials Grid or Empty State */}
        {filteredMaterials.length === 0 ? (
          <div className="rounded-[16px] border border-dashed border-[#D1D5DB] bg-white p-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F7F8FA] text-[#8A919C] mb-3">
              <BookOpen size={24} />
            </div>
            <h3 className="text-base font-semibold text-[#171A1F]">
              No learning materials found
            </h3>
            <p className="mt-1 text-sm text-[#5F6672] max-w-sm mx-auto">
              Upload a textbook, document, or paste notes to start generating assessments.
            </p>
            <div className="mt-5">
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredMaterials.map((material) => (
              <MaterialCard
                key={material.id}
                material={material}
                onPreview={handlePreview}
                onSelect={handleSelectForAssessment}
              />
            ))}
          </div>
        )}
      </div>
    </PageContainer>
  );
}

export default Materials;
