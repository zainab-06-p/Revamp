import express from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import { generateSlug } from '../utils/slugify.js';
import { supabase } from '../utils/localDatabase.js';

// Route modules are evaluated before server.js executes its dotenv.config().
// Load the backend environment here so the lazy Supabase client is initialized
// consistently for every route, including GET /api/shops/:slug.
dotenv.config();

const router = express.Router();

// Ensure environment variables are loaded
const genAI = process.env.GEMINI_API_KEY
  ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
  : null;
const PEXELS_API_KEY = process.env.PEXELS_API_KEY || '';
const GROQ_API_KEY = process.env.GROQ_API_KEY || '';
const GROQ_MODEL_CANDIDATES = [
  process.env.GROQ_MODEL,
  'llama-3.3-70b-versatile',
  'llama-3.1-8b-instant',
  'gemma2-9b-it'
].filter(Boolean);

const GEMINI_MODEL_CANDIDATES = [
  process.env.GEMINI_MODEL,
  'gemini-2.5-flash',
  'gemini-2.0-flash',
  'gemini-flash-latest'
].filter(Boolean);

const ALLOWED_THEMES = [
  'bazaar-sunrise',
  'ocean-ledger',
  'midnight-neon',
  'earthy-organic',
  'runway-editorial',
  'mono-grid',
  'kinetic-sprint',
  'aurora-spa',
  'slate-command',
  'solar-flare',
  'enterprise-connect',
  'creative-studio',
  'urban-mobility',
  'tech-collective',
  'corporate-connect',
  'retail-command-center',
  'workproof',
  'shop-revolution',
  'shop-platform',
  'neon-bold',
  'shop-website-variant',
  'infrastructure'
];
const BUSINESS_PROFILES = {
  clinic: {
    label: 'Clinic',
    tag: 'health consultations and patient care',
    heroQuery: 'clinic storefront india',
    productQuery: 'clinic consultation room',
    trustBullets: ['Qualified doctors', 'Easy appointment scheduling', 'Patient-focused care']
  },
  pharmacy: {
    label: 'Pharmacy',
    tag: 'pharmacy and healthcare essentials',
    heroQuery: 'pharmacy storefront india',
    productQuery: 'medicine shelves pharmacy',
    trustBullets: ['Genuine medicines', 'Trusted local guidance', 'Quick availability support']
  },
  boutique: {
    label: 'Boutique',
    tag: 'fashion and apparel products',
    heroQuery: 'boutique fashion storefront india',
    productQuery: 'boutique clothing collection',
    trustBullets: ['Curated fashion styles', 'Personalized recommendations', 'Quality fabric and finishing']
  },
  beauty: {
    label: 'Beauty Parlour',
    tag: 'beauty and grooming services',
    heroQuery: 'beauty parlour storefront india',
    productQuery: 'salon beauty services',
    trustBullets: ['Skilled beauticians', 'Hygienic service standards', 'Personalized grooming care']
  },
  restaurant: {
    label: 'Restaurant',
    tag: 'food dining and takeaway services',
    heroQuery: 'restaurant storefront india',
    productQuery: 'restaurant menu dishes',
    trustBullets: ['Fresh ingredients', 'Fast service', 'Family-friendly dining']
  },
  'cloud-kitchen': {
    label: 'Cloud Kitchen',
    tag: 'online food delivery and kitchen specials',
    heroQuery: 'cloud kitchen food packaging',
    productQuery: 'food delivery meal boxes',
    trustBullets: ['Delivery-first operations', 'Hygienic kitchen process', 'Quick order turnaround']
  },
  grocery: {
    label: 'Kirana Store',
    tag: 'daily groceries and essentials',
    heroQuery: 'kirana storefront india',
    productQuery: 'indian grocery shelves',
    trustBullets: ['Fresh daily essentials', 'Reliable stock', 'Friendly neighborhood service']
  },
  general: {
    label: 'Local Store',
    tag: 'everyday products and services',
    heroQuery: 'small business storefront india',
    productQuery: 'local store products',
    trustBullets: ['Trusted local service', 'Quality products', 'Quick customer support']
  }
};

const BUSINESS_KEYWORDS = [
  {
    type: 'clinic',
    words: [
      'clinic',
      'clinc',
      'clinik',
      'क्लिनिक',
      'दवाखाना',
      'आरोग्य केंद्र',
      'health clinic',
      'doctor',
      'doctors',
      'डॉक्टर',
      'physician',
      'dentist',
      'dental',
      'दंत',
      'hospital',
      'अस्पताल',
      'रुग्णालय',
      'consultation',
      'परामर्श',
      'patient care',
      'मरीज',
      'रुग्ण',
      'healthcare',
      'health center',
      'health centre',
      'medical clinic'
    ]
  },
  {
    type: 'pharmacy',
    words: [
      'pharmacy',
      'medicine',
      'medicines',
      'chemist',
      'drugstore',
      'pharmaceutical',
      'medical store',
      'medical shop',
      'फार्मेसी',
      'फार्मसी',
      'दवा',
      'दवाई',
      'औषध',
      'केमिस्ट',
      'मेडिकल स्टोर'
    ]
  },
  {
    type: 'boutique',
    words: ['boutique', 'fashion', 'clothing', 'apparel', 'designer', 'tailor', 'garments', 'ethnic wear']
  },
  {
    type: 'beauty',
    words: ['beauty parlour', 'beauty parlor', 'beauty salon', 'salon', 'spa', 'hair', 'makeup', 'facial', 'skincare', 'bridal makeup', 'grooming', 'ब्यूटी पार्लर', 'सैलून']
  },
  {
    type: 'restaurant',
    words: ['restaurant', 'cafe', 'dine', 'dining', 'eatery', 'chef', 'menu', 'table booking', 'रेस्टोरेंट', 'कैफे', 'ढाबा', 'खाना']
  },
  {
    type: 'cloud-kitchen',
    words: ['cloud kitchen', 'delivery kitchen', 'takeaway only', 'food delivery', 'swiggy', 'zomato']
  },
  {
    type: 'grocery',
    words: ['kirana', 'grocery', 'groceries', 'ration', 'provision store', 'supermarket', 'किराना', 'राशन']
  }
];
const ALLOWED_SECTION_TYPES = [
  'hero',
  'highlights',
  'gallery',
  'testimonials',
  'faq',
  'offer-strip',
  'cta',
  'info-cards',
  'contact-card',
  'appointment-form',
  'review-wall',
  'auth-panel',
  'admin-panel',
  'menu-grid',
  'order-tracker',
  'map-embed',
  'upload-gallery'
];
const imageCache = new Map();

const CORE_SHOP_COLUMNS = [
  'slug',
  'shop_name',
  'owner_name',
  'products',
  'hours',
  'location',
  'contact',
  'language',
  'raw_transcript',
  'completeness_score'
];

function inferBusinessTypeFromText(...values) {
  const text = values
    .map((value) => String(value || '').toLowerCase())
    .join(' ');

  for (const entry of BUSINESS_KEYWORDS) {
    if (entry.words.some((word) => text.includes(word))) {
      return entry.type;
    }
  }

  return 'general';
}

function normalizeBusinessType(value, fallbackText = '') {
  const candidate = String(value || '').trim().toLowerCase();
  const inferred = inferBusinessTypeFromText(fallbackText);

  if (candidate && BUSINESS_PROFILES[candidate]) {
    // If AI/model returned a generic label but transcript indicates a stronger type,
    // prefer the inferred specific business type.
    if (candidate === 'general' && inferred !== 'general') {
      return inferred;
    }

    return candidate;
  }

  return inferred;
}

function getBusinessProfile(type) {
  return BUSINESS_PROFILES[type] || BUSINESS_PROFILES.general;
}

function parseModelJson(rawText) {
  const trimmed = String(rawText || '').trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;

  try {
    return JSON.parse(candidate);
  } catch (firstError) {
    const firstCurly = candidate.indexOf('{');
    const lastCurly = candidate.lastIndexOf('}');
    if (firstCurly !== -1 && lastCurly !== -1 && lastCurly > firstCurly) {
      const sliced = candidate.slice(firstCurly, lastCurly + 1);
      return JSON.parse(sliced);
    }
    throw firstError;
  }
}

