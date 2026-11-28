# Kirana Storefront Builder — Full Technical Specification

> **Purpose:** This document is a complete, end-to-end technical blueprint for building the Kirana Storefront Builder app. Any AI coding assistant reading this document should be able to build the entire working application from scratch without needing additional clarification.

---

## 1. What We Are Building

A web app where any shop owner speaks into their phone (in Hindi, Marathi, or English), and within 60 seconds receives a live, publicly shareable storefront URL + QR code — with no app install, no form, and no design decisions required.

**The core user flow:**

1. Owner opens the app in a browser and taps the mic
2. They describe their shop in natural speech
3. AI extracts structured shop data from the speech
4. A mobile-friendly storefront preview is rendered in their language
5. Owner taps any field to edit it
6. Owner hits "Go Live" → unique public URL is generated
7. Owner gets a shareable link + downloadable QR code

---

## 2. Tech Stack

| Layer | Technology | Why |
|---|---|---|
| Frontend framework | React 18 + Vite | Fast setup, component-based |
| Styling | Tailwind CSS | Rapid mobile-first UI |
| Voice input | Web Speech API + Sarvam AI fallback | Browser-native + Indian language support |
| AI extraction | Anthropic Claude API (`claude-sonnet-4-20250514`) | Structured JSON from messy speech |
| Storefront translation | Claude API | Render page in owner's language |
| Backend | Node.js + Express | API routes, slug generation |
| Database | Supabase (PostgreSQL) | Store shop data, map slug to JSON |
| QR code | `qrcode` npm package | Generate downloadable QR |
| Routing | React Router v6 | SPA routing for public storefront URLs |
| Deployment | Vercel (frontend) + Railway or Render (backend) | Free tier, instant deploy |

---

## 3. Project Structure

```
kirana-storefront/
├── frontend/                        # React + Vite app
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── VoiceInput.jsx       # Mic button + language selector
│   │   │   ├── StorefrontPreview.jsx # Live preview of generated storefront
│   │   │   ├── EditableField.jsx    # Tap-to-edit inline field
│   │   │   ├── CompletenessScore.jsx # AI shop health nudge
│   │   │   ├── QRCode.jsx           # QR code display + download
│   │   │   └── ShareActions.jsx     # WhatsApp share + copy URL
│   │   ├── pages/
│   │   │   ├── HomePage.jsx         # Main flow: voice → preview → deploy
│   │   │   ├── StorefrontPage.jsx   # Public storefront rendered from slug
│   │   │   └── SuccessPage.jsx      # Post-deploy page with URL + QR
│   │   ├── services/
│   │   │   ├── speechService.js     # Web Speech API + Sarvam AI
│   │   │   ├── extractShopData.js   # Call Claude API to extract JSON
│   │   │   └── supabaseClient.js    # Supabase client init
│   │   ├── App.jsx                  # Routes
│   │   └── main.jsx                 # Vite entry point
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
├── backend/                         # Node.js + Express
│   ├── routes/
│   │   ├── shops.js                 # POST /api/shops, GET /api/shops/:slug
│   │   └── completeness.js          # POST /api/completeness
│   ├── utils/
│   │   └── slugify.js               # Generate unique URL slugs
│   ├── server.js                    # Express app entry
│   └── package.json
│
└── .env.example                     # All required environment variables
```

---

## 4. Environment Variables

Create `.env` in both `frontend/` and `backend/`:

```bash
# frontend/.env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_BACKEND_URL=http://localhost:4000
VITE_SARVAM_API_KEY=your_sarvam_api_key       # optional fallback

# backend/.env
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_KEY=your_supabase_service_role_key
ANTHROPIC_API_KEY=your_anthropic_api_key
PORT=4000
FRONTEND_URL=http://localhost:5173
```

---

## 5. Database Schema (Supabase)

Run this SQL in the Supabase SQL editor:

```sql
create table shops (
  id uuid default gen_random_uuid() primary key,
  slug text unique not null,
  shop_name text not null,
  owner_name text,
  products text[],
  hours text,
  location text,
  contact text,
  language text default 'en',
  raw_transcript text,
  completeness_score integer default 0,
  created_at timestamp with time zone default now()
);

-- Enable public read access (storefronts are public)
alter table shops enable row level security;

create policy "Public can read shops"
  on shops for select
  using (true);

create policy "Service role can insert"
  on shops for insert
  with check (true);
```

---

## 6. Backend — Node.js + Express

### 6.1 Setup

