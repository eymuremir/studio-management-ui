// Oturum listesini tablonun satırlarına dönüştürür; kendi başına API isteği göndermez.
import { dateLabel } from '../api.js';

// onSelect verilirse satırlar seçilebilir olur; ana sayfada verilmediği için orada sadece liste görünür.
export default function ScheduleTable({ sessions, showDate = false, onSelect, selectedId }) {
  return (
    <div className="table-scroll" role="region" aria-label="Ders programı tablosu" tabIndex="0">
      <table>
        <thead>
          <tr>
            {showDate && <th>Tarih</th>}
            <th>Saat</th>
            <th>Ders</th>
            <th>Salon</th>
            <th>Eğitmen</th>
          </tr>
        </thead>
        <tbody>
          {sessions.map((session) => (
            <tr
              key={session.id}
              className={
                onSelect
                  ? `select-row ${selectedId === session.id ? 'is-selected' : ''}`
                  : undefined
              }
              onClick={onSelect ? () => onSelect(session) : undefined}
            >
              {showDate && <td>{dateLabel(session.date)}</td>}
              <td>
                <span className="time-pill">{session.time}</span>
              </td>
              <td className="lesson-name">
                {onSelect ? (
                  <button type="button" className="row-select">
                    {session.lesson}
                  </button>
                ) : (
                  session.lesson
                )}
              </td>
              <td>{session.room}</td>
              <td>
                <span className="trainer-cell">
                  <span className="initial">{session.trainer.slice(0, 1)}</span>
                  {session.trainer}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
