import { Link } from 'react-router-dom';
import ReVamPpLayout from '../components/ReVamPpLayout';

export default function HomePage() {
  return (
    <ReVamPpLayout showDock={false}>
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Hero Section with Action */}
        <section className="relative z-10 flex flex-col items-center text-center pt-24 pb-20">
          <div className="motion-chip mb-8 inline-flex items-center gap-3 rounded-full border border-white/35 bg-[#0F172A99] px-5 py-2.5 backdrop-blur-md">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#60A5FA] opacity-75"></span>
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#60A5FA]"></span>
            </span>
            <span className="text-sm font-extrabold uppercase tracking-widest text-[#E2E8F0]">
              AI-Powered Website Builder
            </span>
          </div>
          
          <h1 className="font-heading max-w-4xl text-6xl font-black leading-[1.15] tracking-tighter text-white drop-shadow-[0_12px_40px_rgba(10,10,10,0.45)] sm:text-7xl lg:text-8xl">
            Launch Your Business
            <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-[#2979FF] via-[#FF80AB] to-[#FFD600] bg-clip-text text-transparent drop-shadow-lg">
              With Confidence
            </span>
          </h1>
          
          <p className="mx-auto mt-10 max-w-2xl text-lg font-medium leading-relaxed text-[#E2E8F0] sm:text-xl">
            Describe your business once and get a complete, conversion-ready multi-page website. Fast setup, clear structure, and premium polish from day one.
          </p>
          
          <div className="mt-14 flex flex-col items-center justify-center gap-5 sm:flex-row">
            <Link
              to="/builder"
              className="group relative inline-flex items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-r from-[#2979FF] to-[#3D5AFE] px-12 py-4 font-bold tracking-tight text-white transition-all hover:shadow-[0_20px_50px_rgba(41,121,255,0.35)] hover:scale-105 active:scale-95"
            >
              <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.4),transparent)] opacity-0 shadow-[0_0_15px_3px_rgba(255,255,255,0.3)] transition-all duration-500 group-hover:translate-x-full group-hover:opacity-100"></div>
              Start Building
            </Link>
            
            <Link
              to="/features"
              className="inline-flex items-center gap-2 rounded-2xl border border-white/40 bg-[#0F172A80] px-10 py-4 font-bold tracking-tight text-white backdrop-blur transition-all hover:bg-[#0F172ACC] hover:shadow-[0_12px_32px_rgba(15,23,42,0.25)]"
            >
              See Features
              <span className="ml-1">→</span>
            </Link>
          </div>
        </section>

        {/* Card Grid with Staggered Layout */}
        <section className="relative z-10 mt-32 mb-32">
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            
            {/* Feature Card 1 - Large, Spans 2 cols */}
            <div className="glass-card motion-card lg:col-span-2 flex flex-col justify-between overflow-hidden p-10 group cursor-pointer">
              <div className="mb-8">
                <div className="mb-4 inline-block rounded-full bg-gradient-to-r from-[#2979FF] to-[#3D5AFE] px-4 py-2 text-xs font-extrabold uppercase tracking-[0.15em] text-white">
                  Voice Input
                </div>
                <h3 className="font-heading text-5xl font-black text-[#1A1A1A] mb-4">Speak. Build. Launch.</h3>
                <p className="text-base font-medium leading-relaxed text-[#333333]">
                  No coding, no designers needed. Just describe your business in your own words—Hindi, Spanish, French, Portuguese, German, or Japanese. Our AI does the rest in seconds.
                </p>
              </div>
              <div className="flex gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#93C5FD] bg-white/50 group-hover:bg-gradient-to-br group-hover:from-[#2979FF] group-hover:to-[#3D5AFE] transition-all">
                  <span className="text-3xl">🎙️</span>
                </div>
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#93C5FD] bg-white/50 group-hover:bg-gradient-to-br group-hover:from-[#3D5AFE] group-hover:to-[#2979FF] transition-all">
                  <span className="text-3xl">⚡</span>
                </div>
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#93C5FD] bg-white/50 group-hover:bg-gradient-to-br group-hover:from-[#FF80AB] group-hover:to-[#3D5AFE] transition-all">
                  <span className="text-3xl">🚀</span>
                </div>
              </div>
            </div>

            {/* Feature Card 2 - Tall */}
            <div className="glass-card motion-card lg:row-span-2 flex flex-col justify-between overflow-hidden p-8 group">
              <div>
                <div className="mb-4 inline-block rounded-full bg-gradient-to-r from-[#2979FF] to-[#3D5AFE] px-3 py-1.5 text-xs font-extrabold uppercase tracking-[0.12em] text-white">
                  Premium Themes
                </div>
                <h3 className="font-heading text-3xl font-black text-[#1A1A1A] mb-4">10 Professional Designs</h3>
                <p className="text-sm font-medium leading-relaxed text-[#333333]">
                  Every pixel is crafted for conversions. Choose your aesthetic and watch your business shine.
                </p>
              </div>
              <div className="mt-8 grid grid-cols-2 gap-2">
                <div className="h-12 rounded-xl bg-gradient-to-br from-[#2979FF] to-[#3D5AFE] opacity-70"></div>
                <div className="h-12 rounded-xl bg-gradient-to-br from-[#60A5FA] to-[#2979FF] opacity-70"></div>
                <div className="h-12 rounded-xl bg-gradient-to-br from-[#FF80AB] to-[#2979FF] opacity-70"></div>
                <div className="h-12 rounded-xl bg-gradient-to-br from-[#3D5AFE] to-[#FFD600] opacity-70"></div>
              </div>
            </div>

            {/* Feature Card 3 */}
            <div className="glass-card motion-card p-8 flex flex-col justify-between group">
              <div>
                <div className="mb-4 inline-block rounded-full bg-gradient-to-r from-[#2979FF] to-[#3D5AFE] px-3 py-1.5 text-xs font-extrabold uppercase tracking-[0.12em] text-white">
                  AI Magic
                </div>
                <h3 className="font-heading text-2xl font-black text-[#1A1A1A] mb-3">Smart Architecture</h3>
              </div>
              <p className="text-sm font-medium leading-relaxed text-[#333333]">
                Auto-detects if you're a clinic, restaurant, or shop. Creates the perfect page structure instantly.
              </p>
            </div>

            {/* Feature Card 4 */}
            <div className="glass-card motion-card p-8 flex flex-col justify-between group">
              <div>
                <div className="mb-4 inline-block rounded-full bg-gradient-to-r from-[#2979FF] to-[#3D5AFE] px-3 py-1.5 text-xs font-extrabold uppercase tracking-[0.12em] text-white">
                  Instant Share
                </div>
                <h3 className="font-heading text-2xl font-black text-[#1A1A1A] mb-3">QR + Link</h3>
              </div>
              <p className="text-sm font-medium leading-relaxed text-[#333333]">
                Get a shareable URL and QR code in seconds. Print it, share it, and start converting.
              </p>
            </div>

            {/* Feature Card 5 - Wide */}
            <div className="glass-card motion-card lg:col-span-2 p-8 flex flex-col md:flex-row md:items-center md:justify-between group">
              <div className="mb-8 md:mb-0 md:max-w-lg">
                <div className="mb-4 inline-block rounded-full bg-gradient-to-r from-[#2979FF] to-[#3D5AFE] px-3 py-1.5 text-xs font-extrabold uppercase tracking-[0.12em] text-white">
                  Conversion Ready
                </div>
                <h3 className="font-heading text-3xl font-black text-[#1A1A1A] mb-3">Built-In Modules</h3>
                <p className="text-sm font-medium leading-relaxed text-[#333333]">
                  Appointment booking, menus, order tracking, galleries—everything your customers need.
                </p>
              </div>
              <div className="flex gap-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl border-2 border-[#93C5FD] bg-white/60 text-2xl">📅</div>
                <div className="flex h-14 w-14 items-center justify-center rounded-xl border-2 border-[#93C5FD] bg-white/60 text-2xl">🍽️</div>
                <div className="flex h-14 w-14 items-center justify-center rounded-xl border-2 border-[#93C5FD] bg-white/60 text-2xl">📸</div>
              </div>
            </div>
          </div>
        </section>

        {/* Trust Section */}
        <section className="relative z-10 mb-20">
          <h2 className="font-heading mb-12 text-center text-3xl font-black text-white drop-shadow-[0_8px_24px_rgba(15,23,42,0.4)]">Trusted by Businesses</h2>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="glass-card p-8 text-center transform hover:scale-110 transition-transform">
              <p className="text-5xl font-black text-[#1D4ED8]">500+</p>
              <p className="mt-2 text-sm font-bold text-[#333333]">Storefronts Live</p>
            </div>
            <div className="glass-card p-8 text-center transform hover:scale-110 transition-transform">
              <p className="text-5xl font-black text-[#1D4ED8]">2M+</p>
              <p className="mt-2 text-sm font-bold text-[#333333]">Visitors Monthly</p>
            </div>
            <div className="glass-card p-8 text-center transform hover:scale-110 transition-transform">
              <p className="text-5xl font-black text-[#1D4ED8]">24/7</p>
              <p className="mt-2 text-sm font-bold text-[#333333]">Always Online</p>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="relative z-10 mb-20 rounded-3xl overflow-hidden">
          <div className="glass-card motion-card border-2 border-[#93C5FD] bg-gradient-to-br from-white/80 to-white/65 p-12 text-center sm:p-16">
            <h2 className="font-heading mb-6 text-4xl font-black text-[#1A1A1A] sm:text-5xl">Ready to Launch Your Brand?</h2>
            <p className="mx-auto max-w-2xl text-lg font-medium text-[#333333] mb-10">
              Join hundreds of businesses building beautiful, conversion-optimized storefronts with AI. No technical skills required.
            </p>
            <Link
              to="/builder"
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#2979FF] to-[#3D5AFE] px-14 py-4 font-bold tracking-tight text-white transition-all hover:shadow-[0_20px_50px_rgba(41,121,255,0.35)] active:scale-95"
            >
              Start Free Now
              <span>→</span>
            </Link>
          </div>
        </section>
      </div>
    </ReVamPpLayout>
  );
}