```bash
cd backend
npm init -y
npm install express cors dotenv @supabase/supabase-js @anthropic-ai/sdk slugify uuid
```

### 6.2 `server.js`

```javascript
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const shopsRouter = require('./routes/shops');
const completenessRouter = require('./routes/completeness');

const app = express();
app.use(cors({ origin: process.env.FRONTEND_URL }));
app.use(express.json());

app.use('/api/shops', shopsRouter);
app.use('/api/completeness', completenessRouter);

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.listen(process.env.PORT || 4000, () => {
  console.log(`Server running on port ${process.env.PORT || 4000}`);
});
```

### 6.3 `utils/slugify.js`

```javascript
const { v4: uuidv4 } = require('uuid');

function generateSlug(shopName) {
  // Convert shop name to URL-safe slug, append short UUID for uniqueness
  const base = shopName
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')   // remove special chars
    .trim()
    .replace(/\s+/g, '-')            // spaces to hyphens
    .slice(0, 40);                   // max 40 chars
  const suffix = uuidv4().slice(0, 6);
  return `${base}-${suffix}`;
}

module.exports = { generateSlug };
```

### 6.4 `routes/shops.js`

```javascript
const express = require('express');
const router = express.Router();
const Anthropic = require('@anthropic-ai/sdk');
const { createClient } = require('@supabase/supabase-js');
const { generateSlug } = require('../utils/slugify');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// POST /api/shops — extract shop data from transcript and save
router.post('/', async (req, res) => {
  const { transcript, language } = req.body;

  if (!transcript) {
    return res.status(400).json({ error: 'transcript is required' });
  }

  try {
    // Step 1: Extract structured data from transcript using Claude
    const extraction = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      messages: [{
        role: 'user',
        content: `You are extracting shop information from a spoken transcript. The owner may have spoken in Hindi, Marathi, or English.

Extract the following fields and return ONLY valid JSON, no other text:
{
  "shop_name": "name of the shop",
  "owner_name": "name of the owner",
  "products": ["array", "of", "products", "or", "services"],
  "hours": "opening and closing times as a string",
  "location": "area, street, or city mentioned",
  "contact": "phone number",
  "language": "detected language code: hi for Hindi, mr for Marathi, en for English"
}

If a field is not mentioned, use null. Do not invent information.

Transcript: "${transcript}"`
      }]
    });

    let shopData;
    try {
      const raw = extraction.content[0].text.trim();
      shopData = JSON.parse(raw);
    } catch (e) {
      return res.status(422).json({ error: 'Could not parse shop data from transcript', raw: extraction.content[0].text });
    }

    // Use detected language or fallback to provided
    shopData.language = shopData.language || language || 'en';
    shopData.raw_transcript = transcript;

    // Step 2: Generate unique slug
    const slug = generateSlug(shopData.shop_name || 'my-shop');
    shopData.slug = slug;

    // Step 3: Calculate completeness score
    const fields = ['shop_name', 'owner_name', 'products', 'hours', 'location', 'contact'];
    const filled = fields.filter(f => {
      const v = shopData[f];
      return v && (Array.isArray(v) ? v.length > 0 : v.trim() !== '');
    });
    shopData.completeness_score = Math.round((filled.length / fields.length) * 100);

    // Step 4: Save to Supabase
    const { data, error } = await supabase
      .from('shops')
      .insert([shopData])
      .select()
      .single();

    if (error) throw error;

    res.json({
      success: true,
      shop: data,
      slug: data.slug,
      url: `${process.env.FRONTEND_URL}/shop/${data.slug}`
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/shops/:slug — update shop data after owner edits
router.put('/:slug', async (req, res) => {
  const { slug } = req.params;
  const updates = req.body;

  // Recalculate completeness
  const fields = ['shop_name', 'owner_name', 'products', 'hours', 'location', 'contact'];
  const filled = fields.filter(f => {
    const v = updates[f];
    return v && (Array.isArray(v) ? v.length > 0 : String(v).trim() !== '');
  });
  updates.completeness_score = Math.round((filled.length / fields.length) * 100);

  const { data, error } = await supabase
    .from('shops')
    .update(updates)
    .eq('slug', slug)
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true, shop: data });
});

// GET /api/shops/:slug — fetch shop by slug for public storefront
router.get('/:slug', async (req, res) => {
  const { slug } = req.params;

  const { data, error } = await supabase
    .from('shops')
    .select('*')
    .eq('slug', slug)
    .single();

  if (error || !data) return res.status(404).json({ error: 'Shop not found' });
  res.json(data);
});

module.exports = router;
```

