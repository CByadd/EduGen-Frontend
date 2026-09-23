import { FileText, Clock, Trash2 } from "lucide-react";
import Badge from "../UI/Badge";
import Button from "../UI/Button";

function MaterialCard({
  material,
  onSelect,
  onPreview,
  onDelete,
  isSelected = false,
  showActions = true,
}) {
  return (
    <div
      className={`group rounded-[8px] border bg-white p-3.5 sm:p-4 transition-all duration-150 ${
        isSelected
          ? "border-[#1D4ED8] ring-2 ring-[#EFF6FF]"
          : "border-[#E2E8F0] hover:border-[#CBD5E1] hover:shadow-[0_2px_8px_rgba(15,23,42,0.04)]"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] bg-[#EFF6FF] text-[#1D4ED8]">
            <FileText size={16} />
          </div>

          <div className="space-y-0.5 min-w-0">
            <h3 className="text-xs sm:text-[13px] font-semibold text-[#0F172A] group-hover:text-[#1D4ED8] transition-colors truncate">
              {material.title}
            </h3>

            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#94A3B8]">
              <span className="truncate max-w-[140px]">{material.fileName || `${material.title}.pdf`}</span>
              <span>•</span>
              <span>{material.fileSize || "3.4 MB"}</span>
              <span>•</span>
              <span>{material.wordCount?.toLocaleString() || "3,200"} words</span>
            </div>
          </div>
        </div>

        <Badge variant="success" size="xs" dot>
          {material.status || "Processed"}
        </Badge>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <Badge variant="primary" size="xs">
          {material.subject}
        </Badge>
        <Badge variant="neutral" size="xs">
          {material.classGrade}
        </Badge>
        {material.topic && (
          <span className="text-[11px] text-[#64748B]">
            Topic: <strong className="font-medium text-[#334155]">{material.topic}</strong>
          </span>
        )}
      </div>

      {showActions && (
        <div className="mt-3 flex items-center justify-between pt-2.5 border-t border-[#E2E8F0] text-[11px]">
          <span className="flex items-center gap-1 text-[#94A3B8]">
            <Clock size={12} />
            Uploaded {material.uploadDate || "Recently"}
          </span>

          <div className="flex items-center gap-1.5">
            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(material)}
                title="Delete material"
                className="rounded-[4px] p-1 text-[#94A3B8] hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
              >
                <Trash2 size={13} />
              </button>
            )}
            {onPreview && (
              <Button size="xs" variant="ghost" onClick={() => onPreview(material)}>
                View Content
              </Button>
            )}
            {onSelect && (
              <Button
                size="xs"
                variant={isSelected ? "secondary" : "primary"}
                onClick={() => onSelect(material)}
              >
                {isSelected ? "Selected" : "Create Assessment"}
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default MaterialCard;
