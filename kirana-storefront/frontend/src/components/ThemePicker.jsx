import { BUILDER_THEME_PRESETS, TEMPLATE_THEME_IDS } from '../constants/themes';
import { TEMPLATE_CARDS } from '../constants/marketingContent';

export default function ThemePicker({ value, onChange }) {
  const themeById = new Map(BUILDER_THEME_PRESETS.map((theme) => [theme.id, theme]));
  const themeCards = TEMPLATE_THEME_IDS
    .map((id, index) => ({
      theme: themeById.get(id),
      card: TEMPLATE_CARDS[index]
    }))
    .filter((item) => item.theme);

  return (
    <section className="glass-card mx-auto w-full max-w-5xl rounded-3xl p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#333333]">Choose a theme</p>
          <h3 className="font-heading mt-1 text-2xl font-black text-[#333333]">Pick your ReVamPp style</h3>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
        {themeCards.map(({ theme, card }) => {
          const active = theme.id === value;
          const headingFont = theme.style?.headingFont || "'Plus Jakarta Sans', sans-serif";
          const bodyFont = theme.style?.bodyFont || "'Manrope', sans-serif";
          const cardRadius = Number.isFinite(theme.style?.cardRadius) ? theme.style.cardRadius : 16;
          return (
            <button
              key={theme.id}
              type="button"
              onClick={() => onChange(theme.id)}
              className={`motion-card rounded-2xl border p-3 text-left transition-all ${
                active
                  ? 'border-[#2563EB] bg-[#FFFFFF]/80 shadow-[0_10px_24px_rgba(37,99,235,0.2)]'
                  : 'border-[#93C5FD] bg-[#FFFFFF]/80 hover:border-[#93C5FD]'
              }`}
            >
              <div
                className="h-12 w-full rounded-xl"
                style={{ background: theme.palette.heroOverlay }}
                aria-hidden
              />
              <p className="mt-2 text-sm font-extrabold text-[#333333]" style={{ fontFamily: headingFont }}>{card?.name || theme.name}</p>
              <p className="mt-1 text-xs font-semibold text-[#333333]" style={{ fontFamily: bodyFont }}>{theme.tagline}</p>
              <div className="mt-2 flex flex-wrap gap-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-[#333333]" style={{ fontFamily: bodyFont }}>
                <span className="motion-chip rounded-full bg-[#FFFFFF]/80 px-2 py-0.5">{theme.style?.layout || 'classic'}</span>
                <span className="motion-chip rounded-full bg-[#FFFFFF]/80 px-2 py-0.5">{theme.style?.navStyle || 'pill'}</span>
                <span className="motion-chip rounded-full bg-[#FFFFFF]/80 px-2 py-0.5">{theme.style?.actionMode || 'none'}</span>
                <span className="motion-chip rounded-full bg-[#FFFFFF]/80 px-2 py-0.5">{theme.style?.heroPanel || 'none'}</span>
              </div>
              <div
                className="mt-3 h-7 border"
                style={{
                  borderColor: theme.palette.border,
                  borderRadius: Math.max(6, Math.min(cardRadius, 14)),
                  backgroundColor: theme.palette.accentSoft
                }}
                aria-hidden
              />
            </button>
          );
        })}
      </div>
    </section>
  );
}