### 6.5 `routes/completeness.js`

```javascript
const express = require('express');
const router = express.Router();
const Anthropic = require('@anthropic-ai/sdk');

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// POST /api/completeness — get AI nudge message for incomplete fields
router.post('/', async (req, res) => {
  const { shop } = req.body;

  const missing = [];
  if (!shop.location) missing.push('location');
  if (!shop.hours) missing.push('opening hours');
  if (!shop.products || shop.products.length === 0) missing.push('products list');
  if (!shop.contact) missing.push('phone number');

  if (missing.length === 0) {
    return res.json({ message: 'Your shop listing is complete! Customers have everything they need.', score: 100 });
  }

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 150,
    messages: [{
      role: 'user',
      content: `A small shop owner just created their online storefront. These fields are missing: ${missing.join(', ')}.
Write a single friendly, encouraging sentence (max 20 words) telling them what to add and why it helps customers. Be warm and specific.`
    }]
  });

  res.json({
    message: message.content[0].text.trim(),
    missing,
    score: shop.completeness_score
  });
});

module.exports = router;
```

---

## 7. Frontend — React + Vite

### 7.1 Setup

```bash
cd frontend
npm create vite@latest . -- --template react
npm install
npm install tailwindcss @tailwindcss/vite
npm install @supabase/supabase-js
npm install qrcode react-router-dom axios
```

**`vite.config.js`:**

```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

**`src/index.css`:**

```css
@import "tailwindcss";
```

### 7.2 `App.jsx`

```jsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import StorefrontPage from './pages/StorefrontPage';
import SuccessPage from './pages/SuccessPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/shop/:slug" element={<StorefrontPage />} />
        <Route path="/success/:slug" element={<SuccessPage />} />
      </Routes>
    </BrowserRouter>
  );
}
```

---

### 7.3 Services

#### `src/services/speechService.js`

```javascript
// Handles voice recording via Web Speech API
// Falls back to Sarvam AI for better Hindi/Marathi accuracy

const SARVAM_API_KEY = import.meta.env.VITE_SARVAM_API_KEY;

export function startListening({ language = 'hi-IN', onResult, onError, onEnd }) {
  if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
    onError('Speech recognition not supported in this browser. Try Chrome.');
    return null;
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognition();

  recognition.lang = language;           // 'hi-IN', 'mr-IN', 'en-IN'
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  let finalTranscript = '';

  recognition.onresult = (event) => {
    let interim = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        finalTranscript += transcript + ' ';
      } else {
        interim += transcript;
      }
    }
    onResult({ final: finalTranscript.trim(), interim });
  };

  recognition.onerror = (event) => onError(event.error);
  recognition.onend = () => onEnd(finalTranscript.trim());

  recognition.start();
  return recognition;
}

export function stopListening(recognition) {
  if (recognition) recognition.stop();
}

// Optional: Sarvam AI transcription for better Indian language support
// Use this if Web Speech API quality is poor for Marathi
export async function transcribeWithSarvam(audioBlob, languageCode = 'mr-IN') {
  if (!SARVAM_API_KEY) return null;

  const formData = new FormData();
  formData.append('file', audioBlob, 'audio.wav');
  formData.append('language_code', languageCode);
  formData.append('model', 'saarika:v1');

  const response = await fetch('https://api.sarvam.ai/speech-to-text', {
    method: 'POST',
    headers: { 'api-subscription-key': SARVAM_API_KEY },
    body: formData
  });

  const data = await response.json();
  return data.transcript || null;
}
```

#### `src/services/extractShopData.js`

```javascript
// Sends transcript to backend which calls Claude API
// Returns structured shop JSON

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

export async function extractAndSaveShop(transcript, language) {
  const response = await fetch(`${BACKEND_URL}/api/shops`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transcript, language })
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || 'Failed to extract shop data');
  }

  return response.json();
  // Returns: { success, shop, slug, url }
}

