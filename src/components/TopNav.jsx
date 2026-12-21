// Üst menü: logo, sayfa bağlantıları ve hızlı "Yeni oturum" düğmesi.
// Eski Sidebar (sol menü) ve Toolbar (üst çubuk) bu tek bileşende birleşti.
import Icon from './Icon.jsx';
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

export default function TopNav({ page, menuOpen, toggleMenu, onNavigate }) {
  return <header className="topnav">
    <div className="topnav-bar">
      <a className="brand" href="#home" onClick={onNavigate}>
        <span className="brand-mark"><Icon name="studio" size={22} /></span>
        <span className="brand-text">{studio.brand}<span className="brand-caption">{studio.caption}</span></span>
      </a>

      <nav id="main-navigation" aria-label="Ana menü" className={`topnav-links ${menuOpen ? 'is-open' : ''}`}>
        {groups.map(({ label, links }) => <div className="nav-group" key={label} role="group" aria-label={label}>
          <p className="nav-label">{label}</p>
          {links.map(([id, linkLabel, icon]) => <a key={id} href={`#${id}`} onClick={onNavigate}
            aria-current={page === id ? 'page' : undefined} className={page === id ? 'active' : ''}>
            <Icon name={icon} size={17} />{linkLabel}
          </a>)}
        </div>)}
      </nav>

      <div className="topnav-actions">
        <a className="topnav-cta" href="#sessions/new"><Icon name="plus" size={17} /><span>Yeni oturum</span></a>
        <button id="menu-toggle" type="button" className="icon-button menu-button"
          aria-label={menuOpen ? 'Menüyü kapat' : 'Menüyü aç'} aria-expanded={menuOpen}
          aria-controls="main-navigation" onClick={toggleMenu}>
          <Icon name={menuOpen ? 'close' : 'menu'} />
        </button>
      </div>
    </div>
  </header>;
}
