import { useEffect, useState } from 'react';
import { getCompletenessNudge } from '../services/extractShopData';

export default function CompletenessScore({ shop }) {
  const [nudge, setNudge] = useState(null);

  useEffect(() => {
    if (!shop) {
      return;
    }

    let active = true;
    const timer = setTimeout(() => {
      getCompletenessNudge(shop)
        .then((result) => {
          if (active) {
            setNudge(result);
          }
        })
        .catch(() => {
          if (active) {
            setNudge(null);
          }
        });
    }, 350);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [shop]);

  if (!nudge) {
    return null;
  }

  const score = Number(nudge.score || 0);
  const tone = score >= 80 ? 'bg-[#b8860b]' : score >= 50 ? 'bg-[#e5e4e2]/80' : 'bg-[#e5e4e2]/80';

  return (
    <section className="glass-card mx-auto mt-4 w-full max-w-md rounded-2xl border border-[#d4af37] p-4">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#333333]">Website completeness</p>
        <p className="text-sm font-extrabold text-[#333333]">{score}%</p>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-[#e5e4e2]/80">
        <div className={`h-full rounded-full transition-all duration-400 ${tone}`} style={{ width: `${score}%` }} />
      </div>

      {nudge.message ? <p className="mt-3 text-sm text-[#333333]">💡 {nudge.message}</p> : null}
    </section>
  );
}
