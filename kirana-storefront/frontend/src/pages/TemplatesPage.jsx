import { Link } from 'react-router-dom';
import { ArrowRight, WandSparkles } from 'lucide-react';
import ReVamPpLayout from '../components/ReVamPpLayout';
import { TEMPLATE_CARDS } from '../constants/marketingContent';
import { TEMPLATE_THEME_IDS } from '../constants/themes';

export default function TemplatesPage() {
  return (
    <ReVamPpLayout>
      <main className="px-4 py-12 sm:px-6 sm:py-16">
        <section className="mx-auto w-full max-w-7xl space-y-16">
          {/* Hero Header */}
          <div className="hero-breathe rounded-3xl border border-white/25 bg-[#0F172ACC] px-8 py-12 text-white shadow-[0_24px_56px_rgba(15,23,42,0.35)] backdrop-blur-xl sm:px-12">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#BFDBFE]">Template Gallery</p>
            <h1 className="font-heading mt-4 text-4xl font-black leading-tight sm:text-5xl">Professional Designs for Every Business</h1>
            <p className="mt-4 max-w-3xl text-base font-medium text-[#E2E8F0] sm:text-lg">
              Each template comes with unique colors, layouts, and visual styles. Choose one that matches your brand personality, then customize everything.
            </p>
          </div>

          {/* Template Showcase Grid */}
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
            {TEMPLATE_CARDS.map((item, index) => {
              const templateId = TEMPLATE_THEME_IDS[index] || TEMPLATE_THEME_IDS[0];
              const themeColors = [
                { bg: 'from-[#0A4D8C] to-[#FF6B35]', text: '#fff', border: '#FF6B35', accent: '#FF6B35', emoji: '💼' },
                { bg: 'from-[#f43f5e] to-[#ec4899]', text: '#fff', border: '#dc2626', accent: '#f43f5e', emoji: '🎨' },
                { bg: 'from-[#0891b2] to-[#a855f7]', text: '#fff', border: '#0284c7', accent: '#0891b2', emoji: '🚗' },
                { bg: 'from-[#00ff88] to-[#00d4ff]', text: '#000', border: '#ff00ff', accent: '#ff00ff', emoji: '💻' },
                { bg: 'from-[#000000] to-[#1a1a1a]', text: '#fff', border: '#ffffff', accent: '#ffffff', emoji: '🤝' },
                { bg: 'from-[#1D4ED8] to-[#60A5FA]', text: '#fff', border: '#60A5FA', accent: '#60A5FA', emoji: '🏪' },
                { bg: 'from-[#0A1628] to-[#00D9D9]', text: '#fff', border: '#FF6B2C', accent: '#FF6B2C', emoji: '⛓️' },
                { bg: 'from-[#FF1744] to-[#000000]', text: '#fff', border: '#60A5FA', accent: '#60A5FA', emoji: '🔥' },
                { bg: 'from-[#ff0080] via-[#7928ca] to-[#0a0a0a]', text: '#fff', border: '#ff0080', accent: '#00ffff', emoji: '💎' },
                { bg: 'from-[#FF00FF] via-[#00FFFF] to-[#FFFF00]', text: '#fff', border: '#FFFF00', accent: '#FFFF00', emoji: '⚡' },
                { bg: 'from-[#ff6b35] to-[#ffd23f]', text: '#fff', border: '#ff6b35', accent: '#ffd23f', emoji: '🌅' },
                { bg: 'from-[#f5f5f5] to-[#e5e5e5]', text: '#111111', border: '#111111', accent: '#111111', emoji: '⬛' }
              ];
              const theme = themeColors[index] || themeColors[0];
              
              return (
                <div
                  key={item.name}
                  className="group motion-card relative overflow-hidden rounded-3xl border border-white/35 bg-white/88 p-0 shadow-[0_14px_34px_rgba(15,23,42,0.14)] backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_rgba(41,121,255,0.24)]"
                >
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#2979FF] via-[#60A5FA] to-[#FF80AB]" />

                  {/* Template Preview Thumbnail */}
                  <div className={`relative mb-6 flex h-52 items-center justify-center overflow-hidden bg-gradient-to-br ${theme.bg}`}>
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.25),transparent_45%)]" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/5 to-transparent" />
                    <div className="absolute inset-0 flex items-center justify-center text-9xl font-black opacity-20">{theme.emoji}</div>
                    <span className="relative px-4 text-center text-4xl font-black tracking-tight drop-shadow-[0_8px_16px_rgba(0,0,0,0.3)]" style={{ color: theme.text }}>
                      {item.name.split(' ')[0]}
                    </span>

                    <div className="absolute left-4 top-4 rounded-full border border-white/40 bg-black/30 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-sm">
                      Template {index + 1}
                    </div>

                    <div className="absolute right-4 top-4 rounded-full border border-white/40 bg-white/20 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-sm">
                      Live Demo
                    </div>
                  </div>

                  {/* Template Info */}
                  <div className="px-8 pb-8">
                    <div className="mb-4 flex items-start justify-between gap-3">
                      <div>
                        <h2 className="font-heading text-xl font-black text-[#1A1A1A]">{item.name}</h2>
                      </div>
                      <span className="rounded-lg bg-[#EFF6FF] px-2 py-1 text-xs font-bold text-[#1E3A8A]">Featured</span>
                    </div>

                    <p className="mb-6 text-sm font-medium leading-relaxed text-[#1E293B]">{item.style}</p>

                    <div className="mb-4 flex flex-wrap gap-2">
                      {item.fit.split(',').slice(0, 2).map((tag) => (
                        <span key={tag} className="rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-1 text-[11px] font-semibold text-[#1E3A8A]">
                          {tag.trim()}
                        </span>
                      ))}
                    </div>

                    <div className="space-y-3">
                      <Link
                        to={`/builder?theme=${templateId}`}
                        className="motion-chip inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#93C5FD] bg-white px-4 py-2.5 text-sm font-extrabold text-[#1E3A8A] transition-all hover:bg-[#EFF6FF] hover:shadow-[0_10px_24px_rgba(37,99,235,0.15)]"
                      >
                        <WandSparkles className="h-4 w-4" />
                        Use Template
                      </Link>

                      <Link
                        to={`/template-preview/${templateId}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:text-[#1E40AF]"
                      >
                        Explore full walkthrough
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Template Features Section */}
          <section className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div className="motion-card glass-card rounded-2xl border-2 border-[#93C5FD]/50 bg-white/70 p-6 transition-all hover:bg-white/90">
              <div className="text-3xl mb-3">🎨</div>
              <h3 className="font-heading text-lg font-black text-[#1A1A1A] mb-2">Full Customization</h3>
              <p className="text-sm font-medium text-[#334155]">Adjust colors, fonts, spacing, and more without coding</p>
            </div>
            <div className="motion-card glass-card rounded-2xl border-2 border-[#93C5FD]/50 bg-white/70 p-6 transition-all hover:bg-white/90">
              <div className="text-3xl mb-3">⚡</div>
              <h3 className="font-heading text-lg font-black text-[#1A1A1A] mb-2">Fast Setup</h3>
              <p className="text-sm font-medium text-[#334155]">Pick a template and launch in minutes, not hours</p>
            </div>
            <div className="motion-card glass-card rounded-2xl border-2 border-[#93C5FD]/50 bg-white/70 p-6 transition-all hover:bg-white/90">
              <div className="text-3xl mb-3">📱</div>
              <h3 className="font-heading text-lg font-black text-[#1A1A1A] mb-2">Mobile Ready</h3>
              <p className="text-sm font-medium text-[#334155]">All templates are fully responsive on all devices</p>
            </div>
            <div className="motion-card glass-card rounded-2xl border-2 border-[#93C5FD]/50 bg-white/70 p-6 transition-all hover:bg-white/90">
              <div className="text-3xl mb-3">🎯</div>
              <h3 className="font-heading text-lg font-black text-[#1A1A1A] mb-2">Action Focused</h3>
              <p className="text-sm font-medium text-[#334155]">Built for conversions with clear CTAs and flows</p>
            </div>
          </section>

          {/* CTA Section */}
          <section className="motion-card glass-card rounded-3xl border-2 border-[#93C5FD] bg-gradient-to-br from-white/85 to-white/65 p-12 text-center shadow-[0_16px_32px_rgba(15,23,42,0.15)]">
            <div className="text-6xl mb-4">🚀</div>
            <h3 className="font-heading text-3xl font-black text-[#1A1A1A] mb-3">Ready to Launch?</h3>
            <p className="text-base font-bold text-[#333333] mb-8 max-w-2xl mx-auto">
              Select your favorite template and customize it to match your brand. Go live with a professional website in minutes.
            </p>
            <Link
              to="/"
              className="motion-chip inline-flex transform rounded-2xl bg-gradient-to-r from-[#2979FF] to-[#3D5AFE] px-8 py-4 text-sm font-extrabold uppercase tracking-[0.1em] text-white transition-all duration-300 hover:scale-105 hover:shadow-[0_12px_24px_rgba(41,121,255,0.3)]"
            >
              ✨ Start Building Now
            </Link>
          </section>

          {/* Template Customization Guide */}
          <section className="rounded-3xl border-2 border-[#93C5FD]/50 bg-white/65 p-10 backdrop-blur-sm">
            <h3 className="font-heading text-2xl font-black text-[#1A1A1A] mb-6">Customization Path</h3>
            <div className="grid gap-6 md:grid-cols-4">
              <div className="relative">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-[#2979FF] to-[#3D5AFE] font-black text-white">
                  1
                </div>
                <h4 className="font-heading font-black text-[#1A1A1A] mb-2">Choose Template</h4>
                <p className="text-sm font-medium text-[#334155]">Pick the style that resonates with your brand</p>
              </div>
              <div className="relative">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-[#2979FF] to-[#3D5AFE] font-black text-white">
                  2
                </div>
                <h4 className="font-heading font-black text-[#1A1A1A] mb-2">Customize Colors</h4>
                <p className="text-sm font-medium text-[#334155]">Update palette to match your business identity</p>
              </div>
              <div className="relative">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-[#2979FF] to-[#3D5AFE] font-black text-white">
                  3
                </div>
                <h4 className="font-heading font-black text-[#1A1A1A] mb-2">Add Your Content</h4>
                <p className="text-sm font-medium text-[#334155]">Upload photos, location, info, and descriptions</p>
              </div>
              <div className="relative">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-[#2979FF] to-[#3D5AFE] font-black text-white">
                  4
                </div>
                <h4 className="font-heading font-black text-[#1A1A1A] mb-2">Launch & Share</h4>
                <p className="text-sm font-medium text-[#334155]">Publish instantly and get your shareable link</p>
              </div>
            </div>
          </section>
        </section>
      </main>
    </ReVamPpLayout>
  );
}
