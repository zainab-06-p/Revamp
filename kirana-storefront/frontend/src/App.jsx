import { BrowserRouter, Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage';
import BuilderPage from './pages/BuilderPage';
import FeaturesPage from './pages/FeaturesPage';
import TemplatesPage from './pages/TemplatesPage';
import TemplatePreviewPage from './pages/TemplatePreviewPage';
import IndustriesPage from './pages/IndustriesPage';
import ResourcesPage from './pages/ResourcesPage';
import StorefrontPage from './pages/StorefrontPage';
import SuccessPage from './pages/SuccessPage';
import WorkProofLanding from './components/WorkProofLanding';
import AnimatedGradientBackground from './components/ui/animated-gradient-background';

export default function App() {
  return (
    <BrowserRouter>
      <div className="relative min-h-screen overflow-x-clip">
        <AnimatedGradientBackground
          containerClassName="fixed inset-0 pointer-events-none -z-10"
        />

        <div className="relative z-10">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/builder" element={<BuilderPage />} />
            <Route path="/features" element={<FeaturesPage />} />
            <Route path="/templates" element={<TemplatesPage />} />
            <Route path="/template-preview/:templateId" element={<TemplatePreviewPage />} />
            <Route path="/industries" element={<IndustriesPage />} />
            <Route path="/resources" element={<ResourcesPage />} />
            <Route path="/shop/:slug/:pageSlug?" element={<StorefrontPage />} />
            <Route path="/success/:slug" element={<SuccessPage />} />
            <Route path="/workproof" element={<WorkProofLanding />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}
