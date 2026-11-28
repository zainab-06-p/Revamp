import { useParams, Link } from 'react-router-dom';
import EnterpriseConnectTheme from '../components/EnterpriseConnectTheme';
import CreativeStudioTheme from '../components/CreativeStudioTheme';
import UrbanMobilityTheme from '../components/UrbanMobilityTheme';
import TechCollectiveTheme from '../components/TechCollectiveTheme';
import CorporateConnectTheme from '../components/CorporateConnectTheme';
import RetailCommandCenterPreview from '../components/RetailCommandCenterPreview';
import WorkProofLanding from '../components/WorkProofLanding';
import ShopRevolutionTheme from '../components/ShopRevolutionTheme';
import ShopPlatformTheme from '../components/ShopPlatformTheme';
import NeonBoldTheme from '../components/NeonBoldTheme';
import ShopWebsiteVariantTheme from '../components/ShopWebsiteVariantTheme';

// Removed: Old template previews (MarketPulse, PremiumCraft, etc.) - keeping only active templates













const InfrastructurePreview = () => (
  <div className="infrastructure-template min-h-screen bg-white">
    {/* Hero Section */}
    <header className="relative bg-black text-white overflow-hidden">
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 left-0 w-96 h-96 border-4 border-white/20"></div>
        <div className="absolute bottom-0 right-0 w-80 h-80 border-4 border-white/20"></div>
      </div>
      
      <div className="relative mx-auto max-w-6xl px-6 py-24 sm:py-32">
        <div className="max-w-3xl">
          <p className="text-xs font-black uppercase tracking-[0.3em] text-white/70 mb-4">Framework</p>
          <h1 className="text-7xl md:text-8xl font-black uppercase tracking-[0.15em] leading-none mb-6 text-white" style={{ fontFamily: 'system-ui, -apple-system' }}>
            Infrastructure
          </h1>
          <div className="h-1 w-24 bg-black mb-8"></div>
          <p className="text-xl font-bold uppercase tracking-[0.08em] text-white/80">
            Powerful. Simple. Effective.
          </p>
        </div>
      </div>
    </header>

    {/* Main Content */}
    <main className="bg-white">
      {/* Features Grid */}
      <section className="mx-auto max-w-6xl px-6 py-32">
        <div className="grid gap-0 md:grid-cols-3">
          {[
            {
              num: '01',
              label: 'HERO BLOCK',
              title: 'Primary Message',
              body: 'Your strongest value proposition and first conversion action goes here.'
            },
            {
              num: '02',
              label: 'FEATURE BLOCK',
              title: 'Trust & Proof',
              body: 'Highlight services, differentiators, and social proof in this section.'
            },
            {
              num: '03',
              label: 'ACTION BLOCK',
              title: 'Final CTA',
              body: 'Give users one clear next step: call, WhatsApp, book, or order now.'
            }
          ].map((item, idx) => (
            <div
              key={item.label}
              className={`relative p-12 flex flex-col justify-between min-h-64 ${
                idx % 2 === 0 ? 'bg-white border-b-2 border-r-2 border-black' : idx === 1 ? 'bg-black text-white border-b-2 border-r-2 border-black' : 'bg-white border-b-2 border-black'
              }`}
            >
              <div>
                <p className={`text-7xl md:text-8xl font-black opacity-20 mb-4 ${idx === 1 ? 'text-white' : 'text-black'}`}>
                  {item.num}
                </p>
                <p className={`text-xs font-black uppercase tracking-[0.25em] mb-3 ${idx === 1 ? 'text-white/70' : 'text-black/60'}`}>
                  {item.label}
                </p>
                <h3 className={`text-3xl font-black uppercase tracking-[0.1em] mb-3 ${idx === 1 ? 'text-white' : 'text-black'}`}>
                  {item.title}
                </h3>
              </div>
              <p className={`text-sm font-bold uppercase tracking-[0.08em] leading-relaxed ${idx === 1 ? 'text-white/80' : 'text-black/70'}`}>
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-black text-white py-24 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white to-transparent opacity-30"></div>
        
        <div className="mx-auto max-w-4xl px-6 text-center relative z-10">
          <p className="text-xs font-black uppercase tracking-[0.3em] text-white/70 mb-8">Getting Started</p>
          <h2 className="text-6xl md:text-7xl font-black uppercase tracking-[0.12em] mb-8 leading-tight">
            Ready to Build?
          </h2>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-12">
            <button className="px-8 py-4 bg-white text-black font-black text-sm uppercase tracking-[0.15em] hover:bg-black hover:text-white border-2 border-white transition-all duration-300">
              Start Now
            </button>
            <button className="px-8 py-4 bg-transparent text-white font-black text-sm uppercase tracking-[0.15em] border-2 border-white hover:bg-white hover:text-black transition-all duration-300">
              Learn More
            </button>
          </div>
        </div>
      </section>

      {/* Footer Stats */}
      <section className="bg-white py-20 border-t-4 border-black">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { label: 'FAST', value: '99.9%' },
              { label: 'SECURE', value: '256-bit' },
              { label: 'RELIABLE', value: '24/7' },
              { label: 'SCALABLE', value: '∞' }
            ].map((stat) => (
              <div key={stat.label} className="py-8 border-l-4 border-black pl-6 text-left">
                <p className="text-4xl font-black text-black mb-2">{stat.value}</p>
                <p className="text-xs font-black uppercase tracking-[0.2em] text-black/60">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  </div>
);

const previewMap = {
  'enterprise-connect': EnterpriseConnectTheme,
  'creative-studio': CreativeStudioTheme,
  'urban-mobility': UrbanMobilityTheme,
  'tech-collective': TechCollectiveTheme,
  'corporate-connect': CorporateConnectTheme,
  'retail-command-center': RetailCommandCenterPreview,
  'workproof': WorkProofLanding,
  'shop-revolution': ShopRevolutionTheme,
  'shop-platform': ShopPlatformTheme,
  'neon-bold': NeonBoldTheme,
  'shop-website-variant': ShopWebsiteVariantTheme,
  'infrastructure': InfrastructurePreview,
};

const builderThemeByTemplateId = {
  'enterprise-connect': 'enterprise-connect',
  'creative-studio': 'creative-studio',
  'urban-mobility': 'urban-mobility',
  'tech-collective': 'tech-collective',
  'corporate-connect': 'corporate-connect',
  'retail-command-center': 'retail-command-center',
  'workproof': 'workproof',
  'shop-revolution': 'shop-revolution',
  'shop-platform': 'shop-platform',
  'neon-bold': 'neon-bold',
  'shop-website-variant': 'shop-website-variant',
  'infrastructure': 'infrastructure'
};

export default function TemplatePreviewPage() {
  const { templateId } = useParams();
  const PreviewComponent = previewMap[templateId];
  const selectedTheme = builderThemeByTemplateId[templateId];
  const builderTarget = selectedTheme ? `/builder?theme=${selectedTheme}` : '/builder';
  const isInfrastructure = templateId === 'infrastructure';

  if (!PreviewComponent) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#FFD700] to-[#D4AF37]">
        <div className="text-center"><h1 className="text-4xl font-black text-[#1A1A1A] mb-4">Template Not Found</h1><Link to="/templates" className="text-[#1A1A1A] font-bold hover:underline">← Back to Templates</Link></div>
      </div>
    );
  }

  return (
    <div>
      <PreviewComponent />
      <div className="fixed bottom-8 left-8 flex gap-4 z-50">
        <Link
          to="/templates"
          className={isInfrastructure
            ? 'px-6 py-3 border rounded-lg font-black hover:shadow-lg transition-shadow'
            : 'px-6 py-3 bg-[#D4AF37] text-[#1A1A1A] font-black rounded-lg hover:shadow-lg transition-shadow'}
          style={isInfrastructure ? { borderColor: 'oklch(0.922 0 0)', backgroundColor: 'oklch(0.97 0 0)', color: 'oklch(0.205 0 0)' } : undefined}
        >
          ← Back
        </Link>
        <Link
          to={builderTarget}
          className={isInfrastructure
            ? 'px-6 py-3 rounded-lg font-black hover:shadow-lg transition-shadow'
            : 'px-6 py-3 bg-gradient-to-r from-[#FFD700] to-[#D4AF37] text-[#1A1A1A] font-black rounded-lg hover:shadow-lg transition-shadow'}
          style={isInfrastructure ? { backgroundColor: 'oklch(0.205 0 0)', color: 'oklch(0.985 0 0)' } : undefined}
        >
          🚀 Use This Template
        </Link>
      </div>
    </div>
  );
}
