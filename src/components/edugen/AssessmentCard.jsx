import { ArrowRight, Copy, Edit, Trash2, Calendar } from "lucide-react";
import Badge from "../UI/Badge";
import Button from "../UI/Button";

function AssessmentCard({
  assessment,
  onOpen,
  onEdit,
  onDuplicate,
  onDelete,
}) {
  const getStatusVariant = (status) => {
    switch (status?.toLowerCase()) {
      case "exported":
        return "success";
      case "generated":
        return "primary";
      case "draft":
      default:
        return "warning";
    }
  };

  return (
    <div className="group rounded-[8px] border border-[#E2E8F0] bg-white p-3.5 sm:p-4 transition-all duration-150 hover:border-[#CBD5E1] hover:shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
      <div className="flex items-start justify-between gap-2.5">
        <div className="space-y-0.5 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#1D4ED8]">
              {assessment.subject}
            </span>
            <span className="text-[#CBD5E1]">•</span>
            <span className="text-[11px] text-[#64748B]">{assessment.classGrade}</span>
          </div>

          <h3
            onClick={() => onOpen && onOpen(assessment)}
            className="text-xs sm:text-sm font-semibold text-[#0F172A] cursor-pointer group-hover:text-[#1D4ED8] transition-colors truncate"
          >
            {assessment.title}
          </h3>

          <p className="text-[11px] text-[#94A3B8] truncate">
            Topic: <span className="text-[#475569] font-medium">{assessment.topic}</span>
          </p>
        </div>

        <Badge variant={getStatusVariant(assessment.status)} size="xs">
          {assessment.status}
        </Badge>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-[#E2E8F0] pt-2.5 text-[11px]">
        <div className="flex items-center gap-2 text-[#64748B]">
          <span className="font-semibold text-[#0F172A]">
            {assessment.questionCount || 20} Qs
          </span>
          <span>•</span>
          <span className="flex items-center gap-1 text-[#94A3B8]">
            <Calendar size={11} />
            {assessment.createdAt}
          </span>
        </div>

        <div className="flex items-center gap-1">
          {onDuplicate && (
            <Button
              size="xs"
              variant="ghost"
              icon={Copy}
              onClick={() => onDuplicate(assessment)}
              title="Duplicate assessment"
            >
              Duplicate
            </Button>
          )}
          {onEdit && (
            <Button
              size="xs"
              variant="ghost"
              icon={Edit}
              onClick={() => onEdit(assessment)}
              title="Edit in Paper Builder"
            >
              Edit
            </Button>
          )}
          {onDelete && (
            <Button
              size="xs"
              variant="ghost"
              icon={Trash2}
              onClick={() => onDelete(assessment.id)}
              className="text-[#DC2626] hover:text-[#DC2626] hover:bg-[#FEF2F2]"
              title="Delete assessment"
            >
              Delete
            </Button>
          )}
          {onOpen && (
            <Button
              size="xs"
              variant="secondary"
              icon={ArrowRight}
              onClick={() => onOpen(assessment)}
            >
              Preview
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export default AssessmentCard;
