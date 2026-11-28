import React from 'react';

export default function AnimatedBackground() {
  return (
    <div className="fixed inset-0 z-[-3] overflow-hidden pointer-events-none bg-[#f5f5f5]">
      <div className="absolute inset-0 bg-[#f5f5f5] opacity-90 transition-opacity duration-1000"></div>

      {/* Huge Eye-Catching Moving Element (Live Spinning Celestial Rings) */}
      <div className="absolute top-[40%] left-1/2 w-[160vw] h-[160vw] md:w-[100vw] md:h-[100vw] lg:w-[80vw] lg:h-[80vw] -translate-x-1/2 -translate-y-1/2 pointer-events-none flex items-center justify-center mix-blend-multiply opacity-[0.35]">
         <div className="absolute w-[90%] h-[90%] rounded-full border-[1px] border-[#d4af37] border-dashed animate-[spin_60s_linear_infinite] opacity-30 shadow-[0_0_100px_rgba(212,175,55,0.1)]"></div>
         <div className="absolute w-[75%] h-[75%] rounded-full border-[2px] border-[#e5e4e2] animate-[spin_40s_linear_infinite_reverse] opacity-20 shadow-[0_0_80px_rgba(229,228,226,0.1)]"></div>
         <div className="absolute w-[60%] h-[60%] rounded-full border-[6px] border-[#b8860b] border-dotted animate-[spin_30s_linear_infinite] opacity-40 shadow-[inset_0_0_150px_rgba(184,134,11,0.2)]"></div>
         <div className="absolute w-[40%] h-[40%] rounded-full border-[1px] border-[#e5e4e2] animate-[spin_20s_linear_infinite_reverse] opacity-[0.15]"></div>
      </div>

      {/* Grid Pattern */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAwIDQwIEwgNDAgNDAgTCA0MCAwIiBmaWxsPSJub25lIiBzdHJva2U9InJnYmEoMjEyLCAxNzUsIDU1LCAwLjE1KSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWx0ZXI9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-50 [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)]" />

      {/* Roving Beams */}
      <div className="absolute top-0 left-[20%] w-[2px] h-full bg-gradient-to-b from-transparent via-[#d4af37] to-transparent opacity-30 animate-beam-1" />
      <div className="absolute top-0 left-[80%] w-[2px] h-full bg-gradient-to-b from-transparent via-gray-600 to-transparent opacity-30 animate-beam-2" />
      <div className="absolute top-[30%] left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#d4af37] to-transparent opacity-30 animate-beam-3" />

      {/* Glowing Orbs */}
      <div className="absolute top-[-10%] right-[-5%] w-[40vw] h-[40vw] rounded-full bg-[#b8860b] opacity-25 blur-[120px] animate-orb-drift" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-[#f5f5f5] opacity-[0.12] blur-[150px] animate-orb-drift-reverse" />
      <div className="absolute top-[40%] left-[40%] w-[30vw] h-[30vw] rounded-full bg-[#d4af37] opacity-20 blur-[100px] animate-pulse-slow" />
      
      {/* Noise Overlay */}
      <div className="absolute inset-0 opacity-[0.05] bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMzAwIj48ZmlsdGVyIGlkPSJub2lzZSI+PGZlVHVyYnVsZW5jZSB0eXBlPSJmcmFjdGFsTm9pc2UiIGJhc2VGcmVxdWVuY3k9IjAuNjUiIG51bU9jdGF2ZXM9IjMiIHN0aXRjaFRpbGVzPSJzdGl0Y2giLz48L2ZpbHRlcj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWx0ZXI9InVybCgjbm9pc2UpIiBvcGFjaXR5PSIxIi8+PC9zdmc+')] mix-blend-overlay" />
    </div>
  );
}