function normalizeModelName(name) {
  return String(name || '').replace(/^models\//, '').trim();
}

function isSchemaColumnError(error) {
  const message = String(error?.message || '').toLowerCase();
  return message.includes('could not find') && message.includes('column') && message.includes('schema cache');
}

function toCorePayload(shop) {
  const payload = {};
  for (const column of CORE_SHOP_COLUMNS) {
    payload[column] = shop[column] ?? null;
  }
  return payload;
}

function toExtendedPayload(shop) {
  return {
    ...toCorePayload(shop),
    theme: shop.theme,
    site_features: shop.site_features,
    hero_image_url: shop.hero_image_url,
    site_pages: shop.site_pages,
    site_plan: shop.site_plan
  };
}

function toLegacyExtendedPayload(shop) {
  return {
    ...toCorePayload(shop),
    theme: shop.theme,
    site_features: shop.site_features,
    hero_image_url: shop.hero_image_url,
    site_pages: shop.site_pages
  };
}

function extractPhoneNumber(transcript) {
  const match = String(transcript).match(/(\+?\d[\d\s-]{8,16}\d)/);
  if (!match) return null;
  const digits = match[1].replace(/\D/g, '');
  if (digits.length < 10) return null;
  return digits.slice(-10);
}

function normalizeIndicDigits(input) {
  const value = String(input || '');
  const map = {
    '\u0966': '0', '\u0967': '1', '\u0968': '2', '\u0969': '3', '\u096A': '4',
    '\u096B': '5', '\u096C': '6', '\u096D': '7', '\u096E': '8', '\u096F': '9'
  };
  return value.replace(/[\u0966-\u096F]/g, (digit) => map[digit] || digit);
}

function extractHours(transcript) {
  const text = normalizeIndicDigits(transcript).toLowerCase();

  if (/\b(?:24\s*[x/]\s*7|round\s*the\s*clock|all\s*day)\b/i.test(text)) {
    return '24x7';
  }

  const patterns = [
    /(\b\d{1,2}(?::\d{2})?\s*(?:am|pm)\s*(?:to|\-|till|until)\s*\d{1,2}(?::\d{2})?\s*(?:am|pm)\b)/i,
    /(\b(?:subah|savere|morning|sakali|sakaLi|\u0926\u0941\u092A\u093E\u0930\u0940|dupari|sham|shaam|evening|raat|ratri)?\s*\d{1,2}(?::\d{2})?\s*(?:am|pm)?\s*(?:baje|bajey|bajje)?\s*(?:se|to|te|\-|till|until)\s*(?:subah|savere|morning|sakali|sakaLi|sham|shaam|evening|raat|ratri)?\s*\d{1,2}(?::\d{2})?\s*(?:am|pm)?\s*(?:baje|bajey|bajje)?\s*(?:tak|paryant)?)/i,
    /(?:open|timings?|hours?|working\s*hours?)\s*(?:from)?\s*(\d{1,2}(?::\d{2})?\s*(?:am|pm)?\s*(?:to|\-|till|until|se|te)\s*\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/i
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      return match[1].trim().replace(/\s+/g, ' ');
    }
  }

  return null;
}

function extractOwnerName(transcript) {
  const text = String(transcript);
  const patterns = [
    /(?:my name is|i am)\s+([a-z][a-z\s]{1,40})/i,
    /(?:owner name is)\s+([a-z][a-z\s]{1,40})/i
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      return match[1].trim().replace(/\s+/g, ' ');
    }
  }
  return null;
}

function extractShopName(transcript) {
  const text = String(transcript);
  const patterns = [
    /(?:shop name is|store name is|our shop is|my shop is)\s+([a-z0-9&'\-\s]{2,60})/i,
    /(?:this is)\s+([a-z0-9&'\-\s]{2,60})\s+(?:shop|store)/i,
    /(?:ka\s+naam|name\s+is|named)\s+([a-z0-9&'\-\s]{2,60}?)(?:\s+hai|\s+he|\s+is|[.,]|$)/i
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      return match[1]
        .trim()
        .replace(/\s+/g, ' ')
        .replace(/\b(?:hai|he|is)\b$/i, '')
        .trim();
    }
  }

  return null;
}

function cleanLocationValue(value) {
  const raw = String(value || '').trim();
  if (!raw) return null;

  const stripped = raw
    .replace(/\b(?:and|or)\s+we\b[\s\S]*$/i, '')
    .replace(/\b(?:open|timings?|hours?|contact|phone|call|we\s+sell|we\s+offer|we\s+provide|products?\s+include|items?\s+include|shop\s+name\s+is|owner\s+name\s+is)\b[\s\S]*$/i, '')
    .replace(/[|]/g, ' ')
    .replace(/\b(?:hai|hain|aahe|ahe)\b\s*$/i, '')
    .trim()
    .replace(/\s+/g, ' ');

  const tail = stripped.split(',').pop().trim();
  const compact = tail
    .replace(/^(?:hum|main|mi|amhi)\s+/i, '')
    .replace(/^(?:meri|mera|majha|majhi|my|our)\s+(?:kirana|grocery|medical|pharmacy|boutique|shop|store)\s+/i, '')
    .replace(/^(?:kirana|grocery|medical|pharmacy|boutique|shop|store)\s+/i, '')
    .trim();

  return compact || null;
}

function extractLocation(transcript) {
  const text = normalizeIndicDigits(transcript);
  const patterns = [
    /(?:located\s+in|located\s+at|address\s+is|based\s+in)\s+([^,.;\n]{2,90})/i,
    /(?:run|running|have|own)\s+(?:a|an)?\s*[a-z\s]*\s+in\s+([^,.;\n]{2,90})/i,
    /(?:near|opposite|beside)\s+([^,.;\n]{2,90})/i,
    /(?:hum|main|mi|amhi)\s+([a-zA-Z][a-zA-Z\s,-]{2,70})\s+(?:mein|me|madhye|madhe)\b/i,
    /(?:shop|store|boutique|pharmacy|medical|kirana|grocery)\s+([a-zA-Z][a-zA-Z\s,-]{2,70})\s+(?:mein|me|madhye|madhe)\b/i,
    /([a-zA-Z]+(?:\s+[a-zA-Z]+){0,4})\s+(?:mein|me|madhye|madhe)\b/i,
    /\bin\b\s+([a-zA-Z][a-zA-Z\s,-]{2,70})(?:\.|,|$)/i
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      const cleaned = cleanLocationValue(match[1]);
      if (cleaned) {
        return cleaned;
      }
    }
  }

  return null;
}

function extractProducts(transcript) {
  const text = String(transcript);
  const match = text.match(/(?:we sell|we offer|offer|products include|items include|we have|available|we provide|provide|provides)\s+([^.;\n]+)/i);
  if (!match || !match[1]) {
    return [];
  }

  return match[1]
    .split(/,| and /i)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 12);
}

function normalizeLanguage(language) {
  const code = String(language || '').slice(0, 2).toLowerCase();
  return ['hi', 'es', 'fr', 'pt', 'de', 'ja', 'en'].includes(code) ? code : 'en';
}

function sanitizeText(value, maxLength = 200) {
  const text = String(value || '').trim().replace(/\s+/g, ' ');
  if (!text) {
    return '';
  }
  return text.slice(0, maxLength);
}

function sanitizeImageUrl(value, maxLength = 180000) {
  const raw = String(value || '').trim();
  if (!raw) {
    return '';
  }

  if (raw.startsWith('data:image/')) {
    return raw.slice(0, maxLength);
  }

  return sanitizeText(raw, 600);
}

function sanitizeImageArray(value, maxItems = 8) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => sanitizeImageUrl(item))
    .filter(Boolean)
    .slice(0, maxItems);
}

function sanitizeTextArray(value, maxItems = 8, maxLength = 90) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => sanitizeText(item, maxLength))
    .filter(Boolean)
    .slice(0, maxItems);
}

function sanitizeSectionType(type) {
  const candidate = sanitizeText(type, 40).toLowerCase();
  if (ALLOWED_SECTION_TYPES.includes(candidate)) {
    return candidate;
  }
  return 'highlights';
}

function sanitizeFaqs(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => ({
      question: sanitizeText(item?.question || item?.q, 120),
      answer: sanitizeText(item?.answer || item?.a, 220)
    }))
    .filter((item) => item.question && item.answer)
    .slice(0, 6);
}

function sanitizeTestimonials(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => ({
      quote: sanitizeText(item?.quote || item?.text, 220),
      name: sanitizeText(item?.name, 80)
    }))
    .filter((item) => item.quote)
    .slice(0, 5);
}

function sanitizeCards(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => ({
      title: sanitizeText(item?.title, 80),
      text: sanitizeText(item?.text || item?.content, 180)
    }))
    .filter((item) => item.title || item.text)
    .slice(0, 8);
}

function compactSpaces(value) {
  return String(value || '').replace(/\s+/g, ' ').trim();
}

function sanitizeOwnerNameValue(value) {
  let text = compactSpaces(value);
  if (!text) {
    return '';
  }

  text = text
    .replace(/^(?:owner\s+name\s+is|my\s+name\s+is|i\s+am)\s+/i, '')
    .replace(/[|,;:.]+$/g, '')
    .trim();

  if (!text || /\d/.test(text)) {
    return '';
  }

  if (/\b(?:open|hours?|located|address|contact|phone|call|whatsapp|products?|services?)\b/i.test(text)) {
    return '';
  }

  if (text.split(/\s+/).length > 4) {
    return '';
  }

  return text;
}

function sanitizeShopNameValue(value) {
  let text = compactSpaces(value);
  if (!text) {
    return '';
  }

  text = text
    .replace(/^(?:shop|store|business|clinic|pharmacy|restaurant)\s+name\s+is\s+/i, '')
    .replace(/^(?:my|our)\s+(?:shop|store|business|clinic|pharmacy|restaurant)\s+(?:name\s+is|is)\s+/i, '')
    .replace(/\b(?:open|timings?|hours?|contact|phone|call|whatsapp|located|address)\b[\s\S]*$/i, '')
    .replace(/[|,;:.]+$/g, '')
    .trim();

  if (!text) {
    return '';
  }

  if (/\b(?:my\s+name\s+is|i\s+am|owner\s+name)\b/i.test(text)) {
    return '';
  }

  if (text.split(/\s+/).length > 7) {
    return '';
  }

  return text;
}

