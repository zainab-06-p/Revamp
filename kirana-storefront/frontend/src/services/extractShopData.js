import { apiClient } from './apiClient.js';

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function extractAndSaveShop(transcript, language, features) {
  return apiClient.post('/api/shops', { transcript, language, features });
}

export async function updateShop(slug, shopData) {
  await apiClient.put(`/api/shops/${encodeURIComponent(slug)}`, shopData);
  await apiClient.post(`/api/shops/${encodeURIComponent(slug)}/publish`, {});

  const deadline = Date.now() + 90_000;
  while (Date.now() < deadline) {
    await pause(2500);
    const result = await apiClient.get(`/api/shops/${encodeURIComponent(slug)}/publish`);
    if (result.status === 'SUCCEEDED') return { success: true, shop: { ...shopData, live_url: result.liveUrl }, liveUrl: result.liveUrl };
    if (result.status === 'FAILED') throw new Error('Amplify could not publish your storefront. Please try again.');
  }
  throw new Error('Publishing is taking longer than expected. Check the Dashboard and retry shortly.');
}

export async function fetchShop(slug) {
  return apiClient.get(`/api/public/shops/${encodeURIComponent(slug)}`);
}

export async function getCompletenessNudge(shop) {
  const missing = [];
  if (!String(shop?.location || '').trim()) missing.push('location');
  if (!String(shop?.hours || '').trim()) missing.push('opening hours');
  if (!Array.isArray(shop?.products) || shop.products.length === 0) missing.push('products list');
  if (!String(shop?.contact || '').trim()) missing.push('phone number');
  const score = Math.round(((4 - missing.length) / 4) * 100);
  return {
    score,
    missing,
    message: missing.length
      ? `Add ${missing.join(', ')} so customers can quickly find and contact your business.`
      : 'Your business listing is complete. Customers have everything they need.'
  };
}
