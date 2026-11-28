import { Sparkles } from "lucide-react";
import AnimatedGradientBackground from "@/components/ui/animated-gradient-background";

const DemoVariant1 = () => {
  return (
    <div className="relative h-screen w-full overflow-hidden">
      <AnimatedGradientBackground />

      <div className="relative z-10 flex h-full flex-col items-center justify-start px-4 pt-24 text-center">
        <div className="w-full max-w-xl overflow-hidden rounded-3xl border border-white/40 bg-white/15 shadow-2xl backdrop-blur-md">
          <img
            src="https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80"
            alt="Modern workspace"
            className="h-64 w-full object-cover md:h-80"
            loading="lazy"
          />
        </div>

        <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/35 bg-black/30 px-4 py-2 text-sm font-semibold text-white">
          <Sparkles className="h-4 w-4" />
          ReVamPp Gradient Theme
        </div>

        <p className="mt-4 max-w-lg text-lg text-white md:text-xl">
          A customizable animated radial gradient background with a subtle breathing effect for bold, action-forward pages.
        </p>
      </div>
    </div>
  );
};

export { DemoVariant1 };