function sanitizeProductsFromSpeech(products, transcript = '') {
  const source = Array.isArray(products) && products.length > 0 ? products : extractProducts(transcript);
  const cleaned = [];
  const seen = new Set();

  for (const raw of source) {
    const parts = String(raw || '').split(/,|\/|\||\band\b|&/i);

    for (const part of parts) {
      const item = compactSpaces(
        String(part || '')
          .replace(/^[\d\-.)\s]+/, '')
          .replace(/^(?:we\s+sell|we\s+offer|offer|available|we\s+provide|products?\s+include|items?\s+include|services?\s+include|including|like|such\s+as)\s+/i, '')
          .replace(/\b(?:open|timings?|hours?|location|address|contact|phone|whatsapp|call)\b[\s\S]*$/i, '')
      );

      if (!item) {
        continue;
      }

      const words = item.split(/\s+/).filter(Boolean);
      if (words.length > 5) {
        continue;
      }

      if (/\d{4,}/.test(item)) {
        continue;
      }

      const key = item.toLowerCase();
      if (seen.has(key)) {
        continue;
      }

      seen.add(key);
      cleaned.push(item);

      if (cleaned.length >= 12) {
        return cleaned;
      }
    }
  }

  return cleaned;
}

function normalizeContactValue(value, transcript = '') {
  return extractPhoneNumber(value) || extractPhoneNumber(transcript) || null;
}

function normalizeHoursValue(value, transcript = '') {
  const direct = compactSpaces(value);
  if (direct) {
    const parsed = extractHours(direct);
    if (parsed) {
      return parsed;
    }

    if (/^24\s*[x/]\s*7$/i.test(direct)) {
      return '24x7';
    }

    if (!/\b(?:location|address|contact|phone|whatsapp|products?|services?)\b/i.test(direct) && direct.length <= 50) {
      return direct;
    }
  }

  return extractHours(transcript) || null;
}

function normalizeLocationValue(value, transcript = '') {
  const direct = cleanLocationValue(value);
  if (direct && !/\b(?:open|timings?|hours?|contact|phone|whatsapp|products?|services?)\b/i.test(direct)) {
    return direct;
  }

  return extractLocation(transcript) || null;
}

function refineNormalizedShopDataFromTranscript(shop, transcript) {
  const text = String(transcript || '');
  const cleanedOwner = sanitizeOwnerNameValue(shop.owner_name) || sanitizeOwnerNameValue(extractOwnerName(text));
  const cleanedShopName = sanitizeShopNameValue(shop.shop_name) || sanitizeShopNameValue(extractShopName(text));
  const cleanedProducts = sanitizeProductsFromSpeech(shop.products, text);

  return {
    ...shop,
    shop_name: cleanedShopName || null,
    owner_name: cleanedOwner || null,
    products: cleanedProducts,
    hours: normalizeHoursValue(shop.hours, text),
    location: normalizeLocationValue(shop.location, text),
    contact: normalizeContactValue(shop.contact, text)
  };
}

function heuristicExtractFromTranscript(transcript, languageHint) {
  return {
    shop_name: extractShopName(transcript),
    owner_name: extractOwnerName(transcript),
    products: extractProducts(transcript),
    hours: extractHours(transcript),
    location: extractLocation(transcript),
    contact: extractPhoneNumber(transcript),
    language: normalizeLanguage(languageHint),
    business_type: inferBusinessTypeFromText(transcript)
  };
}

function toPageSlug(value, index) {
  const base = String(value || `page-${index + 1}`)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  return base || `page-${index + 1}`;
}

function fallbackImageUrl(query, seed = 'kirana-store') {
  const safeQuery = String(query || seed).trim();
  if (!safeQuery) {
    return `https://picsum.photos/seed/${encodeURIComponent(seed)}/1400/800`;
  }

  return `https://picsum.photos/seed/${encodeURIComponent(safeQuery)}/1400/800`;
}

async function pexelsImageFor(query, orientation = 'landscape') {
  if (!PEXELS_API_KEY) {
    return null;
  }

  const normalizedQuery = String(query || '').trim();
  if (!normalizedQuery) {
    return null;
  }

  const cacheKey = `${normalizedQuery}::${orientation}`;
  if (imageCache.has(cacheKey)) {
    return imageCache.get(cacheKey);
  }

  try {
    const url = `https://api.pexels.com/v1/search?query=${encodeURIComponent(normalizedQuery)}&orientation=${encodeURIComponent(orientation)}&per_page=1&page=1`;
    const response = await fetch(url, {
      headers: {
        Authorization: PEXELS_API_KEY
      }
    });

    if (!response.ok) {
      imageCache.set(cacheKey, null);
      return null;
    }

    const data = await response.json();
    const photo = Array.isArray(data?.photos) ? data.photos[0] : null;
    const imageUrl = photo?.src?.landscape || photo?.src?.large || photo?.src?.original || null;
    imageCache.set(cacheKey, imageUrl);
    return imageUrl;
  } catch (error) {
    imageCache.set(cacheKey, null);
    return null;
  }
}

function shouldReplaceImageUrl(url) {
  const value = String(url || '').trim().toLowerCase();
  if (!value) {
    return true;
  }
  return value.includes('source.unsplash.com') || value.includes('picsum.photos');
}

async function resolveImageUrl({ query, preferredUrl, seed, orientation = 'landscape' }) {
  const normalizedPreferred = String(preferredUrl || '').trim();

  if (!shouldReplaceImageUrl(normalizedPreferred)) {
    return normalizedPreferred;
  }

  const fromPexels = await pexelsImageFor(query, orientation);
  if (fromPexels) {
    return fromPexels;
  }

  return normalizedPreferred || fallbackImageUrl(query, seed);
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

function aiErrorStatusCode(message) {
  if (
    message.includes('503') ||
    message.includes('service unavailable') ||
    message.includes('high demand') ||
    message.includes('429') ||
    message.includes('rate limit') ||
    message.includes('resource exhausted')
  ) {
    return 503;
  }

  return 500;
}

async function generateGroqText(prompt, maxOutputTokens = 1000, options = {}) {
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

    const payload = {
      model,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.2,
      max_tokens: maxOutputTokens
    };

    if (options.responseMimeType === 'application/json') {
      payload.response_format = { type: 'json_object' };
    }

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const body = await response.text();
      const bodyLower = body.toLowerCase();
      const isModelNotFound = response.status === 404 && bodyLower.includes('model_not_found');
      lastError = new Error(`[Groq API Error] ${response.status} ${response.statusText}: ${body}`);

      if (isModelNotFound) {
        continue;
      }

      throw lastError;
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    const normalized = String(content || '').trim();
    if (normalized) {
      return normalized;
    }
  }

  if (lastError) {
    throw lastError;
  }

  return null;
}

async function generateGeminiText(prompt, maxOutputTokens = 1000, options = {}) {
  if (!genAI) {
    const fallbackText = await generateGroqText(prompt, maxOutputTokens, options);
    if (fallbackText) {
      return fallbackText;
    }
    throw new Error('GEMINI_API_KEY is not configured on backend and Groq fallback is unavailable');
  }

  let lastError = null;
  const tried = [];

  for (const item of GEMINI_MODEL_CANDIDATES) {
    const modelName = normalizeModelName(item);
    if (!modelName) continue;

    try {
      tried.push(modelName);
      const model = genAI.getGenerativeModel({ model: modelName });
      const response = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens,
          responseMimeType: options.responseMimeType || undefined
        }
      });
      return response.response.text() || '{}';
    } catch (err) {
      lastError = err;
      const message = String(err?.message || '').toLowerCase();
      const shouldTryNext = isRetryableModelError(message);

      if (!shouldTryNext) {
        throw err;
      }
    }
  }

  let groqError = null;
  try {
    const fallbackText = await generateGroqText(prompt, maxOutputTokens, options);
    if (fallbackText) {
      return fallbackText;
    }
  } catch (err) {
    groqError = err;
  }

  if (groqError) {
    throw new Error(
      `Gemini and Groq fallback failed. Gemini last error: ${lastError?.message || 'unknown error'}. Groq error: ${groqError.message}`
    );
  }

  throw new Error(
    `No compatible Gemini model found for generateContent and Groq fallback returned no content. Tried Gemini: ${tried.join(', ')}.`
  );
}

