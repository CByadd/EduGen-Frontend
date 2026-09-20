function QuestionPaperPreview({
  paperTitle = "HINDUSTHAN SCHOOL",
  assessmentName = "UNIT ASSESSMENT – 2026",
  subject = "Mathematics",
  classGrade = "Class VIII",
  timeDuration = "1 Hour",
  totalMarks = 30,
  version = "A",
  instructions = "1. All questions are compulsory.\n2. Write your answers neatly.\n3. Verify your work before submission.",
  sections = [],
  allQuestions = [],
}) {
  // Map question IDs to question objects
  const getQuestion = (id) => allQuestions.find((q) => q.id === id);

  return (
    <div className="exam-paper-container mx-auto w-full max-w-[800px] border border-[#171A1F] bg-white p-8 sm:p-12 shadow-[0_8px_24px_rgba(0,0,0,0.06)] font-serif text-[#171A1F]">
      {/* Top Academic Header */}
      <div className="text-center space-y-1 pb-4">
        <h2 className="text-xl font-bold tracking-wider uppercase font-sans">
          {paperTitle}
        </h2>
        <h3 className="text-base font-semibold tracking-wide uppercase">
          {assessmentName}
        </h3>
        <p className="text-xs font-medium uppercase tracking-widest text-[#5F6672] font-sans">
          (CONFIDENTIAL & OFFLINE GENERATED — SET {version})
        </p>
      </div>

      {/* Meta details bar */}
      <div className="flex items-center justify-between border-t border-b border-[#171A1F] py-2 text-sm font-semibold font-sans">
        <div>
          <span>Subject: </span>
          <span className="font-normal">{subject}</span>
          <span className="mx-2">•</span>
          <span>Class: </span>
          <span className="font-normal">{classGrade}</span>
        </div>
        <div className="flex items-center gap-4">
          <div>
            <span>Time: </span>
            <span className="font-normal">{timeDuration}</span>
          </div>
          <div>
            <span>Max Marks: </span>
            <span className="font-normal">{totalMarks}</span>
          </div>
        </div>
      </div>

      {/* Candidate Details fillable section */}
      <div className="my-4 grid grid-cols-2 gap-4 text-xs font-sans border-b border-dashed border-[#D1D5DB] pb-3">
        <div>
          <span className="font-semibold">Candidate Name: </span>
          <span className="inline-block border-b border-dotted border-[#171A1F] w-48"></span>
        </div>
        <div className="text-right">
          <span className="font-semibold">Roll No: </span>
          <span className="inline-block border-b border-dotted border-[#171A1F] w-28"></span>
        </div>
      </div>

      {/* Instructions */}
      {instructions && (
        <div className="my-4 rounded border border-[#E5E7EB] bg-[#F7F8FA] p-3 text-xs leading-relaxed font-sans">
          <p className="font-semibold text-[#171A1F] uppercase tracking-wider mb-1">
            General Instructions:
          </p>
          <div className="whitespace-pre-line text-[#5F6672]">{instructions}</div>
        </div>
      )}

      {/* Sections & Questions */}
      <div className="space-y-6 pt-2">
        {sections.map((section, sIndex) => {
          const sectionQuestions = (section.questionIds || [])
            .map(getQuestion)
            .filter(Boolean);

          const sectionTotalMarks = sectionQuestions.reduce(
            (acc, q) => acc + (q.marks || section.marksPerQuestion || 1),
            0
          );

          return (
            <div key={section.id || sIndex} className="space-y-4">
              {/* Section Heading */}
              <div className="flex items-center justify-between border-b border-[#171A1F] pb-1 font-sans">
                <h4 className="text-sm font-bold uppercase tracking-wider">
                  {section.name}
                </h4>
                <span className="text-xs font-semibold">
                  [{sectionQuestions.length} × {section.marksPerQuestion || 1} = {sectionTotalMarks} Marks]
                </span>
              </div>

              {section.instructions && (
                <p className="text-xs italic text-[#5F6672] font-sans">
                  {section.instructions}
                </p>
              )}

              {/* Questions List */}
              <div className="space-y-4 pt-1">
                {sectionQuestions.map((q, qIndex) => (
                  <div key={q.id || qIndex} className="text-sm">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-2 flex-1">
                        <span className="font-bold shrink-0">{qIndex + 1}.</span>
                        <p className="leading-relaxed">{q.questionText}</p>
                      </div>
                      <span className="text-xs font-semibold shrink-0 font-sans">
                        [{q.marks || section.marksPerQuestion || 1}]
                      </span>
                    </div>

                    {/* MCQ Options */}
                    {q.options && q.options.length > 0 && (
                      <div className="ml-6 mt-2 grid grid-cols-2 gap-x-6 gap-y-1.5 text-xs font-sans">
                        {q.options.map((opt) => (
                          <div key={opt.id} className="flex items-center gap-2">
                            <span className="font-semibold">({opt.id.toLowerCase()})</span>
                            <span>{opt.text}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* End of Paper divider */}
      <div className="mt-12 text-center border-t border-dashed border-[#8A919C] pt-3 text-xs uppercase tracking-widest text-[#8A919C] font-sans">
        *** END OF QUESTION PAPER — ALL THE BEST ***
      </div>
    </div>
  );
}

export default QuestionPaperPreview;