export async function updateShop(slug, shopData) {
  const response = await fetch(`${BACKEND_URL}/api/shops/${slug}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(shopData)
  });

  if (!response.ok) throw new Error('Failed to update shop');
  return response.json();
}

export async function fetchShop(slug) {
  const response = await fetch(`${BACKEND_URL}/api/shops/${slug}`);
  if (!response.ok) throw new Error('Shop not found');
  return response.json();
}

export async function getCompletenessNudge(shop) {
  const response = await fetch(`${BACKEND_URL}/api/completeness`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ shop })
  });
  return response.json();
  // Returns: { message, missing, score }
}
```

#### `src/services/supabaseClient.js`

```javascript
import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);
```

---

### 7.4 Components

#### `src/components/VoiceInput.jsx`

```jsx
import { useState, useRef } from 'react';
import { startListening, stopListening } from '../services/speechService';

const LANGUAGES = [
  { code: 'hi-IN', label: 'हिंदी', name: 'Hindi' },
  { code: 'mr-IN', label: 'मराठी', name: 'Marathi' },
  { code: 'en-IN', label: 'English', name: 'English' },
];

export default function VoiceInput({ onTranscriptReady }) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimText, setInterimText] = useState('');
  const [selectedLang, setSelectedLang] = useState('mr-IN');
  const [error, setError] = useState(null);
  const recognitionRef = useRef(null);

  function handleStart() {
    setError(null);
    setTranscript('');
    setInterimText('');
    setIsListening(true);

    recognitionRef.current = startListening({
      language: selectedLang,
      onResult: ({ final, interim }) => {
        setTranscript(final);
        setInterimText(interim);
      },
      onError: (err) => {
        setError(`Mic error: ${err}. Please allow microphone access.`);
        setIsListening(false);
      },
      onEnd: (finalTranscript) => {
        setIsListening(false);
        setInterimText('');
      }
    });
  }

  function handleStop() {
    stopListening(recognitionRef.current);
    setIsListening(false);
    setInterimText('');
  }

  function handleSubmit() {
    if (transcript.trim()) {
      onTranscriptReady(transcript.trim(), selectedLang);
    }
  }

  return (
    <div className="flex flex-col items-center gap-6 p-6">
      {/* Language selector */}
      <div className="flex gap-2">
        {LANGUAGES.map(lang => (
          <button
            key={lang.code}
            onClick={() => setSelectedLang(lang.code)}
            className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${
              selectedLang === lang.code
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white text-gray-600 border-gray-200 hover:border-indigo-300'
            }`}
          >
            {lang.label}
          </button>
        ))}
      </div>

      {/* Mic button */}
      <button
        onClick={isListening ? handleStop : handleStart}
        className={`w-24 h-24 rounded-full flex items-center justify-center text-4xl shadow-lg transition-all ${
          isListening
            ? 'bg-red-500 animate-pulse scale-110'
            : 'bg-indigo-600 hover:bg-indigo-700'
        }`}
      >
        {isListening ? '⏹' : '🎙'}
      </button>

      <p className="text-gray-500 text-sm">
        {isListening ? 'Listening... tap to stop' : 'Tap to start speaking'}
      </p>

      {/* Live transcript display */}
      {(transcript || interimText) && (
        <div className="w-full max-w-md bg-gray-50 rounded-xl p-4 text-gray-800 text-sm leading-relaxed">
          <span>{transcript}</span>
          <span className="text-gray-400 italic">{interimText}</span>
        </div>
      )}

      {/* Manual text fallback */}
      {!isListening && !transcript && (
        <div className="w-full max-w-md">
          <p className="text-center text-xs text-gray-400 mb-2">or type your shop description</p>
          <textarea
            className="w-full border border-gray-200 rounded-xl p-3 text-sm resize-none"
            rows={3}
            placeholder="Mera naam Ramesh hai, main Kothrud mein kirana dukaan chalata hoon..."
            onChange={(e) => setTranscript(e.target.value)}
          />
        </div>
      )}

      {error && (
        <p className="text-red-500 text-sm text-center">{error}</p>
      )}

      {/* Submit button */}
      {transcript && !isListening && (
        <button
          onClick={handleSubmit}
          className="w-full max-w-md bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-all"
        >
          Generate My Storefront →
        </button>
      )}
    </div>
  );
}
```

---

#### `src/components/EditableField.jsx`

```jsx
import { useState } from 'react';