function normalizeShopData(input = {}) {
  const products = Array.isArray(input.products)
    ? input.products.map((p) => String(p).trim()).filter(Boolean)
    : [];

  const siteFeatures = Array.isArray(input.site_features)
    ? input.site_features.map((item) => String(item).trim()).filter(Boolean)
    : [];

  const customPages = Array.isArray(input.custom_pages_requested)
    ? input.custom_pages_requested.map((p) => String(p).trim()).filter(Boolean)
    : [];

  const customFeatures = Array.isArray(input.custom_features_requested)
    ? input.custom_features_requested.map((f) => String(f).trim()).filter(Boolean)
    : [];

  return {
    shop_name: input.shop_name ? String(input.shop_name).trim() : null,
    owner_name: input.owner_name ? String(input.owner_name).trim() : null,
    products,
    hours: input.hours ? String(input.hours).trim() : null,
    location: input.location ? String(input.location).trim() : null,
    contact: input.contact ? String(input.contact).trim() : null,
    language: ['hi', 'es', 'fr', 'pt', 'de', 'ja', 'en'].includes(input.language) ? input.language : null,
    business_type: input.business_type ? String(input.business_type).trim().toLowerCase() : null,
    theme: input.theme ? String(input.theme).trim() : null,
    hero_image_url: input.hero_image_url ? String(input.hero_image_url).trim() : null,
    site_features: siteFeatures,
    custom_pages_requested: customPages,
    custom_features_requested: customFeatures,
    site_pages: Array.isArray(input.site_pages) ? input.site_pages : [],
    site_plan: input.site_plan && typeof input.site_plan === 'object' ? input.site_plan : null
  };
}

function getSafeShopName({ shop_name, owner_name, business_type }) {
  const businessType = normalizeBusinessType(business_type, `${shop_name || ''} ${owner_name || ''}`);
  const profile = getBusinessProfile(businessType);
  const direct = String(shop_name || '').trim();
  if (direct) {
    return direct;
  }

  const owner = String(owner_name || '').trim();
  if (owner) {
    return `${owner} ${profile.label}`;
  }

  return `My ${profile.label}`;
}

function normalizeTheme(theme) {
  const candidate = String(theme || '').trim().toLowerCase();
  if (ALLOWED_THEMES.includes(candidate)) {
    return candidate;
  }
  return 'bazaar-sunrise';
}

function recommendedFeaturesForType(type) {
  if (type === 'clinic') {
    return ['Patient login portal', 'Appointment booking', 'Doctor schedule management', 'Patient reviews'];
  }

  if (type === 'restaurant' || type === 'cloud-kitchen') {
    return ['Customer login', 'Menu page', 'Order tracking', 'Review and rating'];
  }

  if (type === 'beauty') {
    return ['Appointment booking', 'Stylist showcase', 'Customer login', 'Reviews and testimonials'];
  }

  if (type === 'pharmacy') {
    return ['Availability check', 'Prescription support form', 'WhatsApp quick order', 'Customer feedback'];
  }

  return ['Quick contact', 'WhatsApp inquiry', 'Customer reviews', 'Owner admin panel'];
}

function dynamicCapabilitiesForType(type) {
  if (type === 'clinic') {
    return ['appointment-booking', 'customer-login', 'admin-schedule', 'reviews'];
  }

  if (type === 'beauty') {
    return ['appointment-booking', 'customer-login', 'admin-schedule', 'reviews'];
  }

  if (type === 'restaurant' || type === 'cloud-kitchen') {
    return ['menu-catalog', 'order-tracking', 'customer-login', 'reviews'];
  }

  if (type === 'pharmacy') {
    return ['availability-check', 'customer-login', 'reviews'];
  }

  return ['catalog', 'contact-actions', 'reviews'];
}

function mustPagesForType(type) {
  const core = [
    { slug: 'home', title: 'Home', reason: 'Primary landing page with brand and key trust points.' },
    { slug: 'catalog', title: 'Catalog', reason: 'Showcases products or services users can browse.' },
    { slug: 'about', title: 'About', reason: 'Builds trust with story, quality promises, and FAQs.' },
    { slug: 'contact', title: 'Contact', reason: 'Lets customers call, message, and find location quickly.' },
    { slug: 'reviews', title: 'Reviews', reason: 'Collects and displays social proof from customers.' }
  ];

  if (type === 'clinic' || type === 'beauty') {
    return [
      ...core,
      { slug: 'appointments', title: 'Appointments', reason: 'Essential for slot booking and confirmations.' }
    ];
  }

  if (type === 'restaurant' || type === 'cloud-kitchen') {
    return [
      ...core,
      { slug: 'orders', title: 'Order Online', reason: 'Essential for menu browsing, order placement, and status tracking.' }
    ];
  }

  return core;
}

function sanitizeMustPages(value, type) {
  const fallback = mustPagesForType(type);
  if (!Array.isArray(value) || value.length === 0) {
    return fallback;
  }

  const sanitized = value
    .map((item, index) => ({
      slug: toPageSlug(item?.slug || item?.title || `page-${index + 1}`, index),
      title: sanitizeText(item?.title || item?.slug || `Page ${index + 1}`, 60),
      reason: sanitizeText(item?.reason, 180),
      dynamic_modules: sanitizeTextArray(item?.dynamic_modules, 8, 40)
    }))
    .filter((item) => item.slug && item.title)
    .slice(0, 10);

  const required = mustPagesForType(type);
  const existingSlugs = new Set(sanitized.map((item) => item.slug));
  for (const item of required) {
    if (!existingSlugs.has(item.slug)) {
      sanitized.push(item);
      existingSlugs.add(item.slug);
    }
  }

  return sanitized.slice(0, 10);
}

function buildDefaultSitePlan(shop, businessType) {
  const profile = getBusinessProfile(businessType);
  return {
    service_type: businessType,
    summary: `Plan-first website blueprint for ${profile.label} with required business pages and dynamic capabilities.`,
    must_pages: mustPagesForType(businessType),
    key_features: recommendedFeaturesForType(businessType),
    dynamic_capabilities: dynamicCapabilitiesForType(businessType)
  };
}

function sanitizeSitePlan(inputPlan, shop, businessType) {
  const fallback = buildDefaultSitePlan(shop, businessType);
  if (!inputPlan || typeof inputPlan !== 'object') {
    return fallback;
  }

  const requestedServiceType = normalizeBusinessType(
    inputPlan.service_type || businessType,
    `${shop.shop_name || ''} ${(shop.products || []).join(' ')}`
  );
  const serviceType = requestedServiceType === 'general' && businessType !== 'general'
    ? businessType
    : requestedServiceType;
  const summary = sanitizeText(inputPlan.summary, 240) || fallback.summary;
  const mustPages = sanitizeMustPages(inputPlan.must_pages, serviceType);
  const keyFeatures = sanitizeTextArray(inputPlan.key_features, 10, 90);
  const dynamicCapabilities = sanitizeTextArray(inputPlan.dynamic_capabilities, 12, 50);

  return {
    service_type: serviceType,
    summary,
    must_pages: mustPages,
    key_features: keyFeatures.length > 0 ? keyFeatures : recommendedFeaturesForType(serviceType),
    dynamic_capabilities: dynamicCapabilities.length > 0 ? dynamicCapabilities : dynamicCapabilitiesForType(serviceType)
  };
}

