// Ortak menüyü ve alt bilgiyi korur; children içine o anki sayfa gelir.
// Menü geniş ekranda solda ince bir şerit, telefonda üst çubuktur.
import { useEffect, useRef, useState } from 'react';
import NavRail from '../components/NavRail.jsx';
import AppFooter from '../components/AppFooter.jsx';

export default function DashboardLayout({ page, children }) {
  // Küçük ekranlarda menü bir düğmeyle açılıp kapanır.
  const [menuOpen, setMenuOpen] = useState(false);
  const contentRef = useRef(null);

  function closeMenu(restoreFocus = false) {
    setMenuOpen(false);
    if (restoreFocus) document.getElementById('menu-toggle')?.focus();
  }

  useEffect(() => {
    if (!menuOpen) return;
    document.querySelector('#main-navigation [aria-current="page"]')?.focus();
    function handleKey(event) {
      if (event.key === 'Escape') closeMenu(true);
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [menuOpen]);

  return <div className="app-shell">
    <a className="skip-link" href="#main-content" onClick={(event) => {
      event.preventDefault();
      contentRef.current?.focus();
    }}>İçeriğe geç</a>
    <NavRail page={page} menuOpen={menuOpen}
      toggleMenu={() => menuOpen ? closeMenu(true) : setMenuOpen(true)}
      onNavigate={() => {
        if (menuOpen) {
          closeMenu();
          contentRef.current?.focus();
        }
      }} />
    {menuOpen && <button type="button" tabIndex={-1} className="menu-backdrop" aria-label="Menüyü kapat" onClick={() => closeMenu(true)} />}
    <div className="workspace">
      <main ref={contentRef} id="main-content" tabIndex={-1}>{children}</main>
      <AppFooter />
    </div>
  </div>;
}
