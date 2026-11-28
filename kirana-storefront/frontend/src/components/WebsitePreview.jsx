import { useEffect, useMemo, useState } from 'react';
import EditableField from './EditableField';
import { getThemeById } from '../constants/themes';

function inferBusinessType(shop) {
  const explicitType = String(shop?.business_type || '').toLowerCase().trim();
  if (['clinic', 'pharmacy', 'grocery', 'boutique', 'beauty', 'restaurant', 'cloud-kitchen'].includes(explicitType)) {
    return explicitType;
  }

  const text = `${shop?.shop_name || ''} ${(shop?.products || []).join(' ')} ${shop?.raw_transcript || ''}`.toLowerCase();
  if (/(pharmacy|medicine|chemist|pharmaceutical|drug|medical store|medical shop|फार्मेसी|फार्मसी|दवाई|दवा|औषध|केमिस्ट|मेडिकल स्टोर)/i.test(text)) {
    return 'pharmacy';
  }
  if (/(clinic|clinc|clinik|health clinic|medical clinic|doctor|dental|dentist|physician|consultation|patient care|healthcare|health centre|health center|क्लिनिक|दवाखाना|आरोग्य केंद्र|डॉक्टर|अस्पताल|रुग्णालय|मरीज|रुग्ण|परामर्श)/i.test(text)) {
    return 'clinic';
  }
  if (/(boutique|fashion|clothing|apparel|designer|tailor|garment|ethnic wear)/i.test(text)) {
    return 'boutique';
  }
  if (/(beauty parlou?r|beauty salon|salon|spa|hair|makeup|facial|skincare|grooming|bridal|ब्यूटी पार्लर|सैलून)/i.test(text)) {
    return 'beauty';
  }
  if (/(cloud kitchen|delivery kitchen|restaurant|cafe|dining|food delivery|swiggy|zomato|menu|रेस्टोरेंट|कैफे|ढाबा|खाना)/i.test(text)) {
    return text.includes('cloud kitchen') || text.includes('delivery kitchen') ? 'cloud-kitchen' : 'restaurant';
  }
  if (/(grocery|ration|provision|supermarket|convenience store|किराना|राशन)/i.test(text)) {
    return 'grocery';
  }

  if (explicitType === 'general') {
    return 'general';
  }

  return 'general';
}

function getBusinessProfile(type) {
  if (type === 'clinic') {
    return {
      label: 'Clinic',
      tag: 'health consultations and patient care',
      inventoryTitle: 'Clinical Services'
    };
  }

  if (type === 'pharmacy') {
    return {
      label: 'Pharmacy',
      tag: 'medicines and healthcare essentials',
      inventoryTitle: 'Healthcare Categories'
    };
  }

  if (type === 'grocery') {
    return {
      label: 'Neighborhood Grocery',
      tag: 'daily grocery essentials',
      inventoryTitle: 'Popular Grocery Categories'
    };
  }

  if (type === 'boutique') {
    return {
      label: 'Boutique',
      tag: 'fashion and apparel styles',
      inventoryTitle: 'Featured Collections'
    };
  }

  if (type === 'beauty') {
    return {
      label: 'Beauty Parlour',
      tag: 'beauty and grooming services',
      inventoryTitle: 'Popular Beauty Services'
    };
  }

  if (type === 'restaurant' || type === 'cloud-kitchen') {
    return {
      label: type === 'cloud-kitchen' ? 'Cloud Kitchen' : 'Restaurant',
      tag: type === 'cloud-kitchen' ? 'delivery-first kitchen services' : 'dining and food services',
      inventoryTitle: 'Menu Categories'
    };
  }

  return {
    label: 'Local Store',
    tag: 'everyday products and services',
    inventoryTitle: 'Popular Categories'
  };
}

