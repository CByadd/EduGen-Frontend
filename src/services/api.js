// ============================================
// EduGen Real API Client
// ============================================

const API_BASE = "/api";

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const headers = { ...options.headers };

  if (options.body && !(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(options.body);
  }

  const response = await fetch(url, { ...options, headers });

  if (!response.ok) {
    let errorMsg = `HTTP ${response.status}: ${response.statusText}`;
    try {
      const errData = await response.json();
      if (errData?.message) errorMsg = errData.message;
    } catch {
      // Not JSON
    }
    throw new Error(errorMsg);
  }

  return response.json();
}

// --------------------------------------------
// Health & System
// --------------------------------------------

export async function getHealth() {
  return request("/health");
}

export async function getSystemStatus() {
  return request("/system/status");
}

// --------------------------------------------
// Dashboard
// --------------------------------------------

export async function getDashboardStats() {
  return request("/dashboard/stats");
}

// --------------------------------------------
// Teacher Profiles
// --------------------------------------------

export async function getTeachers() {
  return request("/teachers");
}

export async function createTeacher(data) {
  return request("/teachers", {
    method: "POST",
    body: data,
  });
}

export async function updateTeacher(id, data) {
  return request(`/teachers/${id}`, {
    method: "PUT",
    body: data,
  });
}

// --------------------------------------------
// Materials
// --------------------------------------------

export async function getMaterials() {
  return request("/materials");
}

export async function getMaterial(id) {
  return request(`/materials/${id}`);
}

export async function analyzeMaterial(formDataOrData) {
  if (formDataOrData instanceof FormData) {
    return request("/materials/analyze", {
      method: "POST",
      body: formDataOrData,
    });
  }
  return request("/materials/analyze", {
    method: "POST",
    body: formDataOrData,
  });
}

export async function uploadMaterial(formDataOrData) {
  if (formDataOrData instanceof FormData) {
    return request("/materials", {
      method: "POST",
      body: formDataOrData,
    });
  }
  return request("/materials", {
    method: "POST",
    body: formDataOrData,
  });
}

export async function updateMaterial(id, data) {
  return request(`/materials/${id}`, {
    method: "PUT",
    body: data,
  });
}

export async function deleteMaterial(id) {
  return request(`/materials/${id}`, {
    method: "DELETE",
  });
}

// --------------------------------------------
// Assessments
// --------------------------------------------

export async function getAssessments() {
  return request("/assessments");
}

export async function getAssessment(id) {
  return request(`/assessments/${id}`);
}

export async function createAssessment(data) {
  return request("/assessments", {
    method: "POST",
    body: data,
  });
}

export async function updateAssessment(id, data) {
  return request(`/assessments/${id}`, {
    method: "PUT",
    body: data,
  });
}

export async function deleteAssessment(id) {
  return request(`/assessments/${id}`, {
    method: "DELETE",
  });
}

export async function createAssessmentConfig(assessmentId, config) {
  return request(`/assessments/${assessmentId}/configurations`, {
    method: "POST",
    body: config,
  });
}

export async function getAssessmentConfigs(assessmentId) {
  return request(`/assessments/${assessmentId}/configurations`);
}

// --------------------------------------------
// Question Generation
// --------------------------------------------

export async function startGeneration(assessmentId) {
  return request(`/generation/${assessmentId}`, {
    method: "POST",
  });
}

export async function getGenerationStatus(generationId) {
  return request(`/generation/status/${generationId}`);
}

export async function generateFromMaterial({ materialId, type = "mcq", count = 5, difficulty = "MEDIUM", prompt = "" }) {
  return request("/generation/from-material", {
    method: "POST",
    body: { materialId, type, count, difficulty, prompt },
  });
}

// --------------------------------------------
// Questions & Question Bank
// --------------------------------------------

export async function getQuestions(params = {}) {
  const query = new URLSearchParams(params).toString();
  return request(`/questions${query ? `?${query}` : ""}`);
}

export async function getAssessmentQuestions(assessmentId) {
  return request(`/questions/assessment/${assessmentId}`);
}

export async function createQuestion(data) {
  return request("/questions", {
    method: "POST",
    body: data,
  });
}

export async function updateQuestion(id, data) {
  return request(`/questions/${id}`, {
    method: "PUT",
    body: data,
  });
}

export async function deleteQuestion(id) {
  return request(`/questions/${id}`, {
    method: "DELETE",
  });
}

export async function approveQuestion(id) {
  return request(`/questions/${id}/approve`, {
    method: "PATCH",
  });
}

export async function regenerateQuestion(id) {
  return request(`/questions/${id}/regenerate`, {
    method: "POST",
  });
}

// --------------------------------------------
// Question Papers
// --------------------------------------------

export async function getPapers() {
  return request("/papers");
}

export async function getPaper(id) {
  return request(`/papers/${id}`);
}

export async function createPaper(data) {
  return request("/papers", {
    method: "POST",
    body: data,
  });
}

export async function updatePaper(id, data) {
  return request(`/papers/${id}`, {
    method: "PUT",
    body: data,
  });
}

export async function createPaperSection(paperId, data) {
  return request(`/papers/${paperId}/sections`, {
    method: "POST",
    body: data,
  });
}

export async function addQuestionToPaper(paperId, data) {
  return request(`/papers/${paperId}/questions`, {
    method: "POST",
    body: data,
  });
}

export async function getPaperPreview(paperId) {
  return request(`/papers/${paperId}/preview`);
}

export async function finalizePaper(paperId) {
  return request(`/papers/${paperId}/finalize`, {
    method: "POST",
  });
}

export async function generatePaperVersion(paperId, version = "B") {
  return request(`/papers/${paperId}/versions`, {
    method: "POST",
    body: { version },
  });
}

export async function createPaperFromQuestions(data) {
  return request("/papers/from-questions", {
    method: "POST",
    body: data,
  });
}

export async function downloadPaperPdf(paperId, customFilename) {
  const url = `${API_BASE}/papers/${paperId}/export/pdf`;
  try {
    const response = await fetch(url);
    if (!response.ok) {
      let errMsg = `Failed to generate PDF (${response.status})`;
      try {
        const errJson = await response.json();
        if (errJson?.message) errMsg = errJson.message;
      } catch {}
      throw new Error(errMsg);
    }
    const blob = await response.blob();
    const blobUrl = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = blobUrl;
    a.download = customFilename || `question-paper-${paperId}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => window.URL.revokeObjectURL(blobUrl), 1000);
    return true;
  } catch (err) {
    console.error("downloadPaperPdf error:", err);
    throw err;
  }
}

export async function downloadAnswerKeyPdf(paperId, customFilename) {
  const url = `${API_BASE}/papers/${paperId}/answer-key/export/pdf`;
  try {
    const response = await fetch(url);
    if (!response.ok) {
      let errMsg = `Failed to generate answer key PDF (${response.status})`;
      try {
        const errJson = await response.json();
        if (errJson?.message) errMsg = errJson.message;
      } catch {}
      throw new Error(errMsg);
    }
    const blob = await response.blob();
    const blobUrl = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = blobUrl;
    a.download = customFilename || `answer-key-${paperId}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => window.URL.revokeObjectURL(blobUrl), 1000);
    return true;
  } catch (err) {
    console.error("downloadAnswerKeyPdf error:", err);
    throw err;
  }
}

// --------------------------------------------
// Settings
// --------------------------------------------

export async function getSettings() {
  return request("/settings");
}

export async function updateSettings(data) {
  return request("/settings", {
    method: "PUT",
    body: data,
  });
}
