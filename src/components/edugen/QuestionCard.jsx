import { useState } from "react";
import { Edit2, RefreshCw, Trash2, Check, BookOpen } from "lucide-react";
import Badge from "../UI/Badge";
import Button from "../UI/Button";

function QuestionCard({
  question,
  index,
  onEdit,
  onRegenerate,
  onDelete,
  onApprove,
  onAddToPaper,
  selectable = false,
  selected = false,
  onToggleSelect,
  showActions = true,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState({
    questionText: question.questionText,
    correctAnswer: question.correctAnswer,
    explanation: question.explanation || "",
    difficulty: question.difficulty,
    marks: question.marks,
    questionType: question.questionType,
    options: question.options?.length
      ? question.options
      : [
          { id: "A", text: "" },
          { id: "B", text: "" },
          { id: "C", text: "" },
          { id: "D", text: "" },
        ],
  });

  const handleStartEdit = () => {
    setDraft({
      questionText: question.questionText,
      correctAnswer: question.correctAnswer,
      explanation: question.explanation || "",
      difficulty: question.difficulty,
      marks: question.marks,
      questionType: question.questionType,
      options: question.options?.length
        ? question.options
        : [
            { id: "A", text: "" },
            { id: "B", text: "" },
            { id: "C", text: "" },
            { id: "D", text: "" },
          ],
    });
    setIsEditing(true);
  };

  const getDifficultyVariant = (diff) => {
    switch (diff?.toLowerCase()) {
      case "easy":
        return "success";
      case "hard":
        return "error";
      case "medium":
      default:
        return "warning";
    }
  };

  const handleSaveEdit = () => {
    if (onEdit) {
      onEdit(question.id, {
        questionText: draft.questionText,
        correctAnswer: draft.correctAnswer,
        explanation: draft.explanation,
        difficulty: draft.difficulty,
        marks: Math.max(1, Number(draft.marks) || 1),
        questionType: draft.questionType,
        options: draft.questionType === "MCQ" ? draft.options : [],
      });
    }
    setIsEditing(false);
  };

  return (
    <div
      className={`rounded-[8px] border bg-white p-3.5 sm:p-4 transition-all duration-150 ${
        selected
          ? "border-[#1D4ED8] ring-2 ring-[#EFF6FF]"
          : "border-[#E2E8F0] hover:border-[#CBD5E1]"
      } shadow-[0_1px_2px_rgba(15,23,42,0.03)]`}
    >
      {/* Header Row: Index, Difficulty, Marks, Type, Select Checkbox */}
      <div className="flex items-center justify-between gap-2.5 pb-2.5 border-b border-[#E2E8F0]">
        <div className="flex items-center gap-2">
          {selectable && (
            <input
              type="checkbox"
              checked={selected}
              onChange={() => onToggleSelect && onToggleSelect(question.id)}
              className="h-3.5 w-3.5 rounded border-[#CBD5E1] text-[#1D4ED8] focus:ring-[#EFF6FF] cursor-pointer"
            />
          )}
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Q{index !== undefined ? String(index + 1).padStart(2, "0") : question.id}
          </span>
          <Badge variant={getDifficultyVariant(question.difficulty)} size="xs">
            {question.difficulty}
          </Badge>
          <Badge variant="neutral" size="xs">
            {question.questionType}
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[#475569]">
            {question.marks} {question.marks === 1 ? "Mark" : "Marks"}
          </span>
          {question.approved && (
            <Badge variant="success" size="xs" dot>
              Approved
            </Badge>
          )}
        </div>
      </div>

      {/* Body: Question Text & Options */}
      <div className="py-3 space-y-2.5">
        {isEditing ? (
          <div className="space-y-2.5">
            <div>
              <label className="block text-[11px] font-semibold text-[#475569] mb-1">Question Text</label>
              <textarea
                value={draft.questionText}
                onChange={(e) => setDraft({ ...draft, questionText: e.target.value })}
                rows={2}
                className="w-full rounded-[6px] border border-[#E2E8F0] p-2 text-xs sm:text-[13px] text-[#0F172A] focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15 outline-none"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <label className="text-[11px] font-semibold text-[#475569]">
                Type
                <select
                  value={draft.questionType}
                  onChange={(e) => setDraft({ ...draft, questionType: e.target.value })}
                  className="mt-0.5 w-full h-8 rounded-[5px] border border-[#E2E8F0] px-2 text-xs text-[#0F172A]"
                >
                  <option>MCQ</option>
                  <option>Short Answer</option>
                  <option>True / False</option>
                  <option>Descriptive</option>
                </select>
              </label>
              <label className="text-[11px] font-semibold text-[#475569]">
                Difficulty
                <select
                  value={draft.difficulty}
                  onChange={(e) => setDraft({ ...draft, difficulty: e.target.value })}
                  className="mt-0.5 w-full h-8 rounded-[5px] border border-[#E2E8F0] px-2 text-xs text-[#0F172A]"
                >
                  <option>Easy</option>
                  <option>Medium</option>
                  <option>Hard</option>
                </select>
              </label>
              <label className="text-[11px] font-semibold text-[#475569]">
                Marks
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={draft.marks}
                  onChange={(e) => setDraft({ ...draft, marks: e.target.value })}
                  className="mt-0.5 w-full h-8 rounded-[5px] border border-[#E2E8F0] px-2 text-xs text-[#0F172A]"
                />
              </label>
            </div>
            {draft.questionType === "MCQ" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {draft.options.map((option, optionIndex) => (
                  <input
                    key={option.id}
                    value={option.text}
                    placeholder={`Option ${option.id}`}
                    onChange={(e) => {
                      const options = draft.options.map((item, index) =>
                        index === optionIndex ? { ...item, text: e.target.value } : item
                      );
                      setDraft({ ...draft, options });
                    }}
                    className="w-full h-8 rounded-[5px] border border-[#E2E8F0] px-2.5 text-xs text-[#0F172A]"
                  />
                ))}
              </div>
            )}
            <div>
              <label className="block text-[11px] font-semibold text-[#475569] mb-1">Correct Answer</label>
              <input
                type="text"
                value={draft.correctAnswer}
                onChange={(e) => setDraft({ ...draft, correctAnswer: e.target.value })}
                className="w-full h-8 rounded-[5px] border border-[#E2E8F0] px-2.5 text-xs text-[#0F172A] focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15 outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#475569] mb-1">Explanation</label>
              <textarea
                rows={2}
                value={draft.explanation}
                onChange={(e) => setDraft({ ...draft, explanation: e.target.value })}
                className="w-full rounded-[6px] border border-[#E2E8F0] p-2 text-xs text-[#0F172A]"
              />
            </div>
            <div className="flex justify-end gap-1.5 pt-1">
              <Button size="xs" variant="ghost" onClick={() => setIsEditing(false)}>
                Cancel
              </Button>
              <Button size="xs" variant="primary" onClick={handleSaveEdit}>
                Save Changes
              </Button>
            </div>
          </div>
        ) : (
          <>
            <p className="text-xs sm:text-[13px] font-medium text-[#0F172A] leading-relaxed">
              {question.questionText}
            </p>

            {/* Multiple Choice Options */}
            {question.options && question.options.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-0.5">
                {question.options.map((opt) => {
                  const isCorrect = question.correctAnswer === opt.id || question.correctAnswer === opt.text;
                  return (
                    <div
                      key={opt.id}
                      className={`flex items-center gap-2 rounded-[5px] border px-2.5 py-1.5 text-xs transition-colors ${
                        isCorrect
                          ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D] font-medium"
                          : "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]"
                      }`}
                    >
                      <span className="flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border border-current text-[10px] font-semibold">
                        {opt.id}
                      </span>
                      <span className="truncate text-xs">{opt.text}</span>
                      {isCorrect && <Check size={13} className="ml-auto shrink-0 text-[#16A34A]" />}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Non-MCQ Correct Answer / Explanation */}
            {(!question.options || question.options.length === 0) && (
              <div className="rounded-[5px] bg-[#F8FAFC] border border-[#E2E8F0] px-2.5 py-1.5 text-xs">
                <span className="font-semibold text-[#0F172A]">Answer / Key: </span>
                <span className="text-[#475569]">{question.correctAnswer}</span>
              </div>
            )}

            {question.explanation && (
              <div className="rounded-[5px] bg-[#F0F9FF] border border-[#BAE6FD] px-2.5 py-1.5 text-xs text-[#0369A1]">
                <span className="font-semibold">Explanation: </span>
                {question.explanation}
              </div>
            )}
          </>
        )}
      </div>

      {/* Footer: Metadata & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-[#E2E8F0] text-[11px] text-[#94A3B8]">
        <div className="flex items-center gap-2">
          {question.topic && (
            <span>
              Topic: <strong className="font-medium text-[#475569]">{question.topic}</strong>
            </span>
          )}
          {question.subject && <span>• {question.subject}</span>}
          {question.classGrade && <span>• {question.classGrade}</span>}
        </div>

        {showActions && !isEditing && (
          <div className="flex items-center gap-1">
            {onEdit && (
              <Button
                size="xs"
                variant="ghost"
                icon={Edit2}
                onClick={handleStartEdit}
              >
                Edit
              </Button>
            )}
            {onRegenerate && (
              <Button
                size="xs"
                variant="ghost"
                icon={RefreshCw}
                onClick={() => onRegenerate(question.id)}
              >
                Regenerate
              </Button>
            )}
            {onDelete && (
              <Button
                size="xs"
                variant="ghost"
                icon={Trash2}
                className="text-[#DC2626] hover:text-[#DC2626] hover:bg-[#FEF2F2]"
                onClick={() => onDelete(question.id)}
              >
                Delete
              </Button>
            )}
            {onApprove && !question.approved && (
              <Button
                size="xs"
                variant="primary"
                icon={Check}
                onClick={() => onApprove(question.id)}
              >
                Approve
              </Button>
            )}
            {onAddToPaper && (
              <Button
                size="xs"
                variant="secondary"
                icon={BookOpen}
                onClick={() => onAddToPaper(question)}
              >
                Add to Paper
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default QuestionCard;