function fallbackSitePages(shop) {
  const businessType = inferBusinessType(shop);
  const profile = getBusinessProfile(businessType);
  const safeName = shop.shop_name || `My ${profile.label}`;
  const productLine = Array.isArray(shop.products) && shop.products.length
    ? shop.products.slice(0, 6)
    : (businessType === 'clinic'
      ? ['General Consultation', 'Health Checkup', 'Follow-up Visit', 'Dental Care', 'Lab Guidance']
    : (businessType === 'pharmacy'
      ? ['Tablets', 'Syrups', 'First Aid', 'Wellness', 'Supplements']
      : businessType === 'beauty'
        ? ['Haircut', 'Facial', 'Bridal Makeup', 'Hair Spa', 'Skincare']
      : businessType === 'restaurant' || businessType === 'cloud-kitchen'
        ? ['Starters', 'Main Course', 'Combos', 'Beverages', 'Desserts']
      : businessType === 'boutique'
        ? ['Sarees', 'Kurtis', 'Dresses', 'Blouses', 'Accessories']
      : ['Rice', 'Dal', 'Oil', 'Snacks']));
  const area = shop.location || 'your neighborhood';
  const call = shop.contact || 'our store number';

  return [
    {
      slug: 'home',
      title: 'Home',
      sections: [
        {
          type: 'hero',
          badge: businessType === 'clinic'
            ? 'Trusted Clinic'
            : businessType === 'pharmacy'
              ? 'Trusted Pharmacy'
              : businessType === 'beauty'
                ? 'Trusted Beauty Studio'
                : businessType === 'restaurant' || businessType === 'cloud-kitchen'
                  ? 'Trusted Food Partner'
                  : businessType === 'boutique'
                    ? 'Trusted Boutique'
                    : 'Trusted Local Store',
          title: `Welcome to ${safeName}`,
          content: `Your trusted neighborhood ${profile.label.toLowerCase()} for ${profile.tag}.`,
          bullets: ['Fresh stock', 'Local delivery support', 'Friendly service'],
          cta_text: 'Call the Shop',
          cta_link: shop.contact ? `tel:${shop.contact}` : '',
          image_url: businessType === 'pharmacy'
            ? 'https://source.unsplash.com/1200x700/?pharmacy,storefront'
            : businessType === 'beauty'
              ? 'https://source.unsplash.com/1200x700/?beauty,salon,storefront'
            : businessType === 'boutique'
              ? 'https://source.unsplash.com/1200x700/?boutique,fashion,storefront'
            : 'https://source.unsplash.com/1200x700/?grocery,storefront'
        },
        {
          type: 'offer-strip',
          title: 'Today\'s Offers',
          offer_text: `Special rates on ${productLine.slice(0, 3).join(', ')}`,
          cta_text: 'Get Offer on WhatsApp',
          cta_link: shop.contact ? `https://wa.me/91${shop.contact}` : '',
          image_url: businessType === 'pharmacy'
            ? 'https://source.unsplash.com/1200x700/?pharmacy,discount'
            : businessType === 'beauty'
              ? 'https://source.unsplash.com/1200x700/?beauty,salon,offer'
            : businessType === 'boutique'
              ? 'https://source.unsplash.com/1200x700/?fashion,sale,store'
            : 'https://source.unsplash.com/1200x700/?grocery,discount'
        }
      ]
    },
    {
      slug: 'catalog',
      title: 'Catalog',
      sections: [
        {
          type: 'gallery',
          title: profile.inventoryTitle,
          content: `Explore commonly requested ${profile.tag}.`,
          bullets: productLine,
          items: productLine,
          cards: [
            businessType === 'pharmacy'
              ? { title: 'Prescription Care', text: 'Regular medicines and chronic care support' }
              : businessType === 'beauty'
                ? { title: 'Hair Styling', text: 'Trendy cuts, styling, and hair-care services' }
              : businessType === 'boutique'
                ? { title: 'Everyday Fashion', text: 'Daily-wear looks with comfort and style' }
              : { title: 'Daily Essentials', text: 'Staples, grains, and pulses' },
            businessType === 'pharmacy'
              ? { title: 'OTC & Wellness', text: 'Common over-the-counter and wellness products' }
              : businessType === 'beauty'
                ? { title: 'Skin Care', text: 'Facials and glow treatments for all skin types' }
              : businessType === 'boutique'
                ? { title: 'Occasion Wear', text: 'Festive and party-ready curated collections' }
              : { title: 'Packaged Foods', text: 'Snacks and ready items' },
            businessType === 'pharmacy'
              ? { title: 'First Aid', text: 'Basic first aid and personal care needs' }
              : businessType === 'beauty'
                ? { title: 'Bridal Packages', text: 'Complete bridal and occasion makeup packages' }
              : businessType === 'boutique'
                ? { title: 'Accessories', text: 'Style add-ons to complete your outfit' }
              : { title: 'Household Needs', text: 'Cleaning and utility products' }
          ],
          image_url: businessType === 'pharmacy'
            ? 'https://source.unsplash.com/1200x700/?pharmacy,products'
            : businessType === 'beauty'
              ? 'https://source.unsplash.com/1200x700/?beauty,salon,services'
            : businessType === 'boutique'
              ? 'https://source.unsplash.com/1200x700/?boutique,clothing,collection'
            : 'https://source.unsplash.com/1200x700/?grocery,products'
        }
      ]
    },
    {
      slug: 'offers',
      title: 'Offers',
      sections: [
        {
          type: 'info-cards',
          title: 'Best Value Bundles',
          cards: [
            businessType === 'pharmacy'
              ? { title: 'Family Wellness', text: 'Daily vitamins and basic healthcare essentials' }
              : businessType === 'beauty'
                ? { title: 'Bridal Combo', text: 'Makeup, hairstyling, and pre-bridal care package' }
              : businessType === 'boutique'
                ? { title: 'Festive Edit', text: 'Seasonal and occasion-ready picks' }
              : { title: 'Monthly Basket', text: 'Smart combo for household staples' },
            businessType === 'pharmacy'
              ? { title: 'Senior Care', text: 'Support products for long-term health routines' }
              : businessType === 'beauty'
                ? { title: 'Glow Routine', text: 'Monthly skincare and treatment savings' }
              : businessType === 'boutique'
                ? { title: 'Style Bundles', text: 'Curated combinations for complete looks' }
              : { title: 'Family Pack', text: 'Bulk savings for frequent buyers' },
            businessType === 'pharmacy'
              ? { title: 'Quick Relief', text: 'Everyday quick-relief and first aid options' }
              : businessType === 'beauty'
                ? { title: 'Express Services', text: 'Quick cleanup, threading, and grooming options' }
              : businessType === 'boutique'
                ? { title: 'Custom Fit', text: 'Size and styling guidance before purchase' }
              : { title: 'Quick Refill', text: 'Fast restock essentials' }
          ],
          image_url: businessType === 'pharmacy'
            ? 'https://source.unsplash.com/1200x700/?pharmacy,offer'
            : businessType === 'beauty'
              ? 'https://source.unsplash.com/1200x700/?beauty,salon,discount'
            : businessType === 'boutique'
              ? 'https://source.unsplash.com/1200x700/?boutique,fashion,sale'
            : 'https://source.unsplash.com/1200x700/?supermarket,offer'
        },
        {
          type: 'cta',
          title: businessType === 'pharmacy'
            ? 'Need Medicine Availability Check?'
            : businessType === 'beauty'
              ? 'Need Service Slot Availability?'
            : businessType === 'boutique'
              ? 'Need Style Availability Check?'
              : 'Share Your Shopping List',
          content: businessType === 'pharmacy'
            ? 'Share medicine names and we will confirm stock quickly.'
            : businessType === 'beauty'
              ? 'Share service type and preferred timing. We will confirm your booking quickly.'
            : businessType === 'boutique'
              ? 'Share your preferred style, size, and color. We will confirm availability quickly.'
            : 'Send your list and get stock confirmation quickly.',
          cta_text: businessType === 'pharmacy'
            ? 'Check Availability'
            : businessType === 'beauty'
              ? 'Book Appointment'
            : businessType === 'boutique'
              ? 'Check Collection'
              : 'Send List',
          cta_link: shop.contact ? `https://wa.me/91${shop.contact}` : '',
          image_url: businessType === 'pharmacy'
            ? 'https://source.unsplash.com/1200x700/?pharmacy,customer'
            : businessType === 'beauty'
              ? 'https://source.unsplash.com/1200x700/?beauty,salon,customer'
            : businessType === 'boutique'
              ? 'https://source.unsplash.com/1200x700/?fashion,stylist,customer'
            : 'https://source.unsplash.com/1200x700/?shopping,list'
        }
      ]
    },
    {
      slug: 'about',
      title: 'About',
      sections: [
        {
          type: 'highlights',
          title: 'Who We Are',
          content: 'We are a local business focused on quality essentials and dependable service.',
          bullets: ['Community-first', 'Daily essentials', 'Quick response'],
          image_url: 'https://source.unsplash.com/1200x700/?small,business,shop'
        },
        {
          type: 'testimonials',
          title: 'What Customers Say',
          testimonials: [
            { quote: 'Very reliable and quick service every week.', name: 'Local Customer' },
            { quote: 'Good quality products and polite staff.', name: 'Nearby Resident' }
          ],
          image_url: 'https://source.unsplash.com/1200x700/?happy,customer'
        },
        {
          type: 'faq',
          title: 'FAQs',
          faqs: [
            { question: 'Do you take phone orders?', answer: 'Yes, call us and we will confirm availability.' },
            { question: 'Do you offer local delivery?', answer: 'We support nearby delivery based on order size.' }
          ],
          image_url: 'https://source.unsplash.com/1200x700/?store,help,desk'
        }
      ]
    },
    {
      slug: 'contact',
      title: 'Contact',
      sections: [
        {
          type: 'contact-card',
          title: 'Reach Out',
          content: `Call us on ${call} or visit ${area}.`,
          bullets: [shop.hours ? `Open: ${shop.hours}` : 'Open daily'],
          cta_text: 'Call Now',
          cta_link: shop.contact ? `tel:${shop.contact}` : '',
          image_url: 'https://source.unsplash.com/1200x700/?city,street,market'
        }
      ]
    },
    {
      slug: 'account',
      title: 'Account',
      sections: [
        {
          type: 'auth-panel',
          title: businessType === 'clinic'
            ? 'Patient Account'
            : businessType === 'beauty'
              ? 'Client Account'
              : businessType === 'restaurant' || businessType === 'cloud-kitchen'
                ? 'Customer Account'
                : 'Customer Account',
          content: businessType === 'clinic'
            ? 'Sign in to view appointments, follow-up notes, and consultation history.'
            : businessType === 'beauty'
              ? 'Sign in to manage bookings, service history, and preferred stylists.'
              : businessType === 'restaurant' || businessType === 'cloud-kitchen'
                ? 'Sign in to track orders, save preferences, and reorder quickly.'
                : 'Sign in to your account to track orders, save preferences, and manage bookings.'
        }
      ]
    },
    {
      slug: businessType === 'clinic' || businessType === 'beauty'
        ? 'appointments'
        : businessType === 'restaurant' || businessType === 'cloud-kitchen'
          ? 'orders'
          : 'bookings',
      title: businessType === 'clinic' || businessType === 'beauty'
        ? 'Appointments'
        : businessType === 'restaurant' || businessType === 'cloud-kitchen'
          ? 'Orders'
          : 'Bookings',
      sections: [
        ...(businessType === 'clinic' || businessType === 'beauty'
          ? [
              {
                type: 'appointment-form',
                title: businessType === 'clinic' ? 'Book a Consultation' : 'Book a Service Slot',
                content: businessType === 'clinic'
                  ? 'Choose doctor, preferred date, and slot. We will confirm quickly.'
                  : 'Choose service, preferred date, and slot. We will confirm quickly.',
                form_fields: ['Full name', 'Phone number', 'Preferred date', 'Preferred time', businessType === 'clinic' ? 'Doctor / Department' : 'Service type'],
                cta_text: businessType === 'clinic' ? 'Request Consultation' : 'Request Appointment'
              }
            ]
          : [
              {
                type: 'order-tracker',
                title: 'Track Your Orders',
                content: 'Enter your order ID to see real-time delivery and order status.'
              }
            ])
      ]
    },
    {
      slug: 'reviews',
      title: 'Reviews',
      sections: [
        {
          type: 'review-wall',
          title: 'Customer Reviews',
          content: 'Share your experience and see what other customers say about us.'
        }
      ]
    }
  ];
}

