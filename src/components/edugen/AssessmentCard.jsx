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
    <div className="group rounded-[12px] border border-[#E5E7EB] bg-white p-5 transition-all duration-150 hover:border-[#D1D5DB] hover:shadow-[0_4px_12px_rgba(0,0,0,0.05)]">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#3157D5]">
              {assessment.subject}
            </span>
            <span className="text-[#D1D5DB]">•</span>
            <span className="text-xs text-[#5F6672]">{assessment.classGrade}</span>
          </div>

          <h3
            onClick={() => onOpen && onOpen(assessment)}
            className="text-base font-semibold text-[#171A1F] cursor-pointer group-hover:text-[#3157D5] transition-colors"
          >
            {assessment.title}
          </h3>

          <p className="text-xs text-[#8A919C]">
            Topic: <span className="text-[#5F6672] font-medium">{assessment.topic}</span>
          </p>
        </div>

        <Badge variant={getStatusVariant(assessment.status)} size="sm">
          {assessment.status}
        </Badge>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[#E5E7EB] pt-3 text-xs">
        <div className="flex items-center gap-3 text-[#5F6672]">
          <span className="font-semibold text-[#171A1F]">
            {assessment.questionCount || 20} Questions
          </span>
          <span>•</span>
          <span className="flex items-center gap-1 text-[#8A919C]">
            <Calendar size={13} />
            {assessment.createdAt}
          </span>
        </div>

        <div className="flex items-center gap-1">
          {onDuplicate && (
            <Button
              size="sm"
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
              size="sm"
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
              size="sm"
              variant="ghost"
              icon={Trash2}
              onClick={() => onDelete(assessment.id)}
              className="text-[#C83B3B] hover:text-[#C83B3B] hover:bg-[#FDEEEE]"
              title="Delete assessment"
            >
              Delete
            </Button>
          )}
          {onOpen && (
            <Button
              size="sm"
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
