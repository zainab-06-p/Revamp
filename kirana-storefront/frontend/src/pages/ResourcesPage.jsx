import { Link } from 'react-router-dom';
import ReVamPpLayout from '../components/ReVamPpLayout';
import { RESOURCE_GUIDES } from '../constants/marketingContent';

export default function ResourcesPage() {
  return (
    <ReVamPpLayout>
      <main className="px-4 py-12 sm:px-6 sm:py-16">
        <section className="mx-auto w-full max-w-6xl space-y-12">
          {/* Hero Header */}
          <div className="hero-breathe rounded-3xl border border-white/25 bg-[#0F172ACC] px-8 py-12 text-white shadow-[0_24px_56px_rgba(15,23,42,0.35)] backdrop-blur-xl sm:px-12">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#BFDBFE]">Guides and Help</p>
            <h1 className="font-heading mt-4 text-4xl font-black leading-tight sm:text-5xl">Resources for Success</h1>
            <p className="mt-4 max-w-3xl text-base font-medium text-[#E2E8F0] sm:text-lg">
              Use these practical guides to improve content quality, maximize engagement, and build customer trust with your storefront.
            </p>
          </div>

          {/* Resources Grid */}
          <div className="reveal-grid grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {RESOURCE_GUIDES.map((item, index) => (
              <article
                key={item.title}
                className={`motion-card glass-card transform rounded-3xl border-2 border-[#93C5FD] p-8 transition-all duration-300 hover:-translate-y-2 hover:scale-105 ${
                  index === 0 ? 'lg:col-span-2' : index === 1 ? 'lg:row-span-2' : ''
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#1E3A8A] mb-2">Guide {index + 1}</p>
                    <h2 className="font-heading text-2xl font-black text-[#1A1A1A]">{item.title}</h2>
                  </div>
                  <span className="text-3xl">📖</span>
                </div>

                <div className="my-4 h-px bg-gradient-to-r from-[#93C5FD] to-transparent"></div>

                <p className="text-sm font-bold leading-relaxed text-[#333333]">{item.detail}</p>

                <div className="mt-6 border-t border-[#93C5FD]/40 pt-4">
                  <span className="inline-block rounded-full bg-[#DBEAFE] px-3 py-1 text-xs font-bold text-[#1E3A8A]">Essential reading</span>
                </div>
              </article>
            ))}
          </div>

          {/* CTA Section */}
          <section className="motion-card glass-card rounded-3xl border-2 border-[#93C5FD] bg-gradient-to-br from-white/80 to-white/65 p-10 text-center shadow-[0_16px_32px_rgba(15,23,42,0.15)]">
            <div className="text-5xl mb-4">🚀</div>
            <h3 className="font-heading text-3xl font-black text-[#1A1A1A] mb-3">Launch Now, Refine Continuously</h3>
            <p className="text-base font-bold text-[#333333] mb-6 max-w-2xl mx-auto">
              Publish your first site today and iterate with owner edits, location updates, voice input refinements, and dynamic content sections.
            </p>
            <Link
              to="/"
              className="motion-chip inline-flex transform rounded-2xl bg-gradient-to-r from-[#2979FF] to-[#3D5AFE] px-8 py-4 text-sm font-extrabold uppercase tracking-[0.1em] text-white transition-all duration-300 hover:scale-105 hover:shadow-[0_12px_24px_rgba(41,121,255,0.3)]"
            >
              ⚡ Open ReVamPp Builder
            </Link>
          </section>
        </section>
      </main>
    </ReVamPpLayout>
  );
}
