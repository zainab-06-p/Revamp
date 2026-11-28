import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import WebsitePreview from '../components/WebsitePreview';
import { fetchShop } from '../services/extractShopData';

export default function StorefrontPage() {
  const { slug, pageSlug } = useParams();
  const [shop, setShop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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
          setError('Shop not found');
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <main className="min-h-screen px-4 py-10">
        <div className="glass-card mx-auto max-w-md rounded-3xl px-6 py-16 text-center border-2 border-[#D4AF37] bg-white/70">
          <div className="mx-auto h-14 w-14 animate-spin rounded-full border-4 border-[#FFD700] border-t-[#8B6F1E]" />
          <p className="mt-4 text-sm font-bold text-[#1A1A1A]">⏳ Loading your storefront...</p>
        </div>
      </main>
    );
  }

  if (error || !shop) {
    return (
      <main className="min-h-screen px-4 py-10">
        <div className="glass-card mx-auto max-w-md rounded-3xl px-6 py-16 text-center border-2 border-[#D4AF37] bg-white/70">
          <p className="text-4xl">🔍</p>
          <h1 className="font-heading mt-3 text-3xl font-black text-[#1A1A1A]">Shop Not Found</h1>
          <p className="mt-2 text-base font-bold text-[#333333]">The link may be incorrect or not published yet.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-4 py-8">
      {/* Removed footer branding - focus on shop */}
      <WebsitePreview
        shop={shop}
        onShopChange={() => {}}
        editable={false}
        initialPageSlug={pageSlug}
        publicBasePath={`/shop/${slug}`}
      />
    </main>
  );
}
