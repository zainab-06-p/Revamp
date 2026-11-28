import { useState } from 'react';

export default function ShareActions({ url, shopName }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (error) {
      setCopied(false);
    }
  }

  const whatsappMessage = encodeURIComponent(`Check out my shop online!\\n${shopName}\\n${url}`);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-3">
      <a
        href={`https://wa.me/?text=${whatsappMessage}`}
        target="_blank"
        rel="noreferrer"
        className="motion-chip rounded-2xl bg-[#b8860b] px-4 py-3 text-center text-sm font-extrabold uppercase tracking-[0.08em] text-[#eef8db] transition-colors hover:bg-[#185a33]"
      >
        Share on WhatsApp
      </a>

      <button
        type="button"
        onClick={handleCopy}
        className="motion-chip rounded-2xl border border-[#d4af37] bg-[#e5e4e2]/80 px-4 py-3 text-sm font-bold text-[#333333] transition-colors hover:bg-[#e5e4e2]/80"
      >
        {copied ? 'Copied!' : 'Copy Link'}
      </button>

      <div className="rounded-2xl border border-[#d4af37] bg-[#e5e4e2]/80 px-4 py-3 text-center">
        <p className="text-xs font-bold uppercase tracking-wider text-[#333333]">Your ReVamPp URL</p>
        <p className="mt-1 break-all text-sm font-bold text-[#333333]">{url}</p>
      </div>
    </div>
  );
}
