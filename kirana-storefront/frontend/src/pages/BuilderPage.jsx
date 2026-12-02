import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import VoiceInput from '../components/VoiceInput';
import ThemePicker from '../components/ThemePicker';
import WebsitePreview from '../components/WebsitePreview';
import CompletenessScore from '../components/CompletenessScore';
import ReVamPpLayout from '../components/ReVamPpLayout';
import { extractAndSaveShop, updateShop } from '../services/extractShopData';
import { BUILDER_THEME_PRESETS } from '../constants/themes';
import { apiClient } from '../services/apiClient.js';

export default function BuilderPage() {
  const [step, setStep] = useState('input');
  const [shop, setShop] = useState(null);
  const [slug, setSlug] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [ownerControlNote, setOwnerControlNote] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const selectedThemeFromQuery = searchParams.get('theme');
  const availableThemeIds = useMemo(() => new Set(BUILDER_THEME_PRESETS.map((theme) => theme.id)), []);

  async function handleTranscript(transcript, language, features) {
    setLoading(true);
    setError('');
    setNotice('');

    try {
      const result = await extractAndSaveShop(transcript, language, features);
      const hasRequestedTheme = selectedThemeFromQuery && availableThemeIds.has(selectedThemeFromQuery);
      setShop({
        ...result.shop,
        theme: hasRequestedTheme ? selectedThemeFromQuery : result.shop.theme
      });
      setSlug(result.slug);
      setNotice(result.warning || '');
      setStep('preview');
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleGoLive() {
    if (!slug || !shop) {
      return;
    }

    setStep('deploying');
    setError('');
    setNotice('');

    try {
      await updateShop(slug, shop);
      navigate(`/success/${slug}`);
    } catch (err) {
      setError(err.message || 'Could not publish your storefront');
      setStep('preview');
    }
  }

  function handleStartOver() {
    setStep('input');
    setShop(null);
    setSlug('');
    setError('');
    setNotice('');
    setOwnerControlNote('');
    setLoading(false);
  }

  function ensureContactMapSection(draft, mapUrl) {
    const pages = Array.isArray(draft.site_pages) ? [...draft.site_pages] : [];
    const contactIndex = pages.findIndex((page) => page.slug === 'contact');
    const contactPage = contactIndex >= 0
      ? { ...pages[contactIndex], sections: Array.isArray(pages[contactIndex].sections) ? [...pages[contactIndex].sections] : [] }
      : { slug: 'contact', title: 'Contact', sections: [] };

    const sectionIndex = contactPage.sections.findIndex((section) => section.type === 'map-embed');
    const nextSection = {
      type: 'map-embed',
      title: 'Find Us on Map',
      content: draft.location ? `Visit us at ${draft.location}` : 'Find our exact location on map.',
      map_url: mapUrl,
      cta_text: 'Open in Google Maps',
      cta_link: mapUrl,
      image_url: ''
    };

    if (sectionIndex >= 0) {
      contactPage.sections[sectionIndex] = {
        ...contactPage.sections[sectionIndex],
        ...nextSection
      };
    } else {
      contactPage.sections.push(nextSection);
    }

    if (contactIndex >= 0) {
      pages[contactIndex] = contactPage;
    } else {
      pages.push(contactPage);
    }

    return {
      ...draft,
      site_pages: pages
    };
  }

  async function handleOwnerImageUpload(event) {
    if (!shop) {
      return;
    }

    setOwnerControlNote('');
    const files = Array.from(event.target.files || []);
    if (files.length === 0) {
      return;
    }

    const accepted = files.slice(0, 6).filter((file) => ['image/png', 'image/jpeg', 'image/webp'].includes(file.type) && file.size <= 5 * 1024 * 1024);
    if (accepted.length === 0) {
      setOwnerControlNote('Upload PNG, JPG, or WebP images up to 5MB each.');
      return;
    }

    const uploads = [];
    try {
      for (const file of accepted) {
        const signed = await apiClient.post(`/api/shops/${encodeURIComponent(slug)}/images/upload-url`, { contentType: file.type, fileName: file.name });
        const form = new FormData();
        Object.entries(signed.fields).forEach(([key, value]) => form.append(key, value));
        form.append('file', file);
        const uploadResponse = await fetch(signed.uploadUrl, { method: 'POST', body: form });
        if (!uploadResponse.ok) throw new Error(`Could not upload ${file.name}.`);
        uploads.push(signed);
      }
    } catch (error) {
      setOwnerControlNote(error.message || 'Could not upload those images.');
      return;
    }
    const imageUrls = uploads.map((upload) => upload.cloudfrontUrl);

    const pages = Array.isArray(shop.site_pages) ? [...shop.site_pages] : [];
    const homeIndex = pages.findIndex((page) => page.slug === 'home');
    if (homeIndex >= 0) {
      const home = { ...pages[homeIndex], sections: Array.isArray(pages[homeIndex].sections) ? [...pages[homeIndex].sections] : [] };
      const heroIndex = home.sections.findIndex((section) => section.type === 'hero');
      if (heroIndex >= 0 && imageUrls[0]) {
        home.sections[heroIndex] = {
          ...home.sections[heroIndex],
          image_url: imageUrls[0]
        };
      }
      pages[homeIndex] = home;
    }

    const galleryIndex = pages.findIndex((page) => page.slug === 'gallery');
    const galleryPage = galleryIndex >= 0
      ? { ...pages[galleryIndex], sections: Array.isArray(pages[galleryIndex].sections) ? [...pages[galleryIndex].sections] : [] }
      : { slug: 'gallery', title: 'Gallery', sections: [] };

    const uploadSectionIndex = galleryPage.sections.findIndex((section) => section.type === 'upload-gallery');
    const uploadSection = {
      type: 'upload-gallery',
      title: 'Owner Photo Gallery',
      content: 'Real photos uploaded by the business owner.',
      gallery_images: imageUrls
    };

    if (uploadSectionIndex >= 0) {
      galleryPage.sections[uploadSectionIndex] = {
        ...galleryPage.sections[uploadSectionIndex],
        ...uploadSection
      };
    } else {
      galleryPage.sections.push(uploadSection);
    }

    if (galleryIndex >= 0) {
      pages[galleryIndex] = galleryPage;
    } else {
      pages.push(galleryPage);
    }

    setShop({
      ...shop,
      hero_image_url: imageUrls[0] || shop.hero_image_url,
      image_keys: [...(Array.isArray(shop.image_keys) ? shop.image_keys : []), ...uploads.map((upload) => upload.key)],
      site_pages: pages
    });

    setOwnerControlNote(`Added ${imageUrls.length} owner image${imageUrls.length > 1 ? 's' : ''} to your website.`);
  }

  function handleUseLiveLocation() {
    if (!shop) {
      return;
    }

    if (!navigator.geolocation) {
      setOwnerControlNote('Geolocation is not supported in this browser.');
      return;
    }

    setOwnerControlNote('Fetching your live location...');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = Number(position.coords.latitude).toFixed(6);
        const lng = Number(position.coords.longitude).toFixed(6);
        const locationText = `${lat}, ${lng}`;
        const mapUrl = `https://www.google.com/maps?q=${lat},${lng}`;
        const draft = {
          ...shop,
          location: locationText
        };
        setShop(ensureContactMapSection(draft, mapUrl));
        setOwnerControlNote('Live location added. You can still edit the text location manually.');
      },
      () => {
        setOwnerControlNote('Could not fetch location. Please allow location permission or type location manually.');
      },
      { enableHighAccuracy: true, timeout: 12000 }
    );
  }

  const sitePlan = shop?.site_plan && typeof shop.site_plan === 'object' ? shop.site_plan : null;
  const mustPages = Array.isArray(sitePlan?.must_pages) ? sitePlan.must_pages : [];
  const keyFeatures = Array.isArray(sitePlan?.key_features) ? sitePlan.key_features : [];
  const dynamicCapabilities = Array.isArray(sitePlan?.dynamic_capabilities) ? sitePlan.dynamic_capabilities : [];
  const generatedSlugs = new Set((shop?.site_pages || []).map((page) => String(page?.slug || '').trim()).filter(Boolean));
  const missingMustPages = mustPages.filter((page) => !generatedSlugs.has(String(page?.slug || '').trim()));

  return (
    <ReVamPpLayout>
      <main className="px-4 py-12 sm:px-6 sm:py-16">
        <section className="hero-reveal mx-auto w-full max-w-6xl space-y-6" id="builder">
          <div className="hero-breathe rounded-3xl border border-white/25 bg-[#0F172ACC] px-8 py-12 text-white shadow-[0_24px_56px_rgba(15,23,42,0.35)] backdrop-blur-xl sm:px-12 sm:py-14">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#BFDBFE]">ReVamPp Builder</p>
            <h1 className="font-heading mt-4 max-w-4xl text-4xl font-black leading-tight sm:text-5xl">
              AI-Powered Websites for Local Businesses
            </h1>
            <p className="mt-4 max-w-3xl text-base font-medium text-[#E2E8F0] sm:text-lg">
              Speak naturally about your business. Get a multi-page website with AI planning, instant customization, and one-click publishing with shareable links and QR codes.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/features" className="motion-chip rounded-full border border-white/35 bg-white/10 px-5 py-2 text-xs font-extrabold uppercase tracking-[0.12em] text-white hover:bg-white/20 transition-all">
                Features
              </Link>
              <Link to="/templates" className="motion-chip rounded-full border border-white/35 bg-white/10 px-5 py-2 text-xs font-extrabold uppercase tracking-[0.12em] text-white hover:bg-white/20 transition-all">
                Templates
              </Link>
              <Link to="/industries" className="motion-chip rounded-full border border-white/35 bg-white/10 px-5 py-2 text-xs font-extrabold uppercase tracking-[0.12em] text-white hover:bg-white/20 transition-all">
                Industries
              </Link>
            </div>
          </div>

          {step === 'input' && (
            <div className="stagger-in reveal-grid grid gap-6 lg:grid-cols-[1.1fr_0.9fr]" style={{ animationDelay: '90ms' }}>
              <div className="motion-card">
                {loading ? (
                  <div className="glass-card rounded-3xl px-6 py-16 text-center border-2 border-[#93C5FD]">
                    <div className="mx-auto h-14 w-14 animate-spin rounded-full border-4 border-[#2979FF] border-t-[#1E3A8A]" />
                    <p className="mt-4 text-sm font-bold text-[#1A1A1A]">🤖 Generating your personalized ReVamPp website...</p>
                  </div>
                ) : (
                  <VoiceInput onTranscriptReady={handleTranscript} />
                )}
                {error ? <p className="mt-4 text-center text-sm font-bold text-red-500">{error}</p> : null}
              </div>

              <aside className="glass-card motion-card rounded-3xl p-8 border border-white/30 bg-white/80">
                <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#1E3A8A]">How it works</p>
                <ol className="mt-6 space-y-4 text-sm text-[#0F172A]">
                  <li className="rounded-2xl border border-[#93C5FD] bg-white/80 px-4 py-3 font-semibold">
                    <span className="text-[#2563EB]">1.</span> Describe your business by voice or text
                  </li>
                  <li className="rounded-2xl border border-[#93C5FD] bg-white/80 px-4 py-3 font-semibold">
                    <span className="text-[#2563EB]">2.</span> AI builds a plan with pages and modules
                  </li>
                  <li className="rounded-2xl border border-[#93C5FD] bg-white/80 px-4 py-3 font-semibold">
                    <span className="text-[#2563EB]">3.</span> Customize and publish instantly
                  </li>
                </ol>
              </aside>
            </div>
          )}

          {step === 'preview' && shop && (
            <div className="stagger-in space-y-6" style={{ animationDelay: '90ms' }}>
              <div className="mb-2 text-center">
                <h2 className="font-heading text-4xl font-black text-[#1A1A1A]">✨ Your Draft is Ready</h2>
                <p className="mt-3 text-base font-bold text-[#333333]">Select a theme, tune details, and go live with one click.</p>
              </div>

              {notice ? (
                <div className="mx-auto w-full max-w-5xl rounded-2xl border-2 border-[#2979FF] bg-[#EFF6FF] px-6 py-4 text-sm font-bold text-[#1A1A1A]">
                  💡 {notice}
                </div>
              ) : null}

              {sitePlan ? (
                <section className="glass-card motion-card mx-auto w-full max-w-5xl rounded-3xl p-8 border-2 border-[#93C5FD] bg-white/70">
                  <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#1E3A8A]">🤖 AI Planning</p>
                  <h3 className="font-heading mt-3 text-2xl font-black text-[#1A1A1A]">Planned Pages & Capabilities</h3>
                  {sitePlan.summary ? <p className="mt-3 text-base font-bold text-[#333333]">{sitePlan.summary}</p> : null}

                  <div className="mt-6 grid gap-4 lg:grid-cols-2">
                    <div className="rounded-2xl border-2 border-[#93C5FD] bg-gradient-to-br from-white/50 to-white/30 p-6">
                      <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#1E3A8A]">📄 Must Pages</p>
                      <div className="mt-3 space-y-2">
                        {mustPages.length === 0 ? (
                          <p className="text-sm font-bold text-[#666]">No explicit must-page plan returned.</p>
                        ) : mustPages.map((page, idx) => (
                          <div key={`${page.slug || page.title || idx}-${idx}`} className="rounded-xl border border-[#93C5FD]/50 bg-white/50 px-3 py-2">
                            <p className="text-sm font-extrabold text-[#1A1A1A]">{page.title || page.slug || `Page ${idx + 1}`}</p>
                            {page.reason ? <p className="mt-0.5 text-xs font-bold text-[#666]">{page.reason}</p> : null}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-2xl border-2 border-[#93C5FD] bg-gradient-to-br from-white/50 to-white/30 p-6">
                      <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#1E3A8A]">⚡ Capabilities</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {dynamicCapabilities.length === 0 ? (
                          <span className="rounded-full bg-white/60 px-3 py-1 text-xs font-bold text-[#333]">None listed</span>
                        ) : dynamicCapabilities.map((item, idx) => (
                          <span key={`${item}-${idx}`} className="rounded-full bg-gradient-to-r from-[#2979FF] to-[#93C5FD] px-3 py-1 text-xs font-bold text-[#1A1A1A]">
                            {item}
                          </span>
                        ))}
                      </div>

                      <p className="mt-4 text-xs font-extrabold uppercase tracking-[0.2em] text-[#1E3A8A]">🌟 Key Features</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {keyFeatures.length === 0 ? (
                          <span className="rounded-full bg-white/60 px-3 py-1 text-xs font-bold text-[#333]">None listed</span>
                        ) : keyFeatures.map((item, idx) => (
                          <span key={`${item}-${idx}`} className="rounded-full bg-white/60 px-3 py-1 text-xs font-bold text-[#1A1A1A]">
                            {item}
                          </span>
                        ))}
                      </div>

                      {missingMustPages.length > 0 ? (
                        <p className="mt-4 text-xs font-bold text-orange-600">
                          ⚠️ Missing: {missingMustPages.map((page) => page.title || page.slug).join(', ')}
                        </p>
                      ) : (
                        <p className="mt-4 text-xs font-bold text-[#1A1A1A]">✅ All planned pages included</p>
                      )}
                    </div>
                  </div>
                </section>
              ) : null}

              <ThemePicker
                value={shop.theme}
                onChange={(theme) => setShop({ ...shop, theme })}
              />

              <section className="glass-card motion-card mx-auto w-full max-w-5xl rounded-3xl p-8 border-2 border-[#93C5FD] bg-white/70">
                <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#1E3A8A]">🎛️ Owner Controls</p>
                <h3 className="font-heading mt-3 text-2xl font-black text-[#1A1A1A]">Finalize Media & Location</h3>
                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  <label className="rounded-2xl border-2 border-[#93C5FD] bg-gradient-to-br from-white/50 to-white/30 px-6 py-4 text-sm font-bold text-[#1A1A1A] cursor-pointer hover:bg-white/40 transition-all">
                    📸 Upload Photos (max 6, 2MB each)
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleOwnerImageUpload}
                      className="mt-2 block w-full text-xs"
                    />
                  </label>
                  <div className="rounded-2xl border-2 border-[#93C5FD] bg-gradient-to-br from-white/50 to-white/30 px-6 py-4 text-sm font-bold text-[#1A1A1A]">
                    📍 Location Setup
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleUseLiveLocation}
                        className="motion-chip rounded-xl bg-gradient-to-r from-[#2979FF] to-[#3D5AFE] px-4 py-2 text-xs font-extrabold text-white hover:shadow-[0_8px_16px_rgba(37,99,235,0.25)]"
                      >
                        📡 Use My Location
                      </button>
                      <span className="rounded-xl bg-white/60 px-4 py-2 text-xs font-bold text-[#666]">
                        Or edit manually
                      </span>
                    </div>
                  </div>
                </div>
                {ownerControlNote ? (
                  <p className="mt-4 text-xs font-bold text-[#1A1A1A]">ℹ️ {ownerControlNote}</p>
                ) : null}
              </section>

              <div className="mt-6">
                <WebsitePreview shop={shop} onShopChange={setShop} editable />
              </div>

              <CompletenessScore shop={shop} />

              <div className="mx-auto mt-8 flex w-full max-w-md flex-col gap-4">
                <button
                  type="button"
                  onClick={handleGoLive}
                  className="motion-chip transform rounded-2xl bg-gradient-to-r from-[#2979FF] to-[#3D5AFE] px-8 py-4 text-base font-extrabold uppercase tracking-[0.1em] text-white shadow-[0_12px_24px_rgba(37,99,235,0.3)] transition-all duration-300 hover:scale-105 hover:shadow-[0_16px_32px_rgba(37,99,235,0.4)]"
                >
                  🚀 Go Live & Get URL
                </button>
                <button
                  type="button"
                  onClick={handleStartOver}
                  className="motion-chip rounded-2xl border-2 border-[#93C5FD] bg-white/60 px-8 py-3 text-sm font-bold text-[#1A1A1A] hover:bg-white/80 transform hover:scale-105 transition-all duration-300"
                >
                  ↺ Start Over
                </button>
              </div>

              {error ? <p className="mt-4 text-center text-sm font-bold text-red-500">{error}</p> : null}
            </div>
          )}

          {step === 'deploying' && (
            <div className="stagger-in glass-card mx-auto max-w-md rounded-3xl px-8 py-20 text-center border-2 border-[#93C5FD] bg-white/70" style={{ animationDelay: '90ms' }}>
              <div className="mx-auto h-20 w-20 animate-bounce rounded-full bg-gradient-to-r from-[#2979FF] to-[#93C5FD] text-4xl leading-[80px] font-black">
                🚀
              </div>
              <h2 className="font-heading mt-6 text-3xl font-black text-[#1A1A1A]">Publishing Your Site</h2>
              <p className="mt-3 text-base font-bold text-[#333333]">Building pages, optimizing assets, and generating your share link...</p>
            </div>
          )}
        </section>
      </main>
    </ReVamPpLayout>
  );
}

