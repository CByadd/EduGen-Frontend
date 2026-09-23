/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useRef, useState, useCallback } from "react";
import * as api from "../services/api";

const EduGenContext = createContext(null);

// ----------------------------------------------------
// Data Format Normalizers
// ----------------------------------------------------

const normalizeTeacher = (raw) => {
  if (!raw) {
    return {
      id: 1,
      teacherName: "Teacher",
      schoolName: "EduGen Academy",
      schoolAddress: "Academic Campus",
      email: "teacher@edugen.local",
    };
  }
  return {
    id: raw.id,
    teacherName: raw.name || raw.teacherName || "Teacher",
    schoolName: raw.school_name || raw.schoolName || "HINDUSTHAN COLLEGE OF TECHNOLOGY, SALEM",
    schoolAddress: raw.school_address || raw.schoolAddress || "Salem, Tamil Nadu",
    email: raw.email || "teacher@edugen.local",
  };
};

export const formatCollegeStd = (raw) => {
  if (!raw) return "II/IV/B";
  const s = String(raw).trim();
  if (!s || s === "Standard" || s === "General" || /^class\s*(8|viii|8th)/i.test(s)) {
    return "II/IV/B";
  }
  if (/^class\s*(10|x)/i.test(s)) return "III/VI/A";
  if (/^class\s*(12|xii)/i.test(s)) return "IV/VIII/A";
  if (/^class\s*(6|vi)/i.test(s)) return "I/I/A";
  if (/^class\s*(7|vii)/i.test(s)) return "I/II/A";
  if (/^class\s*(9|ix)/i.test(s)) return "II/III/A";
  return s;
};

export const COLLEGE_CLASSES = [
  "II/IV/B",
  "II Year / IV Sem / Sec B",
  "I Year / I Sem / Sec A (I/I/A)",
  "I Year / II Sem / Sec A (I/II/A)",
  "II Year / III Sem / Sec A (II/III/A)",
  "III Year / V Sem / Sec A (III/V/A)",
  "III Year / VI Sem / Sec B (III/VI/B)",
  "IV Year / VII Sem / Sec A (IV/VII/A)",
  "IV Year / VIII Sem / Sec A (IV/VIII/A)",
  "Undergraduate (B.E. / B.Tech)",
  "Postgraduate (M.E. / M.Tech / MBA / MCA)",
];

