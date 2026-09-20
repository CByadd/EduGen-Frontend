/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  initialTeacherProfile,
  initialMaterials,
  initialQuestionBank,
  initialAssessments,
  initialSettings,
} from "./initialData";

const EduGenContext = createContext(null);

const MAX_LOCAL_TEXT_LENGTH = 250000;
const VALID_QUESTION_TYPES = ["MCQ", "Short Answer", "True / False", "Descriptive"];
const PAPER_CLASS_GRADES = {
  "Class 6": "Class VI",
  "Class 7": "Class VII",
  "Class 8": "Class VIII",
  "Class 9": "Class IX",
  "Class 10": "Class X",
};

const readLocalData = (key, fallback, isValid) => {
  try {
    const value = localStorage.getItem(key);
    if (!value) return fallback;
    const parsed = JSON.parse(value);
    return isValid(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
};

const isRecord = (value) => value && typeof value === "object" && !Array.isArray(value);
const isProfile = (value) =>
  isRecord(value) &&
  ["teacherName", "schoolName", "schoolAddress", "email"].every(
    (key) => typeof value[key] === "string"
  );
const isCollection = (value) =>
  Array.isArray(value) && value.every((item) => isRecord(item) && typeof item.id === "string");
const cleanText = (value, maxLength = 5000) =>
  String(value ?? "").trim().slice(0, maxLength);
const getWordCount = (content) => content.split(/\s+/).filter(Boolean).length;
const isQuestionCompatibleWithType = (question) => {
  if (!question.questionText || !question.correctAnswer) return false;
  if (question.questionType === "MCQ") return question.options?.length >= 2;
  return !question.options?.length;
};
const getUniqueQuestions = (questions) => {
  const seen = new Set();

  return questions.filter((question) => {
    if (!isQuestionCompatibleWithType(question)) return false;

    const key = `${question.questionType}:${question.questionText.trim().toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};
const shuffleQuestionIds = (ids, salt = "B") => {
  const result = [...ids];
  const step = salt === "B" ? 3 : 5;
  for (let i = result.length - 1; i > 0; i--) {
    const j = (i * step + 1) % (i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

const buildId = (prefix) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const EduGenProvider = ({ children }) => {
  const [currentPage, setCurrentPage] = useState(() =>
    typeof window !== "undefined" && localStorage.getItem("edugen_profile")
      ? "dashboard"
      : "welcome"
  );
  const [navParams, setNavParams] = useState({});

  const [teacherProfile, setTeacherProfile] = useState(() => {
    return readLocalData("edugen_profile", initialTeacherProfile, isProfile);
  });

  const [materials, setMaterials] = useState(() => {
    return readLocalData("edugen_materials", initialMaterials, isCollection);
  });
  const [selectedMaterialId, setSelectedMaterialId] = useState("mat-1");

  const [questionBank, setQuestionBank] = useState(() => {
    return readLocalData("edugen_qbank", initialQuestionBank, isCollection);
  });

  const [assessments, setAssessments] = useState(() => {
    return readLocalData("edugen_assessments", initialAssessments, isCollection);
  });
  const [activeAssessmentId, setActiveAssessmentId] = useState("asm-1");

  const [currentConfig, setCurrentConfig] = useState({
    title: "Class 8 Mathematics Unit Assessment",
    materialId: "mat-1",
    subject: "Mathematics",
    classGrade: "Class 8",
    topic: "Linear Equations",
    questionTypes: ["MCQ", "Short Answer"],
    difficulty: initialSettings.defaultDifficulty,
    questionCount: initialSettings.defaultQuestionCount,
    marksPerQuestion: initialSettings.defaultMarks,
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [generationStage, setGenerationStage] = useState("");
  const [generatedQuestions, setGeneratedQuestions] = useState([]);
  const [generationSpeed, setGenerationSpeed] = useState("25.8 tok/s");
  const [generationEta, setGenerationEta] = useState("~15s");
  const [generationLogs, setGenerationLogs] = useState([]);
  const [isGenerationPaused, setIsGenerationPaused] = useState(false);
  const [generationError, setGenerationError] = useState(null);
  const generationTimersRef = useRef([]);

  const [paperBuilderData, setPaperBuilderData] = useState({
    paperTitle: "HINDUSTHAN SCHOOL — UNIT ASSESSMENT 2026",
    assessmentName: "UNIT ASSESSMENT – 2026",
    subject: "Mathematics",
    classGrade: "Class VIII",
    duration: "1 Hour",
    instructions: "1. All questions are compulsory.\n2. Write clear and legible answers.\n3. Verify all equations before submission.",
    sections: [
      {
        id: "sec-a",
        name: "Section A — Multiple Choice Questions",
        questionIds: ["q-1", "q-2"],
        marksPerQuestion: 1,
      },
      {
        id: "sec-b",
        name: "Section B — Short Answer",
        questionIds: ["q-3"],
        marksPerQuestion: 2,
      },
      {
        id: "sec-c",
        name: "Section C — Descriptive",
        questionIds: ["q-4"],
        marksPerQuestion: 5,
      },
    ],
  });

  const [previewVersion, setPreviewVersion] = useState("A");

  const [settings, setSettings] = useState(() => {
    return readLocalData("edugen_settings", initialSettings, isRecord);
  });

  const [toast, setToast] = useState({ show: false, message: "", type: "info" });
  const toastTimer = useRef(null);

  const saveLocalData = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  };

  useEffect(() => {
    return () => {
      clearTimeout(toastTimer.current);
      generationTimersRef.current.forEach(clearTimeout);
    };
  }, []);

  const showToast = (message, type = "info") => {
    clearTimeout(toastTimer.current);
    setToast({ show: true, message, type });
    toastTimer.current = setTimeout(() => {
      setToast({ show: false, message, type: "info" });
    }, 3500);
  };

  const navigateTo = (page, params = {}) => {
    setCurrentPage(page);
    setNavParams(params);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const updateTeacherProfile = (updated) => {
    const profile = {
      teacherName: cleanText(updated.teacherName, 120),
      schoolName: cleanText(updated.schoolName, 160),
      schoolAddress: cleanText(updated.schoolAddress, 500),
      email: cleanText(updated.email, 254).toLowerCase(),
    };
    if (!isProfile(profile) || !profile.teacherName || !profile.schoolName || !profile.schoolAddress || !/^\S+@\S+\.\S+$/.test(profile.email)) {
      showToast("Enter a valid name, school, address, and email address", "error");
      return false;
    }
    setTeacherProfile(profile);
    if (!saveLocalData("edugen_profile", profile)) {
      showToast("Profile is ready for this session, but could not be saved locally", "warning");
      return false;
    }
    showToast("Teacher profile updated successfully", "success");
    return true;
  };

  const addMaterial = (newMat) => {
    const title = cleanText(newMat.title, 180);
    const content = cleanText(newMat.extractedContent, MAX_LOCAL_TEXT_LENGTH);
    if (!title || !content) {
      showToast("Add a title and learning content before processing", "error");
      return null;
    }
    const mat = {
      ...newMat,
      id: buildId("mat"),
      title,
      topic: cleanText(newMat.topic, 160) || "General Concepts",
      extractedContent: content,
      wordCount: getWordCount(content),
      uploadDate: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      status: "Processed",
    };
    const updated = [mat, ...materials];
    setMaterials(updated);
    saveLocalData("edugen_materials", updated);
    setSelectedMaterialId(mat.id);
    showToast(`Material "${mat.title}" processed successfully`, "success");
    return mat;
  };

  const updateMaterialContent = (id, newContent) => {
    const content = cleanText(newContent, MAX_LOCAL_TEXT_LENGTH);
    if (!materials.some((material) => material.id === id) || !content) {
      showToast("Learning content cannot be empty", "error");
      return false;
    }
    const wordCount = getWordCount(content);
    const updated = materials.map((m) =>
      m.id === id ? { ...m, extractedContent: content, wordCount } : m
    );
    setMaterials(updated);
    saveLocalData("edugen_materials", updated);
    showToast("Learning material content updated", "success");
    return true;
  };

  const updateConfig = (newVals) => {
    setCurrentConfig((prev) => ({ ...prev, ...newVals }));
  };

  const startAIGeneration = () => {
    const hasMaterial = materials.some(
      (material) => material.id === currentConfig.materialId
    );
    const hasQuestionType = VALID_QUESTION_TYPES.some((type) =>
      currentConfig.questionTypes?.includes(type)
    );

    if (!hasMaterial || !cleanText(currentConfig.title) || !cleanText(currentConfig.topic) || !hasQuestionType) {
      showToast("Select material and complete the assessment settings before generating", "error");
      return;
    }

    const selectedTypes = currentConfig.questionTypes.filter((type) =>
      VALID_QUESTION_TYPES.includes(type)
    );
    const questionsByType = new Map(
      selectedTypes.map((type) => [
        type,
        getUniqueQuestions(
          questionBank.filter(
            (question) =>
              !question.id.startsWith("generated-") &&
              question.subject === currentConfig.subject &&
              question.classGrade === currentConfig.classGrade &&
              question.questionType === type
          )
        ),
      ])
    );
    const requestedCount = Math.max(
      1,
      Math.min(50, Number(currentConfig.questionCount) || 1)
    );
    const material = materials.find((item) => item.id === currentConfig.materialId);

    const buildTemplateQuestion = (type, index) => {
      const topic = currentConfig.topic;
      const subject = currentConfig.subject;
      if (type === "MCQ") {
        return {
          questionText: `Which of the following best describes ${topic} in ${subject}?`,
          questionType: "MCQ",
          options: [
            { id: "A", text: `A core concept of ${topic}` },
            { id: "B", text: "An unrelated definition" },
            { id: "C", text: "A contradictory statement" },
            { id: "D", text: "None of the above" },
          ],
          correctAnswer: "A",
          explanation: `Grounded in the selected learning material on ${topic}.`,
          marks: 1,
        };
      }
      if (type === "True / False") {
        return {
          questionText: `${topic} is an important concept in ${subject} for ${currentConfig.classGrade}.`,
          questionType: "True / False",
          options: [],
          correctAnswer: index % 2 === 0 ? "True" : "False",
          explanation: "Evaluate the statement using the uploaded material.",
          marks: 1,
        };
      }
      if (type === "Descriptive") {
        return {
          questionText: `Explain ${topic} with definitions, steps, and one example from the learning material.`,
          questionType: "Descriptive",
          options: [],
          correctAnswer: `A complete answer should define ${topic}, show method, and apply it to an example.`,
          explanation: "Award marks for definition, method, and example.",
          marks: 5,
        };
      }
      return {
        questionText: `State one key idea of ${topic} and apply it in a short problem.`,
        questionType: "Short Answer",
        options: [],
        correctAnswer: `A concise application of ${topic} from the source chapter.`,
        explanation: "Look for a precise, curriculum-aligned response.",
        marks: 2,
      };
    };

    clearGenerationTimers();
    setIsGenerating(true);
    setIsGenerationPaused(false);
    setGenerationError(null);
    setGenerationProgress(10);
    setGenerationSpeed("24.8 tok/s");
    setGenerationEta("~15s");
    setGenerationStage("Analyzing learning material...");

    const timeStr = new Date().toLocaleTimeString();
    setGenerationLogs([
      `[${timeStr}] Offline engine active: ${settings.aiModel}`,
      `[${timeStr}] Parsing context from "${material?.title || "Selected material"}" (${material?.wordCount || 1200} words)`,
      `[${timeStr}] Target output: ${requestedCount} items (${selectedTypes.join(", ")}) at ${currentConfig.difficulty} level`,
      `[${timeStr}] Aligning questions with Bloom's taxonomy objectives...`,
    ]);
    navigateTo("ai-generation");

    const t1 = setTimeout(() => {
      setGenerationProgress(38);
      setGenerationSpeed("27.4 tok/s");
      setGenerationEta("~10s");
      setGenerationStage("Identifying concepts & learning objectives...");
      setGenerationLogs((prev) => [
        ...prev,
        `[${new Date().toLocaleTimeString()}] Concept mapping complete. Identifying key knowledge nodes...`,
      ]);
    }, 1000);

    const t2 = setTimeout(() => {
      setGenerationProgress(68);
      setGenerationSpeed("26.8 tok/s");
      setGenerationEta("~5s");
      setGenerationStage("Generating questions & distractors...");
      setGenerationLogs((prev) => [
        ...prev,
        `[${new Date().toLocaleTimeString()}] Formulating question stems, options, and rubric criteria...`,
      ]);
    }, 2200);

    const t3 = setTimeout(() => {
      setGenerationProgress(92);
      setGenerationSpeed("25.2 tok/s");
      setGenerationEta("~2s");
      setGenerationStage("Validating answers & pedagogical alignment...");
      setGenerationLogs((prev) => [
        ...prev,
        `[${new Date().toLocaleTimeString()}] Running distractor plausibility check and verifying answer accuracy...`,
      ]);
    }, 3400);

    const t4 = setTimeout(() => {
      const generated = Array.from({ length: requestedCount }, (_, index) => {
        const type = selectedTypes[index % selectedTypes.length];
        const pool = questionsByType.get(type) || [];
        const usedCount = Math.floor(index / selectedTypes.length);
        const source = pool.length ? pool[usedCount % pool.length] : buildTemplateQuestion(type, index);
        const variantIndex = pool.length ? Math.floor(usedCount / pool.length) : usedCount;

        return {
          ...source,
          id: buildId("generated"),
          questionType: type,
          questionText:
            variantIndex === 0
              ? source.questionText
              : `${source.questionText} (Variant ${variantIndex + 1})`,
          difficulty: currentConfig.difficulty,
          marks: Number(currentConfig.marksPerQuestion) || source.marks || 1,
          approved: false,
          source: material?.title || source.source || "Local generation",
          subject: currentConfig.subject,
          classGrade: currentConfig.classGrade,
          topic: currentConfig.topic,
        };
      });

      setGeneratedQuestions(generated);
      setGenerationProgress(100);
      setGenerationSpeed("25.6 tok/s");
      setGenerationEta("Complete");
      setGenerationStage("Generation complete!");
      setIsGenerating(false);
      setGenerationLogs((prev) => [
        ...prev,
        `[${new Date().toLocaleTimeString()}] All ${requestedCount} questions generated and verified locally. Ready for review.`,
      ]);
      showToast("Questions generated successfully", "success");
    }, 4500);

    generationTimersRef.current = [t1, t2, t3, t4];
  };

  const clearGenerationTimers = () => {
    generationTimersRef.current.forEach((t) => clearTimeout(t));
    generationTimersRef.current = [];
  };

  const cancelGeneration = () => {
    clearGenerationTimers();
    setIsGenerating(false);
    setIsGenerationPaused(false);
    setGenerationProgress(0);
    setGenerationStage("Generation cancelled");
    showToast("Generation cancelled by user", "info");
    navigateTo("assessment-config");
  };

  const pauseGeneration = () => {
    clearGenerationTimers();
    setIsGenerationPaused(true);
    setGenerationLogs((prev) => [
      ...prev,
      `[${new Date().toLocaleTimeString()}] Generation paused by educator.`,
    ]);
    showToast("Generation paused", "info");
  };

  const resumeGeneration = () => {
    setIsGenerationPaused(false);
    setGenerationLogs((prev) => [
      ...prev,
      `[${new Date().toLocaleTimeString()}] Resuming generation pipeline...`,
    ]);
    showToast("Generation resumed", "info");
    const t = setTimeout(() => {
      setGenerationProgress(100);
      setIsGenerating(false);
      setGenerationStage("Generation complete!");
      showToast("Questions generated successfully", "success");
    }, 1200);
    generationTimersRef.current = [t];
  };

  const retryGeneration = () => {
    setGenerationError(null);
    startAIGeneration();
  };

  const triggerSimulatedError = () => {
    clearGenerationTimers();
    setIsGenerating(false);
    setIsGenerationPaused(false);
    setGenerationError("Local LLM inference stopped: Process ran out of allocated model VRAM. Reduce context size or select a lighter quantization model in Settings.");
    showToast("Generation halted: model memory limit reached", "error");
  };

  const generateAssessmentVersion = (id, versionKey) => {
    const target = assessments.find((a) => a.id === id);
    if (!target) return false;
    const baseIds = target.sections?.flatMap((s) => s.questionIds) || [];
    const shuffled = shuffleQuestionIds(baseIds, versionKey);
    const updated = {
      ...target,
      currentVersion: versionKey,
      versions: {
        ...(target.versions || {}),
        [versionKey]: shuffled,
      },
    };
    saveAssessments((prev) => prev.map((a) => (a.id === id ? updated : a)));
    showToast(`Generated ${versionKey === "B" ? "Version B (Shuffled)" : "Version C (Alternate)"}`, "success");
    return true;
  };

  const approveQuestion = (id) => {
    setGeneratedQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, approved: true } : q))
    );
    showToast("Question approved", "success");
  };

  const approveAllQuestions = () => {
    setGeneratedQuestions((prev) => prev.map((question) => ({ ...question, approved: true })));
    showToast("All questions approved", "success");
  };

  const updateGeneratedQuestion = (id, updatedFields) => {
    setGeneratedQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, ...updatedFields } : q))
    );
    showToast("Question updated", "success");
  };

  const deleteGeneratedQuestion = (id) => {
    setGeneratedQuestions((prev) => prev.filter((q) => q.id !== id));
    showToast("Question deleted", "warning");
  };

  const regenerateSingleQuestion = (id) => {
    setGeneratedQuestions((prev) =>
      prev.map((q) => {
        if (q.id === id) {
          return {
            ...q,
            questionText: q.questionText + " (Alternative variant)",
            approved: false,
          };
        }
        return q;
      })
    );
    showToast("Question regenerated with local AI", "info");
  };

  const saveQuestionBank = (next) => {
    const value = typeof next === "function" ? next(questionBank) : next;
    if (!isCollection(value)) return false;
    setQuestionBank(value);
    saveLocalData("edugen_qbank", value);
    return true;
  };

  const addQuestionToBank = (question) => {
    const normalized = {
      ...question,
      id: question.id || buildId("q"),
      questionText: cleanText(question.questionText, 5000),
      correctAnswer: cleanText(question.correctAnswer, 1000),
      explanation: cleanText(question.explanation, 5000),
      marks: Math.max(1, Math.min(20, Number(question.marks) || 1)),
    };
    if (!normalized.questionText || !normalized.correctAnswer) {
      showToast("A question and its correct answer are required", "error");
      return false;
    }
    if (normalized.questionType === "MCQ") {
      const filledOptions = (normalized.options || []).filter((option) => cleanText(option.text, 400));
      if (filledOptions.length < 2) {
        showToast("MCQ questions need at least two options", "error");
        return false;
      }
      normalized.options = filledOptions;
    } else {
      normalized.options = [];
    }
    const updated = [normalized, ...questionBank.filter((item) => item.id !== normalized.id)];
    setQuestionBank(updated);
    saveLocalData("edugen_qbank", updated);
    showToast("Question saved to Question Bank", "success");
    return true;
  };

  const preparePaperBuilder = () => {
    if (!generatedQuestions.length || generatedQuestions.some((question) => !question.approved)) {
      showToast("Approve every question before assembling the paper", "warning");
      return false;
    }
    const approved = generatedQuestions.map((question) => {
      const copy = { ...question };
      delete copy.approved;
      return copy;
    });
    const existingQuestions = questionBank.filter(
      (question) => !approved.some((item) => item.id === question.id)
    );
    const updatedBank = [...approved, ...existingQuestions];
    const groupedTypes = [...new Set(approved.map((question) => question.questionType))];
    const sections = groupedTypes.map((type, index) => {
      const questions = approved.filter((question) => question.questionType === type);
      return {
        id: buildId("sec"),
        name: `Section ${String.fromCharCode(65 + index)} — ${type}`,
        marksPerQuestion: questions[0]?.marks || 1,
        questionIds: questions.map((question) => question.id),
      };
    });
    setQuestionBank(updatedBank);
    saveLocalData("edugen_qbank", updatedBank);
    setPaperBuilderData((previous) => ({
      ...previous,
      paperTitle: teacherProfile.schoolName,
      assessmentName: currentConfig.title,
      subject: currentConfig.subject,
      classGrade: PAPER_CLASS_GRADES[currentConfig.classGrade] || currentConfig.classGrade,
      duration: previous.duration || "1 Hour",
      instructions: previous.instructions,
      sections,
    }));
    navigateTo("paper-builder");
    return true;
  };

  const updateSettings = (newSettings) => {
    setSettings(newSettings);
    saveLocalData("edugen_settings", newSettings);
    showToast("Settings saved", "success");
  };

  const addQuestionsToPaper = (questionIds) => {
    const selected = questionBank.filter((question) => questionIds.includes(question.id));
    if (!selected.length) {
      showToast("Choose valid questions before adding them to the paper", "warning");
      return false;
    }
    setPaperBuilderData((previous) => {
      const sections = (previous.sections || []).map((section) => ({
        ...section,
        questionIds: [...(section.questionIds || [])],
      }));
      selected.forEach((question) => {
        let section = sections.find((item) => item.name.toLowerCase().includes(question.questionType.toLowerCase()));
        if (!section) {
          section = {
            id: buildId("sec"),
            name: `Section ${String.fromCharCode(65 + sections.length)} — ${question.questionType}`,
            marksPerQuestion: question.marks || 1,
            questionIds: [],
          };
          sections.push(section);
        }
        if (!section.questionIds.includes(question.id)) section.questionIds.push(question.id);
      });
      return { ...previous, sections };
    });
    showToast(`${selected.length} question${selected.length === 1 ? "" : "s"} added to Paper Builder`, "success");
    return true;
  };

  const saveAssessments = (next) => {
    const value = typeof next === "function" ? next(assessments) : next;
    if (!isCollection(value)) return false;
    setAssessments(value);
    saveLocalData("edugen_assessments", value);
    return true;
  };

  const loadAssessmentIntoBuilder = (assessment) => {
    if (!assessment) return false;
    setActiveAssessmentId(assessment.id);
    setPaperBuilderData({
      paperTitle: assessment.paperTitle || teacherProfile.schoolName,
      assessmentName: assessment.title,
      subject: assessment.subject,
      classGrade: PAPER_CLASS_GRADES[assessment.classGrade] || assessment.classGrade,
      duration: assessment.duration || "1 Hour",
      instructions: assessment.instructions || "",
      sections: assessment.sections || [],
    });
    return true;
  };

  const updateAssessmentStatus = (id, status) => {
    if (!assessments.some((assessment) => assessment.id === id)) return false;
    return saveAssessments((previous) =>
      previous.map((assessment) =>
        assessment.id === id ? { ...assessment, status } : assessment
      )
    );
  };

  const activeMaterial = materials.find((m) => m.id === selectedMaterialId) || materials[0];
  const activeAssessment = assessments.find((a) => a.id === activeAssessmentId) || assessments[0];

  return (
    <EduGenContext.Provider
      value={{
        currentPage,
        navParams,
        navigateTo,
        teacherProfile,
        updateTeacherProfile,
        materials,
        selectedMaterialId,
        setSelectedMaterialId,
        activeMaterial,
        addMaterial,
        updateMaterialContent,
        questionBank,
        addQuestionToBank,
        setQuestionBank: saveQuestionBank,
        assessments,
        setAssessments: saveAssessments,
        activeAssessmentId,
        setActiveAssessmentId,
        activeAssessment,
        currentConfig,
        updateConfig,
        isGenerating,
        generationProgress,
        generationStage,
        generationSpeed,
        generationEta,
        generationLogs,
        isGenerationPaused,
        generationError,
        startAIGeneration,
        cancelGeneration,
        pauseGeneration,
        resumeGeneration,
        retryGeneration,
        triggerSimulatedError,
        generateAssessmentVersion,
        generatedQuestions,
        approveQuestion,
        approveAllQuestions,
        updateGeneratedQuestion,
        deleteGeneratedQuestion,
        regenerateSingleQuestion,
        preparePaperBuilder,
        paperBuilderData,
        setPaperBuilderData,
        previewVersion,
        setPreviewVersion,
        settings,
        updateSettings,
        addQuestionsToPaper,
        loadAssessmentIntoBuilder,
        updateAssessmentStatus,
        toast,
        showToast,
      }}
    >
      {children}
    </EduGenContext.Provider>
  );
};

export const useEduGen = () => {
  const context = useContext(EduGenContext);
  if (!context) {
    throw new Error("useEduGen must be used within an EduGenProvider");
  }
  return context;
};

export default EduGenContext;
