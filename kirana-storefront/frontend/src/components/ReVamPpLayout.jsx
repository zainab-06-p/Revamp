import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/builder', label: 'Builder' },
  { to: '/features', label: 'Features' },
  { to: '/templates', label: 'Templates' },
  { to: '/industries', label: 'Industries' },
  { to: '/resources', label: 'Resources' }
];

export default function ReVamPpLayout({ children, showDock = true }) {
  const location = useLocation();
  const { user, logout } = useAuth();

  return (
    <div className="revamp-shell min-h-screen relative text-[#F5F5F5]">
      <header className="header-slide sticky top-0 z-40 border-b border-white/20 bg-[#0F172ACC] backdrop-blur-xl">
        <div className="flow-line h-1 w-full" aria-hidden />
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link to="/" className="motion-chip flex items-center gap-3 rounded-2xl px-2 py-1">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl font-black text-lg text-white bg-gradient-to-br from-[#2979FF] to-[#3D5AFE] shadow-lg shadow-blue-900/40">
              R
            </span>
            <div>
              <p className="font-heading text-lg font-black tracking-tight text-white">ReVamPp</p>
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#BFDBFE]">Premium AI Builder</p>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`motion-chip rounded-full px-4 py-2 text-sm font-bold transition-all ${
                    active
                      ? 'bg-white text-[#0F172A] shadow-[0_6px_16px_rgba(15,23,42,0.24)]'
                      : 'text-[#E2E8F0] hover:bg-white/15 hover:text-white'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {user ? (
              <button
                type="button"
                onClick={() => logout()}
                className="motion-chip rounded-full px-3 py-2 text-xs font-bold text-white hover:bg-white/15"
              >
                Sign out
              </button>
            ) : (
              <>
                <Link to="/login" className="motion-chip rounded-full px-3 py-2 text-xs font-bold text-white hover:bg-white/15">Sign in</Link>
                <Link to="/signup" className="motion-chip rounded-full px-3 py-2 text-xs font-bold text-white hover:bg-white/15">Sign up</Link>
              </>
            )}
            <Link
              to="/builder"
              className="motion-chip rounded-full border border-[#60A5FA] bg-gradient-to-r from-[#2979FF] to-[#3D5AFE] px-5 py-2.5 text-xs font-extrabold uppercase tracking-[0.12em] text-white transition-all hover:translate-y-[-2px] hover:shadow-[0_10px_24px_rgba(41,121,255,0.35)] active:scale-95"
            >
              Build
            </Link>
          </div>
        </div>
      </header>

      <div className="relative z-10 pb-24">{children}</div>
    </div>
  );
}
