const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000';

async function parseResponse(response, fallbackMessage) {
  if (!response.ok) {
    let message = fallbackMessage;
    if (response.status === 503) {
      message = 'AI service is busy right now. Please retry in a few seconds.';
    }
    try {
      const errorData = await response.json();
      message = errorData.error || message;
    } catch (e) {
      // no-op
    }
    throw new Error(message);
  }
  return response.json();
}

async function requestJson(path, options, fallbackMessage) {
  let response;
  try {
    response = await fetch(`${BACKEND_URL}${path}`, options);
  } catch (error) {
    throw new Error('Could not connect to backend. Start backend server on port 4000 and try again.');
  }

  return parseResponse(response, fallbackMessage);
}

export async function extractAndSaveShop(transcript, language, features) {
  return requestJson('/api/shops', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transcript, language, features })
  }, 'Failed to extract shop data');
}

export async function updateShop(slug, shopData) {
  return requestJson(`/api/shops/${slug}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(shopData)
  }, 'Failed to update shop');
}

export async function fetchShop(slug) {
  return requestJson(`/api/shops/${slug}`, { method: 'GET' }, 'Shop not found');
}

export async function getCompletenessNudge(shop) {
  return requestJson('/api/completeness', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ shop })
  }, 'Failed to fetch completeness nudge');
}
