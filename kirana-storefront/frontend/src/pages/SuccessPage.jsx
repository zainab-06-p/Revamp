import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import QRCode from '../components/QRCode';
import ShareActions from '../components/ShareActions';
import ReVamPpLayout from '../components/ReVamPpLayout';
import { fetchShop } from '../services/extractShopData';
import { recordService } from '../services/recordService.js';
import { useAuth } from '../contexts/AuthContext.jsx';

export default function SuccessPage() {
  const { slug } = useParams();
  const [shop, setShop] = useState(null);
  const [records, setRecords] = useState([]);
  const [recordName, setRecordName] = useState('');
  const [recordInfo, setRecordInfo] = useState('');
  const [recordError, setRecordError] = useState('');
  const { isAuthenticated } = useAuth();

  const shopUrl = shop?.live_url || `${window.location.origin}/shop/${slug}`;

  useEffect(() => {
    let active = true;

    fetchShop(slug)
      .then((data) => {
        if (active) setShop(data);
      })
      .catch(() => {
        if (active) setShop(null);
      });
    if (isAuthenticated) {
      recordService.list(slug)
        .then((data) => { if (active) setRecords(data.records || []); })
        .catch(() => { if (active) setRecordError('Sign in with the site owner account to manage registrations.'); });
    }

    return () => {
      active = false;
    };
  }, [slug, isAuthenticated]);

  async function addRecord(event) {
    event.preventDefault();
    setRecordError('');
    try {
      const record = await recordService.create(slug, { name: recordName, info: recordInfo });
      setRecords((current) => [record, ...current]);
      setRecordName('');
      setRecordInfo('');
    } catch (error) {
      setRecordError(error.message || 'Could not save registration.');
    }
  }

  async function changeStatus(record, status) {
    try {
      const updated = await recordService.update(slug, record.id, { status });
      setRecords((current) => current.map((item) => item.id === record.id ? updated : item));
    } catch (error) {
      setRecordError(error.message || 'Could not update registration.');
    }
  }

  async function deleteRecord(recordId) {
    try {
      await recordService.remove(slug, recordId);
      setRecords((current) => current.filter((item) => item.id !== recordId));
    } catch (error) {
      setRecordError(error.message || 'Could not delete registration.');
    }
  }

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
            <a
              href={shopUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-base font-extrabold text-[#B8860B] hover:text-[#FFD700] transition-all mb-4"
            >
              ➜ View Live Storefront
            </a>
            <div className="text-[#666] my-3">•</div>
            <Link 
              to="/" 
              className="inline-flex items-center gap-2 text-base font-extrabold text-[#333333] hover:text-[#B8860B] transition-all"
            >
              ➜ Create Another Site
            </Link>
          </div>

          {isAuthenticated ? (
            <section className="glass-card rounded-3xl border-2 border-[#D4AF37] bg-white/70 p-6">
              <h2 className="font-heading text-2xl font-black text-[#1A1A1A]">Website registrations</h2>
              <p className="mt-2 text-sm text-gray-600">Confirm the SNS subscription email sent to the owner address to receive new-registration notifications.</p>
              <form onSubmit={addRecord} className="mt-4 grid gap-3">
                <input value={recordName} onChange={(event) => setRecordName(event.target.value)} required maxLength={100} placeholder="Name" className="rounded-xl border px-3 py-2" />
                <textarea value={recordInfo} onChange={(event) => setRecordInfo(event.target.value)} maxLength={500} placeholder="Details" className="rounded-xl border px-3 py-2" />
                <button className="rounded-xl bg-[#1A1A1A] px-4 py-2 font-bold text-white" type="submit">Add registration</button>
              </form>
              {recordError ? <p className="mt-3 text-sm font-semibold text-red-700">{recordError}</p> : null}
              <div className="mt-5 space-y-3">
                {records.map((record) => (
                  <article key={record.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D4AF37]/50 p-3">
                    <div><p className="font-bold">{record.name}</p><p className="text-sm text-gray-600">{record.info || 'No extra details'}</p><p className="text-xs text-gray-500">{record.createdAt ? new Date(record.createdAt).toLocaleString() : ''}</p></div>
                    <div className="flex items-center gap-2">
                      <select value={record.status} onChange={(event) => changeStatus(record, event.target.value)} className="rounded-lg border px-2 py-1">
                        {(shop?.status_options || ['new', 'active', 'closed']).map((status) => <option key={status} value={status}>{status}</option>)}
                      </select>
                      <button type="button" onClick={() => deleteRecord(record.id)} className="rounded-lg border border-red-300 px-3 py-1 text-sm font-semibold text-red-700">Delete</button>
                    </div>
                  </article>
                ))}
                {!records.length ? <p className="text-sm text-gray-600">No registrations yet.</p> : null}
              </div>
            </section>
          ) : null}
        </section>
      </main>
    </ReVamPpLayout>
  );
}
