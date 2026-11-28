import EditableField from './EditableField';

const LABELS = {
  en: {
    ownerPrefix: 'by',
    products: 'Products',
    hours: 'Hours',
    location: 'Location',
    contact: 'Contact'
  },
  hi: {
    ownerPrefix: 'द्वारा',
    products: 'सामान',
    hours: 'समय',
    location: 'पता',
    contact: 'संपर्क'
  },
  mr: {
    ownerPrefix: 'कडून',
    products: 'वस्तू',
    hours: 'वेळ',
    location: 'पत्ता',
    contact: 'संपर्क'
  }
};

export default function StorefrontPreview({ shop, onShopChange, editable = true }) {
  const labels = LABELS[shop.language] || LABELS.en;

  function updateField(field, value) {
    onShopChange({ ...shop, [field]: value });
  }

  return (
    <section className="glass-card mx-auto w-full max-w-md overflow-hidden rounded-3xl border border-white/80">
      <div className="bg-gradient-to-br from-[#d4af37] to-[#e5e4e2] px-6 py-7 text-[#333333]">
        {editable ? (
          <EditableField
            label="Shop name"
            value={shop.shop_name}
            onChange={(value) => updateField('shop_name', value)}
            placeholder="Your shop name"
            className="border-white/30 bg-[#e5e4e2]/80"
          />
        ) : (
          <h1 className="text-2xl font-extrabold leading-tight">{shop.shop_name || 'My Store'}</h1>
        )}

        {shop.owner_name ? (
          <p className="mt-2 text-sm font-semibold text-[#333333]/85">
            {labels.ownerPrefix} {shop.owner_name}
          </p>
        ) : null}
      </div>

      <div className="space-y-4 bg-[#e5e4e2]/80 px-5 py-5">
        <div>
          <h2 className="mb-2 text-xs font-extrabold uppercase tracking-[0.22em] text-[#333333]">
            {labels.products}
          </h2>
          {editable ? (
            <EditableField
              label="Products"
              value={shop.products}
              onChange={(value) => updateField('products', value)}
              placeholder="Rice, Dal, Sugar, Oil"
            />
          ) : (
            <div className="flex flex-wrap gap-2">
              {(shop.products || []).map((product, index) => (
                <span
                  key={`${product}-${index}`}
                  className="rounded-full bg-[#e5e4e2]/80 px-3 py-1 text-xs font-bold text-[#333333]"
                >
                  {product}
                </span>
              ))}
              {(!shop.products || shop.products.length === 0) && (
                <p className="text-sm text-[#8f9899]">No products added yet</p>
              )}
            </div>
          )}
        </div>

        <div className="grid grid-cols-[24px_1fr] gap-3">
          <span className="text-xl">🕐</span>
          {editable ? (
            <EditableField
              label={labels.hours}
              value={shop.hours}
              onChange={(value) => updateField('hours', value)}
              placeholder="8am - 10pm"
            />
          ) : (
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#879293]">{labels.hours}</p>
              <p className="text-sm text-[#333333]">{shop.hours || 'Not provided'}</p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-[24px_1fr] gap-3">
          <span className="text-xl">📍</span>
          {editable ? (
            <EditableField
              label={labels.location}
              value={shop.location}
              onChange={(value) => updateField('location', value)}
              placeholder="Area, City"
            />
          ) : (
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#879293]">{labels.location}</p>
              <p className="text-sm text-[#333333]">{shop.location || 'Not provided'}</p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-[24px_1fr] gap-3">
          <span className="text-xl">📞</span>
          {editable ? (
            <EditableField
              label={labels.contact}
              value={shop.contact}
              onChange={(value) => updateField('contact', value)}
              placeholder="9876543210"
              type="tel"
            />
          ) : (
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#879293]">{labels.contact}</p>
              {shop.contact ? (
                <a href={`tel:${shop.contact}`} className="text-sm font-bold text-[#333333] hover:underline">
                  {shop.contact}
                </a>
              ) : (
                <p className="text-sm text-[#333333]">Not provided</p>
              )}
            </div>
          )}
        </div>

        {!editable && shop.contact ? (
          <a
            href={`https://wa.me/91${shop.contact}`}
            target="_blank"
            rel="noreferrer"
            className="mt-3 block rounded-2xl bg-[#b8860b] px-4 py-3 text-center text-sm font-extrabold text-[#eef8db] transition-colors hover:bg-[#185a33]"
          >
            Chat on WhatsApp
          </a>
        ) : null}
      </div>

      <footer className="bg-[#e5e4e2]/80 px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-[#9c8452]">
        {shop.shop_name || 'Your Business'}
      </footer>
    </section>
  );
}
