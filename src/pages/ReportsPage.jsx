// Haftalık ve aylık tahsilatı, bekleyen aidatlardan ayrı gösterir. Toplamları API hesaplar;
// bu sayfa sadece gösterir. Ek özellik: raporu CSV (Excel) olarak indirme.
import { useCallback, useState } from 'react';
import { dateLabel, money, studioDate } from '../api.js';
import { collectionCsvUrl, getCollectionReport } from '../services/report.service.js';
import useResource from '../hooks/useResource.js';
import { PageHeading, Resource } from '../components/Feedback.jsx';
import Icon from '../components/Icon.jsx';

const periodLabel = (period) =>
  new Intl.DateTimeFormat('tr-TR', { month: 'long', year: 'numeric', timeZone: 'Europe/Istanbul' })
    .format(new Date(`${period}-15T12:00:00+03:00`));

function ReportCard({ tone, label, amount, count, caption }) {
  return (
    <article className={`stat-card report-card ${tone}`}>
      <div>
        <span className="stat-label">{label}</span>
        <strong className="stat-value">{money(amount)}</strong>
        <span className="stat-caption">{count} kayıt · {caption}</span>
      </div>
    </article>
  );
}

export default function ReportsPage() {
  const [date, setDate] = useState(studioDate());
  const loadReport = useCallback((options) => getCollectionReport(date, options), [date]);
  const report = useResource(loadReport);
  return (
    <>
      <PageHeading title="Raporlar" description="Tahsil edilen aidatlar ile bekleyen aidatlar ayrı gösterilir.">
        <button className="button secondary" onClick={report.reload}>
          <Icon name="refresh" size={17} />
          Yenile
        </button>
        <a className="button primary" href={collectionCsvUrl(date)} download>
          <Icon name="download" size={18} />
          CSV indir (Excel)
        </a>
      </PageHeading>
      <section className="panel filter-panel">
        <label className="field">
          <span>Rapor tarihi</span>
          <input type="date" value={date} min="0001-01-02" max="9999-12-31" onChange={(e) => setDate(e.target.value)} />
        </label>
        <p className="muted report-hint">Seçilen günün haftası (pazartesi–pazar) ve ayı hesaplanır.</p>
      </section>
      <Resource resource={report}>
        {(data) => (
          <>
            <section className="stats-grid report-grid" aria-label="Tahsilat özeti">
              <ReportCard tone="purple" label="Bu hafta tahsilat" amount={data.weekCollected} count={data.weekPaidCount}
                caption={`${dateLabel(data.weekStart)} – ${dateLabel(data.weekEnd)}`} />
              <ReportCard tone="blue" label="Bu ay tahsilat" amount={data.monthCollected} count={data.monthPaidCount}
                caption={periodLabel(data.monthPeriod)} />
              <ReportCard tone="green" label="Bekleyen aidat" amount={data.monthPending} count={data.monthPendingCount}
                caption={`${periodLabel(data.monthPeriod)} dönemi`} />
            </section>
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h2>Nasıl hesaplanıyor?</h2>
                  <p className="muted">Tahsilat: ödendi işaretlenmiş ve ödeme tarihi aralıkta olan aidatlar. Bekleyen: henüz ödenmemiş aidatlar; tahsilata eklenmez.</p>
                </div>
              </div>
              <p className="panel-footnote">
                Tüm dönemlerde bekleyen: <strong>{money(data.totalPending)}</strong> ({data.totalPendingCount} kayıt)
              </p>
            </section>
          </>
        )}
      </Resource>
    </>
  );
}
