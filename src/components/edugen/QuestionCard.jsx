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
      className={`rounded-[12px] border bg-white p-5 transition-all duration-150 ${
        selected
          ? "border-[#3157D5] ring-2 ring-[#EEF2FF]"
          : "border-[#E5E7EB] hover:border-[#D1D5DB]"
      } shadow-[0_1px_2px_rgba(0,0,0,0.04)]`}
    >
      {/* Header Row: Index, Difficulty, Marks, Type, Select Checkbox */}
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#E5E7EB]">
        <div className="flex items-center gap-3">
          {selectable && (
            <input
              type="checkbox"
              checked={selected}
              onChange={() => onToggleSelect && onToggleSelect(question.id)}
              className="h-4 w-4 rounded border-[#D1D5DB] text-[#3157D5] focus:ring-[#EEF2FF]"
            />
          )}
          <span className="text-xs font-semibold uppercase tracking-wider text-[#8A919C]">
            Question {index !== undefined ? String(index + 1).padStart(2, "0") : question.id}
          </span>
          <Badge variant={getDifficultyVariant(question.difficulty)} size="sm">
            {question.difficulty}
          </Badge>
          <Badge variant="neutral" size="sm">
            {question.questionType}
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[#5F6672]">
            {question.marks} {question.marks === 1 ? "Mark" : "Marks"}
          </span>
          {question.approved && (
            <Badge variant="success" size="sm" dot>
              Approved
            </Badge>
          )}
        </div>
      </div>

      {/* Body: Question Text & Options */}
      <div className="py-4 space-y-3">
        {isEditing ? (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-[#5F6672] mb-1">Question Content</label>
              <textarea
                value={draft.questionText}
                onChange={(e) => setDraft({ ...draft, questionText: e.target.value })}
                rows={3}
                className="w-full rounded-[8px] border border-[#E5E7EB] p-2.5 text-sm text-[#171A1F] focus:border-[#3157D5] focus:ring-2 focus:ring-[#EEF2FF] outline-none"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="text-xs font-medium text-[#5F6672]">
                Type
                <select
                  value={draft.questionType}
                  onChange={(e) => setDraft({ ...draft, questionType: e.target.value })}
                  className="mt-1 w-full rounded-[8px] border border-[#E5E7EB] p-2 text-sm text-[#171A1F]"
                >
                  <option>MCQ</option>
                  <option>Short Answer</option>
                  <option>True / False</option>
                  <option>Descriptive</option>
                </select>
              </label>
              <label className="text-xs font-medium text-[#5F6672]">
                Difficulty
                <select
                  value={draft.difficulty}
                  onChange={(e) => setDraft({ ...draft, difficulty: e.target.value })}
                  className="mt-1 w-full rounded-[8px] border border-[#E5E7EB] p-2 text-sm text-[#171A1F]"
                >
                  <option>Easy</option>
                  <option>Medium</option>
                  <option>Hard</option>
                </select>
              </label>
              <label className="text-xs font-medium text-[#5F6672]">
                Marks
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={draft.marks}
                  onChange={(e) => setDraft({ ...draft, marks: e.target.value })}
                  className="mt-1 w-full rounded-[8px] border border-[#E5E7EB] p-2 text-sm text-[#171A1F]"
                />
              </label>
            </div>
            {draft.questionType === "MCQ" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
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
                    className="w-full rounded-[8px] border border-[#E5E7EB] p-2 text-sm text-[#171A1F]"
                  />
                ))}
              </div>
            )}
            <div>
              <label className="block text-xs font-medium text-[#5F6672] mb-1">Correct Answer</label>
              <input
                type="text"
                value={draft.correctAnswer}
                onChange={(e) => setDraft({ ...draft, correctAnswer: e.target.value })}
                className="w-full rounded-[8px] border border-[#E5E7EB] p-2 text-sm text-[#171A1F] focus:border-[#3157D5] focus:ring-2 focus:ring-[#EEF2FF] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5F6672] mb-1">Explanation</label>
              <textarea
                rows={2}
                value={draft.explanation}
                onChange={(e) => setDraft({ ...draft, explanation: e.target.value })}
                className="w-full rounded-[8px] border border-[#E5E7EB] p-2.5 text-sm text-[#171A1F]"
              />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <Button size="sm" variant="ghost" onClick={() => setIsEditing(false)}>
                Cancel
              </Button>
              <Button size="sm" variant="primary" onClick={handleSaveEdit}>
                Save Changes
              </Button>
            </div>
          </div>
        ) : (
          <>
            <p className="text-sm font-medium text-[#171A1F] leading-relaxed">
              {question.questionText}
            </p>

            {/* Multiple Choice Options */}
            {question.options && question.options.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {question.options.map((opt) => {
                  const isCorrect = question.correctAnswer === opt.id || question.correctAnswer === opt.text;
                  return (
                    <div
                      key={opt.id}
                      className={`flex items-center gap-2.5 rounded-[8px] border px-3 py-2 text-xs transition-colors ${
                        isCorrect
                          ? "border-[#C8EAD0] bg-[#EAF7ED] text-[#218739] font-medium"
                          : "border-[#E5E7EB] bg-[#F7F8FA] text-[#5F6672]"
                      }`}
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-[11px] font-semibold">
                        {opt.id}
                      </span>
                      <span className="truncate">{opt.text}</span>
                      {isCorrect && <Check size={14} className="ml-auto shrink-0 text-[#218739]" />}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Non-MCQ Correct Answer / Explanation */}
            {(!question.options || question.options.length === 0) && (
              <div className="rounded-[8px] bg-[#F7F8FA] border border-[#E5E7EB] p-3 text-xs">
                <span className="font-semibold text-[#171A1F]">Answer / Key: </span>
                <span className="text-[#5F6672]">{question.correctAnswer}</span>
              </div>
            )}

            {question.explanation && (
              <div className="rounded-[8px] bg-[#EDF5FF] border border-[#CCE2FE] p-3 text-xs text-[#2563A8]">
                <span className="font-semibold">Explanation: </span>
                {question.explanation}
              </div>
            )}
          </>
        )}
      </div>

      {/* Footer: Metadata & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E5E7EB] text-xs text-[#8A919C]">
        <div className="flex items-center gap-3">
          {question.topic && (
            <span>
              Topic: <strong className="font-medium text-[#5F6672]">{question.topic}</strong>
            </span>
          )}
          {question.subject && <span>• {question.subject}</span>}
          {question.classGrade && <span>• {question.classGrade}</span>}
        </div>

        {showActions && !isEditing && (
          <div className="flex items-center gap-1.5">
            {onEdit && (
              <Button
                size="sm"
                variant="ghost"
                icon={Edit2}
                onClick={handleStartEdit}
              >
                Edit
              </Button>
            )}
            {onRegenerate && (
              <Button
                size="sm"
                variant="ghost"
                icon={RefreshCw}
                onClick={() => onRegenerate(question.id)}
              >
                Regenerate
              </Button>
            )}
            {onDelete && (
              <Button
                size="sm"
                variant="ghost"
                icon={Trash2}
                className="text-[#C83B3B] hover:text-[#C83B3B] hover:bg-[#FDEEEE]"
                onClick={() => onDelete(question.id)}
              >
                Delete
              </Button>
            )}
            {onApprove && !question.approved && (
              <Button
                size="sm"
                variant="primary"
                icon={Check}
                onClick={() => onApprove(question.id)}
              >
                Approve
              </Button>
            )}
            {onAddToPaper && (
              <Button
                size="sm"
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
