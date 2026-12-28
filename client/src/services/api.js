export async function checkApiHealth() {
  const response = await fetch('/api/health');
  if (!response.ok) {
    throw new Error(`API health check failed with status ${response.status}`);
  }
  return response.json();
}

export async function calculateRainwaterApi(payload) {
  const response = await fetch('/api/calculate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) {
    const err = new Error(data.error || 'Calculation request failed');
    err.details = data.details || {};
    throw err;
  }
  return data;
}

export async function fetchCalculationHistoryApi() {
  const response = await fetch('/api/calculate/history');
  if (!response.ok) {
    throw new Error(`Failed to load calculation history (${response.status})`);
  }
  return response.json();
}

export async function estimateStorageApi(payload) {
  const response = await fetch('/api/storage-estimate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) {
    const err = new Error(data.error || 'Storage estimation request failed');
    err.details = data.details || {};
    throw err;
  }
  return data;
}

export async function sendAiChatApi(message) {
  const response = await fetch('/api/ai/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'AI Assistant could not respond right now.');
  }
  return data;
}

export async function fetchAiRecommendationsApi(payload) {
  const response = await fetch('/api/ai/recommendations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) {
    const err = new Error(data.error || 'Could not generate AI recommendations.');
    err.details = data.details || {};
    throw err;
  }
  return data;
}

export async function submitFeedbackApi(payload) {
  const response = await fetch('/api/feedback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) {
    const err = new Error(data.error || 'Failed to submit feedback.');
    err.details = data.details || {};
    err.status = response.status;
    throw err;
  }
  return data;
}

export async function fetchFeedbackStatsApi() {
  const response = await fetch('/api/feedback/stats');
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Failed to load survey statistics.');
  }
  return data;
}

export async function createRainfallApi(payload) {
  const response = await fetch('/api/rainfall', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    const err = new Error(data.error || 'Failed to save rainfall data.');
    err.details = data.details || {};
    throw err;
  }
  return data;
}

export async function fetchRainfallApi() {
  const response = await fetch('/api/rainfall');
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Failed to fetch rainfall records.');
  }
  return data;
}

export async function updateRainfallApi(id, payload) {
  const response = await fetch(`/api/rainfall/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    const err = new Error(data.error || 'Failed to update rainfall record.');
    err.details = data.details || {};
    throw err;
  }
  return data;
}