function defaultSitePages(shop) {
  const businessType = normalizeBusinessType(
    shop.business_type,
    `${shop.shop_name || ''} ${(shop.products || []).join(' ')}`
  );
  const profile = getBusinessProfile(businessType);
  const fallbackProducts = businessType === 'pharmacy'
    ? ['Medicines', 'First Aid', 'Wellness', 'Supplements', 'Personal Care']
    : businessType === 'clinic'
      ? ['General Consultation', 'Health Checkup', 'Specialist Visit', 'Lab Guidance', 'Follow-up Care']
    : businessType === 'beauty'
      ? ['Haircut', 'Facial', 'Bridal Makeup', 'Skincare', 'Hair Spa']
    : businessType === 'restaurant' || businessType === 'cloud-kitchen'
      ? ['Starters', 'Main Course', 'Biryani', 'Combos', 'Desserts']
    : businessType === 'boutique'
      ? ['Sarees', 'Kurtis', 'Dresses', 'Blouses', 'Accessories']
      : ['Rice', 'Dal', 'Oil', 'Flour', 'Snacks'];
  const productLine = shop.products.length ? shop.products.slice(0, 6).join(', ') : profile.tag;
  const productBullets = shop.products.length ? shop.products.slice(0, 8) : fallbackProducts;
  const ownerLine = shop.owner_name ? `Run by ${shop.owner_name}` : 'Trusted local neighborhood store';
  const areaLine = shop.location || 'your neighborhood';
  const callLine = shop.contact || 'Call for instant support';
  const offerLine = shop.products.length
    ? `Best rates on ${shop.products.slice(0, 3).join(', ')}`
    : businessType === 'clinic'
      ? 'Priority slots and bundled health check packages available'
    : businessType === 'pharmacy'
      ? 'Special value on healthcare essentials'
      : businessType === 'beauty'
        ? 'Special value packages on grooming and bridal services'
    : businessType === 'restaurant' || businessType === 'cloud-kitchen'
      ? 'Chef specials and combo meal offers available today'
      : businessType === 'boutique'
        ? 'Fresh arrivals and festive style deals'
        : 'Fresh offers on daily essentials';

  return [
    {
      slug: 'home',
      title: 'Home',
      sections: [
        {
          type: 'hero',
          badge: 'Local Favorite',
          title: `Welcome to ${shop.shop_name}`,
          content: `${ownerLine}. We provide trusted ${profile.tag} for your neighborhood.`,
          bullets: profile.trustBullets,
          cta_text: 'Call Now',
          cta_link: shop.contact ? `tel:${shop.contact}` : '',
          image_query: `${shop.shop_name} ${profile.heroQuery}`
        },
        {
          type: 'highlights',
          title: 'Why Customers Visit Us',
          content: 'Affordable pricing, dependable stock, and easy contact on call or WhatsApp.',
          bullets: profile.trustBullets,
          image_query: profile.productQuery
        },
        {
          type: 'offer-strip',
          title: 'Today\'s Deal',
          offer_text: offerLine,
          cta_text: 'Shop via WhatsApp',
          cta_link: shop.contact ? `https://wa.me/91${shop.contact}` : '',
          image_query: `${profile.tag} discount offer`
        }
      ]
    },
    {
      slug: 'catalog',
      title: 'Catalog',
      sections: [
        {
          type: 'gallery',
          title: 'Popular Products',
          content: `Top categories from our store include ${productLine}.`,
          bullets: productBullets,
          items: productBullets,
          image_query: profile.productQuery
        },
        {
          type: 'info-cards',
          title: 'What We Keep In Stock',
          cards: businessType === 'pharmacy'
            ? [
                { title: 'Prescription Care', text: 'Regular medicine availability and refill support' },
                { title: 'OTC & Wellness', text: 'Common over-the-counter and wellness products' },
                { title: 'First Aid', text: 'Bandages, antiseptics, and emergency basics' }
              ]
            : businessType === 'clinic'
              ? [
                  { title: 'Consultation Desk', text: 'General and specialist consultation scheduling' },
                  { title: 'Preventive Care', text: 'Routine checkups and wellness consultation plans' },
                  { title: 'Follow-up Support', text: 'Digital follow-up and patient query support' }
                ]
            : businessType === 'beauty'
              ? [
                  { title: 'Hair Styling', text: 'Haircuts, styling, and professional grooming' },
                  { title: 'Skin Care', text: 'Facials, cleanup, and glow treatment sessions' },
                  { title: 'Bridal Services', text: 'Complete bridal makeup and occasion packages' }
                ]
            : businessType === 'restaurant' || businessType === 'cloud-kitchen'
              ? [
                  { title: 'Signature Dishes', text: 'Most loved chef specials and bestsellers' },
                  { title: 'Combo Meals', text: 'Value combos for individual and family orders' },
                  { title: 'Delivery Support', text: 'Fast dispatch and real-time order updates' }
                ]
            : businessType === 'boutique'
              ? [
                  { title: 'Daily Wear', text: 'Comfortable styles for everyday looks' },
                  { title: 'Occasion Wear', text: 'Festive and party-ready curated outfits' },
                  { title: 'Accessories', text: 'Bags, jewelry, and style add-ons' }
                ]
            : [
                { title: 'Daily Essentials', text: 'Rice, flour, pulses, and edible oils' },
                { title: 'Packaged Foods', text: 'Biscuits, snacks, and ready-to-cook items' },
                { title: 'Home Utility', text: 'Soap, cleaning products, and household basics' }
              ],
          image_query: profile.productQuery
        }
      ]
    },
    {
      slug: 'offers',
      title: 'Offers',
      sections: [
        {
          type: 'offer-strip',
          title: 'Weekly Value Offers',
          offer_text: businessType === 'pharmacy'
            ? `${offerLine}. Ask for monthly medicine packs and refill savings.`
            : businessType === 'clinic'
              ? `${offerLine}. Ask for consultation plans and follow-up packages.`
            : businessType === 'beauty'
              ? `${offerLine}. Ask for combo packages on skin, hair, and bridal bookings.`
            : businessType === 'restaurant' || businessType === 'cloud-kitchen'
              ? `${offerLine}. Ask for meal combos and delivery-exclusive offers.`
            : businessType === 'boutique'
              ? `${offerLine}. Ask for styling combos and seasonal collection discounts.`
            : `${offerLine}. Ask for combo packs and bulk pricing.`,
          cta_text: 'Get Offer on WhatsApp',
          cta_link: shop.contact ? `https://wa.me/91${shop.contact}` : '',
          image_query: `${profile.tag} discount market`
        },
        {
          type: 'cta',
          title: businessType === 'pharmacy'
            ? 'Need Medicine Availability Check?'
            : businessType === 'clinic'
              ? 'Need Consultation Slot Availability?'
            : businessType === 'beauty'
              ? 'Need Slot Availability for Services?'
            : businessType === 'restaurant' || businessType === 'cloud-kitchen'
              ? 'Need Fast Order Confirmation?'
            : businessType === 'boutique'
              ? 'Need Style Availability Check?'
              : 'Need a Custom List?',
          content: businessType === 'pharmacy'
            ? 'Share medicine names and we will confirm stock quickly.'
            : businessType === 'clinic'
              ? 'Share your preferred doctor and timing. We will confirm appointment quickly.'
            : businessType === 'beauty'
              ? 'Share service type and preferred timing. We will confirm your appointment quickly.'
            : businessType === 'restaurant' || businessType === 'cloud-kitchen'
              ? 'Share your cart or meal preference. We will confirm preparation and delivery ETA quickly.'
            : businessType === 'boutique'
              ? 'Share preferred style, size, and color, and we will confirm availability.'
            : 'Send your shopping list and get fast availability confirmation.',
          cta_text: businessType === 'pharmacy'
            ? 'Check Availability'
            : businessType === 'clinic'
              ? 'Book Consultation'
            : businessType === 'beauty'
              ? 'Book Appointment'
            : businessType === 'restaurant' || businessType === 'cloud-kitchen'
              ? 'Order Now'
            : businessType === 'boutique'
              ? 'Check Collection'
              : 'Send List',
          cta_link: shop.contact ? `https://wa.me/91${shop.contact}` : '',
          image_query: `${profile.tag} shopping list`
        }
      ]
    },
    {
      slug: 'about',
      title: 'About',
      sections: [
        {
          type: 'highlights',
          title: 'Our Story',
          content: `${ownerLine}. We focus on quality products, fair pricing, and local trust.`,
          bullets: ['Local service', 'Transparent pricing', 'Friendly support'],
          image_query: `small business owner ${profile.tag}`
        },
        {
          type: 'testimonials',
          title: 'Customer Voices',
          testimonials: [
            { quote: 'Always fresh stock and quick response on phone.', name: 'Nearby Resident' },
            { quote: `Fair prices and trusted quality for monthly ${profile.tag}.`, name: 'Regular Customer' }
          ],
          image_query: `happy ${profile.tag} customers`
        },
        {
          type: 'faq',
          title: 'Frequently Asked Questions',
          faqs: [
            { question: 'Do you accept phone orders?', answer: 'Yes, call us and we will confirm stock quickly.' },
            { question: 'Do you provide delivery?', answer: 'Delivery availability depends on distance and order size.' }
          ],
          image_query: `store owner helping ${profile.tag} customer`
        }
      ]
    },
    {
      slug: 'contact',
      title: 'Contact',
      sections: [
        {
          type: 'contact-card',
          title: 'Visit or Reach Us',
          content: `Location: ${areaLine} | Hours: ${shop.hours || 'Open daily'}`,
          bullets: [shop.contact ? `Call: ${shop.contact}` : 'Call us for updates', 'WhatsApp support available', `Serving: ${areaLine}`],
          cta_text: 'Contact Shop',
          cta_link: shop.contact ? `tel:${shop.contact}` : '',
          image_query: 'shop location map neighborhood'
        },
        {
          type: 'map-embed',
          title: 'Find Us on Map',
          content: `Visit us at ${areaLine}`,
          map_url: shop.location ? `https://www.google.com/maps?q=${encodeURIComponent(shop.location)}` : '',
          cta_text: 'Open in Google Maps',
          cta_link: shop.location ? `https://www.google.com/maps?q=${encodeURIComponent(shop.location)}` : '',
          image_query: 'city map neighborhood'
        }
      ]
    },
    ...((businessType === 'clinic' || businessType === 'beauty')
      ? [
          {
            slug: 'appointments',
            title: 'Appointments',
            sections: [
              {
                type: 'appointment-form',
                title: 'Book an Appointment',
                content: 'Select your service or consultation and preferred slot. We confirm quickly.',
                form_fields: ['Full name', 'Phone number', 'Preferred date', 'Preferred time', 'Service or doctor'],
                cta_text: 'Submit Request',
                image_query: businessType === 'clinic' ? 'clinic appointment desk' : 'beauty salon appointment booking'
              },
              {
                type: 'auth-panel',
                title: 'Customer Login',
                content: 'Customers can sign in to view upcoming appointments and history.',
                cta_text: 'Sign In',
                image_query: 'secure user login interface'
              },
              {
                type: 'admin-panel',
                title: 'Owner Admin',
                content: 'Manage daily slots, confirmations, and customer communication from one place.',
                action_items: ['Approve or reschedule bookings', 'Track today appointments', 'Send reminder updates'],
                image_query: 'admin dashboard schedule management'
              }
            ]
          }
        ]
      : []),
    ...((businessType === 'restaurant' || businessType === 'cloud-kitchen')
      ? [
          {
            slug: 'orders',
            title: 'Order Online',
            sections: [
              {
                type: 'menu-grid',
                title: 'Explore Our Menu',
                content: 'Browse top categories and place your order quickly.',
                items: productBullets,
                cards: [
                  { title: 'Chef Specials', text: 'Signature bestsellers recommended today' },
                  { title: 'Combo Deals', text: 'Value meal options for fast ordering' },
                  { title: 'Quick Bites', text: 'Snacks and ready-to-serve options' }
                ],
                image_query: 'restaurant menu dishes'
              },
              {
                type: 'order-tracker',
                title: 'Track Your Order',
                content: 'Enter order ID to see preparation and delivery progress.',
                status_steps: ['Order received', 'Kitchen preparing', 'Out for delivery', 'Delivered'],
                cta_text: 'Track Now',
                image_query: 'food delivery tracking mobile'
              },
              {
                type: 'auth-panel',
                title: 'Customer Login',
                content: 'Sign in to save addresses, reorder quickly, and track all orders.',
                cta_text: 'Sign In',
                image_query: 'food app login interface'
              }
            ]
          }
        ]
      : []),
    {
      slug: 'reviews',
      title: 'Reviews',
      sections: [
        {
          type: 'review-wall',
          title: 'Customer Reviews',
          content: 'Visitors can submit ratings and feedback directly on this page.',
          bullets: ['Verified local customers', 'Ratings and comments', 'Recent feedback first'],
          cta_text: 'Share Review',
          image_query: `customer review board ${profile.tag}`
        }
      ]
    }
  ];
}

