// Seçilen üyenin ders kayıtlarını, aylık ücretini ve dönem aidatını yönetir.
import { useCallback, useState } from 'react';
import { money, studioDate } from '../api.js';
import { getLessonTypes } from '../services/catalog.service.js';
import {
  deleteMemberLesson,
  getMemberDue,
  getMemberLessons,
  getMemberMonthlyFee,
  getMembers,
  updateMemberDue,
  updateMemberLessons,
  updateMemberMonthlyFee,
} from '../services/member.service.js';
import useResource from '../hooks/useResource.js';
import { ErrorMessage, PageHeading, Resource } from '../components/Feedback.jsx';
import EditForm, { amountField } from '../components/EditForm.jsx';
import Icon from '../components/Icon.jsx';
import DuesTracker from '../components/DuesTracker.jsx';

function Lessons({ memberId }) {
  const options = useResource(getLessonTypes);
  const loadLessons = useCallback((options) => getMemberLessons(memberId, options), [memberId]);
  const lessons = useResource(loadLessons);
  const [notice, setNotice] = useState('');
  const [removeError, setRemoveError] = useState(null);

  async function removeLesson(lesson) {
    // Sadece bu ders kaydı silinir; üye, oturumlar ve diğer dersleri korunur.
    const ok = window.confirm(`${lesson.name} ders kaydı bu üyeden kaldırılsın mı? Üye ve diğer ders kayıtları korunur.`);
    if (!ok) return;
    setNotice('');
    setRemoveError(null);
    try {
      await deleteMemberLesson(memberId, lesson.id);
      setNotice(`${lesson.name} kaydı kaldırıldı.`);
      lessons.reload();
    } catch (error) {
      setRemoveError(error);
    }
  }
  return (
    <section className="panel form-panel">
      <h2>Kayıtlı ders türleri</h2>
      <p className="muted">
        Üyenin ders türü kayıtlarıdır. Belirli bir oturuma üye eklemek için Ders Programı’nda “Üyeler”e basın.
      </p>
      {notice && (
        <p className="success" role="status">
          {notice}
        </p>
      )}
      <Resource resource={options}>
        {(items) => (
          <Resource resource={lessons}>
            {(data) => (
              <>
                {data.lessons.length ? (
                  <ul className="lesson-list">
                    {data.lessons.map((lesson) => (
                      <li key={lesson.id}>
                        <span>{lesson.name}</span>
                        <button
                          type="button"
                          className="text-button danger"
                          onClick={() => removeLesson(lesson)}
                          aria-label={`${lesson.name} kaydını kaldır`}
                        >
                          Kaydı kaldır
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="selection-summary">Bu üyenin henüz ders kaydı yok.</p>
                )}
                <ErrorMessage error={removeError} />
                <EditForm
                  initial={{ lessonTypeIds: data.lessons.map((lesson) => lesson.id) }}
                  fields={[
                    {
                      name: 'lessonTypeIds',
                      label: 'Ders seçimi',
                      type: 'checks',
                      options: items,
                      help: 'Tüm seçimleri kaldırıp kaydetmek, üyenin tüm ders kayıtlarını kaldırır.',
                    },
                  ]}
                  onSave={async (values) => {
                    await updateMemberLessons(memberId, values.lessonTypeIds);
                    setNotice('Ders kayıtları güncellendi.');
                    lessons.reload();
                  }}
                />
              </>
            )}
          </Resource>
        )}
      </Resource>
    </section>
  );
}
// Ayın aidatı üye numarası ve dönem bilgisiyle bulunur.
function PeriodDue({ memberId, period, onSaved }) {
  const loadDue = useCallback(
    (options) => getMemberDue(memberId, period, options),
    [memberId, period],
  );
  const due = useResource(loadDue);
  const [notice, setNotice] = useState('');
  return (
    <Resource resource={due}>
      {(data) => (
        <>
          <div className="due-state">
            <span
              className={`badge ${data.isRecorded ? (data.isPaid ? 'paid' : 'unpaid') : 'unrecorded'}`}
            >
              {!data.isRecorded ? 'Henüz kaydedilmedi' : data.isPaid ? 'Ödendi' : 'Ödenmedi'}
            </span>
            <strong>{money(data.amount)}</strong>
          </div>
          <p className="muted">
            {data.isRecorded
              ? 'Bu dönemin tutarı ve ödeme durumu kayıtlı.'
              : 'Gösterilen tutar aylık aidat önerisidir. Henüz dönem veya ödeme kaydı oluşmadı.'}
          </p>
          {notice && (
            <p className="success" role="status">
              {notice}
            </p>
          )}
          <EditForm
            initial={{ amount: data.amount, isPaid: data.isPaid }}
            fields={[
              amountField('amount', 'Dönem tutarı (₺)'),
              { name: 'isPaid', label: 'Bu dönem ödendi', type: 'checkbox' },
            ]}
            label="Dönem kaydını kaydet"
            onSave={async (values) => {
              await updateMemberDue(memberId, period, values);
              setNotice('Dönem tutarı ve ödeme durumu kaydedildi.');
              due.reload();
              onSaved?.();
            }}
          />
        </>
      )}
    </Resource>
  );
}
function Dues({ memberId, onSaved }) {
  const loadMonthlyFee = useCallback(
    (options) => getMemberMonthlyFee(memberId, options),
    [memberId],
  );
  const monthly = useResource(loadMonthlyFee);
  const [period, setPeriod] = useState(studioDate().slice(0, 7));
  const [notice, setNotice] = useState('');
  const [dueRevision, setDueRevision] = useState(0);
  return (
    <div className="dues-grid">
      <section className="panel form-panel">
        <h2>Aylık aidat tanımı</h2>
        <p className="muted">
          Yeni dönemlere önerilecek tutar. Kaydetmek ödeme kaydı oluşturmaz; kayıtlı dönemleri
          değiştirmez.
        </p>
        {notice && (
          <p className="success" role="status">
            {notice}
          </p>
        )}
        <Resource resource={monthly}>
          {(data) => (
            <>
              <p className="amount-display">
                {money(data.monthlyFee)} <small>/ ay</small>
              </p>
              <EditForm
                initial={{ monthlyFee: data.monthlyFee }}
                fields={[amountField('monthlyFee', 'Aylık aidat (₺)')]}
                onSave={async (values) => {
                  await updateMemberMonthlyFee(memberId, values.monthlyFee);
                  setNotice('Aylık aidat tanımı güncellendi.');
                  monthly.reload();
                  setDueRevision((v) => v + 1);
                }}
              />
            </>
          )}
        </Resource>
      </section>
      <section className="panel form-panel">
        <h2>Dönem ödemesi</h2>
        <label className="field period-field">
          <span>Aidat dönemi</span>
          <input
            type="month"
            min="0001-01"
            max="9999-12"
            required
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
          />
        </label>
        {/^\d{4}-(0[1-9]|1[0-2])$/.test(period) && Number(period.slice(0, 4)) > 0 ? (
          <PeriodDue key={`${period}:${dueRevision}`} memberId={memberId} period={period} onSaved={onSaved} />
        ) : (
          <div className="feedback empty">Ödeme bilgisi için geçerli bir dönem seçin.</div>
        )}
      </section>
    </div>
  );
}
export default function MemberRecordsPage({ kind, memberId }) {
  const members = useResource(getMembers);
  const [revision, setRevision] = useState(0);
  const [trackerRevision, setTrackerRevision] = useState(0);
  const isDues = kind === 'dues';
  return (
    <>
      <PageHeading
        title={isDues ? 'Aidatlar' : 'Ders Kayıtları'}
        description={
          isDues
            ? 'Üye aidatlarını ve aylık ödeme durumlarını takip edin.'
            : 'Üyelerin katıldığı ders türlerini yönetin.'
        }
      >
        <button
          className="button secondary"
          onClick={() => {
            members.reload();
            setRevision((v) => v + 1);
            setTrackerRevision((v) => v + 1);
          }}
        >
          <Icon name="refresh" size={17} />
          Yenile
        </button>
      </PageHeading>
      <Resource resource={members} empty="İşlem yapmak için önce Üyeler ekranından üye ekleyin.">
        {(items) => {
          const selected = memberId
            ? items.find((member) => member.id === Number(memberId))
            : items[0];
          return (
            <>
              {isDues && (
                <DuesTracker
                  members={items}
                  refreshKey={trackerRevision}
                  onChanged={() => setRevision((v) => v + 1)}
                />
              )}
              <section className="panel filter-panel">
                <label className="field member-picker">
                  <span>İşlem yapılacak üye</span>
                  <select
                    value={selected?.id || ''}
                    onChange={(e) => {
                      window.location.hash = `${kind}/${e.target.value}`;
                    }}
                  >
                    <option value="" disabled>
                      Üye seçin
                    </option>
                    {items.map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.name} · #{member.id}
                      </option>
                    ))}
                  </select>
                </label>
              </section>
              {selected ? (
                <div key={`${selected.id}:${revision}`}>
                  {isDues ? <Dues memberId={selected.id} onSaved={() => setTrackerRevision((v) => v + 1)} /> : <Lessons memberId={selected.id} />}
                </div>
              ) : (
                <div className="feedback empty">
                  İstenen üye bulunamadı. Listeden bir üye seçin.
                </div>
              )}
            </>
          );
        }}
      </Resource>
    </>
  );
}
