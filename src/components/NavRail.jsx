// Solda duran ince menü: logo, hızlı "Yeni oturum" düğmesi ve simgeli sayfa bağlantıları.
// Küçük ekranda üst çubuğa dönüşür; bağlantılar menü düğmesiyle açılır.
import Icon from './Icon.jsx';
import Logo from './Logo.jsx';
import { studio } from '../data/studioData.js';

const groups = [
  { label: 'Günlük işler', links: [
    ['home', 'Genel Bakış', 'home'], ['sessions', 'Ders Programı', 'calendar'],
    ['members', 'Üyeler', 'members'], ['registrations', 'Ders Kayıtları', 'check'], ['dues', 'Aidatlar', 'dues'], ['reports', 'Raporlar', 'report'],
  ] },
  { label: 'Stüdyo ayarları', links: [
    ['rooms', 'Salonlar', 'rooms'], ['trainers', 'Eğitmenler', 'trainers'], ['lessons', 'Ders Türleri', 'lessons'],
  ] },
];

// App.jsx sayfa başlığını bulmak için bu listeyi kullanır.
export const navigation = groups.flatMap((group) => group.links);

export default function NavRail({ page, menuOpen, toggleMenu, onNavigate }) {
  return <header className="rail">
    <a className="brand" href="#home" onClick={onNavigate} aria-label={`${studio.name} ana sayfa`}>
      <span className="brand-mark"><Logo size={30} /></span>
      <span className="brand-text">{studio.brand}</span>
    </a>
    <a className="rail-add" href="#sessions/new" onClick={onNavigate} aria-label="Yeni oturum" title="Yeni oturum"><Icon name="plus" size={22} /></a>
    <nav id="main-navigation" aria-label="Ana menü" className={`rail-links ${menuOpen ? 'is-open' : ''}`}>
      {groups.map(({ label, links }) => <div className="nav-group" key={label} role="group" aria-label={label}>
        {links.map(([id, linkLabel, icon]) => <a key={id} href={`#${id}`} onClick={onNavigate}
          aria-current={page === id ? 'page' : undefined} className={page === id ? 'active' : ''}>
          <Icon name={icon} size={20} /><span>{linkLabel}</span>
        </a>)}
      </div>)}
    </nav>
    <button id="menu-toggle" type="button" className="icon-button menu-button"
      aria-label={menuOpen ? 'Menüyü kapat' : 'Menüyü aç'} aria-expanded={menuOpen}
      aria-controls="main-navigation" onClick={toggleMenu}>
      <Icon name={menuOpen ? 'close' : 'menu'} />
    </button>
  </header>;
}