function sanitizeSections(sections, pageTitle, shop) {
  if (!Array.isArray(sections) || sections.length === 0) {
    return [
      {
        type: 'highlights',
        title: pageTitle,
        content: `Know more about ${shop.shop_name}.`,
        bullets: [],
        items: [],
        cards: [],
        faqs: [],
        testimonials: [],
        gallery_images: [],
        form_fields: [],
        status_steps: [],
        action_items: [],
        map_url: '',
        badge: '',
        offer_text: '',
        cta_text: '',
        cta_link: '',
        image_url: fallbackImageUrl(`${shop.shop_name} ${pageTitle}`, `${pageTitle}-1`)
      }
    ];
  }

  return sections.map((section, index) => {
    const title = sanitizeText(section?.title || `Section ${index + 1}`, 100);
    const content = sanitizeText(section?.content, 260);
    const bullets = sanitizeTextArray(section?.bullets, 10, 90);
    const items = sanitizeTextArray(section?.items, 12, 80);
    const cards = sanitizeCards(section?.cards);
    const faqs = sanitizeFaqs(section?.faqs);
    const testimonials = sanitizeTestimonials(section?.testimonials);
    const galleryImages = sanitizeImageArray(section?.gallery_images, 8);
    const formFields = sanitizeTextArray(section?.form_fields, 8, 70);
    const statusSteps = sanitizeTextArray(section?.status_steps, 8, 80);
    const actionItems = sanitizeTextArray(section?.action_items, 10, 90);
    const type = sanitizeSectionType(section?.type);
    const badge = sanitizeText(section?.badge, 50);
    const offerText = sanitizeText(section?.offer_text, 160);
    const ctaText = sanitizeText(section?.cta_text, 60);
    const ctaLink = sanitizeText(section?.cta_link, 180);
    const mapUrl = sanitizeText(section?.map_url, 600);

    const imageQuery = sanitizeText(section?.image_query || `${shop.shop_name} ${title}`, 120);
    const imageUrl = sanitizeImageUrl(section?.image_url) || fallbackImageUrl(imageQuery, `${pageTitle}-${index + 1}`);

    return {
      type,
      title,
      content,
      bullets,
      items,
      cards,
      faqs,
      testimonials,
      gallery_images: galleryImages,
      form_fields: formFields,
      status_steps: statusSteps,
      action_items: actionItems,
      map_url: mapUrl,
      badge,
      offer_text: offerText,
      cta_text: ctaText,
      cta_link: ctaLink,
      image_query: imageQuery,
      image_url: imageUrl
    };
  });
}

function generateCustomPageContent(pageName, shop, businessType) {
  const pageLower = String(pageName || '').toLowerCase();
  const profile = getBusinessProfile(businessType);
  const shopName = shop.shop_name || 'our store';

  const commonPages = {
    'gallery': {
      slug: 'gallery',
      title: 'Gallery',
      sections: [
        {
          type: 'upload-gallery',
          title: 'Photo Gallery',
          content: `Browse photos of ${shopName} and our products/services.`,
          bullets: ['Customer favorites', 'Recent highlights', 'Before & after showcase'],
          image_query: `${shopName} interior storefront photos`
        },
        {
          type: 'testimonials',
          title: 'Customer Moments',
          content: 'Happy customers sharing their experience with us.',
          bullets: [],
          image_query: `${profile.tag} customer testimonial`
        }
      ]
    },
    'menu': {
      slug: 'menu',
      title: 'Menu',
      sections: [
        {
          type: 'menu-grid',
          title: `${shopName} Menu`,
          content: 'Browse our complete menu and offerings.',
          bullets: shop.products || ['Popular items', 'Specialties', 'Combos'],
          items: shop.products || ['Item 1', 'Item 2', 'Item 3'],
          image_query: `${profile.tag} menu items`
        }
      ]
    },
    'services': {
      slug: 'services',
      title: 'Services',
      sections: [
        {
          type: 'info-cards',
          title: 'Our Services',
          content: `Complete service offerings from ${shopName}.`,
          cards: (shop.products || []).slice(0, 6).map((product) => ({
            title: product,
            text: `Professional ${product} service with experienced team.`
          })),
          image_query: `${profile.tag} service in progress`
        }
      ]
    },
    'offers': {
      slug: 'offers',
      title: 'Offers & Deals',
      sections: [
        {
          type: 'offer-strip',
          title: 'Current Offers',
          offer_text: `Latest deals and special discounts at ${shopName}`,
          cta_text: 'View All Offers',
          cta_link: '#',
          image_query: `${profile.tag} promotion special offer`
        },
        {
          type: 'cta',
          title: 'Subscribe for Updates',
          content: 'Get notified about our latest deals and updates.',
          cta_text: 'Join Our List',
          cta_link: '#',
          image_query: `${profile.tag} exclusive deals`
        }
      ]
    },
    'team': {
      slug: 'team',
      title: 'Our Team',
      sections: [
        {
          type: 'info-cards',
          title: 'Meet Our Team',
          content: `Dedicated professionals at ${shopName}.`,
          cards: [
            { title: 'Owner', text: shop.owner_name ? `${shop.owner_name} - Founder & Manager` : 'Experienced owner' },
            { title: 'Staff', text: 'Trained and dedicated team members' }
          ],
          image_query: `${profile.tag} team staff professional`
        }
      ]
    },
    'faq': {
      slug: 'faq',
      title: 'FAQ',
      sections: [
        {
          type: 'faq',
          title: 'Frequently Asked Questions',
          content: 'Common questions and answers about our services.',
          faqs: [
            {
              question: `What are your working hours at ${shopName}?`,
              answer: shop.hours || 'Please call for specific timings.'
            },
            {
              question: `Do you offer delivery or home service?`,
              answer: `Yes, we offer services. Please contact us for details.`
            },
            {
              question: `How can I book an appointment?`,
              answer: 'You can book through our website or call us directly.'
            }
          ],
          image_query: `${profile.tag} help support`
        }
      ]
    },
    'testimonials': {
      slug: 'testimonials',
      title: 'Reviews & Testimonials',
      sections: [
        {
          type: 'review-wall',
          title: 'What Customers Say',
          content: 'Real feedback from our valued customers.',
          bullets: ['5-star service', 'Highly recommended', 'Great atmosphere'],
          image_query: `${profile.tag} customer happy satisfied`
        }
      ]
    },
    'location': {
      slug: 'location',
      title: 'Find Us',
      sections: [
        {
          type: 'map-embed',
          title: 'Our Location',
          content: shop.location ? `Visit us at ${shop.location}` : `Visit ${shopName}`,
          map_url: '',
          cta_text: 'Get Directions',
          cta_link: '#',
          image_query: `${shop.location || shopName} storefront exterior`
        },
        {
          type: 'contact-card',
          title: 'Get In Touch',
          content: `Contact ${shopName} for any inquiries.`,
          bullets: [
            shop.contact ? `Call: ${shop.contact}` : 'Phone available',
            shop.location ? `Location: ${shop.location}` : 'Find us easily',
            shop.hours ? `Hours: ${shop.hours}` : 'Check hours'
          ],
          image_query: `${profile.tag} customer service contact`
        }
      ]
    }
  };

  // Try to find a matching page
  for (const [key, pageTemplate] of Object.entries(commonPages)) {
    if (pageLower.includes(key) || key.includes(pageLower)) {
      return pageTemplate;
    }
  }

  // Default custom page if no match found
  return {
    slug: toPageSlug(pageName),
    title: pageName,
    sections: [
      {
        type: 'highlights',
        title: pageName,
        content: `Welcome to ${pageName} at ${shopName}.`,
        bullets: [],
        image_query: `${shopName} ${pageName}`
      }
    ]
  };
}

