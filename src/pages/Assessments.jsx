import { useState } from "react";
import { Plus, Search, FileText } from "lucide-react";
import PageContainer from "../components/Layouts/PageContainer";
import AssessmentCard from "../components/edugen/AssessmentCard";
import Button from "../components/UI/Button";
import Input from "../components/UI/Input";
import Select from "../components/UI/Select";
import Modal from "../components/UI/Modal";
import { useEduGen } from "../Data/MockData";

function Assessments() {
  const {
    assessments,
    setAssessments,
    setActiveAssessmentId,
    loadAssessmentIntoBuilder,
    navigateTo,
    showToast,
    availableSubjects,
  } = useEduGen();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [subjectFilter, setSubjectFilter] = useState("all");

  const filteredAssessments = assessments.filter((asm) => {
    const matchesSearch =
      asm.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      asm.topic.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || asm.status === statusFilter;
    const matchesSubject = subjectFilter === "all" || asm.subject === subjectFilter;
    return matchesSearch && matchesStatus && matchesSubject;
  });

  const [deleteId, setDeleteId] = useState(null);

  const handleOpen = (asm) => {
    setActiveAssessmentId(asm.id);
    navigateTo("paper-preview", { returnTo: "assessments" });
  };

  const handleEdit = (asm) => {
    loadAssessmentIntoBuilder(asm);
    navigateTo("paper-builder");
  };

  const handleDuplicate = (asm) => {
    const copy = {
      ...asm,
      id: `asm-${Date.now()}`,
      title: `${asm.title} (Copy)`,
      status: "Draft",
      createdAt: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    };
    setAssessments([copy, ...assessments]);
    showToast("Assessment duplicated successfully", "success");
  };

  const handleDelete = (id) => {
    setDeleteId(id);
  };

  const confirmDelete = () => {
    if (!deleteId) return;
    setAssessments(assessments.filter((a) => a.id !== deleteId));
    showToast("Assessment deleted", "warning");
    setDeleteId(null);
  };

  return (
    <PageContainer>
      <div className="space-y-3.5 sm:space-y-4">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[#0F172A]">
              My Assessments
            </h1>
            <p className="text-xs text-[#64748B]">
              View, edit, duplicate, and export previously generated examination papers.
            </p>
          </div>

          <Button
            variant="primary"
            size="sm"
            icon={Plus}
            onClick={() => navigateTo("generate-assessment")}
          >
            Create Assessment
          </Button>
        </div>

        {/* Search & Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 rounded-[8px] border border-[#E2E8F0] bg-white p-2.5 sm:p-3 shadow-[0_1px_2px_rgba(15,23,42,0.02)]">
          <Input
            placeholder="Search assessments..."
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
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: "all", label: "All Statuses" },
              { value: "Generated", label: "Generated" },
              { value: "Draft", label: "Draft" },
              { value: "Exported", label: "Exported" },
            ]}
          />
        </div>

        {/* Assessment Cards Grid */}
        {filteredAssessments.length === 0 ? (
          <div className="rounded-[8px] border border-dashed border-[#CBD5E1] bg-white p-8 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#F8FAFC] text-[#94A3B8] mb-2">
              <FileText size={18} />
            </div>
            <h3 className="text-sm font-semibold text-[#0F172A]">
              No assessments found
            </h3>
            <p className="mt-0.5 text-xs text-[#64748B] max-w-xs mx-auto">
              Start by creating an assessment from your learning materials.
            </p>
            <div className="mt-3">
              <Button
                variant="primary"
                size="sm"
                icon={Plus}
                onClick={() => navigateTo("generate-assessment")}
              >
                Create Assessment
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredAssessments.map((assessment) => (
              <AssessmentCard
                key={assessment.id}
                assessment={assessment}
                onOpen={handleOpen}
                onEdit={handleEdit}
                onDuplicate={handleDuplicate}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}

        <Modal
          isOpen={Boolean(deleteId)}
          onClose={() => setDeleteId(null)}
          title="Delete assessment"
          footer={
            <>
              <Button size="sm" variant="ghost" onClick={() => setDeleteId(null)}>
                Cancel
              </Button>
              <Button size="sm" variant="destructive" onClick={confirmDelete}>
                Delete
              </Button>
            </>
          }
        >
          <p className="text-xs text-[#475569]">This will remove the assessment from the local workspace. This cannot be undone.</p>
        </Modal>
      </div>
    </PageContainer>
  );
}

export default Assessments;
