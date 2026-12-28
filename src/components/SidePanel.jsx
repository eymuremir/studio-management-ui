// Listeden seçilen kaydın ayrıntısını ve düğmelerini sağda gösterir.
// Geniş ekranda listenin yanında durur; dar ekranda listenin üstüne açılır.
import { useEffect, useRef } from 'react';
import Icon from './Icon.jsx';

export default function SidePanel({ title, subtitle, onClose, children }) {
  const panelRef = useRef(null);

  // Panel açılınca klavye odağı panele geçer.
  useEffect(() => {
    panelRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    function handleKey(event) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <>
      <button
        type="button"
        tabIndex={-1}
        className="side-backdrop"
        aria-label="Paneli kapat"
        onClick={onClose}
      />
      <aside ref={panelRef} className="side-panel" tabIndex={-1} aria-label={title}>
        <div className="side-panel-head">
          <div>
            <h2>{title}</h2>
            {subtitle && <p className="muted">{subtitle}</p>}
          </div>
          <button type="button" className="icon-button" aria-label="Paneli kapat" onClick={onClose}>
            <Icon name="close" size={20} />
          </button>
        </div>
        {children}
      </aside>
    </>
  );
}