function sanitizePages(pages, shop, sitePlan) {
  const fallbackPages = defaultSitePages(shop);
  const fallbackBySlug = new Map(
    fallbackPages.map((page, index) => [toPageSlug(page?.slug || page?.title, index), page])
  );

  const rawPages = Array.isArray(pages) && pages.length > 0 ? [...pages] : [...fallbackPages];
  const existing = new Set(rawPages.map((page, index) => toPageSlug(page?.slug || page?.title, index)));

  // Add must_pages from sitePlan
  if (sitePlan && Array.isArray(sitePlan.must_pages)) {
    for (const mustPage of sitePlan.must_pages) {
      const slug = toPageSlug(mustPage?.slug || mustPage?.title || 'page', 0);
      if (existing.has(slug)) {
        continue;
      }

      if (fallbackBySlug.has(slug)) {
        rawPages.push(fallbackBySlug.get(slug));
      } else {
        rawPages.push({
          slug,
          title: mustPage?.title || slug,
          sections: [
            {
              type: 'highlights',
              title: mustPage?.title || 'Page',
              content: mustPage?.reason || `Know more about ${shop.shop_name}.`,
              bullets: []
            }
          ]
        });
      }

      existing.add(slug);
    }
  }

  // Add custom requested pages
  const businessType = normalizeBusinessType(
    shop.business_type,
    `${shop.shop_name || ''} ${(shop.products || []).join(' ')}`
  );
  
  if (Array.isArray(shop.custom_pages_requested)) {
    for (const customPageName of shop.custom_pages_requested) {
      const slug = toPageSlug(customPageName);
      if (!existing.has(slug)) {
        const customPageContent = generateCustomPageContent(customPageName, shop, businessType);
        rawPages.push(customPageContent);
        existing.add(slug);
      }
    }
  }

  return rawPages.slice(0, 10).map((page, index) => {
    const title = String(page?.title || `Page ${index + 1}`).trim();
    const slug = toPageSlug(page?.slug || title, index);
    const sections = sanitizeSections(page?.sections, title, shop);

    return {
      slug,
      title,
      sections
    };
  });
}

function ensureWebsiteBlueprint(shop) {
  const businessType = normalizeBusinessType(
    shop.business_type,
    `${shop.shop_name || ''} ${(shop.products || []).join(' ')}`
  );
  const profile = getBusinessProfile(businessType);
  const theme = normalizeTheme(shop.theme);
  const sitePlan = sanitizeSitePlan(shop.site_plan, shop, businessType);
  const defaultSiteFeatures = [
    shop.hours ? `Open: ${shop.hours}` : 'Flexible opening hours',
    shop.location ? `Serving: ${shop.location}` : 'Neighborhood service',
    shop.contact ? 'Quick call support' : 'Easy contact',
    `Category: ${profile.label}`,
    ...sitePlan.key_features
  ];
  const baseSiteFeatures = Array.isArray(shop.site_features) && shop.site_features.length > 0
    ? sanitizeTextArray(shop.site_features, 12, 90)
    : defaultSiteFeatures;
  const filteredSiteFeatures = baseSiteFeatures.filter((item) => !/^category\s*:/i.test(String(item || '')));
  const siteFeatures = [`Category: ${profile.label}`, ...filteredSiteFeatures].slice(0, 12);

  const sitePages = sanitizePages(shop.site_pages, shop, sitePlan);
  const heroImageUrl = String(shop.hero_image_url || '').trim() || fallbackImageUrl(`${shop.shop_name} ${profile.heroQuery}`, 'hero');

  return {
    theme,
    site_features: siteFeatures,
    site_pages: sitePages,
    site_plan: sitePlan,
    hero_image_url: heroImageUrl,
    business_type: businessType
  };
}

async function enrichWebsiteImages(website, shop) {
  const businessType = normalizeBusinessType(
    website.business_type || shop.business_type,
    `${shop.shop_name || ''} ${(shop.products || []).join(' ')}`
  );
  const profile = getBusinessProfile(businessType);
  const next = {
    ...website,
    site_pages: Array.isArray(website.site_pages) ? website.site_pages : []
  };

  next.hero_image_url = await resolveImageUrl({
    query: `${shop.shop_name} ${profile.heroQuery}`,
    preferredUrl: website.hero_image_url,
    seed: 'hero',
    orientation: 'landscape'
  });

  next.site_pages = await Promise.all(
    next.site_pages.map(async (page, pageIndex) => {
      const sections = Array.isArray(page.sections) ? page.sections : [];
      const nextSections = await Promise.all(
        sections.map(async (section, sectionIndex) => {
          const imageQuery = String(section?.image_query || `${shop.shop_name} ${section?.title || page?.title || 'shop'}`).trim();
          const imageUrl = await resolveImageUrl({
            query: imageQuery,
            preferredUrl: section?.image_url,
            seed: `${page?.slug || 'page'}-${pageIndex + 1}-${sectionIndex + 1}`,
            orientation: 'landscape'
          });

          return {
            ...section,
            image_url: imageUrl
          };
        })
      );

      return {
        ...page,
        sections: nextSections
      };
    })
  );

  return next;
}

function calculateCompleteness(shop) {
  const fields = ['shop_name', 'owner_name', 'products', 'hours', 'location', 'contact'];
  const filled = fields.filter((field) => {
    const value = shop[field];
    if (Array.isArray(value)) {
      return value.length > 0;
    }
    return Boolean(value && String(value).trim() !== '');
  });

  return Math.round((filled.length / fields.length) * 100);
}

async function extractWithGemini(transcript, language = 'en', features = {}) {
  const langNameMap = {
    'hi': 'Hindi',
    'es': 'Spanish',
    'fr': 'French',
    'pt': 'Portuguese',
    'de': 'German',
    'ja': 'Japanese',
    'en': 'English'
  };
  const langName = langNameMap[language] || 'English';
  
  // Build feature requirements string
  const featuresList = [];
  if (features.customerAuth !== false) featuresList.push('customer authentication (login/signup)');
  if (features.appointments !== false) featuresList.push('appointment booking system');
  if (features.orderTracking !== false) featuresList.push('order tracking system');
  if (features.reviews !== false) featuresList.push('customer reviews and ratings');
  if (features.adminPanel !== false) featuresList.push('admin dashboard');
  
  const featuresRequirement = featuresList.length > 0
    ? `\n\nFEATURE REQUIREMENTS: The customer has requested these features be included in the website:\n${featuresList.map((f, i) => `${i + 1}. ${f}`).join('\n')}\n\nYou MUST include sections in site_pages for each requested feature:\n- For customer authentication: add "auth-panel" sections to appropriate pages (Account, login pages)\n- For appointments: add "appointment-form" sections\n- For order tracking: add "order-tracker" sections\n- For reviews: add "review-wall" sections\n- For admin panel: add "admin-panel" sections`
    : '';

  const prompt = `You are extracting shop information from a spoken transcript (in ${langName}) and generating a DYNAMIC, service-aware website blueprint.

IMPORTANT: Generate ALL website content (titles, descriptions, features, site_pages content, everything) ONLY in ${langName}, NOT in English or any other language. Every field must be in ${langName}. 

CRITICAL TASKS:
1. Identify the exact business service type (clinic, pharmacy, beauty, restaurant, cloud-kitchen, grocery, boutique, etc.)
2. ANALYZE what dynamic pages are NECESSARY for this specific service type
3. EXTRACT any custom page requests (e.g., "create a menu page", "I need appointment booking page", "add testimonials")
4. EXTRACT any additional feature requests (e.g., "add WhatsApp ordering", "customer reviews", "online payment", "live tracking")
5. Generate comprehensive site_pages with dynamic, service-specific content (NOT just static templates)
6. For service businesses: ALWAYS include appointment booking, customer login, reviews/testimonials, admin panels

COMMON SERVICE REQUIREMENTS:
- Clinic/Beauty: appointments, doctor/staff info, reviews, patient login, before-after gallery, services
- Restaurant/Cloud Kitchen: menu catalog, order tracking, delivery info, reviews, online ordering
- Pharmacy: medicine search, prescription upload, availability check, reviews, location
- Boutique/Fashion: gallery, size guides, offers, reviews, collection categories
- Grocery/Kirana: category browsing, offers, delivery info, product ratings

DETECT LANGUAGE-SPECIFIC CUSTOM REQUESTS:
Based on the detected language, look for phrases like:
- Hindi: "ek page banao", "page add karo", "appointment booking chahiye", "reviews dikha"
- Spanish: "crear página", "agrega página", "reserva de citas", "reseñas"
- French: "créer page", "ajouter page", "réservation d'rendez-vous", "avis"
- Portuguese: "criar página", "adicionar página", "reserva de consulta", "avaliações"
- German: "Seite erstellen", "Seite hinzufügen", "Terminbuchung", "Bewertungen"
- Japanese: "ページを作成", "予約", "レビュー"
Additional keywords vary by language but look for requests to add sections, features, or customizations.${featuresRequirement}

Return ONLY valid JSON, no other text:
{
  "shop_name": "name of the shop",
  "owner_name": "name of the owner",
  "products": ["array", "of", "products", "or", "services"],
  "hours": "opening and closing times as a string",
  "location": "area, street, or city mentioned",
  "contact": "phone number",
  "language": "detected language code (hi/es/fr/pt/de/ja/en)",
  "business_type": "clinic|pharmacy|grocery|boutique|beauty|restaurant|cloud-kitchen|general (INFERRED from content)",
  "custom_pages_requested": ["array of custom page names mentioned by owner"],
  "custom_features_requested": ["array of custom features mentioned"],
  "theme": "one of bazaar-sunrise, ocean-ledger, midnight-neon, earthy-organic, runway-editorial, mono-grid, kinetic-sprint, aurora-spa, slate-command, solar-flare",
  "site_features": ["short website feature points specific to this service"],
  "hero_image_url": null,
  "site_plan": {
    "service_type": "same as business_type",
    "summary": "Explanation of why these specific pages are needed for this service type",
    "must_pages": [
      {
        "slug": "home",
        "title": "Home",
        "reason": "Detailed explanation of why this page is essential for this specific business",
        "dynamic_modules": ["modules that enable service delivery, e.g., appointment-form, menu-grid, order-tracker"]
      }
    ],
    "key_features": ["feature 1 specific to this service", "feature 2", "etc"],
    "dynamic_capabilities": ["dynamic capabilities like appointment-booking, order-tracking, online-payment, customer-login, admin-panel"],
    "custom_page_plan": ["how to implement each custom page mentioned"]
  },
  "site_pages": [
    {
      "slug": "home",
      "title": "Home",
      "sections": [
        {
          "type": "hero|highlights|gallery|testimonials|faq|offer-strip|cta|info-cards|contact-card|appointment-form|review-wall|auth-panel|admin-panel|menu-grid|order-tracker|map-embed|upload-gallery",
          "title": "Section title",
          "content": "Specific, service-related content",
          "bullets": ["service-specific point 1", "point 2"],
          "icon": "optional icon",
          "cta_text": "Call-to-action relevant to service",
          "cta_link": "link or action",
          "image_query": "image search query specific to this service"
        }
      ]
    }
  ]
}

QUALITY STANDARDS:
- site_pages should be COMPREHENSIVE and DIVERSE (use all relevant section types)
- Each page should have 3-5 sections with dynamic content, NOT empty templates
- For service businesses, ALWAYS include appointment-form, auth-panel, review-wall, admin-panel sections where applicable
- Custom requested pages should be fully implemented in site_pages array
- site_plan.must_pages should explain WHY each page is needed for THIS SPECIFIC service
- Use service-specific language and examples (not generic)
- Ensure dynamic_modules match the service type

Transcript: "${transcript}"`;

  // The blueprint contains multiple pages and sections. Keep enough output
  // budget for valid JSON instead of truncating the response and triggering a
  // heuristic extraction fallback.
  return generateGeminiText(prompt, 8000, { responseMimeType: 'application/json' });
}

