import express from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';

const router = express.Router();
const genAI = process.env.GEMINI_API_KEY
  ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
  : null;
const GROQ_API_KEY = process.env.GROQ_API_KEY || '';
const GROQ_MODEL_CANDIDATES = [
  process.env.GROQ_MODEL,
  'llama-3.3-70b-versatile',
  'llama-3.1-8b-instant',
  'gemma2-9b-it'
].filter(Boolean);

const GEMINI_MODEL_CANDIDATES = [
  process.env.GEMINI_MODEL,
  'gemini-2.0-flash',
  'gemini-2.5-flash',
  'gemini-flash-latest'
].filter(Boolean);

function normalizeModelName(name) {
  return String(name || '').replace(/^models\//, '').trim();
}

function isRetryableModelError(message) {
  return (
    message.includes('404') ||
    message.includes('not found') ||
    message.includes('not supported') ||
    message.includes('503') ||
    message.includes('service unavailable') ||
    message.includes('high demand') ||
    message.includes('429') ||
    message.includes('rate limit') ||
    message.includes('resource exhausted')
  );
}

function isGroqModelNotFound(status, bodyText) {
  return status === 404 && String(bodyText || '').toLowerCase().includes('model_not_found');
}

async function generateGeminiText(prompt, maxOutputTokens = 150) {
  if (!genAI) {
    return generateGroqText(prompt, maxOutputTokens);
  }

  let lastError = null;
  const attempted = new Set();

  for (const item of GEMINI_MODEL_CANDIDATES) {
    const modelName = normalizeModelName(item);
    if (!modelName || attempted.has(modelName)) continue;
    attempted.add(modelName);
    if (!modelName) continue;

    try {
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens
        }
      });
      return result.response.text()?.trim() || null;
    } catch (err) {
      lastError = err;
      const message = String(err?.message || '').toLowerCase();
      const shouldTryNext = isRetryableModelError(message);

      if (!shouldTryNext) {
        throw err;
      }
    }
  }

  const fallback = await generateGroqText(prompt, maxOutputTokens);
  if (fallback) {
    return fallback;
  }

  const message = String(lastError?.message || '').toLowerCase();
  if (isRetryableModelError(message) || !lastError) {
    return null;
  }

  throw lastError;
}

async function generateGroqText(prompt, maxOutputTokens = 150) {
  if (!GROQ_API_KEY) {
    return null;
  }

  const attempted = new Set();
  let lastError = null;

  for (const rawModel of GROQ_MODEL_CANDIDATES) {
    const model = String(rawModel || '').trim();
    if (!model || attempted.has(model)) {
      continue;
    }
    attempted.add(model);

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.4,
        max_tokens: maxOutputTokens
      })
    });

    if (!response.ok) {
      const body = await response.text();
      lastError = new Error(`[Groq API Error] ${response.status} ${response.statusText}: ${body}`);

      if (isGroqModelNotFound(response.status, body)) {
        continue;
      }

      return null;
    }

    const data = await response.json();
    const content = String(data?.choices?.[0]?.message?.content || '').trim();
    if (content) {
      return content;
    }
  }

  if (lastError) {
    return null;
  }

  return null;
}

function fallbackCompletenessMessage(missing) {
  if (!Array.isArray(missing) || missing.length === 0) {
    return 'Your shop listing is complete! Customers have everything they need.';
  }

  if (missing.length === 1) {
    return `Add your ${missing[0]} so customers can contact or find your shop faster.`;
  }

  const firstTwo = missing.slice(0, 2).join(' and ');
  return `Add ${firstTwo} to make your storefront clearer and more trusted for nearby customers.`;
}

router.post('/', async (req, res) => {
  const { shop } = req.body;

  if (!shop || typeof shop !== 'object') {
    return res.status(400).json({ error: 'shop payload is required' });
  }

  const missing = [];
  if (!shop.location || !String(shop.location).trim()) missing.push('location');
  if (!shop.hours || !String(shop.hours).trim()) missing.push('opening hours');
  if (!Array.isArray(shop.products) || shop.products.length === 0) missing.push('products list');
  if (!shop.contact || !String(shop.contact).trim()) missing.push('phone number');

  if (missing.length === 0) {
    return res.json({
      message: 'Your shop listing is complete! Customers have everything they need.',
      missing,
      score: 100
    });
  }

  try {
    if (!genAI) {
      return res.json({
        message: `Add ${missing.join(', ')} so customers can quickly find and contact your shop.`,
        missing,
        score: Number(shop.completeness_score || 0)
      });
    }

    const prompt = `A small shop owner just created their online storefront. These fields are missing: ${missing.join(', ')}.
Write a single friendly, encouraging sentence (max 20 words) telling them what to add and why it helps customers. Be warm and specific.`

    const message = await generateGeminiText(prompt, 150);

    return res.json({
      message: message || fallbackCompletenessMessage(missing),
      missing,
      score: Number(shop.completeness_score || 0),
      ai_fallback: !message
    });
  } catch (err) {
    console.warn('POST /api/completeness fallback used:', err?.message || err);
    return res.json({
      message: fallbackCompletenessMessage(missing),
      missing,
      score: Number(shop.completeness_score || 0),
      ai_fallback: true
    });
  }
});

export default router;
