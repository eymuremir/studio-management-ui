// Genel bakış sayılarını ve bugünkü programı ayrı servislerden alır.
import { useState } from 'react';
import useResource from '../hooks/useResource.js';
import { dateLabel, studioDate } from '../api.js';
import { getDashboardSummary } from '../services/dashboard.service.js';
import { getTodaySessions } from '../services/session.service.js';
import { Resource } from '../components/Feedback.jsx';
import StatCard from '../components/StatCard.jsx';
import ScheduleTable from '../components/ScheduleTable.jsx';
import Icon from '../components/Icon.jsx';

// Salon filtresi yüklenmiş listeyi kullanır; yeniden istek göndermez.
function TodaySchedule({ sessions, selectedRoom, onRoomChange }) {
  const rooms = [...new Set(sessions.map((session) => session.room))];
  const room = rooms.includes(selectedRoom) ? selectedRoom : '';
  const visible = room ? sessions.filter((session) => session.room === room) : sessions;

  return <>
    <div className="schedule-controls">
      <label className="field">
        <span>Salona göre filtrele</span>
        <select value={room} onChange={(event) => onRoomChange(event.target.value)}>
          <option value="">Tüm salonlar</option>
          {rooms.map((name) => <option key={name} value={name}>{name}</option>)}
        </select>
      </label>
      <p className="schedule-count" aria-live="polite">
        {room ? `${visible.length} / ${sessions.length} oturum` : `${sessions.length} oturum`}
      </p>
    </div>
    <ScheduleTable sessions={visible} />
  </>;
}

export default function HomePage() {
  const [selectedRoom, setSelectedRoom] = useState('');
  const summary = useResource(getDashboardSummary);
  const sessions = useResource(getTodaySessions);

  return <>
    <section className="studio-welcome" aria-labelledby="home-title">
      <div className="studio-welcome-copy">
        <p className="studio-kicker"><span /> {dateLabel(studioDate())}</p>
        <h1 id="home-title">Genel <em>Bakış</em></h1>
        <p>Bugünün derslerini görün, yeni oturum planlayın ve üyelerinizi yönetin.</p>
        <div className="studio-actions">
          <a className="button studio-action-solid" href="#sessions/new"><Icon name="plus" size={18} /> Yeni oturum</a>
          <a className="button studio-action-outline" href="#members/new"><Icon name="member-add" size={18} /> Yeni üye</a>
        </div>
      </div>
      {/* Süs görseli: yeşil halkalar, çapraz çizgiler ve logodaki dalgalar. */}
      <svg className="studio-motion" viewBox="0 0 420 236" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="studio-glow" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3fae78" /><stop offset="1" stopColor="#17697a" /></linearGradient>
          <pattern id="studio-stripes" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><path d="M0 0v14" stroke="#ffffff" strokeOpacity=".07" strokeWidth="6" /></pattern>
        </defs>
        <path fill="url(#studio-stripes)" d="M0 0h420v236H0z" />
        <circle cx="300" cy="118" r="92" fill="url(#studio-glow)" />
        <circle cx="300" cy="118" r="70" stroke="#10291e" strokeOpacity=".35" strokeWidth="10" />
        <circle cx="372" cy="40" r="22" fill="#8fb339" opacity=".85" />
        <circle cx="210" cy="205" r="12" fill="#6fdca0" />
        <path d="M0 88c35-34 70-34 105 0s70 34 105 0 70-34 105 0 70 34 105 0" stroke="#ffffff" strokeWidth="3.2" />
        <path d="M0 118c35-34 70-34 105 0s70 34 105 0 70-34 105 0 70 34 105 0" stroke="#6fdca0" strokeWidth="3.2" />
        <path d="M0 148c35-34 70-34 105 0s70 34 105 0 70-34 105 0 70 34 105 0" stroke="#ffffff" strokeWidth="3.2" />
      </svg>
    </section>

    <div className="home-grid">
    <section className="panel schedule-panel" aria-labelledby="today-title">
      <div className="panel-heading">
        <div><span className="eyebrow">DERS PROGRAMI</span><h2 id="today-title">Bugünkü oturumlar</h2></div>
        <div className="schedule-actions">
          <button className="icon-button schedule-refresh" type="button" aria-label="Genel bakışı yenile" title="Genel bakışı yenile" onClick={() => { summary.reload(); sessions.reload(); }}><Icon name="refresh" size={19} /></button>
          <a className="button secondary" href="#sessions">Tüm program <Icon name="arrow" size={16} /></a>
        </div>
      </div>
      <Resource resource={sessions} empty="Bugün için planlanmış ders yok. Yeni oturum ekleyebilir veya tüm programı açabilirsiniz.">
        {(data) => <TodaySchedule sessions={data} selectedRoom={selectedRoom} onRoomChange={setSelectedRoom} />}
      </Resource>
      <div className="panel-footnote">Saatler Türkiye saatine göre gösterilir.<span className="mobile-table-note"> Tabloyu yana kaydırabilirsiniz.</span></div>
    </section>
    <section aria-label="Stüdyo özeti" className="studio-overview">
      <Resource resource={summary}>{(data) => <div className="stats-grid">
        <StatCard label="Salon" value={data.rooms} icon="rooms" tone="purple" href="#rooms" />
        <StatCard label="Üye" value={data.members} icon="members" tone="blue" href="#members" />
        <StatCard label="Eğitmen" value={data.trainers} icon="trainers" tone="green" href="#trainers" />
      </div>}</Resource>
    </section>
    </div>
  </>;
}