// Public shop listing endpoint. Keep this separate from /:slug below so
// GET /api/shops is a valid request during local development.
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('shops')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return res.json({ shops: data || [] });
  } catch (error) {
    console.error('GET /api/shops failed:', error);
    return res.status(500).json({ error: 'Failed to fetch shops' });
  }
});

router.post('/', async (req, res) => {
  const { transcript, language, features } = req.body;

  if (!transcript || !String(transcript).trim()) {
    return res.status(400).json({ error: 'transcript is required' });
  }

  try {
    const transcriptText = String(transcript).trim();
    let extracted;
    try {
      const rawExtraction = await extractWithGemini(transcriptText, language, features);
      extracted = parseModelJson(rawExtraction);
    } catch (aiError) {
      console.error('AI shop extraction failed:', aiError);
      return res.status(aiErrorStatusCode(String(aiError?.message || '').toLowerCase())).json({
        error: 'AI extraction failed. Please verify the Gemini/Groq API configuration and try again.',
        details: process.env.NODE_ENV === 'development' ? String(aiError?.message || aiError) : undefined
      });
    }

    let normalized = normalizeShopData(extracted);
    normalized = refineNormalizedShopDataFromTranscript(normalized, transcriptText);
    normalized.language = normalized.language || normalizeLanguage(language);
    normalized.business_type = normalizeBusinessType(
      normalized.business_type,
      `${normalized.shop_name || ''} ${transcriptText} ${(normalized.products || []).join(' ')}`
    );
    normalized.shop_name = getSafeShopName(normalized);
    normalized.raw_transcript = transcriptText;
    const websiteBlueprint = ensureWebsiteBlueprint(normalized);
    Object.assign(normalized, await enrichWebsiteImages(websiteBlueprint, normalized));
    normalized.slug = generateSlug(normalized.shop_name);
    normalized.completeness_score = calculateCompleteness(normalized);

    let schemaWarning = null;
    let { data, error } = await supabase
      .from('shops')
      .insert([toExtendedPayload(normalized)])
      .select()
      .single();

    if (error && isSchemaColumnError(error)) {
      schemaWarning = 'Database is using partially legacy schema. Run latest supabase-schema.sql to persist full planning metadata.';
      ({ data, error } = await supabase
        .from('shops')
        .insert([toLegacyExtendedPayload(normalized)])
        .select()
        .single());

      if (error && isSchemaColumnError(error)) {
        schemaWarning = 'Database is using legacy schema. Run latest supabase-schema.sql to persist themes, multi-page content, and planning metadata.';
        ({ data, error } = await supabase
          .from('shops')
          .insert([toCorePayload(normalized)])
          .select()
          .single());
      }
    }

    if (error) {
      throw error;
    }

    const enrichedShop = {
      ...data,
      ...normalized
    };

    const response = {
      success: true,
      shop: enrichedShop,
      slug: data.slug,
      url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/shop/${data.slug}`
    };

    if (schemaWarning) {
      response.warning = response.warning
        ? `${response.warning} ${schemaWarning}`
        : schemaWarning;
    }

    return res.json(response);
  } catch (err) {
    console.error('POST /api/shops failed:', err);
    const message = String(err?.message || 'Failed to create shop');
    const statusCode = aiErrorStatusCode(message.toLowerCase());
    return res.status(statusCode).json({ error: message });
  }
});

router.put('/:slug', async (req, res) => {
  const { slug } = req.params;

  try {
    const { data: existing, error: findError } = await supabase
      .from('shops')
      .select('*')
      .eq('slug', slug)
      .single();

    if (findError || !existing) {
      return res.status(404).json({ error: 'Shop not found' });
    }

    const updates = { ...req.body };
    const merged = {
      ...existing,
      ...updates
    };

    merged.products = Array.isArray(merged.products)
      ? merged.products.map((p) => String(p).trim()).filter(Boolean)
      : [];
    merged.business_type = normalizeBusinessType(
      merged.business_type,
      `${merged.shop_name || ''} ${(merged.products || []).join(' ')}`
    );
    merged.shop_name = getSafeShopName(merged);
    const websiteBlueprint = ensureWebsiteBlueprint(merged);
    Object.assign(merged, await enrichWebsiteImages(websiteBlueprint, merged));
    merged.completeness_score = calculateCompleteness(merged);

    let schemaWarning = null;
    let { data, error } = await supabase
      .from('shops')
      .update(toExtendedPayload(merged))
      .eq('slug', slug)
      .select()
      .single();

    if (error && isSchemaColumnError(error)) {
      schemaWarning = 'Database is using partially legacy schema. Run latest supabase-schema.sql to persist full planning metadata.';
      ({ data, error } = await supabase
        .from('shops')
        .update(toLegacyExtendedPayload(merged))
        .eq('slug', slug)
        .select()
        .single());

      if (error && isSchemaColumnError(error)) {
        schemaWarning = 'Database is using legacy schema. Run latest supabase-schema.sql to persist themes, multi-page content, and planning metadata.';
        ({ data, error } = await supabase
          .from('shops')
          .update(toCorePayload(merged))
          .eq('slug', slug)
          .select()
          .single());
      }
    }

    if (error) {
      throw error;
    }

    const enrichedShop = {
      ...data,
      ...merged
    };

    const response = { success: true, shop: enrichedShop };
    if (schemaWarning) {
      response.warning = schemaWarning;
    }
    return res.json(response);
  } catch (err) {
    console.error('PUT /api/shops/:slug failed:', err);
    return res.status(500).json({ error: err.message || 'Failed to update shop' });
  }
});

router.get('/:slug', async (req, res) => {
  const { slug } = req.params;

  try {
    const { data, error } = await supabase.from('shops').select('*').eq('slug', slug).single();

    if (error || !data) {
      return res.status(404).json({ error: 'Shop not found' });
    }

    return res.json(data);
  } catch (err) {
    console.error('GET /api/shops/:slug failed:', err);
    return res.status(500).json({ error: 'Failed to fetch shop' });
  }
});

router._test = {
  normalizeIndicDigits,
  extractShopName,
  extractHours,
  extractLocation,
  heuristicExtractFromTranscript,
  inferBusinessTypeFromText
};

export default router;
