import { useRef } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router';
import { MANNEQUIN_PRESETS, useFittingRoom } from '@/features/tryon/context/FittingRoomContext';
import { cn } from '@/lib/cn';
import { AccountLink } from './AccountLink';
import { CartLink } from './CartLink';
import { HeaderSearch } from './HeaderSearch';
import { Logo } from './Logo';
import { MobileMenu } from './MobileMenu';
import { NAV_LINKS } from './navLinks';

export function Header() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { uploadedFile, selectedMannequin, setUploadedPhoto, setMannequinId } = useFittingRoom();
  const navigate = useNavigate();
  const location = useLocation();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedPhoto(file);
    if (!location.pathname.startsWith('/try-on')) {
      navigate('/try-on');
    }
    e.target.value = '';
  };

  return (
    <header className="sticky top-0 z-header border-b border-sand-200 bg-sand-50/90 backdrop-blur">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:start-2 focus:top-2 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2">
        تخطَّ إلى المحتوى
      </a>
      <div className="container flex h-16 items-center gap-3">
        <MobileMenu />
        <Logo />
        <nav className="ms-4 hidden items-center gap-1 lg:flex" aria-label="القائمة الرئيسية">
          {NAV_LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} className={({ isActive }) => cn('whitespace-nowrap rounded-lg px-3 py-2 text-sm font-bold hover:bg-sand-100', isActive && 'text-accent')}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="ms-auto flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handleFileChange}
            aria-label="رفع صورة للتجربة"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-sand-300 bg-sand-100 px-2.5 py-1.5 text-xs font-bold text-ink shadow-xs transition hover:border-accent hover:text-accent"
            title="رفع صورة من جهازك لغرفة التجربة"
          >
            <span aria-hidden="true">↑</span>
            <span className="hidden sm:inline">{uploadedFile ? 'تغيير الصورة' : 'رفع صورة'}</span>
          </button>

          <label className="hidden items-center gap-1 rounded-lg border border-sand-300 bg-sand-100 px-2 py-1 text-xs font-medium text-ink-soft md:inline-flex" title="تغيير الملكان / الموديل">
            <select
              value={selectedMannequin.id}
              onChange={(e) => setMannequinId(e.target.value)}
              className="bg-transparent text-xs font-bold text-ink focus:outline-none"
              aria-label="تغيير الملكان / الموديل"
            >
              {MANNEQUIN_PRESETS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </label>

          <HeaderSearch />
          <AccountLink />
          <CartLink />
        </div>
      </div>
    </header>
  );
}