export default function EditableField({ label, value, onChange, type = 'text', placeholder }) {
  const [isEditing, setIsEditing] = useState(false);
  const [localValue, setLocalValue] = useState(value || '');

  function handleBlur() {
    setIsEditing(false);
    onChange(localValue);
  }

  // For products (array), join/split by comma
  const displayValue = Array.isArray(value) ? value.join(', ') : (value || '');
  const editValue = Array.isArray(value) ? value.join(', ') : (value || '');

  function handleChange(val) {
    setLocalValue(val);
    if (Array.isArray(value)) {
      onChange(val.split(',').map(s => s.trim()).filter(Boolean));
    } else {
      onChange(val);
    }
  }

  return (
    <div
      className="group cursor-pointer"
      onClick={() => setIsEditing(true)}
    >
      <p className="text-xs text-gray-400 font-medium mb-1 uppercase tracking-wide">{label}</p>
      {isEditing ? (
        <input
          autoFocus
          type={type}
          value={localValue || editValue}
          onChange={(e) => handleChange(e.target.value)}
          onBlur={handleBlur}
          className="w-full border border-indigo-400 rounded-lg px-3 py-2 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
          placeholder={placeholder}
        />
      ) : (
        <div className="flex items-center justify-between border border-transparent group-hover:border-indigo-200 rounded-lg px-3 py-2 transition-all">
          <p className={`text-sm ${displayValue ? 'text-gray-800' : 'text-gray-300 italic'}`}>
            {displayValue || placeholder || `Add ${label.toLowerCase()}...`}
          </p>
          <span className="text-indigo-400 text-xs opacity-0 group-hover:opacity-100 ml-2">Edit</span>
        </div>
      )}
    </div>
  );
}
```

---

#### `src/components/StorefrontPreview.jsx`

```jsx
import EditableField from './EditableField';

// Language label maps
const LANG_LABELS = {
  en: { products: 'Products', hours: 'Hours', location: 'Location', contact: 'Contact' },
  hi: { products: 'सामान', hours: 'समय', location: 'पता', contact: 'संपर्क' },
  mr: { products: 'वस्तू', hours: 'वेळ', location: 'पत्ता', contact: 'संपर्क' },
};