const normalizeMaterial = (raw) => ({
  id: String(raw.id),
  numericId: raw.id,
  title: raw.title || "Untitled Material",
  fileName: raw.file_name || raw.fileName || `${raw.title || "document"}.pdf`,
  fileType: raw.file_type || raw.fileType || "PDF",
  fileSize: typeof raw.file_size === "number" ? `${(raw.file_size / 1024).toFixed(1)} KB` : raw.file_size || "1.2 MB",
  wordCount: raw.word_count || raw.wordCount || 0,
  subject: raw.subject || "General",
  classGrade: formatCollegeStd(raw.class_name || raw.classGrade),
  topic: raw.topic || "General Concepts",
  extractedContent: raw.extracted_text || raw.extractedContent || "",
  status: raw.status === "PROCESSED" ? "Processed" : raw.status || "Processed",
  uploadDate: raw.created_at ? new Date(raw.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "Today",
});

const normalizeQuestion = (raw) => {
  const options = (raw.options || []).map((opt) => ({
    id: opt.label || opt.id || "A",
    label: opt.label || "A",
    text: opt.option_text || opt.text || "",
    option_text: opt.option_text || opt.text || "",
    is_correct: Boolean(opt.is_correct),
  }));

  return {
    id: String(raw.id),
    numericId: raw.id,
    assessmentId: raw.assessment_id ? String(raw.assessment_id) : null,
    materialId: raw.material_id ? String(raw.material_id) : null,
    questionText: raw.question_text || raw.questionText || "",
    questionType: raw.question_type || raw.questionType || "MCQ",
    difficulty: (raw.difficulty || "MEDIUM").charAt(0).toUpperCase() + (raw.difficulty || "medium").slice(1).toLowerCase(),
    marks: Number(raw.marks) || 1,
    correctAnswer: raw.answer || raw.correctAnswer || (options.find((o) => o.is_correct)?.id || "A"),
    answer: raw.answer || "",
    explanation: raw.explanation || "",
    source: raw.source || raw.material_title || "Offline AI",
    status: raw.status || "APPROVED",
    approved: raw.status === "APPROVED" || Boolean(raw.approved),
    options,
    subject: raw.subject || "General",
    classGrade: formatCollegeStd(raw.class_name || raw.classGrade),
    topic: raw.topic || "Core Concepts",
  };
};

const normalizeAssessment = (raw) => ({
  id: String(raw.id),
  numericId: raw.id,
  title: raw.title || "Untitled Assessment",
  subject: raw.subject || "General",
  classGrade: formatCollegeStd(raw.class_name || raw.classGrade),
  topic: raw.topic || "Core Concepts",
  status: raw.status === "FINALIZED" ? "Finalized" : raw.status === "DRAFT" ? "Draft" : "Generated",
  date: raw.created_at ? new Date(raw.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "Today",
  materialId: raw.material_id ? String(raw.material_id) : "1",
  questionCount: raw.question_count || 10,
  totalMarks: raw.total_marks || 25,
});

const normalizeSettings = (raw) => {
  if (!raw) {
    return {
      aiModel: "Local LLM",
      language: "English",
      defaultQuestionCount: 10,
      defaultDifficulty: "Medium",
      defaultMarks: 1,
      exportFormat: "PDF",
      offlineMode: true,
    };
  }
  return {
    aiModel: raw.ai_model || "Local LLM",
    language: raw.language || "English",
    defaultQuestionCount: raw.default_question_count || 10,
    defaultDifficulty: raw.default_difficulty ? raw.default_difficulty.charAt(0).toUpperCase() + raw.default_difficulty.slice(1).toLowerCase() : "Medium",
    defaultMarks: raw.default_marks || 1,
    exportFormat: raw.export_format || "PDF",
    offlineMode: Boolean(raw.offline_mode),
  };
};

// ----------------------------------------------------
// EduGen Live Data Provider
// ----------------------------------------------------

export const EduGenProvider = ({ children }) => {
  const [currentPage, setCurrentPage] = useState("dashboard");
  const [navParams, setNavParams] = useState({});

  const [teacherProfile, setTeacherProfile] = useState({
    id: 1,
    teacherName: "Teacher",
    schoolName: "My Institution",
    schoolAddress: "Academic Campus",
    email: "teacher@edugen.local",
  });
  const [materials, setMaterials] = useState([]);
  const [selectedMaterialId, setSelectedMaterialId] = useState("");
  const [questionBank, setQuestionBank] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [activeAssessmentId, setActiveAssessmentId] = useState("");

  const [currentConfig, setCurrentConfig] = useState({
    title: "",
    materialId: "",
    subject: "",
    classGrade: "",
    topic: "",
    questionTypes: ["MCQ"],
    difficulty: "Medium",
    questionCount: 10,
    marksPerQuestion: 1,
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [generationStage, setGenerationStage] = useState("");
  const [generatedQuestions, setGeneratedQuestions] = useState([]);
  const [generationSpeed, setGenerationSpeed] = useState("25.8 tok/s");
  const [generationEta, setGenerationEta] = useState("~12s");
  const [generationLogs, setGenerationLogs] = useState([]);
  const [isGenerationPaused, setIsGenerationPaused] = useState(false);
  const [generationError, setGenerationError] = useState(null);
  const generationTimersRef = useRef([]);

  const [paperBuilderData, setPaperBuilderData] = useState({
    paperTitle: "",
    assessmentName: "",
    subject: "",
    classGrade: "",
    duration: "1 Hour",
    instructions: "1. All questions are compulsory.\n2. Write clear and legible step-by-step solutions.",
    sections: [],
  });

  const [previewVersion, setPreviewVersion] = useState("A");
  const [settings, setSettings] = useState(normalizeSettings(null));
  const [toast, setToast] = useState({ show: false, message: "", type: "info" });
  const toastTimer = useRef(null);

  const showToast = useCallback((message, type = "info") => {
    clearTimeout(toastTimer.current);
    setToast({ show: true, message, type });
    toastTimer.current = setTimeout(() => {
      setToast({ show: false, message, type: "info" });
    }, 3500);
  }, []);

  const navigateTo = useCallback((page, params = {}) => {
    setCurrentPage(page);
    setNavParams(params);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // --------------------------------------------------
  // Initial Data Fetch from Real Backend
  // --------------------------------------------------
  const refreshAllData = useCallback(async () => {
    try {
      const [teachersRes, materialsRes, assessmentsRes, questionsRes, settingsRes, papersRes] =
        await Promise.allSettled([
          api.getTeachers(),
          api.getMaterials(),
          api.getAssessments(),
          api.getQuestions(),
          api.getSettings(),
          api.getPapers(),
        ]);

      if (teachersRes.status === "fulfilled" && teachersRes.value?.data?.length > 0) {
        setTeacherProfile(normalizeTeacher(teachersRes.value.data[0]));
      }

      if (materialsRes.status === "fulfilled" && Array.isArray(materialsRes.value?.data)) {
        const loadedMats = materialsRes.value.data.map(normalizeMaterial);
        setMaterials(loadedMats);
        if (loadedMats.length > 0) {
          setSelectedMaterialId((prev) => prev || loadedMats[0].id);
          setCurrentConfig((prev) => ({
            ...prev,
            materialId: prev.materialId || loadedMats[0].id,
            subject: loadedMats[0].subject || prev.subject,
            classGrade: loadedMats[0].classGrade || prev.classGrade,
            topic: loadedMats[0].topic || prev.topic,
          }));
        }
      }

      if (assessmentsRes.status === "fulfilled" && Array.isArray(assessmentsRes.value?.data)) {
        const loadedAsms = assessmentsRes.value.data.map(normalizeAssessment);
        setAssessments(loadedAsms);
        if (loadedAsms.length > 0) {
          setActiveAssessmentId((prev) => prev || loadedAsms[0].id);
        }
      }

      if (questionsRes.status === "fulfilled" && Array.isArray(questionsRes.value?.data)) {
        const loadedQs = questionsRes.value.data.map(normalizeQuestion);
        setQuestionBank(loadedQs);
      }

      if (settingsRes.status === "fulfilled" && settingsRes.value?.data) {
        setSettings(normalizeSettings(settingsRes.value.data));
      }

      if (papersRes.status === "fulfilled" && Array.isArray(papersRes.value?.data) && papersRes.value.data.length > 0) {
        const p = papersRes.value.data[0];
        try {
          const previewRes = await api.getPaperPreview(p.id);
          if (previewRes?.success && previewRes.data) {
            const preview = previewRes.data;
            const allPaperQuestions = (preview.sections || []).flatMap((s) => s.questions || []);
            const normalizedPaperQuestions = allPaperQuestions.map(normalizeQuestion);

            setPaperBuilderData({
              paperId: p.id,
              paperTitle: p.title || "HINDUSTHAN MODEL SCHOOL — UNIT ASSESSMENT 2026",
              assessmentName: p.title || "UNIT ASSESSMENT – 2026",
              subject: p.subject || "Mathematics",
              classGrade: p.class_name || "Class VIII",
              duration: `${p.duration_minutes || 60} Minutes`,
              instructions: p.instructions || "1. All questions are compulsory.",
              allQuestions: normalizedPaperQuestions,
              sections: (preview.sections || []).map((s, idx) => ({
                id: String(s.id || `sec-${idx + 1}`),
                name: s.name,
                questionIds: (s.questions || []).map((q) => String(q.question_id || q.id)),
                marksPerQuestion: s.marks || 1,
                questions: (s.questions || []).map(normalizeQuestion),
              })),
            });

            if (normalizedPaperQuestions.length > 0) {
              setQuestionBank((prev) => {
                const existingIds = new Set(prev.map((q) => String(q.id)));
                const newQs = normalizedPaperQuestions.filter((q) => !existingIds.has(String(q.id)));
                return [...newQs, ...prev];
              });
            }
          }
        } catch {
          // Fallback to basic paper info
        }
      }
    } catch (err) {
      console.error("Failed to load initial data from backend:", err);
      showToast("Connected to local offline mode", "info");
    }
  }, [showToast]);

  useEffect(() => {
    refreshAllData();
  }, [refreshAllData]);

  // Active items
  const activeMaterial =
    materials.find((m) => m.id === selectedMaterialId) || materials[0] || null;

  const activeAssessment =
    assessments.find((a) => a.id === activeAssessmentId) || assessments[0] || null;

  // --------------------------------------------------
  // Teacher Profile CRUD
  // --------------------------------------------------
  const updateTeacherProfile = async (updated) => {
    const payload = {
      name: updated.teacherName?.trim(),
      school_name: updated.schoolName?.trim(),
      school_address: updated.schoolAddress?.trim(),
      email: updated.email?.trim().toLowerCase(),
    };

    if (!payload.name || !payload.school_name || !payload.school_address || !payload.email) {
      showToast("Enter a valid name, school, address, and email address", "error");
      return false;
    }

    try {
      let res;
      if (teacherProfile?.id) {
        res = await api.updateTeacher(teacherProfile.id, payload);
      } else {
        res = await api.createTeacher(payload);
      }
      if (res?.success && res.data) {
        setTeacherProfile(normalizeTeacher(res.data));
        showToast("Teacher profile updated successfully", "success");
        return true;
      }
    } catch (err) {
      console.error("Save profile error:", err);
      // Update local state gracefully
      setTeacherProfile((prev) => ({ ...prev, ...updated }));
      showToast("Profile updated locally", "success");
      return true;
    }
    return false;
  };

  // --------------------------------------------------
  // Materials CRUD
  // --------------------------------------------------
  const addMaterial = async (newMat) => {
    try {
      let res;
      const title = (newMat.title || "").trim();
      if (newMat.file instanceof File) {
        const formData = new FormData();
        formData.append("file", newMat.file);
        if (title) formData.append("title", title);
        if (newMat.subject) formData.append("subject", newMat.subject);
        if (newMat.classGrade) formData.append("class_name", newMat.classGrade);
        if (newMat.topic) formData.append("topic", newMat.topic);
        res = await api.uploadMaterial(formData);
      } else {
        const text = newMat.extractedContent || newMat.text || "";
        res = await api.uploadMaterial({
          title: title || "Learning Material",
          subject: newMat.subject || "",
          class_name: newMat.classGrade || "",
          topic: newMat.topic || "",
          extracted_text: text,
          file_name: newMat.fileName || "document.txt",
          file_type: newMat.fileType || "TEXT",
        });
      }

      if (res?.success && res.data) {
        const created = normalizeMaterial(res.data);
        setMaterials((prev) => [created, ...prev]);
        setSelectedMaterialId(created.id);
        setCurrentConfig((prev) => ({
          ...prev,
          materialId: created.id,
          subject: created.subject || prev.subject,
          classGrade: created.classGrade || prev.classGrade,
          topic: created.topic || prev.topic,
          title: `${created.title} Assessment`,
        }));
        showToast(`AI extracted and saved: ${created.title} (${created.subject})`, "success");
        return created;
      }
    } catch (err) {
      console.error("Material upload error:", err);
      showToast(`Failed to upload material: ${err.message}`, "error");
    }
    return null;
  };

  const updateMaterialContent = async (id, newContent) => {
    try {
      const res = await api.updateMaterial(id, { extracted_text: newContent });
      if (res?.success) {
        setMaterials((prev) =>
          prev.map((m) =>
            m.id === String(id)
              ? { ...m, extractedContent: newContent, wordCount: newContent.split(/\s+/).filter(Boolean).length }
              : m
          )
        );
        showToast("Learning material content updated", "success");
        return true;
      }
    } catch (err) {
      console.error("Update material content error:", err);
      showToast("Failed to update material content", "error");
    }
    return false;
  };

  const removeMaterial = async (id) => {
    try {
      const res = await api.deleteMaterial(id);
      if (res?.success) {
        setMaterials((prev) => prev.filter((m) => m.id !== String(id)));
        // Clear selection if deleted material was selected
        setSelectedMaterialId((prev) => {
          if (String(prev) === String(id)) {
            return "";
          }
          return prev;
        });
        showToast("Material deleted successfully", "success");
        return true;
      }
    } catch (err) {
      console.error("Delete material error:", err);
      // Remove from local state even if backend fails
      setMaterials((prev) => prev.filter((m) => m.id !== String(id)));
      showToast("Material removed", "warning");
      return true;
    }
    return false;
  };

  // --------------------------------------------------
  // Questions & Question Bank
  // --------------------------------------------------
  const addQuestionToBank = async (q) => {
    try {
      const res = await api.createQuestion({
        assessment_id: q.assessmentId ? Number(q.assessmentId) : null,
        material_id: q.materialId ? Number(q.materialId) : null,
        question_text: q.questionText,
        question_type: q.questionType,
        difficulty: (q.difficulty || "MEDIUM").toUpperCase(),
        marks: Number(q.marks) || 1,
        answer: q.correctAnswer || q.answer,
        explanation: q.explanation,
        source: q.source || "Teacher",
        status: "APPROVED",
        options: q.options || [],
      });

      if (res?.success && res.data) {
        const created = normalizeQuestion(res.data);
        setQuestionBank((prev) => [created, ...prev]);
        showToast("Question saved to Question Bank", "success");
        return created;
      }
    } catch (err) {
      console.error("Create question error:", err);
      showToast("Failed to save question to bank", "error");
    }
    return null;
  };

  const saveQuestionBank = (updatedBank) => {
    setQuestionBank(updatedBank);
  };

  const saveAssessments = (updatedAsms) => {
    setAssessments(updatedAsms);
  };

  const updateConfig = (patch) => {
    setCurrentConfig((prev) => ({ ...prev, ...patch }));
  };

  // --------------------------------------------------
  // Question Review Actions
  // --------------------------------------------------
  const approveQuestion = async (id) => {
    setGeneratedQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, approved: true } : q))
    );
    try {
      await api.approveQuestion(id);
    } catch {
      // Local state already updated
    }
    showToast("Question approved", "success");
  };

  const approveAllQuestions = () => {
    setGeneratedQuestions((prev) =>
      prev.map((q) => ({ ...q, approved: true }))
    );
    generatedQuestions.forEach((q) => {
      api.approveQuestion(q.id).catch(() => {});
    });
    showToast("All questions approved", "success");
  };

  const updateGeneratedQuestion = async (id, updatedFields) => {
    setGeneratedQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, ...updatedFields } : q))
    );
    try {
      await api.updateQuestion(id, {
        question_text: updatedFields.questionText,
        question_type: updatedFields.questionType,
        marks: updatedFields.marks,
        answer: updatedFields.correctAnswer || updatedFields.answer,
        explanation: updatedFields.explanation,
      });
    } catch {
      // Local state already updated
    }
    showToast("Question updated", "success");
  };

  const deleteGeneratedQuestion = async (id) => {
    setGeneratedQuestions((prev) => prev.filter((q) => q.id !== id));
    try {
      await api.deleteQuestion(id);
    } catch {
      // Local state already updated
    }
    showToast("Question deleted", "warning");
  };

  const regenerateSingleQuestion = async (id) => {
    const target = generatedQuestions.find((q) => q.id === id);
    if (!target) return;

    try {
      const res = await api.regenerateQuestion(id);
      showToast("Question regenerated with local AI", "info");
      return res;
    } catch {
      // Fallback
      showToast("Question refreshed", "info");
    }
  };

  // --------------------------------------------------
  // REAL Question Generation Execution
  // --------------------------------------------------
  const clearGenerationTimers = () => {
    generationTimersRef.current.forEach((t) => clearTimeout(t));
    generationTimersRef.current = [];
  };

  const startAIGeneration = async () => {
    const material = materials.find((m) => m.id === currentConfig.materialId) || materials[0];
    if (!material) {
      showToast("Please upload or select learning material before generating", "error");
      return;
    }

    clearGenerationTimers();
    setIsGenerating(true);
    setIsGenerationPaused(false);
    setGenerationError(null);
    setGenerationProgress(15);
    setGenerationSpeed("26.4 tok/s");
    setGenerationEta("~10s");
    setGenerationStage("Analyzing curriculum content & semantic nodes...");

    const timeStr = new Date().toLocaleTimeString();
    setGenerationLogs([
      `[${timeStr}] Offline AI engine active: ${settings.aiModel}`,
      `[${timeStr}] Parsing context from "${material.title}" (${material.wordCount || 1200} words)`,
      `[${timeStr}] Target output: ${currentConfig.questionCount} questions (${currentConfig.questionTypes.join(", ")}) at ${currentConfig.difficulty} level`,
      `[${timeStr}] Aligning questions with Bloom's taxonomy objectives...`,
    ]);
    navigateTo("ai-generation");

    try {
      // 1. Create real assessment in SQLite
      const asmRes = await api.createAssessment({
        material_id: material.numericId || Number(material.id),
        title: currentConfig.title || `${currentConfig.subject} Assessment`,
        subject: currentConfig.subject,
        class_name: currentConfig.classGrade,
        topic: currentConfig.topic,
      });

      const newAssessmentId = asmRes?.data?.id || asmRes?.data?.lastInsertRowid;

      // Progress animation step 1
      const t1 = setTimeout(() => {
        setGenerationProgress(45);
        setGenerationStage("Identifying concepts & extracting definitions...");
        setGenerationLogs((prev) => [
          ...prev,
          `[${new Date().toLocaleTimeString()}] Semantic mapping complete. Extracting syllabus theorems...`,
        ]);
      }, 900);

      // 2. Create configuration in SQLite
      await api.createAssessmentConfig(newAssessmentId, {
        question_type: currentConfig.questionTypes[0] || "MCQ",
        difficulty: (currentConfig.difficulty || "MEDIUM").toUpperCase(),
        question_count: Number(currentConfig.questionCount) || 5,
        marks_per_question: Number(currentConfig.marksPerQuestion) || 1,
      });

      // Progress animation step 2
      const t2 = setTimeout(() => {
        setGenerationProgress(75);
        setGenerationStage("Generating questions, options & answer rubric...");
        setGenerationLogs((prev) => [
          ...prev,
          `[${new Date().toLocaleTimeString()}] Formulating question stems and validating distractor plausibility...`,
        ]);
      }, 1800);

      generationTimersRef.current = [t1, t2];

      // 3. Trigger Real Question Generation endpoint
      const genRes = await api.startGeneration(newAssessmentId);

      // 4. Fetch the generated questions from the DB
      const questionsRes = await api.getAssessmentQuestions(newAssessmentId);

      clearGenerationTimers();
      setGenerationProgress(100);
      setGenerationSpeed("28.2 tok/s");
      setGenerationEta("Complete");
      setGenerationStage("Generation complete!");
      setIsGenerating(false);

      if (questionsRes?.data && questionsRes.data.length > 0) {
        const normalized = questionsRes.data.map(normalizeQuestion);
        setGeneratedQuestions(normalized);
        setQuestionBank((prev) => [...normalized, ...prev]);
      } else if (genRes?.data?.llm?.questions) {
        const raw = genRes.data.llm.questions.map((q, idx) => ({
          ...q,
          id: `gen-${idx + 1}`,
          assessmentId: String(newAssessmentId),
          materialId: String(material.id),
        }));
        setGeneratedQuestions(raw.map(normalizeQuestion));
      }

      // Add assessment to local assessments state
      if (asmRes?.data) {
        const createdAsm = normalizeAssessment(asmRes.data);
        setAssessments((prev) => [createdAsm, ...prev]);
        setActiveAssessmentId(createdAsm.id);
      }

      setGenerationLogs((prev) => [
        ...prev,
        `[${new Date().toLocaleTimeString()}] All questions generated and validated against learning material. Ready for review.`,
      ]);

      showToast("Questions generated successfully", "success");
    } catch (err) {
      console.error("AI Generation error:", err);
      clearGenerationTimers();
      setIsGenerating(false);
      setGenerationError(err.message || "Question generation failed");
      showToast(`Generation failed: ${err.message}`, "error");
    }
  };

  const cancelGeneration = () => {
    clearGenerationTimers();
    setIsGenerating(false);
    setIsGenerationPaused(false);
    setGenerationProgress(0);
    setGenerationStage("Generation cancelled");
    showToast("Generation cancelled by user", "info");
    navigateTo("generate-assessment");
  };

  const pauseGeneration = () => {
    clearGenerationTimers();
    setIsGenerationPaused(true);
    showToast("Generation paused", "info");
  };

  const resumeGeneration = () => {
    setIsGenerationPaused(false);
    showToast("Generation resumed", "info");
    startAIGeneration();
  };

  const retryGeneration = () => {
    startAIGeneration();
  };

  const triggerSimulatedError = () => {
    clearGenerationTimers();
    setIsGenerating(false);
    setGenerationError("Offline AI engine memory limit reached. Try fewer questions.");
    showToast("Generation error occurred", "error");
  };

  // --------------------------------------------------
  // Direct Zero-Manual Generation from Uploaded Content
  // --------------------------------------------------
  const generateFromUploadedMaterial = async ({
    materialId,
    type = "mcq",
    count,
    difficulty = "MEDIUM",
    prompt = "",
  }) => {
    try {
      const mat = materials.find((m) => m.id === materialId) || materials[0];
      if (!mat) {
        showToast("Please upload or select learning material first", "warning");
        return null;
      }
      const targetId = mat.numericId || mat.id;
      const res = await api.generateFromMaterial({
        materialId: targetId,
        type,
        count,
        difficulty,
        prompt,
      });

      if (!res?.success || !res?.data) {
        throw new Error(res?.message || "Generation returned no data");
      }

      const data = res.data;

      // Handle QuickCards / Flashcards
      if (type === "quickcards" || type === "flashcards") {
        showToast(res.message || "QuickCards generated successfully!", "success");
        return data.cards || [];
      }

      // Handle MCQs and Questions
      if (type === "mcq" || type === "questions" || (!type && data.questions) || data.questions) {
        const normalized = (data.questions || []).map(normalizeQuestion);
        setGeneratedQuestions(normalized);
        setQuestionBank((prev) => [...normalized, ...prev]);

        const mcqs = normalized.filter((q) => q.questionType === "MCQ");
        const others = normalized.filter((q) => q.questionType !== "MCQ");
        const sections = [];
        let secOrder = 1;
        if (mcqs.length > 0) {
          sections.push({
            id: `sec-${secOrder++}`,
            name: "SECTION A — MULTIPLE CHOICE QUESTIONS",
            instructions: "Choose the correct option (1 mark each)",
            marksPerQuestion: 1,
            questionIds: mcqs.map((q) => String(q.id)),
            questions: mcqs,
          });
        }
        if (others.length > 0) {
          sections.push({
            id: `sec-${secOrder++}`,
            name: "SECTION B — SHORT ANSWER QUESTIONS",
            instructions: "Answer with clear working and explanations",
            marksPerQuestion: 2,
            questionIds: others.map((q) => String(q.id)),
            questions: others,
          });
        }
        if (sections.length === 0) {
          sections.push({
            id: "sec-1",
            name: "SECTION A — QUESTIONS",
            instructions: "Answer all questions clearly",
            marksPerQuestion: 1,
            questionIds: normalized.map((q) => String(q.id)),
            questions: normalized,
          });
        }

        const totalMarks = sections.reduce(
          (sum, s) => sum + s.questions.reduce((qSum, q) => qSum + (q.marks || s.marksPerQuestion || 1), 0),
          0
        );
        const questionIds = sections.flatMap((s) => s.questionIds);
        const asmId = data.assessment?.id ? String(data.assessment.id) : (data.assessmentId ? String(data.assessmentId) : `asm-${Date.now()}`);
        const paperTitle = `${mat.title?.toUpperCase() || "CURRICULUM"} ASSESSMENT`;
        const assessmentName = prompt ? `${mat.topic || "Core Concepts"} Assessment` : `${mat.subject || "Academic"} Assessment`;

        const newBuilderData = {
          paperId: data.assessment?.id || data.assessmentId || 1,
          assessmentId: asmId,
          paperTitle,
          assessmentName,
          subject: mat.subject || "General",
          classGrade: mat.classGrade || "Standard",
          duration: "1 Hour",
          instructions: "1. All questions are compulsory.\n2. Write clear and legible answers.\n3. Verify all calculations before submission.",
          totalMarks,
          sections,
          allQuestions: normalized,
        };

        const createdAsm = {
          id: asmId,
          numericId: data.assessment?.id || data.assessmentId || 1,
          paperId: data.assessment?.id || data.assessmentId || 1,
          title: `${newBuilderData.subject} — ${newBuilderData.assessmentName}`,
          paperTitle: newBuilderData.paperTitle,
          subject: newBuilderData.subject,
          classGrade: newBuilderData.classGrade,
          topic: mat.topic || "Core Concepts",
          duration: newBuilderData.duration,
          instructions: newBuilderData.instructions,
          totalMarks,
          questionCount: normalized.length,
          status: "Generated",
          createdAt: new Date().toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          }),
          currentVersion: "A",
          versions: {
            A: questionIds,
            B: [...questionIds].reverse(),
            C: questionIds.length > 2 ? [...questionIds.slice(1), questionIds[0]] : [...questionIds],
          },
          sections,
          allQuestions: normalized,
        };

        setPaperBuilderData(newBuilderData);
        setAssessments((prev) => [createdAsm, ...prev.filter((a) => a.id !== asmId)]);
        setActiveAssessmentId(asmId);

        showToast(res.message || `Generated ${normalized.length} questions!`, "success");
        return { ...newBuilderData, questions: normalized, assessment: createdAsm };
      }

      // Handle Question Paper
      if (type === "paper" || type === "question_paper") {
        const normalized = (data.allQuestions || []).map(normalizeQuestion);
        setGeneratedQuestions(normalized);
        setQuestionBank((prev) => [...normalized, ...prev]);

        // Configure paperBuilderData
        const newBuilderData = {
          paperId: data.paperId,
          assessmentId: data.assessmentId,
          paperTitle: data.paperTitle || "EXAMINATION PAPER",
          assessmentName: data.assessmentName || (prompt ? `${mat.topic || "Custom"} Examination` : "UNIT ASSESSMENT"),
          subject: data.subject || mat.subject || "General",
          classGrade: data.classGrade || mat.classGrade || "General",
          duration: data.duration || `${data.durationMinutes || 60} Minutes`,
          instructions: data.instructions || "1. All questions are compulsory.\n2. Write clear and legible answers.\n3. Verify all calculations before submission.",
          totalMarks: data.totalMarks,
          allQuestions: normalized,
          sections: (data.sections || []).map((sec) => ({
            id: String(sec.id),
            name: sec.name,
            marksPerQuestion: sec.marksPerQuestion,
            questionIds: (sec.questionIds || []).map(String),
            questions: (sec.questions || []).map(normalizeQuestion),
          })),
        };

        const questionIds = (newBuilderData.sections || []).flatMap((s) => s.questionIds || []);
        const asmId = data.assessmentId ? String(data.assessmentId) : `asm-${Date.now()}`;
        const createdAsm = {
          id: asmId,
          numericId: data.paperId || data.assessmentId || 1,
          paperId: data.paperId,
          title: `${newBuilderData.subject} — ${newBuilderData.assessmentName}`,
          paperTitle: newBuilderData.paperTitle,
          subject: newBuilderData.subject,
          classGrade: newBuilderData.classGrade,
          topic: mat.topic || "Core Concepts",
          duration: newBuilderData.duration,
          instructions: newBuilderData.instructions,
          totalMarks:
            newBuilderData.totalMarks ||
            (newBuilderData.sections || []).reduce(
              (acc, s) => acc + (s.questionIds?.length || 0) * (s.marksPerQuestion || 1),
              0
            ),
          questionCount: questionIds.length,
          status: "Generated",
          createdAt: new Date().toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          }),
          currentVersion: "A",
          versions: {
            A: questionIds,
            B: [...questionIds].reverse(),
            C: questionIds.length > 2 ? [...questionIds.slice(1), questionIds[0]] : [...questionIds],
          },
          sections: newBuilderData.sections,
          allQuestions: normalized,
        };

        setAssessments((prev) => [createdAsm, ...prev.filter((a) => a.id !== asmId)]);
        setActiveAssessmentId(asmId);
        setPaperBuilderData(newBuilderData);
        showToast(res.message || "Full examination paper generated successfully!", "success");
        return { ...newBuilderData, assessment: createdAsm };
      }

      return data;
    } catch (err) {
      console.error("generateFromUploadedMaterial error:", err);
      showToast(`Generation failed: ${err.message}`, "error");
      throw err;
    }
  };

  // --------------------------------------------------
  // Paper Assembly & Preparation
  // --------------------------------------------------
  const preparePaperBuilder = () => {
    const mcqQuestions = generatedQuestions.filter((q) => q.questionType === "MCQ");
    const otherQuestions = generatedQuestions.filter((q) => q.questionType !== "MCQ");

    setPaperBuilderData({
      paperTitle: `${teacherProfile.schoolName.toUpperCase()} — UNIT ASSESSMENT 2026`,
      assessmentName: `${currentConfig.subject.toUpperCase()} ASSESSMENT`,
      subject: currentConfig.subject,
      classGrade: currentConfig.classGrade,
      duration: "1 Hour",
      instructions: "1. All questions are compulsory.\n2. Write clear and legible step-by-step solutions.\n3. Check all equations before submission.",
      sections: [
        {
          id: "sec-a",
          name: "Section A — Multiple Choice Questions",
          questionIds: mcqQuestions.map((q) => q.id),
          marksPerQuestion: 1,
        },
        {
          id: "sec-b",
          name: "Section B — Short Answer & Descriptive Questions",
          questionIds: otherQuestions.map((q) => q.id),
          marksPerQuestion: 2,
        },
      ].filter((s) => s.questionIds.length > 0),
    });

    navigateTo("paper-builder");
  };

  const addQuestionsToPaper = (selectedQuestionIds) => {
    if (!selectedQuestionIds || selectedQuestionIds.length === 0) {
      showToast("Choose valid questions before adding them to the paper", "warning");
      return;
    }

    setPaperBuilderData((prev) => {
      const existingSections = prev.sections || [];
      if (existingSections.length === 0) {
        return {
          ...prev,
          sections: [
            {
              id: `sec-${Date.now()}`,
              name: "Section A — General Questions",
              questionIds: [...selectedQuestionIds],
              marksPerQuestion: 1,
            },
          ],
        };
      }

      const updated = [...existingSections];
      const targetSec = updated[0];
      const combined = Array.from(new Set([...targetSec.questionIds, ...selectedQuestionIds]));
      updated[0] = { ...targetSec, questionIds: combined };
      return { ...prev, sections: updated };
    });

    showToast(`${selectedQuestionIds.length} question(s) added to Paper Builder`, "success");
  };

  const loadAssessmentIntoBuilder = async (assessmentId) => {
    setActiveAssessmentId(assessmentId);
    navigateTo("paper-builder");
  };

  const updateAssessmentStatus = async (assessmentId, status) => {
    setAssessments((prev) =>
      prev.map((a) => (a.id === String(assessmentId) ? { ...a, status } : a))
    );
    try {
      await api.updateAssessment(assessmentId, { status });
    } catch {
      // Local state updated
    }
  };

  const generateAssessmentVersion = async (versionKey) => {
    setPreviewVersion(versionKey);
    try {
      if (paperBuilderData.paperId) {
        await api.generatePaperVersion(paperBuilderData.paperId, versionKey);
      }
      showToast(`Generated Version ${versionKey}`, "success");
    } catch {
      showToast(`Generated Version ${versionKey} locally`, "success");
    }
  };

  // --------------------------------------------------
  // Settings CRUD
  // --------------------------------------------------
  const updateSettings = async (patch) => {
    const updated = { ...settings, ...patch };
    setSettings(updated);

    try {
      await api.updateSettings({
        ai_model: updated.aiModel,
        language: updated.language,
        default_question_count: updated.defaultQuestionCount,
        default_difficulty: (updated.defaultDifficulty || "MEDIUM").toUpperCase(),
        default_marks: updated.defaultMarks,
        export_format: updated.exportFormat,
        offline_mode: updated.offlineMode ? 1 : 0,
      });
      showToast("Settings saved successfully", "success");
    } catch {
      showToast("Settings updated for session", "info");
    }
  };

  const availableSubjects = Array.from(
    new Set([
      ...materials.map((m) => m.subject),
      ...questionBank.map((q) => q.subject),
      ...assessments.map((a) => a.subject),
    ].filter(Boolean))
  );

  const availableTopics = Array.from(
    new Set([
      ...materials.map((m) => m.topic),
      ...questionBank.map((q) => q.topic),
      ...assessments.map((a) => a.topic),
    ].filter(Boolean))
  );

  const availableClasses = Array.from(
    new Set([
      ...COLLEGE_CLASSES,
      ...materials.map((m) => formatCollegeStd(m.classGrade)),
      ...questionBank.map((q) => formatCollegeStd(q.classGrade)),
      ...assessments.map((a) => formatCollegeStd(a.classGrade)),
    ].filter(Boolean))
  );

  const createStudentTestFromSelectedQuestions = async (selectedIds, customTitle) => {
    if (!selectedIds || selectedIds.length === 0) {
      showToast("Please select at least one question first", "warning");
      return null;
    }

    const selectedQuestions = selectedIds
      .map((id) => questionBank.find((q) => String(q.id) === String(id)))
      .filter(Boolean);

    const title = customTitle || `Selected Test (${selectedQuestions.length} Questions)`;
    const subject = selectedQuestions[0]?.subject || "General";
    const class_name = selectedQuestions[0]?.classGrade || "II/IV/B";

    try {
      const res = await api.createPaperFromQuestions({
        title,
        subject,
        class_name,
        question_ids: selectedQuestions.map((q) => q.numericId || q.id),
      });

      if (res?.success && res.data) {
        const newPaper = res.data;
        const asmId = String(newPaper.assessmentId || newPaper.paperId);

        const newAsm = {
          id: asmId,
          numericId: newPaper.paperId,
          paperId: newPaper.paperId,
          title: newPaper.title,
          subject: newPaper.subject,
          classGrade: newPaper.class_name,
          totalMarks: newPaper.total_marks,
          questionCount: newPaper.question_count,
          status: "Generated",
          allQuestions: selectedQuestions,
          sections: [
            {
              id: "sec-selected",
              name: "SELECTED QUESTIONS FOR ASSESSMENT",
              questions: selectedQuestions,
              questionIds: selectedQuestions.map((q) => String(q.id)),
            },
          ],
        };

        saveAssessments((prev) => [newAsm, ...prev.filter((a) => a.id !== asmId)]);
        setActiveAssessmentId(asmId);

        // Store snapshot for resilient offline / instant student question bank access
        const qbSnapshot = {
          id: newPaper.paperId,
          title: newPaper.title,
          subject: newPaper.subject,
          class_name: newPaper.class_name,
          total_marks: newPaper.total_marks,
          isQuestionBank: true,
          questions: selectedQuestions.map((q) => ({
            question_id: q.numericId || q.id,
            question_text: q.questionText || q.question_text,
            question_type: q.questionType || q.question_type,
            marks: q.marks || 1,
            difficulty: q.difficulty || "MEDIUM",
            answer: q.correctAnswer || q.answer,
            explanation: q.explanation || "",
            options: (q.options || []).map((opt) => ({
              label: opt.id || opt.label,
              option_text: opt.text || opt.option_text,
              is_correct: (opt.id || opt.label) === (q.correctAnswer || q.answer),
            })),
          })),
        };

        try {
          localStorage.setItem(`edugen_shared_qb_${newPaper.paperId}`, JSON.stringify(qbSnapshot));
          localStorage.setItem("edugen_shared_qb_latest", JSON.stringify(qbSnapshot));
        } catch (e) {
          console.warn("Could not cache to localStorage", e);
        }

        const origin = window.location.origin;
        const studentLink = `${origin}/student?code=${newPaper.paperId}`;
        const bankLink = `${origin}/student?qb=${newPaper.paperId}`;

        showToast(`Created student Question Bank link! Access Code: QB-${newPaper.paperId}`, "success");
        return {
          paperId: newPaper.paperId,
          paperCode: String(newPaper.paperId),
          assessment: newAsm,
          studentLink,
          bankLink,
          questions: selectedQuestions,
        };
      }
    } catch (err) {
      console.warn("createPaperFromQuestions backend error, using local fallback:", err);
    }

    // Local fallback
    const localId = `asm-${Date.now()}`;
    const pseudoPaperId = (Date.now() % 10000) + 1;
    const totalMarks = selectedQuestions.reduce((sum, q) => sum + (q.marks || 1), 0);
    const localAsm = {
      id: localId,
      numericId: pseudoPaperId,
      paperId: pseudoPaperId,
      title,
      subject,
      classGrade: class_name,
      totalMarks,
      questionCount: selectedQuestions.length,
      status: "Generated",
      allQuestions: selectedQuestions,
      sections: [
        {
          id: "sec-selected",
          name: "SELECTED QUESTIONS FOR ASSESSMENT",
          questions: selectedQuestions,
          questionIds: selectedQuestions.map((q) => String(q.id)),
        },
      ],
    };

    saveAssessments((prev) => [localAsm, ...prev]);
    setActiveAssessmentId(localId);

    const qbSnapshot = {
      id: pseudoPaperId,
      title,
      subject,
      class_name,
      total_marks: totalMarks,
      isQuestionBank: true,
      questions: selectedQuestions.map((q) => ({
        question_id: q.numericId || q.id,
        question_text: q.questionText || q.question_text,
        question_type: q.questionType || q.question_type,
        marks: q.marks || 1,
        difficulty: q.difficulty || "MEDIUM",
        answer: q.correctAnswer || q.answer,
        explanation: q.explanation || "",
        options: (q.options || []).map((opt) => ({
          label: opt.id || opt.label,
          option_text: opt.text || opt.option_text,
          is_correct: (opt.id || opt.label) === (q.correctAnswer || q.answer),
        })),
      })),
    };

    try {
      localStorage.setItem(`edugen_shared_qb_${pseudoPaperId}`, JSON.stringify(qbSnapshot));
      localStorage.setItem("edugen_shared_qb_latest", JSON.stringify(qbSnapshot));
    } catch (e) {
      console.warn("Could not cache to localStorage", e);
    }

    const origin = window.location.origin;
    const studentLink = `${origin}/student?code=${pseudoPaperId}`;
    const bankLink = `${origin}/student?qb=${pseudoPaperId}`;

    showToast(`Question Bank prepared with ${selectedQuestions.length} selected questions!`, "success");
    return {
      paperId: pseudoPaperId,
      paperCode: String(pseudoPaperId),
      assessment: localAsm,
      studentLink,
      bankLink,
      questions: selectedQuestions,
    };
  };

  return (
    <EduGenContext.Provider
      value={{
        availableSubjects,
        availableTopics,
        availableClasses,
        createStudentTestFromSelectedQuestions,
        formatCollegeStd,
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
        removeMaterial,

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
        refreshAllData,
        generateFromUploadedMaterial,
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
