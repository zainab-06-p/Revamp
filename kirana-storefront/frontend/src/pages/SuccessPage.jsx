import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import QRCode from '../components/QRCode';
import ShareActions from '../components/ShareActions';
import ReVamPpLayout from '../components/ReVamPpLayout';
import { fetchShop } from '../services/extractShopData';

export default function SuccessPage() {
  const { slug } = useParams();
  const [shop, setShop] = useState(null);

  const shopUrl = `${window.location.origin}/shop/${slug}`;

  useEffect(() => {
    let active = true;

    fetchShop(slug)
      .then((data) => {
        if (active) {
          setShop(data);
        }
      })
      .catch(() => {
        if (active) {
          setShop(null);
        }
      });

    return () => {
      active = false;
    };
  }, [slug]);

  return (
    <ReVamPpLayout>
      <main className="px-4 py-12">
        <section className="hero-reveal mx-auto max-w-md space-y-8">
          <div className="rounded-3xl border-2 border-[#D4AF37] bg-gradient-to-br from-[#FFD700] via-[#D4AF37] to-[#B8860B] px-10 py-16 text-center text-[#1A1A1A] shadow-[0_28px_56px_rgba(184,134,11,0.3)] relative overflow-hidden">
            <div className="absolute top-0 right-0 text-8xl opacity-20">✨</div>
            <p className="text-7xl font-black mb-2">🎉</p>
            <h1 className="font-heading text-5xl font-black leading-tight mb-4">Your Site is Live!</h1>
            <p className="text-lg font-bold text-[#1A1A1A]/90">{shop?.shop_name || 'Luxury Storefront Published'}</p>
          </div>

          <div className="glass-card rounded-3xl p-10 text-center border-2 border-[#D4AF37] bg-white/70">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#8B6F1E] mb-6">Print & Display at Counter</p>
            <div className="mb-6 flex justify-center">
              <QRCode url={shopUrl} />
            </div>
            <p className="text-sm font-bold text-[#333333]">Customers scan → Visit your storefront instantly</p>
          </div>

          <div className="glass-card rounded-3xl p-8 border-2 border-[#D4AF37] bg-white/60">
            <ShareActions url={shopUrl} shopName={shop?.shop_name || 'My Shop'} />
          </div>

          <div className="glass-card rounded-3xl px-8 py-6 text-center border-2 border-[#D4AF37] bg-gradient-to-r from-white/50 to-white/40">
            <Link 
              to={`/shop/${slug}`} 
              className="inline-flex items-center gap-2 text-base font-extrabold text-[#B8860B] hover:text-[#FFD700] transition-all mb-4"
            >
              ➜ View Live Storefront
            </Link>
            <div className="text-[#666] my-3">•</div>
            <Link 
              to="/" 
              className="inline-flex items-center gap-2 text-base font-extrabold text-[#333333] hover:text-[#B8860B] transition-all"
            >
              ➜ Create Another Site
            </Link>
          </div>
        </section>
      </main>
    </ReVamPpLayout>
  );
}
