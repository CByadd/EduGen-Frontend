/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState } from "react";
import {
  initialTeacherProfile,
  initialMaterials,
  initialQuestionBank,
  initialAssessments,
  initialSettings,
} from "./Mockdata";

const EduGenContext = createContext(null);

export const EduGenProvider = ({ children }) => {
  const [currentPage, setCurrentPage] = useState("dashboard");
  const [navParams, setNavParams] = useState({});

  const [teacherProfile, setTeacherProfile] = useState(() => {
    const saved = localStorage.getItem("edugen_profile");
    return saved ? JSON.parse(saved) : initialTeacherProfile;
  });

  const [materials, setMaterials] = useState(() => {
    const saved = localStorage.getItem("edugen_materials");
    return saved ? JSON.parse(saved) : initialMaterials;
  });
  const [selectedMaterialId, setSelectedMaterialId] = useState("mat-1");

  const [questionBank, setQuestionBank] = useState(() => {
    const saved = localStorage.getItem("edugen_qbank");
    return saved ? JSON.parse(saved) : initialQuestionBank;
  });

  const [assessments, setAssessments] = useState(() => {
    const saved = localStorage.getItem("edugen_assessments");
    return saved ? JSON.parse(saved) : initialAssessments;
  });
  const [activeAssessmentId, setActiveAssessmentId] = useState("asm-1");

  const [currentConfig, setCurrentConfig] = useState({
    title: "Class 8 Mathematics Unit Assessment",
    materialId: "mat-1",
    subject: "Mathematics",
    classGrade: "Class 8",
    topic: "Linear Equations",
    questionTypes: ["MCQ", "Short Answer"],
    difficulty: "Medium",
    questionCount: 4,
    marksPerQuestion: 1,
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [generationStage, setGenerationStage] = useState("");
  const [generatedQuestions, setGeneratedQuestions] = useState([]);

  const [paperBuilderData, setPaperBuilderData] = useState({
    paperTitle: "HINDUSTHAN SCHOOL — UNIT ASSESSMENT 2026",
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
    const saved = localStorage.getItem("edugen_settings");
    return saved ? JSON.parse(saved) : initialSettings;
  });

  const [toast, setToast] = useState({ show: false, message: "", type: "info" });

  const showToast = (message, type = "info") => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast({ show: false, message, type: "info" });
    }, 3500);
  };

  const navigateTo = (page, params = {}) => {
    setCurrentPage(page);
    setNavParams(params);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const updateTeacherProfile = (updated) => {
    setTeacherProfile(updated);
    localStorage.setItem("edugen_profile", JSON.stringify(updated));
    showToast("Teacher profile updated successfully", "success");
  };

  const addMaterial = (newMat) => {
    const mat = {
      ...newMat,
      id: `mat-${Date.now()}`,
      uploadDate: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      status: "Processed",
    };
    const updated = [mat, ...materials];
    setMaterials(updated);
    localStorage.setItem("edugen_materials", JSON.stringify(updated));
    setSelectedMaterialId(mat.id);
    showToast(`Material "${mat.title}" processed successfully`, "success");
    return mat;
  };

  const updateMaterialContent = (id, newContent) => {
    const wordCount = newContent.trim().split(/\s+/).filter(Boolean).length;
    const updated = materials.map((m) =>
      m.id === id ? { ...m, extractedContent: newContent, wordCount } : m
    );
    setMaterials(updated);
    localStorage.setItem("edugen_materials", JSON.stringify(updated));
    showToast("Learning material content updated", "success");
  };

  const updateConfig = (newVals) => {
    setCurrentConfig((prev) => ({ ...prev, ...newVals }));
  };

  const startAIGeneration = () => {
    setIsGenerating(true);
    setGenerationProgress(10);
    setGenerationStage("Analyzing learning material...");
    navigateTo("ai-generation");

    setTimeout(() => {
      setGenerationProgress(38);
      setGenerationStage("Identifying concepts & learning objectives...");
    }, 800);

    setTimeout(() => {
      setGenerationProgress(68);
      setGenerationStage("Generating questions & distractors...");
    }, 1700);

    setTimeout(() => {
      setGenerationProgress(92);
      setGenerationStage("Validating answers & pedagogical alignment...");
    }, 2500);

    setTimeout(() => {
      setGenerationProgress(100);
      setGenerationStage("Generation complete!");
      setIsGenerating(false);

      const questionsFromBank = questionBank.filter(
        (q) => q.subject === currentConfig.subject || q.topic === currentConfig.topic
      );

      const generated =
        questionsFromBank.length > 0
          ? questionsFromBank.map((q) => ({ ...q, approved: false }))
          : questionBank.slice(0, currentConfig.questionCount).map((q) => ({ ...q, approved: false }));

      setGeneratedQuestions(generated);
      navigateTo("question-review");
      showToast("Questions generated successfully", "success");
    }, 3200);
  };

  const approveQuestion = (id) => {
    setGeneratedQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, approved: true } : q))
    );
    showToast("Question approved", "success");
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

  const addQuestionToBank = (question) => {
    const updated = [question, ...questionBank];
    setQuestionBank(updated);
    localStorage.setItem("edugen_qbank", JSON.stringify(updated));
    showToast("Question added to Question Bank", "success");
  };

  const updateSettings = (newSettings) => {
    setSettings(newSettings);
    localStorage.setItem("edugen_settings", JSON.stringify(newSettings));
    showToast("Settings saved", "success");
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
        setQuestionBank,
        assessments,
        setAssessments,
        activeAssessmentId,
        setActiveAssessmentId,
        activeAssessment,
        currentConfig,
        updateConfig,
        isGenerating,
        generationProgress,
        generationStage,
        startAIGeneration,
        generatedQuestions,
        approveQuestion,
        updateGeneratedQuestion,
        deleteGeneratedQuestion,
        regenerateSingleQuestion,
        paperBuilderData,
        setPaperBuilderData,
        previewVersion,
        setPreviewVersion,
        settings,
        updateSettings,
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
