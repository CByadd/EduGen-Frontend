import { useState } from "react";
import { Search, Plus, Layers } from "lucide-react";
import PageContainer from "../components/Layouts/PageContainer";
import QuestionCard from "../components/edugen/QuestionCard";
import Button from "../components/UI/Button";
import Input from "../components/UI/Input";
import Select from "../components/UI/Select";
import Modal from "../components/UI/Modal";
import FormField from "../components/UI/FormField";
import { useEduGen } from "../Data/MockData";

function QuestionBank() {
  const {
    questionBank,
    addQuestionToBank,
    addQuestionsToPaper,
    navigateTo,
    showToast,
  } = useEduGen();

  const [searchQuery, setSearchQuery] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [classFilter, setClassFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [difficultyFilter, setDifficultyFilter] = useState("all");
  const [topicFilter, setTopicFilter] = useState("all");
  const [selectedIds, setSelectedIds] = useState([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [newQuestion, setNewQuestion] = useState({
    questionText: "",
    questionType: "MCQ",
    difficulty: "Medium",
    marks: 1,
    subject: "Mathematics",
    classGrade: "Class 8",
    topic: "General",
    correctAnswer: "",
    explanation: "",
    options: [
      { id: "A", text: "" },
      { id: "B", text: "" },
      { id: "C", text: "" },
      { id: "D", text: "" },
    ],
  });

  const filteredQuestions = questionBank.filter((q) => {
    const matchesSearch =
      q.questionText.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (q.topic && q.topic.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesSubject = subjectFilter === "all" || q.subject === subjectFilter;
    const matchesClass = classFilter === "all" || q.classGrade === classFilter;
    const matchesType = typeFilter === "all" || q.questionType === typeFilter;
    const matchesDiff = difficultyFilter === "all" || q.difficulty === difficultyFilter;
    const matchesTopic = topicFilter === "all" || q.topic === topicFilter;

    return matchesSearch && matchesSubject && matchesClass && matchesType && matchesDiff && matchesTopic;
  });

  const handleToggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedIds.length === filteredQuestions.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredQuestions.map((q) => q.id));
    }
  };

  const handleAddSelectedToPaper = () => {
    if (selectedIds.length === 0) {
      showToast("Please select at least one question first", "warning");
      return;
    }
    if (addQuestionsToPaper(selectedIds)) navigateTo("paper-builder");
  };

  const handleSaveNewQuestion = (e) => {
    e.preventDefault();
    const saved = addQuestionToBank({
      ...newQuestion,
      id: `q-${Date.now()}`,
      marks: Number(newQuestion.marks),
      classGrade: newQuestion.classGrade,
      topic: newQuestion.topic,
      explanation: newQuestion.explanation,
    });
    if (!saved) return;
    setIsAddModalOpen(false);
    setNewQuestion({
      questionText: "",
      questionType: "MCQ",
      difficulty: "Medium",
      marks: 1,
      subject: "Mathematics",
      classGrade: "Class 8",
      topic: "General",
      correctAnswer: "",
      explanation: "",
      options: [
        { id: "A", text: "" },
        { id: "B", text: "" },
        { id: "C", text: "" },
        { id: "D", text: "" },
      ],
    });
  };

  return (
    <PageContainer>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#171A1F]">
              Question Bank
            </h1>
            <p className="text-sm text-[#5F6672]">
              Repository of verified questions categorized by subject, grade, and topic.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              icon={Plus}
              onClick={() => setIsAddModalOpen(true)}
            >
              Add Custom Question
            </Button>
            <Button
              variant="primary"
              icon={Layers}
              onClick={handleAddSelectedToPaper}
              disabled={selectedIds.length === 0}
            >
              Add to Paper ({selectedIds.length})
            </Button>
          </div>
        </div>

        {/* Search and filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 rounded-[12px] border border-[#E5E7EB] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <Input
            placeholder="Search questions..."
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
              { value: "Hindi", label: "Hindi" },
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

          <Select
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
            options={[
              { value: "all", label: "All Topics" },
              ...[...new Set(questionBank.map((question) => question.topic).filter(Boolean))].map((topic) => ({
                value: topic,
                label: topic,
              })),
            ]}
          />

          <Select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            options={[
              { value: "all", label: "All Types" },
              { value: "MCQ", label: "MCQ" },
              { value: "Short Answer", label: "Short Answer" },
              { value: "True / False", label: "True / False" },
              { value: "Descriptive", label: "Descriptive" },
            ]}
          />

          <Select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            options={[
              { value: "all", label: "All Difficulties" },
              { value: "Easy", label: "Easy" },
              { value: "Medium", label: "Medium" },
              { value: "Hard", label: "Hard" },
            ]}
          />
        </div>

        {/* Selection Bar */}
        <div className="flex items-center justify-between px-2 text-xs text-[#5F6672]">
          <label className="flex items-center gap-2 cursor-pointer font-medium text-[#171A1F]">
            <input
              type="checkbox"
              checked={
                filteredQuestions.length > 0 &&
                selectedIds.length === filteredQuestions.length
              }
              onChange={handleSelectAll}
              className="h-4 w-4 rounded border-[#D1D5DB] text-[#3157D5] focus:ring-[#EEF2FF]"
            />
            <span>Select All ({filteredQuestions.length})</span>
          </label>
          <span>{selectedIds.length} questions selected</span>
        </div>

        {/* Question Cards List */}
        {filteredQuestions.length === 0 ? (
          <div className="rounded-[16px] border border-dashed border-[#D1D5DB] bg-white p-12 text-center">
            <p className="text-sm text-[#5F6672]">
              No questions found matching your filter criteria.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredQuestions.map((q, idx) => (
              <QuestionCard
                key={q.id}
                question={q}
                index={idx}
                selectable
                selected={selectedIds.includes(q.id)}
                onToggleSelect={handleToggleSelect}
                onEdit={(id, updated) => addQuestionToBank({ ...q, ...updated, id })}
                onAddToPaper={() => {
                  if (!selectedIds.includes(q.id)) {
                    setSelectedIds([...selectedIds, q.id]);
                  }
                  showToast("Question marked for paper assembly", "success");
                }}
              />
            ))}
          </div>
        )}

        {/* Modal: Add Custom Question */}
        <Modal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title="Add Question to Bank"
          footer={
            <>
              <Button variant="ghost" onClick={() => setIsAddModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" type="submit" form="add-question-form">
                Save Question
              </Button>
            </>
          }
        >
          <form id="add-question-form" onSubmit={handleSaveNewQuestion} className="space-y-4">
            <FormField
              id="newQText"
              label="Question Text"
              placeholder="Enter question statement"
              value={newQuestion.questionText}
              onChange={(e) =>
                setNewQuestion({ ...newQuestion, questionText: e.target.value })
              }
              multiline
              rows={3}
              required
            />

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#171A1F]">Question Type</label>
                <Select
                  value={newQuestion.questionType}
                  onChange={(e) =>
                    setNewQuestion({ ...newQuestion, questionType: e.target.value })
                  }
                  options={["MCQ", "Short Answer", "True / False", "Descriptive"]}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-[#171A1F]">Difficulty</label>
                <Select
                  value={newQuestion.difficulty}
                  onChange={(e) =>
                    setNewQuestion({ ...newQuestion, difficulty: e.target.value })
                  }
                  options={["Easy", "Medium", "Hard"]}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#171A1F]">Subject</label>
                <Select
                  value={newQuestion.subject}
                  onChange={(e) =>
                    setNewQuestion({ ...newQuestion, subject: e.target.value })
                  }
                  options={["Mathematics", "Science", "English", "Social Science", "Hindi"]}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-[#171A1F]">Marks</label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={newQuestion.marks}
                  onChange={(e) =>
                    setNewQuestion({ ...newQuestion, marks: e.target.value })
                  }
                  className="w-full rounded-[8px] border border-[#E5E7EB] p-2 text-sm text-[#171A1F] focus:border-[#3157D5] focus:ring-2 focus:ring-[#EEF2FF] outline-none"
                />
              </div>
            </div>

            <FormField
              id="newQTopic"
              label="Topic"
              placeholder="e.g. Linear Equations"
              value={newQuestion.topic}
              onChange={(e) =>
                setNewQuestion({ ...newQuestion, topic: e.target.value })
              }
            />

            <div className="space-y-1">
              <label className="text-xs font-medium text-[#171A1F]">Class / Grade</label>
              <Select
                value={newQuestion.classGrade}
                onChange={(e) =>
                  setNewQuestion({ ...newQuestion, classGrade: e.target.value })
                }
                options={["Class 6", "Class 7", "Class 8", "Class 9", "Class 10"]}
              />
            </div>

            {newQuestion.questionType === "MCQ" && (
              <div className="grid grid-cols-2 gap-2">
                {newQuestion.options.map((option, index) => (
                  <FormField
                    key={option.id}
                    id={`option-${option.id}`}
                    label={`Option ${option.id}`}
                    value={option.text}
                    onChange={(e) => {
                      const options = newQuestion.options.map((item, optionIndex) =>
                        optionIndex === index ? { ...item, text: e.target.value } : item
                      );
                      setNewQuestion({ ...newQuestion, options });
                    }}
                  />
                ))}
              </div>
            )}

            <FormField
              id="newQAnswer"
              label="Correct Answer / Key"
              placeholder="Correct answer"
              value={newQuestion.correctAnswer}
              onChange={(e) =>
                setNewQuestion({ ...newQuestion, correctAnswer: e.target.value })
              }
              required
            />

            <FormField
              id="newQExplanation"
              label="Explanation"
              placeholder="How the answer is marked"
              value={newQuestion.explanation}
              onChange={(e) =>
                setNewQuestion({ ...newQuestion, explanation: e.target.value })
              }
              multiline
              rows={2}
            />
          </form>
        </Modal>
      </div>
    </PageContainer>
  );
}

export default QuestionBank;
