// Tüm üyelerin aidatlarını tek tabloda gösterir: dönem/durum filtresi, yeni aidat,
// ödendi ↔ bekliyor değiştirme ve hatalı kaydı silme. Veriyi due.service.js üzerinden alır.
import { useCallback, useState } from 'react';
import { dateLabel, money, studioDate } from '../api.js';
import { createDue, deleteDue, getDues, updateDueStatus } from '../services/due.service.js';
import useResource from '../hooks/useResource.js';
import { ErrorMessage, Resource } from './Feedback.jsx';
import EditForm, { amountField } from './EditForm.jsx';
import Icon from './Icon.jsx';

const periodLabel = (period) =>
  new Intl.DateTimeFormat('tr-TR', { month: 'long', year: 'numeric', timeZone: 'Europe/Istanbul' })
    .format(new Date(`${period}-15T12:00:00+03:00`));

export default function DuesTracker({ members, onChanged, refreshKey = 0 }) {
  const [period, setPeriod] = useState(studioDate().slice(0, 7));
  const [status, setStatus] = useState('');
  const [creating, setCreating] = useState(false);
  const [notice, setNotice] = useState('');
  const [actionError, setActionError] = useState(null);
  const [busyKey, setBusyKey] = useState('');
  // refreshKey değişince (alttaki üye panelinde aidat kaydedilince) liste yeniden istenir.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const loadDues = useCallback((options) => getDues({ period, status }, options), [period, status, refreshKey]);
  const dues = useResource(loadDues);

  function afterChange(message) {
    setNotice(message);
    dues.reload();
    onChanged?.();
  }

  async function run(key, action) {
    setBusyKey(key);
    setNotice('');
    setActionError(null);
    try {
      await action();
    } catch (error) {
      setActionError(error);
    } finally {
      setBusyKey('');
    }
  }

  const toggle = (due) =>
    run(`${due.memberId}:${due.period}`, async () => {
      const updated = await updateDueStatus(due.memberId, due.period, !due.isPaid);
      afterChange(`${updated.memberName} · ${periodLabel(updated.period)} aidatı ${updated.isPaid ? 'ödendi olarak işaretlendi' : 'bekliyor durumuna alındı'}.`);
    });

  const remove = (due) => {
    const ok = window.confirm(`${due.memberName} · ${periodLabel(due.period)} aidat kaydı silinsin mi? Bu işlem geri alınamaz.`);
    if (!ok) return;
    run(`${due.memberId}:${due.period}`, async () => {
      const deleted = await deleteDue(due.memberId, due.period);
      afterChange(`${deleted.memberName} · ${periodLabel(deleted.period)} aidat kaydı silindi.`);
    });
  };

  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">TAKİP</p>
          <h2>Aidat takibi</h2>
          <p className="muted">Ödendi yapılan aidatın ödeme tarihi otomatik kaydedilir.</p>
        </div>
        <button className="button primary" onClick={() => { setCreating((v) => !v); setNotice(''); }}>
          <Icon name="plus" size={18} />
          Yeni aidat
        </button>
      </div>

      {creating && (
        <div className="form-panel dues-create">
          <EditForm
            initial={{ memberId: '', period, amount: '', isPaid: false }}
            fields={[
              { name: 'memberId', label: 'Üye', type: 'select', required: true, options: members.map((m) => ({ id: m.id, name: `${m.name} · #${m.id}` })) },
              { name: 'period', label: 'Dönem', type: 'month', required: true, min: '0001-01', max: '9999-12' },
              amountField('amount', 'Tutar (₺)'),
              { name: 'isPaid', label: 'Ödendi', type: 'checkbox' },
            ]}
            label="Aidatı ekle"
            onCancel={() => setCreating(false)}
            onSave={async (values) => {
              const created = await createDue(values);
              setCreating(false);
              if (period && created.period !== period) setPeriod(created.period);
              afterChange(`${created.memberName} · ${periodLabel(created.period)} aidatı eklendi.`);
            }}
          />
        </div>
      )}

      <div className="filter-panel dues-filters">
        <label className="field">
          <span>Dönem</span>
          <input type="month" value={period} min="0001-01" max="9999-12" onChange={(e) => setPeriod(e.target.value)} />
        </label>
        <label className="field">
          <span>Durum</span>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Tümü</option>
            <option value="paid">Ödendi</option>
            <option value="pending">Bekliyor</option>
          </select>
        </label>
        <button className="button secondary" onClick={() => { setPeriod(''); setStatus(''); }}>
          Filtreleri temizle
        </button>
      </div>

      {notice && <p className="success dues-notice" role="status">{notice}</p>}
      <div className="dues-error"><ErrorMessage error={actionError} /></div>

      <Resource resource={dues} empty="Seçilen filtrelere uygun aidat kaydı yok. Yeni aidat ekleyebilir veya filtreleri temizleyebilirsiniz.">
        {(data) => (
          <div className="table-scroll" role="region" aria-label="Aidat takip tablosu" tabIndex="0">
            <table>
              <thead>
                <tr>
                  <th>Üye</th>
                  <th>Dönem</th>
                  <th>Tutar</th>
                  <th>Durum</th>
                  <th>Ödeme tarihi</th>
                  <th><span className="sr-only">İşlemler</span></th>
                </tr>
              </thead>
              <tbody>
                {data.map((due) => {
                  const key = `${due.memberId}:${due.period}`;
                  return (
                    <tr key={key}>
                      <td className="lesson-name">{due.memberName} <small>#{due.memberId}</small></td>
                      <td>{periodLabel(due.period)}</td>
                      <td>{money(due.amount)}</td>
                      <td><span className={`badge ${due.isPaid ? 'paid' : 'unpaid'}`}>{due.isPaid ? 'Ödendi' : 'Bekliyor'}</span></td>
                      <td>{due.paidAt ? dateLabel(due.paidAt) : '—'}</td>
                      <td>
                        <div className="row-actions">
                          <button className="text-button" disabled={busyKey === key} onClick={() => toggle(due)}>
                            {due.isPaid ? 'Bekliyor yap' : 'Ödendi yap'}
                          </button>
                          <button className="text-button danger" disabled={busyKey === key} onClick={() => remove(due)}
                            aria-label={`${due.memberName} ${due.period} aidatını sil`}>
                            Sil
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Resource>
    </section>
  );
}