export default function WebsitePreview({
  shop,
  onShopChange,
  editable = true,
  initialPageSlug,
  publicBasePath = ''
}) {
  const theme = getThemeById(shop.theme);
  const themeStyle = theme.style || {};
  const layoutMode = String(themeStyle.layout || 'classic');
  const navStyle = String(themeStyle.navStyle || 'pill');
  const navAlign = String(themeStyle.navAlign || 'left');
  const heroPanel = String(themeStyle.heroPanel || 'none');
  const actionMode = String(themeStyle.actionMode || 'none');
  const featureChipStyle = String(themeStyle.featureChipStyle || 'glass');
  const sectionFrame = String(themeStyle.sectionFrame || 'flat');
  const headingTextStyle = { fontFamily: themeStyle.headingFont || "'Sora', sans-serif" };
  const bodyTextStyle = { fontFamily: themeStyle.bodyFont || "'Manrope', sans-serif" };
  const frameRadius = Number.isFinite(themeStyle.frameRadius) ? themeStyle.frameRadius : 30;
  const cardRadius = Number.isFinite(themeStyle.cardRadius) ? themeStyle.cardRadius : 18;
  const sectionShadow = themeStyle.sectionShadow || 'none';

  const mainGridClass = layoutMode === 'spotlight' || layoutMode === 'stacked'
    ? 'grid gap-0 lg:grid-cols-1'
    : layoutMode === 'brutal'
      ? 'grid gap-0 lg:grid-cols-[1fr_1fr]'
      : layoutMode === 'editorial'
        ? 'grid gap-0 lg:grid-cols-[1.45fr_0.55fr]'
        : layoutMode === 'showcase'
          ? 'grid gap-0 lg:grid-cols-[1.55fr_0.45fr]'
          : layoutMode === 'timeline'
            ? 'grid gap-0 lg:grid-cols-[1.1fr_0.9fr]'
        : layoutMode === 'organic'
          ? 'grid gap-0 lg:grid-cols-[1.2fr_0.8fr]'
          : 'grid gap-0 lg:grid-cols-[1.3fr_0.7fr]';

  const sectionStackClass = layoutMode === 'spotlight'
    ? 'grid gap-5 p-4 sm:grid-cols-2 sm:p-6'
    : layoutMode === 'timeline'
      ? 'space-y-4 p-4 sm:p-6'
    : 'space-y-5 p-4 sm:p-6';

  const asideClass = layoutMode === 'spotlight' || layoutMode === 'stacked'
    ? 'space-y-4 border-t p-4 sm:p-6'
    : 'space-y-4 border-l p-4 sm:p-6';

  const navWrapClass = navAlign === 'center'
    ? 'flex flex-wrap items-center justify-center gap-2'
    : navAlign === 'spread'
      ? 'flex flex-wrap items-center justify-between gap-2'
      : 'flex flex-wrap items-center gap-2';

  const pages = useMemo(() => {
    if (Array.isArray(shop.site_pages) && shop.site_pages.length > 0) {
      return shop.site_pages;
    }
    return fallbackSitePages(shop);
  }, [shop]);

  const [activePageSlug, setActivePageSlug] = useState(initialPageSlug || pages[0]?.slug || 'home');

  useEffect(() => {
    if (initialPageSlug) {
      setActivePageSlug(initialPageSlug);
      return;
    }

    if (!pages.some((item) => item.slug === activePageSlug) && pages[0]?.slug) {
      setActivePageSlug(pages[0].slug);
    }
  }, [initialPageSlug, pages, activePageSlug]);

  const activePage = pages.find((item) => item.slug === activePageSlug) || pages[0];
  const features = Array.isArray(shop.site_features) ? shop.site_features : [];
  const sectionList = Array.isArray(activePage?.sections) ? activePage.sections : [];
  const interactionKey = useMemo(() => {
    const base = String(shop.slug || shop.shop_name || 'store')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    return `${String(base || 'store').toLowerCase()}`;
  }, [shop.slug, shop.shop_name]);

  const [reviews, setReviews] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [appointmentForm, setAppointmentForm] = useState({ name: '', phone: '', slot: '' });
  const [appointmentAck, setAppointmentAck] = useState('');
  const [reviewForm, setReviewForm] = useState({ name: '', text: '' });
  const [authDraft, setAuthDraft] = useState({ email: '', password: '' });
  const [loggedIn, setLoggedIn] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [orderStatus, setOrderStatus] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      const raw = window.localStorage.getItem(interactionKey);
      if (!raw) {
        setReviews([]);
        setAppointments([]);
        setLoggedIn(false);
        return;
      }

      const parsed = JSON.parse(raw);
      setReviews(Array.isArray(parsed?.reviews) ? parsed.reviews : []);
      setAppointments(Array.isArray(parsed?.appointments) ? parsed.appointments : []);
      setLoggedIn(Boolean(parsed?.loggedIn));
    } catch {
      setReviews([]);
      setAppointments([]);
      setLoggedIn(false);
    }
  }, [interactionKey]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const payload = {
      reviews,
      appointments,
      loggedIn
    };

    window.localStorage.setItem(interactionKey, JSON.stringify(payload));
  }, [interactionKey, reviews, appointments, loggedIn]);

  function updateField(field, value) {
    onShopChange({ ...shop, [field]: value });
  }

  function deriveMapEmbedUrl(section) {
    const mapUrl = String(section?.map_url || section?.cta_link || '').trim();
    if (mapUrl.includes('google.com/maps')) {
      return mapUrl.includes('output=embed')
        ? mapUrl
        : `${mapUrl}${mapUrl.includes('?') ? '&' : '?'}output=embed`;
    }

    if (shop.location) {
      return `https://www.google.com/maps?q=${encodeURIComponent(shop.location)}&output=embed`;
    }

    return '';
  }

  function navItemClass(active) {
    if (navStyle === 'underline') {
      return 'border-b-2 px-2.5 py-2 text-sm font-bold transition-all';
    }

    if (navStyle === 'segment') {
      return 'rounded-lg border px-3 py-1.5 text-xs font-extrabold uppercase tracking-[0.08em] transition-all sm:text-sm';
    }

    if (navStyle === 'rail') {
      return 'border-l-4 px-3 py-1.5 text-sm font-extrabold uppercase tracking-[0.08em] transition-all';
    }

    if (navStyle === 'block') {
      return 'rounded-md border-2 px-3 py-1.5 text-sm font-extrabold uppercase tracking-[0.08em] transition-all';
    }

    if (navStyle === 'leaf') {
      return 'rounded-[999px_999px_999px_12px] px-3.5 py-1.5 text-sm font-bold transition-all';
    }

    if (navStyle === 'capsule') {
      return 'rounded-full px-4 py-1.5 text-sm font-extrabold shadow-[0_8px_20px_rgba(0,0,0,0.14)] transition-all';
    }

    return 'rounded-full px-3 py-1.5 text-sm font-bold transition-all';
  }

  function navItemStyle(active) {
    if (navStyle === 'underline') {
      return {
        ...bodyTextStyle,
        borderBottomColor: active ? theme.palette.accent : 'transparent',
        color: active ? theme.palette.text : theme.palette.muted,
        backgroundColor: 'transparent'
      };
    }

    if (navStyle === 'segment') {
      return {
        ...bodyTextStyle,
        borderColor: theme.palette.border,
        backgroundColor: active ? theme.palette.accent : theme.palette.surface,
        color: active ? theme.palette.buttonText : theme.palette.text
      };
    }

    if (navStyle === 'rail') {
      return {
        ...bodyTextStyle,
        borderLeftColor: active ? theme.palette.accent : theme.palette.border,
        backgroundColor: active ? theme.palette.accentSoft : 'transparent',
        color: active ? theme.palette.text : theme.palette.muted
      };
    }

    if (navStyle === 'block') {
      return {
        ...bodyTextStyle,
        borderColor: theme.palette.border,
        backgroundColor: active ? theme.palette.accent : theme.palette.surface,
        color: active ? theme.palette.buttonText : theme.palette.text
      };
    }

    if (navStyle === 'glow') {
      return {
        ...bodyTextStyle,
        backgroundColor: active ? theme.palette.accent : theme.palette.accentSoft,
        color: active ? theme.palette.buttonText : theme.palette.text,
        boxShadow: active ? `0 0 18px ${theme.palette.accent}` : 'none'
      };
    }

    return {
      ...bodyTextStyle,
      backgroundColor: active ? theme.palette.accent : theme.palette.accentSoft,
      color: active ? theme.palette.buttonText : theme.palette.text
    };
  }

  function renderCtaButton(section) {
    if (!section?.cta_text || !section?.cta_link) {
      return null;
    }

    return (
      <a
        href={section.cta_link}
        target={String(section.cta_link).startsWith('http') ? '_blank' : undefined}
        rel={String(section.cta_link).startsWith('http') ? 'noreferrer' : undefined}
        className="mt-4 inline-block border px-4 py-2 text-xs font-extrabold"
        style={{
          ...bodyTextStyle,
          backgroundColor: theme.palette.accent,
          color: theme.palette.buttonText,
          borderColor: theme.palette.accent,
          borderRadius: Math.max(8, Math.min(cardRadius, 16))
        }}
      >
        {section.cta_text}
      </a>
    );
  }

  function renderPills(items) {
    if (!Array.isArray(items) || items.length === 0) {
      return null;
    }

    return (
      <div className="mt-3 flex flex-wrap gap-2">
        {items.map((item, bulletIndex) => (
          <span
            key={`${item}-${bulletIndex}`}
            className="rounded-full border px-3 py-1 text-xs font-bold"
            style={
              featureChipStyle === 'outline'
                ? {
                    backgroundColor: 'transparent',
                    borderColor: theme.palette.border,
                    color: theme.palette.text
                  }
                : featureChipStyle === 'solid'
                  ? {
                      backgroundColor: theme.palette.accent,
                      borderColor: theme.palette.accent,
                      color: theme.palette.buttonText
                    }
                  : featureChipStyle === 'soft'
                    ? {
                        backgroundColor: theme.palette.surface,
                        borderColor: theme.palette.border,
                        color: theme.palette.text
                      }
                    : {
                        backgroundColor: theme.palette.accentSoft,
                        borderColor: 'transparent',
                        color: theme.palette.text
                      }
            }
          >
            {item}
          </span>
        ))}
      </div>
    );
  }

  function renderSection(section, index) {
    const type = String(section?.type || 'highlights');
    const fallbackTitle = `Section ${index + 1}`;
    const title = section?.title || fallbackTitle;
    const content = section?.content || '';
    const bullets = Array.isArray(section?.bullets) ? section.bullets : [];
    const cards = Array.isArray(section?.cards) ? section.cards : [];
    const faqs = Array.isArray(section?.faqs) ? section.faqs : [];
    const testimonials = Array.isArray(section?.testimonials) ? section.testimonials : [];
    const items = Array.isArray(section?.items) ? section.items : [];
    const baseCardStyle = {
      borderColor: theme.palette.border,
      backgroundColor: theme.palette.surface,
      borderRadius: cardRadius,
      boxShadow: sectionShadow,
      transform: sectionFrame === 'angled' ? (index % 2 === 0 ? 'rotate(-0.35deg)' : 'rotate(0.35deg)') : 'none'
    };

    if (type === 'hero') {
      const splitLayout = (layoutMode === 'split' || layoutMode === 'editorial') && section.image_url;

      if (splitLayout) {
        return (
          <article
            key={`${title}-${index}`}
            className={`overflow-hidden border ${layoutMode === 'editorial' ? 'md:grid md:grid-cols-[0.95fr_1.05fr]' : 'md:grid md:grid-cols-2'}`}
            style={baseCardStyle}
          >
            {layoutMode === 'editorial' ? (
              <>
                <div className="p-5 sm:p-6">
                  {section?.badge ? (
                    <p className="mb-2 text-xs font-extrabold uppercase tracking-[0.22em]" style={{ ...bodyTextStyle, color: theme.palette.muted }}>
                      {section.badge}
                    </p>
                  ) : null}
                  <h3 className="text-3xl font-extrabold" style={{ ...headingTextStyle, color: theme.palette.text }}>{title}</h3>
                  {content ? (
                    <p className="mt-3 text-sm leading-relaxed" style={{ ...bodyTextStyle, color: theme.palette.muted }}>
                      {content}
                    </p>
                  ) : null}
                  {renderPills(bullets)}
                  {renderCtaButton(section)}
                </div>
                <img
                  src={section.image_url}
                  alt={title}
                  className="h-56 w-full object-cover md:h-full"
                  loading="lazy"
                />
              </>
            ) : (
              <>
                <img
                  src={section.image_url}
                  alt={title}
                  className="h-56 w-full object-cover md:h-full"
                  loading="lazy"
                />
                <div className="p-5 sm:p-6">
                  {section?.badge ? (
                    <p className="mb-2 text-xs font-extrabold uppercase tracking-[0.2em]" style={{ ...bodyTextStyle, color: theme.palette.muted }}>
                      {section.badge}
                    </p>
                  ) : null}
                  <h3 className="text-2xl font-extrabold" style={{ ...headingTextStyle, color: theme.palette.text }}>{title}</h3>
                  {content ? (
                    <p className="mt-3 text-sm leading-relaxed" style={{ ...bodyTextStyle, color: theme.palette.muted }}>
                      {content}
                    </p>
                  ) : null}
                  {renderPills(bullets)}
                  {renderCtaButton(section)}
                </div>
              </>
            )}
          </article>
        );
      }
    }

    if (type === 'offer-strip') {
      return (
        <article
          key={`${title}-${index}`}
          className="overflow-hidden border p-5"
          style={{
            borderColor: theme.palette.border,
            backgroundColor: theme.palette.accentSoft,
            borderRadius: cardRadius,
            boxShadow: sectionShadow
          }}
        >
          <p className="text-xs font-extrabold uppercase tracking-[0.2em]" style={{ ...bodyTextStyle, color: theme.palette.muted }}>Special Offer</p>
          <h3 className="mt-2 text-xl font-extrabold" style={{ ...headingTextStyle, color: theme.palette.text }}>{title}</h3>
          <p className="mt-2 text-sm font-semibold" style={{ ...bodyTextStyle, color: theme.palette.muted }}>
            {section?.offer_text || content || 'New offers available for this week.'}
          </p>
          {renderCtaButton(section)}
        </article>
      );
    }

    if (type === 'testimonials') {
      const list = testimonials.length > 0 ? testimonials : bullets.map((bullet) => ({ quote: bullet, name: '' }));
      return (
        <article
          key={`${title}-${index}`}
          className="overflow-hidden border p-4 sm:p-5"
          style={baseCardStyle}
        >
          <h3 className="text-xl font-extrabold" style={{ ...headingTextStyle, color: theme.palette.text }}>{title}</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {list.slice(0, 4).map((item, itemIndex) => (
              <div
                key={`${item.quote || itemIndex}-${itemIndex}`}
                className="border p-3"
                style={{
                  borderColor: theme.palette.border,
                  backgroundColor: theme.palette.pageBg,
                  borderRadius: Math.max(8, cardRadius - 4)
                }}
              >
                <p className="text-sm font-semibold leading-relaxed" style={{ ...bodyTextStyle, color: theme.palette.text }}>
                  "{item.quote}"
                </p>
                {item.name ? <p className="mt-2 text-xs font-bold" style={{ ...bodyTextStyle, color: theme.palette.muted }}>- {item.name}</p> : null}
              </div>
            ))}
          </div>
        </article>
      );
    }

    if (type === 'faq') {
      const list = faqs.length > 0
        ? faqs
        : bullets.map((bullet) => ({ question: bullet, answer: 'Contact us for more details.' }));

      return (
        <article
          key={`${title}-${index}`}
          className="overflow-hidden border p-4 sm:p-5"
          style={baseCardStyle}
        >
          <h3 className="text-xl font-extrabold" style={{ ...headingTextStyle, color: theme.palette.text }}>{title}</h3>
          <div className="mt-3 space-y-3">
            {list.slice(0, 6).map((item, faqIndex) => (
              <div
                key={`${item.question}-${faqIndex}`}
                className="border p-3"
                style={{ borderColor: theme.palette.border, borderRadius: Math.max(8, cardRadius - 4) }}
              >
                <p className="text-sm font-extrabold" style={{ ...headingTextStyle, color: theme.palette.text }}>{item.question}</p>
                <p className="mt-1 text-sm font-medium" style={{ ...bodyTextStyle, color: theme.palette.muted }}>{item.answer}</p>
              </div>
            ))}
          </div>
        </article>
      );
    }

    if (type === 'info-cards') {
      const list = cards.length > 0
        ? cards
        : (items.length ? items : bullets).map((item) => ({ title: item, text: '' }));

      return (
        <article
          key={`${title}-${index}`}
          className="overflow-hidden border p-4 sm:p-5"
          style={baseCardStyle}
        >
          <h3 className="text-xl font-extrabold" style={{ ...headingTextStyle, color: theme.palette.text }}>{title}</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {list.slice(0, 6).map((item, cardIndex) => (
              <div
                key={`${item.title || item.text || cardIndex}-${cardIndex}`}
                className="border p-3"
                style={{
                  borderColor: theme.palette.border,
                  backgroundColor: theme.palette.pageBg,
                  borderRadius: Math.max(8, cardRadius - 4)
                }}
              >
                {item.title ? <p className="text-sm font-extrabold" style={{ ...headingTextStyle, color: theme.palette.text }}>{item.title}</p> : null}
                {item.text ? <p className="mt-1 text-sm" style={{ ...bodyTextStyle, color: theme.palette.muted }}>{item.text}</p> : null}
              </div>
            ))}
          </div>
        </article>
      );
    }

    if (type === 'cta') {
      return (
        <article
          key={`${title}-${index}`}
          className="overflow-hidden border p-5"
          style={baseCardStyle}
        >
          <h3 className="text-2xl font-extrabold" style={{ ...headingTextStyle, color: theme.palette.text }}>{title}</h3>
          {content ? <p className="mt-2 text-sm font-semibold" style={{ ...bodyTextStyle, color: theme.palette.muted }}>{content}</p> : null}
          {renderPills(bullets)}
          {renderCtaButton(section)}
        </article>
      );
    }

    if (type === 'menu-grid') {
      const menuItems = (items.length ? items : bullets).slice(0, 12);
      return (
        <article key={`${title}-${index}`} className="overflow-hidden border p-4 sm:p-5" style={baseCardStyle}>
          <h3 className="text-xl font-extrabold" style={{ ...headingTextStyle, color: theme.palette.text }}>{title}</h3>
          {content ? <p className="mt-2 text-sm" style={{ ...bodyTextStyle, color: theme.palette.muted }}>{content}</p> : null}
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {menuItems.map((item, itemIndex) => (
              <div
                key={`${item}-${itemIndex}`}
                className="border px-3 py-2"
                style={{ borderColor: theme.palette.border, borderRadius: Math.max(8, cardRadius - 4), backgroundColor: theme.palette.pageBg }}
              >
                <p className="text-sm font-bold" style={{ ...headingTextStyle, color: theme.palette.text }}>{item}</p>
                <p className="mt-0.5 text-xs" style={{ ...bodyTextStyle, color: theme.palette.muted }}>Starting from ₹{129 + itemIndex * 20}</p>
              </div>
            ))}
          </div>
        </article>
      );
    }

    if (type === 'appointment-form') {
      return (
        <article key={`${title}-${index}`} className="overflow-hidden border p-4 sm:p-5" style={baseCardStyle}>
          <h3 className="text-xl font-extrabold" style={{ ...headingTextStyle, color: theme.palette.text }}>{title}</h3>
          {content ? <p className="mt-2 text-sm" style={{ ...bodyTextStyle, color: theme.palette.muted }}>{content}</p> : null}
          {!editable ? (
            <form
              className="mt-3 grid gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                if (!appointmentForm.name || !appointmentForm.phone || !appointmentForm.slot) {
                  setAppointmentAck('Please fill name, phone, and preferred slot.');
                  return;
                }
                setAppointments([
                  {
                    name: appointmentForm.name,
                    phone: appointmentForm.phone,
                    slot: appointmentForm.slot,
                    created_at: new Date().toISOString()
                  },
                  ...appointments
                ]);
                setAppointmentAck('Appointment request submitted. We will contact you shortly.');
                setAppointmentForm({ name: '', phone: '', slot: '' });
              }}
            >
              <input
                value={appointmentForm.name}
                onChange={(event) => setAppointmentForm({ ...appointmentForm, name: event.target.value })}
                placeholder="Full name"
                className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
                style={{ borderColor: theme.palette.border }}
              />
              <input
                value={appointmentForm.phone}
                onChange={(event) => setAppointmentForm({ ...appointmentForm, phone: event.target.value })}
                placeholder="Phone number"
                className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
                style={{ borderColor: theme.palette.border }}
              />
              <input
                value={appointmentForm.slot}
                onChange={(event) => setAppointmentForm({ ...appointmentForm, slot: event.target.value })}
                placeholder="Preferred date and time"
                className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
                style={{ borderColor: theme.palette.border }}
              />
              <button
                type="submit"
                className="mt-1 rounded-lg px-3 py-2 text-xs font-extrabold"
                style={{ backgroundColor: theme.palette.accent, color: theme.palette.buttonText }}
              >
                {section?.cta_text || 'Submit Request'}
              </button>
              {appointmentAck ? <p className="text-xs font-semibold" style={{ ...bodyTextStyle, color: theme.palette.muted }}>{appointmentAck}</p> : null}
            </form>
          ) : (
            <p className="mt-3 text-xs font-semibold" style={{ ...bodyTextStyle, color: theme.palette.muted }}>
              Public users will be able to submit appointment requests from this section.
            </p>
          )}
        </article>
      );
    }

    if (type === 'review-wall') {
      const reviewList = [...reviews.slice(0, 6), ...testimonials.map((item) => ({ name: item.name || 'Customer', text: item.quote }))].slice(0, 8);
      return (
        <article key={`${title}-${index}`} className="overflow-hidden border p-4 sm:p-5" style={baseCardStyle}>
          <h3 className="text-xl font-extrabold" style={{ ...headingTextStyle, color: theme.palette.text }}>{title}</h3>
          {content ? <p className="mt-2 text-sm" style={{ ...bodyTextStyle, color: theme.palette.muted }}>{content}</p> : null}

          {!editable ? (
            <form
              className="mt-3 grid gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                if (!reviewForm.name || !reviewForm.text) {
                  return;
                }
                setReviews([{ name: reviewForm.name, text: reviewForm.text, created_at: new Date().toISOString() }, ...reviews]);
                setReviewForm({ name: '', text: '' });
              }}
            >
              <input
                value={reviewForm.name}
                onChange={(event) => setReviewForm({ ...reviewForm, name: event.target.value })}
                placeholder="Your name"
                className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
                style={{ borderColor: theme.palette.border }}
              />
              <textarea
                value={reviewForm.text}
                onChange={(event) => setReviewForm({ ...reviewForm, text: event.target.value })}
                placeholder="Write your review"
                className="min-h-[88px] w-full rounded-lg border px-3 py-2 text-sm outline-none"
                style={{ borderColor: theme.palette.border }}
              />
              <button
                type="submit"
                className="rounded-lg px-3 py-2 text-xs font-extrabold"
                style={{ backgroundColor: theme.palette.accent, color: theme.palette.buttonText }}
              >
                {section?.cta_text || 'Share Review'}
              </button>
            </form>
          ) : null}

          <div className="mt-3 space-y-2">
            {reviewList.length === 0 ? (
              <p className="text-sm" style={{ ...bodyTextStyle, color: theme.palette.muted }}>No reviews yet. This wall will fill when visitors submit feedback.</p>
            ) : reviewList.map((item, reviewIndex) => (
              <div
                key={`${item.name}-${reviewIndex}`}
                className="border p-3"
                style={{ borderColor: theme.palette.border, borderRadius: Math.max(8, cardRadius - 4), backgroundColor: theme.palette.pageBg }}
              >
                <p className="text-sm font-semibold" style={{ ...bodyTextStyle, color: theme.palette.text }}>{item.text}</p>
                <p className="mt-1 text-xs font-bold" style={{ ...bodyTextStyle, color: theme.palette.muted }}>- {item.name || 'Customer'}</p>
              </div>
            ))}
          </div>
        </article>
      );
    }

    if (type === 'auth-panel') {
      return (
        <article key={`${title}-${index}`} className="overflow-hidden border p-4 sm:p-5" style={baseCardStyle}>
          <h3 className="text-xl font-extrabold" style={{ ...headingTextStyle, color: theme.palette.text }}>{title}</h3>
          {content ? <p className="mt-2 text-sm" style={{ ...bodyTextStyle, color: theme.palette.muted }}>{content}</p> : null}
          {!editable ? (
            <div className="mt-3 space-y-2">
              {loggedIn ? (
                <>
                  <p className="text-sm font-semibold" style={{ ...bodyTextStyle, color: theme.palette.text }}>Signed in as {authDraft.email || 'customer@example.com'}</p>
                  <button
                    type="button"
                    className="rounded-lg border px-3 py-2 text-xs font-extrabold"
                    style={{ borderColor: theme.palette.border, color: theme.palette.text }}
                    onClick={() => setLoggedIn(false)}
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <input
                    value={authDraft.email}
                    onChange={(event) => setAuthDraft({ ...authDraft, email: event.target.value })}
                    placeholder="Email"
                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
                    style={{ borderColor: theme.palette.border }}
                  />
                  <input
                    type="password"
                    value={authDraft.password}
                    onChange={(event) => setAuthDraft({ ...authDraft, password: event.target.value })}
                    placeholder="Password"
                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
                    style={{ borderColor: theme.palette.border }}
                  />
                  <button
                    type="button"
                    className="rounded-lg px-3 py-2 text-xs font-extrabold"
                    style={{ backgroundColor: theme.palette.accent, color: theme.palette.buttonText }}
                    onClick={() => setLoggedIn(Boolean(authDraft.email && authDraft.password))}
                  >
                    {section?.cta_text || 'Sign In'}
                  </button>
                </>
              )}
            </div>
          ) : (
            <p className="mt-3 text-xs font-semibold" style={{ ...bodyTextStyle, color: theme.palette.muted }}>Customer login panel will appear on published storefront.</p>
          )}
        </article>
      );
    }

    if (type === 'admin-panel') {
      const actions = Array.isArray(section?.action_items) && section.action_items.length
        ? section.action_items
        : ['Manage bookings', 'Review requests', 'Update daily availability'];

      return (
        <article key={`${title}-${index}`} className="overflow-hidden border p-4 sm:p-5" style={baseCardStyle}>
          <h3 className="text-xl font-extrabold" style={{ ...headingTextStyle, color: theme.palette.text }}>{title}</h3>
          {content ? <p className="mt-2 text-sm" style={{ ...bodyTextStyle, color: theme.palette.muted }}>{content}</p> : null}
          <div className="mt-3 space-y-2">
            {actions.map((item, actionIndex) => (
              <div
                key={`${item}-${actionIndex}`}
                className="border px-3 py-2 text-sm font-semibold"
                style={{ borderColor: theme.palette.border, borderRadius: Math.max(8, cardRadius - 4), backgroundColor: theme.palette.pageBg, ...bodyTextStyle, color: theme.palette.text }}
              >
                {item}
              </div>
            ))}
          </div>
        </article>
      );
    }

    if (type === 'order-tracker') {
      const steps = Array.isArray(section?.status_steps) && section.status_steps.length
        ? section.status_steps
        : ['Order received', 'Preparing', 'Out for delivery', 'Delivered'];

      return (
        <article key={`${title}-${index}`} className="overflow-hidden border p-4 sm:p-5" style={baseCardStyle}>
          <h3 className="text-xl font-extrabold" style={{ ...headingTextStyle, color: theme.palette.text }}>{title}</h3>
          {content ? <p className="mt-2 text-sm" style={{ ...bodyTextStyle, color: theme.palette.muted }}>{content}</p> : null}
          {!editable ? (
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <input
                value={orderId}
                onChange={(event) => setOrderId(event.target.value)}
                placeholder="Enter order ID"
                className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
                style={{ borderColor: theme.palette.border }}
              />
              <button
                type="button"
                className="rounded-lg px-3 py-2 text-xs font-extrabold"
                style={{ backgroundColor: theme.palette.accent, color: theme.palette.buttonText }}
                onClick={() => setOrderStatus(orderId ? steps[Math.abs(orderId.length) % steps.length] : '')}
              >
                {section?.cta_text || 'Track'}
              </button>
            </div>
          ) : null}

          {orderStatus ? (
            <p className="mt-3 text-sm font-bold" style={{ ...bodyTextStyle, color: theme.palette.text }}>Current status: {orderStatus}</p>
          ) : null}

          <div className="mt-3 flex flex-wrap gap-2">
            {steps.map((stepItem, stepIndex) => (
              <span
                key={`${stepItem}-${stepIndex}`}
                className="rounded-full border px-3 py-1 text-xs font-bold"
                style={{ borderColor: theme.palette.border, backgroundColor: theme.palette.accentSoft, color: theme.palette.text }}
              >
                {stepItem}
              </span>
            ))}
          </div>
        </article>
      );
    }

    if (type === 'map-embed') {
      const embedUrl = deriveMapEmbedUrl(section);
      const openUrl = String(section?.map_url || section?.cta_link || '').trim() || (shop.location ? `https://www.google.com/maps?q=${encodeURIComponent(shop.location)}` : '');

      return (
        <article key={`${title}-${index}`} className="overflow-hidden border p-4 sm:p-5" style={baseCardStyle}>
          <h3 className="text-xl font-extrabold" style={{ ...headingTextStyle, color: theme.palette.text }}>{title}</h3>
          {content ? <p className="mt-2 text-sm" style={{ ...bodyTextStyle, color: theme.palette.muted }}>{content}</p> : null}

          {embedUrl ? (
            <iframe
              title={`${title}-map`}
              src={embedUrl}
              loading="lazy"
              className="mt-3 h-56 w-full rounded-xl border"
              style={{ borderColor: theme.palette.border }}
            />
          ) : (
            <p className="mt-3 text-sm" style={{ ...bodyTextStyle, color: theme.palette.muted }}>Map preview will appear when location is added.</p>
          )}

          {openUrl ? (
            <a
              href={openUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-block rounded-lg px-3 py-2 text-xs font-extrabold"
              style={{ backgroundColor: theme.palette.accent, color: theme.palette.buttonText }}
            >
              Open in Google Maps
            </a>
          ) : null}
        </article>
      );
    }

    if (type === 'upload-gallery') {
      const galleryImages = Array.isArray(section?.gallery_images) ? section.gallery_images.filter(Boolean) : [];
      return (
        <article key={`${title}-${index}`} className="overflow-hidden border p-4 sm:p-5" style={baseCardStyle}>
          <h3 className="text-xl font-extrabold" style={{ ...headingTextStyle, color: theme.palette.text }}>{title}</h3>
          {content ? <p className="mt-2 text-sm" style={{ ...bodyTextStyle, color: theme.palette.muted }}>{content}</p> : null}
          {galleryImages.length === 0 ? (
            <p className="mt-3 text-sm" style={{ ...bodyTextStyle, color: theme.palette.muted }}>
              Owner can upload real photos in the builder before publishing.
            </p>
          ) : (
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {galleryImages.slice(0, 9).map((imageUrl, imageIndex) => (
                <img
                  key={`${imageUrl.slice(0, 20)}-${imageIndex}`}
                  src={imageUrl}
                  alt={`${title}-${imageIndex + 1}`}
                  className="h-36 w-full rounded-lg border object-cover"
                  style={{ borderColor: theme.palette.border }}
                  loading="lazy"
                />
              ))}
            </div>
          )}
        </article>
      );
    }

    return (
      <article
        key={`${title}-${index}`}
        className="overflow-hidden border"
        style={baseCardStyle}
      >
        {section.image_url ? (
          <img
            src={section.image_url}
            alt={title}
            className={type === 'hero' ? 'h-56 w-full object-cover' : 'h-44 w-full object-cover'}
            loading="lazy"
          />
        ) : null}

        <div className="p-4 sm:p-5">
          {section?.badge ? (
            <p className="mb-2 text-xs font-extrabold uppercase tracking-[0.2em]" style={{ ...bodyTextStyle, color: theme.palette.muted }}>
              {section.badge}
            </p>
          ) : null}
          <h3 className={`${type === 'hero' ? 'text-2xl' : 'text-xl'} font-extrabold`} style={{ ...headingTextStyle, color: theme.palette.text }}>{title}</h3>
          {content ? (
            <p className="mt-2 text-sm font-medium leading-relaxed" style={{ ...bodyTextStyle, color: theme.palette.muted }}>
              {content}
            </p>
          ) : null}
          {renderPills(type === 'gallery' ? (items.length ? items : bullets) : bullets)}
          {renderCtaButton(section)}
        </div>
      </article>
    );
  }

  const hasQuickActions = Boolean(!editable && shop.contact);
  const showTicker = actionMode === 'ticker' && features.length > 0;
  const heroHeadingColor = heroPanel === 'solid' ? theme.palette.text : '#ffffff';
  const heroSubColor = heroPanel === 'solid' ? theme.palette.muted : 'rgba(255,255,255,0.95)';

  return (
    <section
      className="mx-auto w-full max-w-full overflow-x-hidden border"
      style={{
        ...bodyTextStyle,
        backgroundColor: theme.palette.pageBg,
        borderColor: theme.palette.border,
        borderRadius: frameRadius,
        boxShadow: sectionShadow
      }}
    >
      <div
        className="relative min-h-[260px] border-b"
        style={{
          borderColor: theme.palette.border,
          backgroundImage: `${theme.palette.heroOverlay}, url(${shop.hero_image_url || 'https://source.unsplash.com/1400x800/?local,business,storefront'})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        <div className={`relative z-10 flex min-h-[260px] flex-col p-6 sm:p-8 ${themeStyle.heroAlign === 'center' ? 'items-center justify-center text-center' : 'items-start justify-end text-left'}`}>
          <div
            className={`${heroPanel === 'none' ? 'max-w-3xl' : 'max-w-3xl border p-5 backdrop-blur-sm sm:p-6'} ${heroPanel === 'offset' ? 'md:ml-8 md:-mb-10' : ''}`}
            style={heroPanel === 'none'
              ? undefined
              : {
                  backgroundColor: heroPanel === 'solid' ? theme.palette.surface : 'rgba(255,255,255,0.16)',
                  borderColor: heroPanel === 'solid' ? theme.palette.border : 'rgba(255,255,255,0.4)',
                  borderRadius: Math.max(12, cardRadius),
                  boxShadow: heroPanel === 'solid' ? sectionShadow : '0 14px 30px rgba(0,0,0,0.2)'
                }}
          >
            {editable ? (
              <EditableField
                label="Website title"
                value={shop.shop_name}
                onChange={(value) => updateField('shop_name', value)}
                placeholder="Your business name"
                className="max-w-xl border-white/50 bg-[#e5e4e2]/80 text-[#333333]"
              />
            ) : (
              <h1 className="max-w-3xl text-3xl font-extrabold drop-shadow-sm sm:text-4xl" style={{ ...headingTextStyle, color: heroHeadingColor }}>{shop.shop_name}</h1>
            )}

            <p className="mt-3 max-w-2xl text-sm font-semibold sm:text-base" style={{ ...bodyTextStyle, color: heroSubColor }}>
              {(() => {
                const type = inferBusinessType(shop);
                if (shop.owner_name) {
                  const typeLabel = type === 'pharmacy' ? 'pharmacy' : type === 'clinic' ? 'healthcare' : type === 'restaurant' || type === 'cloud-kitchen' ? 'restaurant' : type === 'beauty' ? 'salon' : type === 'boutique' ? 'boutique' : 'business';
                  return `${shop.owner_name}'s trusted ${typeLabel} in ${shop.location || 'your neighborhood'}`;
                }
                return `Your trusted ${type === 'pharmacy' ? 'pharmacy' : type === 'clinic' ? 'healthcare' : type === 'restaurant' || type === 'cloud-kitchen' ? 'restaurant' : type === 'beauty' ? 'salon' : type === 'boutique' ? 'boutique' : 'local business'}`;
              })()}
            </p>

            {features.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {features.slice(0, 6).map((item, index) => (
                  <span
                    key={`${item}-${index}`}
                    className="rounded-full border px-3 py-1 text-xs font-bold"
                    style={heroPanel === 'solid'
                      ? {
                          backgroundColor: theme.palette.accentSoft,
                          borderColor: theme.palette.border,
                          color: theme.palette.text
                        }
                      : {
                          backgroundColor: 'rgba(255,255,255,0.2)',
                          borderColor: 'rgba(255,255,255,0.35)',
                          color: '#ffffff'
                        }}
                  >
                    {item}
                  </span>
                ))}
              </div>
            )}
          </div>

          {actionMode === 'floating' && hasQuickActions ? (
            <div
              className="mt-4 hidden border p-3 md:block"
              style={{
                borderColor: 'rgba(255,255,255,0.35)',
                backgroundColor: 'rgba(15, 23, 42, 0.45)',
                borderRadius: Math.max(10, cardRadius - 2),
                backdropFilter: 'blur(4px)'
              }}
            >
              <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#4a3b1c]/80">Quick Actions</p>
              <div className="mt-2 flex gap-2">
                <a
                  href={`tel:${shop.contact}`}
                  className="rounded-lg px-3 py-1.5 text-xs font-extrabold"
                  style={{ backgroundColor: theme.palette.accent, color: theme.palette.buttonText }}
                >
                  Call Now
                </a>
                <a
                  href={`https://wa.me/91${shop.contact}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border px-3 py-1.5 text-xs font-extrabold text-[#4a3b1c]"
                  style={{ borderColor: 'rgba(255,255,255,0.45)' }}
                >
                  WhatsApp
                </a>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {showTicker ? (
        <div className="border-b px-4 py-2 sm:px-6" style={{ borderColor: theme.palette.border, backgroundColor: theme.palette.surface }}>
          <div className="flex flex-wrap gap-2">
            {features.slice(0, 6).map((item, index) => (
              <span
                key={`${item}-${index}`}
                className="rounded-full border px-3 py-1 text-[11px] font-bold"
                style={{ borderColor: theme.palette.border, backgroundColor: theme.palette.accentSoft, color: theme.palette.text }}
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      <div className="border-b px-4 py-3 sm:px-6" style={{ borderColor: theme.palette.border, backgroundColor: theme.palette.surface }}>
        <div className={navWrapClass}>
          {pages.map((page) => {
            const active = page.slug === activePage?.slug;

            if (!editable && publicBasePath) {
              return (
                <a
                  key={page.slug}
                  href={`${publicBasePath}/${page.slug}`}
                  className={navItemClass(active)}
                  style={navItemStyle(active)}
                >
                  {page.title}
                </a>
              );
            }

            return (
              <button
                key={page.slug}
                type="button"
                onClick={() => setActivePageSlug(page.slug)}
                className={navItemClass(active)}
                style={navItemStyle(active)}
              >
                {page.title}
              </button>
            );
          })}

          {actionMode === 'rail' && hasQuickActions ? (
            <a
              href={`https://wa.me/91${shop.contact}`}
              target="_blank"
              rel="noreferrer"
              className="ml-auto rounded-lg border px-3 py-1.5 text-xs font-extrabold uppercase tracking-[0.08em]"
              style={{ borderColor: theme.palette.border, backgroundColor: theme.palette.accent, color: theme.palette.buttonText }}
            >
              Instant Chat
            </a>
          ) : null}
        </div>
      </div>

      <div className={mainGridClass}>
        <div className={sectionStackClass} style={{ backgroundColor: theme.palette.pageBg }}>
          {sectionList.map((section, index) => renderSection(section, index))}
        </div>

        <aside className={asideClass} style={{ borderColor: theme.palette.border, backgroundColor: theme.palette.surface }}>
          {actionMode === 'sidebar' && hasQuickActions ? (
            <div className="border p-4" style={{ borderColor: theme.palette.border, borderRadius: cardRadius, backgroundColor: theme.palette.accentSoft }}>
              <p className="text-xs font-extrabold uppercase tracking-[0.2em]" style={{ ...bodyTextStyle, color: theme.palette.muted }}>
                Fast Booking
              </p>
              <p className="mt-2 text-sm font-semibold" style={{ ...bodyTextStyle, color: theme.palette.text }}>
                Tap once to call or message and reserve your slot.
              </p>
              <div className="mt-3 flex gap-2">
                <a
                  href={`tel:${shop.contact}`}
                  className="rounded-lg px-3 py-2 text-xs font-extrabold"
                  style={{ backgroundColor: theme.palette.accent, color: theme.palette.buttonText }}
                >
                  Call
                </a>
                <a
                  href={`https://wa.me/91${shop.contact}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border px-3 py-2 text-xs font-extrabold"
                  style={{ borderColor: theme.palette.border, color: theme.palette.text }}
                >
                  WhatsApp
                </a>
              </div>
            </div>
          ) : null}

          <div className="border p-4" style={{ borderColor: theme.palette.border, borderRadius: cardRadius }}>
            <p className="text-xs font-extrabold uppercase tracking-[0.2em]" style={{ ...bodyTextStyle, color: theme.palette.muted }}>
              Contact
            </p>
            <div className="mt-3 space-y-2 text-sm" style={{ ...bodyTextStyle, color: theme.palette.text }}>
              {editable ? (
                <EditableField
                  label="Owner name"
                  value={shop.owner_name}
                  onChange={(value) => updateField('owner_name', value)}
                  placeholder="Owner"
                />
              ) : (
                <p className="font-semibold">{shop.owner_name || 'Shop Owner'}</p>
              )}

              {editable ? (
                <EditableField
                  label="Phone"
                  value={shop.contact}
                  onChange={(value) => updateField('contact', value)}
                  placeholder="Phone number"
                />
              ) : (
                <p>{shop.contact || 'Phone not added'}</p>
              )}

              {editable ? (
                <EditableField
                  label="Location"
                  value={shop.location}
                  onChange={(value) => updateField('location', value)}
                  placeholder="Area, City"
                />
              ) : (
                <p>{shop.location || 'Location not added'}</p>
              )}

              {editable ? (
                <EditableField
                  label="Hours"
                  value={shop.hours}
                  onChange={(value) => updateField('hours', value)}
                  placeholder="8am - 10pm"
                />
              ) : (
                <p>{shop.hours || 'Hours not added'}</p>
              )}
            </div>
          </div>

          <div className="border p-4" style={{ borderColor: theme.palette.border, borderRadius: cardRadius }}>
            <p className="text-xs font-extrabold uppercase tracking-[0.2em]" style={{ ...bodyTextStyle, color: theme.palette.muted }}>
              Products
            </p>
            {editable ? (
              <EditableField
                label="Products"
                value={shop.products}
                onChange={(value) => updateField('products', value)}
                placeholder="Rice, Dal, Flour"
              />
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                {(shop.products || []).map((item, idx) => (
                  <span
                    key={`${item}-${idx}`}
                    className="rounded-full px-3 py-1 text-xs font-bold"
                    style={{ ...bodyTextStyle, backgroundColor: theme.palette.accentSoft, color: theme.palette.text }}
                  >
                    {item}
                  </span>
                ))}
              </div>
            )}
          </div>

          {!editable && shop.contact ? (
            <a
              href={`https://wa.me/91${shop.contact}`}
              target="_blank"
              rel="noreferrer"
              className="block w-full px-4 py-3 text-center text-sm font-extrabold transition-opacity hover:opacity-90"
              style={{
                ...bodyTextStyle,
                backgroundColor: theme.palette.accent,
                color: theme.palette.buttonText,
                borderRadius: Math.max(8, Math.min(cardRadius, 16))
              }}
            >
              Chat on WhatsApp
            </a>
          ) : null}
        </aside>
      </div>

      {!editable && shop.contact ? (
        <>
          <div className="fixed bottom-3 left-3 right-3 z-40 mx-auto max-w-md rounded-2xl border border-white/40 bg-[rgba(15,23,42,0.84)] p-2 shadow-[0_12px_28px_rgba(0,0,0,0.34)] backdrop-blur md:hidden">
            <div className="grid grid-cols-2 gap-2">
              <a
                href={`tel:${shop.contact}`}
                className="rounded-xl px-3 py-2 text-center text-xs font-extrabold uppercase tracking-[0.1em]"
                style={{ backgroundColor: theme.palette.accent, color: theme.palette.buttonText }}
              >
                Call Now
              </a>
              <a
                href={`https://wa.me/91${shop.contact}`}
                target="_blank"
                rel="noreferrer"
                className="rounded-xl border px-3 py-2 text-center text-xs font-extrabold uppercase tracking-[0.1em] text-[#4a3b1c]"
                style={{ borderColor: 'rgba(255,255,255,0.45)' }}
              >
                WhatsApp
              </a>
            </div>
          </div>

          <div className="fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 rounded-2xl border border-white/35 bg-[rgba(15,23,42,0.78)] p-2 shadow-[0_14px_30px_rgba(0,0,0,0.32)] backdrop-blur md:flex md:flex-col md:gap-2">
            <a
              href={`tel:${shop.contact}`}
              className="rounded-xl px-3 py-2 text-center text-xs font-extrabold uppercase tracking-[0.1em]"
              style={{ backgroundColor: theme.palette.accent, color: theme.palette.buttonText }}
            >
              Call
            </a>
            <a
              href={`https://wa.me/91${shop.contact}`}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border px-3 py-2 text-center text-xs font-extrabold uppercase tracking-[0.1em] text-[#4a3b1c]"
              style={{ borderColor: 'rgba(255,255,255,0.45)' }}
            >
              WhatsApp
            </a>
          </div>
        </>
      ) : null}
    </section>
  );
}
