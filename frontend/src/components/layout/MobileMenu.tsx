import { useState } from 'react';
import { NavLink } from 'react-router';
import { Drawer } from '../ui/Drawer';
import { MenuIcon } from '../ui/icons';
import { NAV_LINKS } from './navLinks';

export function MobileMenu() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="rounded-xl p-2 hover:bg-sand-100 lg:hidden" aria-label="القائمة" onClick={() => setOpen(true)}>
        <MenuIcon />
      </button>
      <Drawer open={open} onClose={() => setOpen(false)} title="القائمة">
        <nav className="flex flex-col gap-1" aria-label="القائمة الرئيسية">
          {NAV_LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 text-lg font-bold hover:bg-sand-100">
              {l.label}
            </NavLink>
          ))}
          <hr className="my-2 border-sand-200" />
          {[
            ['/pages/about', 'من نحن'],
            ['/pages/contact', 'تواصل معنا'],
            ['/pages/policies', 'السياسات'],
          ].map(([to, label]) => (
            <NavLink key={to} to={to} onClick={() => setOpen(false)} className="rounded-xl px-3 py-2 text-ink-soft hover:bg-sand-100">
              {label}
            </NavLink>
          ))}
        </nav>
      </Drawer>
    </>
  );
}