export default function StorefrontPreview({ shop, onShopChange, editable = true }) {
  const labels = LANG_LABELS[shop.language] || LANG_LABELS.en;

  function updateField(field, value) {
    onShopChange({ ...shop, [field]: value });
  }

  return (
    <div className="max-w-sm mx-auto bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
      {/* Header */}
      <div className="bg-indigo-600 text-white px-6 py-8 text-center">
        {editable ? (
          <EditableField
            label="Shop name"
            value={shop.shop_name}
            onChange={(v) => updateField('shop_name', v)}
            placeholder="Your shop name"
          />
        ) : (
          <h1 className="text-2xl font-bold">{shop.shop_name}</h1>
        )}
        {shop.owner_name && (
          <p className="text-indigo-200 mt-1 text-sm">by {shop.owner_name}</p>
        )}
      </div>

      {/* Body */}
      <div className="px-6 py-5 space-y-5">
        {/* Products */}
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-indigo-500 mb-2">
            {labels.products}
          </h2>
          {editable ? (
            <EditableField
              label="Products (comma separated)"
              value={shop.products}
              onChange={(v) => updateField('products', v)}
              placeholder="Rice, Dal, Sugar, Oil..."
            />
          ) : (
            <div className="flex flex-wrap gap-2">
              {(shop.products || []).map((p, i) => (
                <span key={i} className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-sm">
                  {p}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Hours */}
        <div className="flex items-start gap-3">
          <span className="text-2xl">🕐</span>
          <div className="flex-1">
            <p className="text-xs text-gray-400 font-medium mb-1 uppercase tracking-wide">{labels.hours}</p>
            {editable ? (
              <EditableField
                label="Hours"
                value={shop.hours}
                onChange={(v) => updateField('hours', v)}
                placeholder="8am – 10pm"
              />
            ) : (
              <p className="text-gray-700 text-sm">{shop.hours || '—'}</p>
            )}
          </div>
        </div>

        {/* Location */}
        <div className="flex items-start gap-3">
          <span className="text-2xl">📍</span>
          <div className="flex-1">
            <p className="text-xs text-gray-400 font-medium mb-1 uppercase tracking-wide">{labels.location}</p>
            {editable ? (
              <EditableField
                label="Location"
                value={shop.location}
                onChange={(v) => updateField('location', v)}
                placeholder="Area, City"
              />
            ) : (
              <p className="text-gray-700 text-sm">{shop.location || '—'}</p>
            )}
          </div>
        </div>

        {/* Contact */}
        <div className="flex items-start gap-3">
          <span className="text-2xl">📞</span>
          <div className="flex-1">
            <p className="text-xs text-gray-400 font-medium mb-1 uppercase tracking-wide">{labels.contact}</p>
            {editable ? (
              <EditableField
                label="Phone"
                value={shop.contact}
                onChange={(v) => updateField('contact', v)}
                placeholder="9876543210"
                type="tel"
              />
            ) : (
              <a
                href={`tel:${shop.contact}`}
                className="text-indigo-600 font-semibold text-sm"
              >
                {shop.contact || '—'}
              </a>
            )}
          </div>
        </div>

        {/* WhatsApp CTA on public storefront */}
        {!editable && shop.contact && (
          <a
            href={`https://wa.me/91${shop.contact}`}
            target="_blank"
            rel="noreferrer"
            className="block w-full bg-green-500 text-white text-center py-3 rounded-xl font-semibold mt-4 hover:bg-green-600 transition-all"
          >
            💬 Chat on WhatsApp
          </a>
        )}
      </div>

      {/* Powered by footer */}
      <div className="text-center py-3 text-xs text-gray-300">
        Powered by Kirana Storefront
      </div>
    </div>
  );
}
```

---

#### `src/components/CompletenessScore.jsx`

```jsx
import { useEffect, useState } from 'react';
import { getCompletenessNudge } from '../services/extractShopData';

export default function CompletenessScore({ shop }) {
  const [nudge, setNudge] = useState(null);

  useEffect(() => {
    if (!shop) return;
    getCompletenessNudge(shop).then(setNudge).catch(() => {});
  }, [shop]);

  if (!nudge) return null;

  const score = nudge.score || 0;
  const color = score >= 80 ? 'bg-green-500' : score >= 50 ? 'bg-amber-400' : 'bg-red-400';

  return (
    <div className="w-full max-w-sm mx-auto bg-white rounded-xl border border-gray-100 p-4 mt-4">
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Shop completeness</p>
        <span className="text-sm font-bold text-gray-700">{score}%</span>
      </div>
      <div className="w-full bg-gray-100 rounded-full h-2 mb-3">
        <div
          className={`h-2 rounded-full transition-all ${color}`}
          style={{ width: `${score}%` }}
        />
      </div>
      {nudge.message && (
        <p className="text-sm text-gray-600">💡 {nudge.message}</p>
      )}
    </div>
  );
}
```

---

#### `src/components/QRCode.jsx`

```jsx
import { useEffect, useRef, useState } from 'react';
import QRCodeLib from 'qrcode';

export default function QRCode({ url }) {
  const canvasRef = useRef(null);
  const [dataUrl, setDataUrl] = useState(null);

  useEffect(() => {
    if (!url || !canvasRef.current) return;
    QRCodeLib.toCanvas(canvasRef.current, url, {
      width: 200,
      margin: 2,
      color: { dark: '#3730a3', light: '#ffffff' }
    });
    QRCodeLib.toDataURL(url, { width: 200 }).then(setDataUrl);
  }, [url]);

  function handleDownload() {
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = 'shop-qr-code.png';
    a.click();
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <canvas ref={canvasRef} className="rounded-xl border border-gray-100 shadow-sm" />
      <button
        onClick={handleDownload}
        className="text-indigo-600 text-sm font-medium hover:text-indigo-800 transition-colors"
      >
        ⬇ Download QR Code
      </button>
    </div>
  );
}
```

---

#### `src/components/ShareActions.jsx`

```jsx
import { useState } from 'react';

export default function ShareActions({ url, shopName }) {
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  const whatsappMessage = encodeURIComponent(
    `Check out my shop online! 🛒\n${shopName}\n${url}`
  );

  return (
    <div className="flex flex-col gap-3 w-full max-w-sm mx-auto">
      {/* WhatsApp share */}
      <a
        href={`https://wa.me/?text=${whatsappMessage}`}
        target="_blank"
        rel="noreferrer"
        className="flex items-center justify-center gap-2 bg-green-500 text-white py-3 rounded-xl font-semibold hover:bg-green-600 transition-all"
      >
        <span>💬</span> Share on WhatsApp
      </a>

      {/* Copy link */}
      <button
        onClick={handleCopy}
        className="flex items-center justify-center gap-2 border border-gray-200 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-50 transition-all"
      >
        {copied ? '✓ Copied!' : '🔗 Copy Link'}
      </button>

      {/* URL display */}
      <div className="bg-gray-50 rounded-xl px-4 py-3 text-center">
        <p className="text-xs text-gray-400 mb-1">Your shop URL</p>
        <p className="text-indigo-600 font-mono text-sm break-all">{url}</p>
      </div>
    </div>
  );
}
```

---

### 7.5 Pages

#### `src/pages/HomePage.jsx`

```jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import VoiceInput from '../components/VoiceInput';
import StorefrontPreview from '../components/StorefrontPreview';
import CompletenessScore from '../components/CompletenessScore';
import { extractAndSaveShop, updateShop } from '../services/extractShopData';

// Steps: 'input' → 'preview' → 'deploying' → done (navigate to /success/:slug)
export default function HomePage() {
  const [step, setStep] = useState('input');
  const [shop, setShop] = useState(null);
  const [slug, setSlug] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  async function handleTranscript(transcript, language) {
    setLoading(true);
    setError(null);
    try {
      const result = await extractAndSaveShop(transcript, language);
      setShop(result.shop);
      setSlug(result.slug);
      setStep('preview');
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleGoLive() {
    if (!slug || !shop) return;
    setStep('deploying');
    try {
      await updateShop(slug, shop);
      navigate(`/success/${slug}`);
    } catch (err) {
      setError(err.message);
      setStep('preview');
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-6 py-4">
        <h1 className="text-xl font-bold text-indigo-700">🏪 Kirana Storefront</h1>
        <p className="text-xs text-gray-400">Your shop online in 60 seconds</p>
      </div>

      <div className="max-w-lg mx-auto px-4 py-8">
        {/* Step: Input */}
        {step === 'input' && (
          <div>
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-800">Tell us about your shop</h2>
              <p className="text-gray-500 mt-2 text-sm">
                Speak in Hindi, Marathi, or English — we'll do the rest
              </p>
            </div>
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin text-4xl mb-4">⚙️</div>
                <p className="text-gray-500">Creating your storefront...</p>
              </div>
            ) : (
              <VoiceInput onTranscriptReady={handleTranscript} />
            )}
            {error && (
              <p className="text-red-500 text-sm text-center mt-4">{error}</p>
            )}
          </div>
        )}

        {/* Step: Preview + Edit */}
        {step === 'preview' && shop && (
          <div>
            <div className="text-center mb-6">
              <h2 className="text-xl font-bold text-gray-800">Your storefront is ready!</h2>
              <p className="text-gray-500 text-sm mt-1">Tap any field to edit. When happy, go live.</p>
            </div>

            <StorefrontPreview
              shop={shop}
              onShopChange={setShop}
              editable={true}
            />

            <CompletenessScore shop={shop} />

            <div className="mt-6 space-y-3">
              <button
                onClick={handleGoLive}
                className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 transition-all shadow-md"
              >
                🚀 Go Live — Get My URL
              </button>
              <button
                onClick={() => setStep('input')}
                className="w-full text-gray-400 text-sm py-2 hover:text-gray-600 transition-colors"
              >
                ← Start over
              </button>
            </div>
          </div>
        )}

        {/* Step: Deploying */}
        {step === 'deploying' && (
          <div className="text-center py-20">
            <div className="text-5xl animate-bounce mb-4">🚀</div>
            <p className="text-xl font-semibold text-gray-700">Launching your shop...</p>
            <p className="text-gray-400 text-sm mt-2">Just a second!</p>
          </div>
        )}
      </div>
    </div>
  );
}
```

---

#### `src/pages/StorefrontPage.jsx`

```jsx
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { fetchShop } from '../services/extractShopData';
import StorefrontPreview from '../components/StorefrontPreview';

export default function StorefrontPage() {
  const { slug } = useParams();
  const [shop, setShop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchShop(slug)
      .then(setShop)
      .catch(() => setError('Shop not found'))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin text-4xl mb-4">🏪</div>
          <p className="text-gray-400">Loading shop...</p>
        </div>
      </div>
    );
  }

  if (error || !shop) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-2xl mb-2">🔍</p>
          <p className="text-gray-500">This shop doesn't exist yet.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      {/* Public storefront — editable=false, shows WhatsApp CTA */}
      <StorefrontPreview shop={shop} onShopChange={() => {}} editable={false} />
    </div>
  );
}
```

---

#### `src/pages/SuccessPage.jsx`

```jsx
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { fetchShop } from '../services/extractShopData';
import QRCode from '../components/QRCode';
import ShareActions from '../components/ShareActions';

export default function SuccessPage() {
  const { slug } = useParams();
  const [shop, setShop] = useState(null);
  const shopUrl = `${window.location.origin}/shop/${slug}`;

  useEffect(() => {
    fetchShop(slug).then(setShop).catch(() => {});
  }, [slug]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-indigo-600 text-white text-center py-10 px-6">
        <div className="text-5xl mb-3">🎉</div>
        <h1 className="text-2xl font-bold">Your shop is live!</h1>
        {shop && (
          <p className="text-indigo-200 mt-1 text-sm">{shop.shop_name}</p>
        )}
      </div>

      <div className="max-w-sm mx-auto px-4 py-8 space-y-8">
        {/* QR Code */}
        <div className="bg-white rounded-2xl p-6 shadow-sm text-center">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">
            Print & stick on your counter
          </h2>
          <QRCode url={shopUrl} />
        </div>

        {/* Share actions */}
        <ShareActions url={shopUrl} shopName={shop?.shop_name || 'My Shop'} />

        {/* Create another */}
        <div className="text-center">
          <a
            href="/"
            className="text-indigo-600 text-sm font-medium hover:text-indigo-800"
          >
            + Create another storefront
          </a>
        </div>
      </div>
    </div>
  );
}
```

---

## 8. Claude API Prompt Reference

### 8.1 Shop Data Extraction Prompt

Used in `POST /api/shops` to extract structured JSON from raw speech transcript.

```
You are extracting shop information from a spoken transcript. The owner may have spoken in Hindi, Marathi, or English.

Extract the following fields and return ONLY valid JSON, no other text:
{
  "shop_name": "name of the shop",
  "owner_name": "name of the owner",
  "products": ["array", "of", "products", "or", "services"],
  "hours": "opening and closing times as a string",
  "location": "area, street, or city mentioned",
  "contact": "phone number",
  "language": "detected language code: hi for Hindi, mr for Marathi, en for English"
}

If a field is not mentioned, use null. Do not invent information.

Transcript: "[USER_TRANSCRIPT]"
```

### 8.2 Completeness Nudge Prompt

Used in `POST /api/completeness`.

```
A small shop owner just created their online storefront. These fields are missing: [MISSING_FIELDS].
Write a single friendly, encouraging sentence (max 20 words) telling them what to add and why it helps customers. Be warm and specific.
```

---

## 9. Running the App

### Development

```bash
# Terminal 1 — Backend
cd backend
npm install
cp .env.example .env    # fill in your keys
node server.js

# Terminal 2 — Frontend
cd frontend
npm install
cp .env.example .env    # fill in your keys
npm run dev
```

App runs at:
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:4000`

---

## 10. Deployment

### Frontend (Vercel)

```bash
cd frontend
vercel --prod
```

Set environment variables in Vercel dashboard:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_BACKEND_URL` (your Railway/Render backend URL)

### Backend (Railway or Render)

Push `backend/` folder. Set environment variables:
- `SUPABASE_URL`
- `SUPABASE_SERVICE_KEY`
- `ANTHROPIC_API_KEY`
- `FRONTEND_URL` (your Vercel frontend URL)
- `PORT=4000`

---

## 11. Key Technical Decisions and Rationale

| Decision | Reason |
|---|---|
| Web Speech API for voice | No extra cost, works in Chrome on Android, zero setup |
| Sarvam AI as fallback | Better accuracy for Marathi specifically |
| Claude API on backend (not frontend) | Keeps API key secret, allows server-side processing |
| Supabase over Firebase | PostgreSQL, better querying, generous free tier |
| Slug-based URLs | Human-readable, no auth needed, easy to share |
| Editable fields before deploy | Fixes AI extraction errors, builds owner trust |
| WhatsApp share as primary CTA | Meets shop owners where their customers already are |
| QR code downloadable PNG | Physical printout = real-world discoverability |
| Completeness score nudge | One Claude call, high perceived value, encourages fuller profiles |

---

## 12. Demo Script (for hackathon presentation)

1. Open the app on your phone (or screen share)
2. Select Marathi, tap mic
3. Say: *"Maza nav Ramesh ahe, mi Kothrud madhe kirana dukan chalato, tandul, dal, tel milel, sakali 8 te ratra 10 paryant uchavato, 9876543210"*
4. Show the storefront preview appearing in ~5 seconds
5. Tap one field to demonstrate editing
6. Show the completeness score nudge
7. Tap "Go Live"
8. Show the success page
9. Have a judge scan the QR code live — they see a real working storefront on their phone
10. Tap WhatsApp share — show the prefilled message

**The QR code scan moment is your winning demo beat. Make sure it works perfectly before presenting.**

---

*End of specification.*
