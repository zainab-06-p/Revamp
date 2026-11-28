import { Link } from 'react-router-dom';
import ReVamPpLayout from '../components/ReVamPpLayout';
import { FEATURE_PILLARS } from '../constants/marketingContent';

export default function FeaturesPage() {
  return (
    <ReVamPpLayout>
      <main className="px-4 py-12 sm:px-6 sm:py-16">
        <section className="mx-auto w-full max-w-6xl">
          <div className="hero-breathe rounded-[32px] border border-white/25 bg-[#0F172ACC] px-10 py-16 text-white shadow-[0_24px_56px_rgba(15,23,42,0.35)] backdrop-blur-xl sm:px-14">
            <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-[#BFDBFE]">Premium Capabilities</p>
            <h1 className="font-heading mt-5 text-5xl font-black sm:text-7xl">Everything Built In</h1>
            <p className="mt-8 max-w-3xl text-lg font-medium text-[#E2E8F0] sm:text-xl">
              Professional storefronts with AI planning, dynamic modules, instant publishing, and customer conversion tools—no agencies needed.
            </p>
          </div>

          <div className="reveal-grid mt-12 grid gap-8 md:grid-cols-2">
            {FEATURE_PILLARS.map((item, idx) => (
              <article
                key={item.title}
                className="glass-card motion-card transform rounded-3xl p-10 shadow-[0_16px_40px_rgba(15,23,42,0.12)] backdrop-blur transition-all hover:-translate-y-2 hover:scale-105 hover:shadow-[0_24px_56px_rgba(41,121,255,0.24)]"
                style={{ animationDelay: `${idx * 100}ms` }}
              >
                <div className="mb-6 inline-flex rounded-full bg-gradient-to-r from-[#2979FF] to-[#3D5AFE] px-4 py-2 text-xs font-extrabold uppercase tracking-[0.15em] text-white">
                  {item.metric}
                </div>
                <h2 className="font-heading text-3xl font-black text-[#1A1A1A] mb-4">{item.title}</h2>
                <p className="text-base font-semibold leading-relaxed text-[#333333]">{item.detail}</p>
              </article>
            ))}
          </div>

          <section className="glass-card motion-card mt-16 rounded-3xl border-2 border-[#93C5FD] bg-gradient-to-br from-white/80 to-white/65 p-12 shadow-[0_24px_56px_rgba(15,23,42,0.16)]">
            <h3 className="font-heading text-4xl font-black text-[#1A1A1A] mb-6">Ready to Go Premium?</h3>
            <p className="max-w-3xl text-lg font-semibold text-[#333333] mb-10">
              Launch your business in minutes with AI-powered design, premium themes, and built-in conversion tools.
            </p>
            <div className="flex flex-wrap gap-6">
              <Link
                to="/builder"
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#2979FF] to-[#3D5AFE] px-10 py-4 text-base font-extrabold uppercase tracking-[0.1em] text-white transition-all hover:shadow-[0_16px_40px_rgba(41,121,255,0.3)] active:scale-95"
              >
                Start Building
                <span>→</span>
              </Link>
              <Link
                to="/templates"
                className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#93C5FD] bg-white px-10 py-4 text-base font-extrabold uppercase tracking-[0.1em] text-[#1A1A1A] transition-all hover:bg-[#EFF6FF] hover:border-[#60A5FA] hover:shadow-[0_12px_32px_rgba(41,121,255,0.15)]"
              >
                View Themes
                <span>→</span>
              </Link>
            </div>
          </section>
        </section>
      </main>
    </ReVamPpLayout>
  );
}
