const API_BASE = "/api/student";

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, options);
  const json = await res.json().catch(() => ({}));

  if (!res.ok || !json.success) {
    throw new Error(json.message || `HTTP ${res.status}`);
  }

  return json.data;
}

export function getPaper(paperId, view) {
  const query = view ? `?view=${encodeURIComponent(view)}` : "";
  return request(`/papers/${paperId}${query}`);
}

export function getQuestionBank(id) {
  return request(`/question-bank/${encodeURIComponent(id)}`).catch(() =>
    request(`/papers/${encodeURIComponent(id)}?view=bank`)
  );
}

export function getQuickCards(paperId) {
  return request(`/papers/${paperId}/quickcards`);
}

export function submitAttempt(paperId, payload) {
  return request(`/papers/${paperId}/attempts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
}

export function createQuickCardsSession(payload) {
  return request("/quickcards/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
}

export function getQuickCardsSession(code) {
  return request(`/quickcards/session/${encodeURIComponent(code)}`);
}

export function controlQuickCardsSession(code, payload) {
  return request(`/quickcards/session/${encodeURIComponent(code)}/control`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
}
