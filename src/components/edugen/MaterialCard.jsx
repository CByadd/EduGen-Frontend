import { FileText, Clock } from "lucide-react";
import Badge from "../UI/Badge";
import Button from "../UI/Button";

function MaterialCard({
  material,
  onSelect,
  onPreview,
  isSelected = false,
  showActions = true,
}) {
  return (
    <div
      className={`group rounded-[12px] border bg-white p-5 transition-all duration-150 ${
        isSelected
          ? "border-[#3157D5] ring-2 ring-[#EEF2FF]"
          : "border-[#E5E7EB] hover:border-[#D1D5DB] hover:shadow-[0_4px_12px_rgba(0,0,0,0.05)]"
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-[#EEF2FF] text-[#3157D5]">
            <FileText size={20} />
          </div>

          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-[#171A1F] group-hover:text-[#3157D5] transition-colors">
              {material.title}
            </h3>

            <div className="flex flex-wrap items-center gap-2 text-xs text-[#8A919C]">
              <span>{material.fileName || `${material.title}.pdf`}</span>
              <span>•</span>
              <span>{material.fileSize || "3.4 MB"}</span>
              <span>•</span>
              <span>{material.wordCount?.toLocaleString() || "3,200"} words</span>
            </div>
          </div>
        </div>

        <Badge variant="success" size="sm" dot>
          {material.status || "Processed"}
        </Badge>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Badge variant="primary" size="sm">
          {material.subject}
        </Badge>
        <Badge variant="neutral" size="sm">
          {material.classGrade}
        </Badge>
        {material.topic && (
          <span className="text-xs text-[#5F6672]">
            Topic: <strong className="font-medium">{material.topic}</strong>
          </span>
        )}
      </div>

      {showActions && (
        <div className="mt-4 flex items-center justify-between pt-3 border-t border-[#E5E7EB] text-xs">
          <span className="flex items-center gap-1.5 text-[#8A919C]">
            <Clock size={13} />
            Uploaded {material.uploadDate || "Recently"}
          </span>

          <div className="flex items-center gap-2">
            {onPreview && (
              <Button size="sm" variant="ghost" onClick={() => onPreview(material)}>
                View Content
              </Button>
            )}
            {onSelect && (
              <Button
                size="sm"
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
