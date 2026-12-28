// Salon, eğitmen ve ders türlerini ortak bir liste yapısıyla gösterir; karta basınca düzenleme ve silme panelde açılır.
import { useCallback, useState } from 'react';
import { money } from '../api.js';
import {
  createLessonType,
  createRoom,
  deleteLessonType,
  deleteRoom,
  getLessonTypes,
  getRooms,
  updateLessonType,
  updateRoom,
} from '../services/catalog.service.js';
import {
  createTrainer,
  deleteTrainer,
  getTrainerFee,
  getTrainers,
  updateTrainer,
  updateTrainerFee,
} from '../services/trainer.service.js';
import useResource from '../hooks/useResource.js';
import { ErrorMessage, PageHeading, Resource } from '../components/Feedback.jsx';
import EditForm, { amountField, nameField } from '../components/EditForm.jsx';
import Icon from '../components/Icon.jsx';
import SidePanel from '../components/SidePanel.jsx';

// Sayfa türüne göre başlık, liste ve ekle/güncelle/sil servisleri seçilir.
// Üç sayfa aynı bileşeni kullanır; fark sadece bu ayarlardadır.
const catalogs = {
  rooms: {
    title: 'Salonlar',
    singular: 'Salon',
    load: getRooms,
    create: (values) => createRoom(values.name),
    update: updateRoom,
    remove: deleteRoom,
    description: 'Stüdyonuzdaki ders alanları.',
    icon: 'rooms',
  },
  trainers: {
    title: 'Eğitmenler',
    singular: 'Eğitmen',
    load: getTrainers,
    // Yeni eğitmen eklenirken saatlik ücret de istenir.
    create: (values) => createTrainer(values.name, values.hourlyFee),
    update: updateTrainer,
    remove: deleteTrainer,
    description: 'Eğitmen kadrosu ve saatlik ücret bilgileri.',
    icon: 'trainers',
  },
  lessons: {
    title: 'Ders Türleri',
    singular: 'Ders türü',
    load: getLessonTypes,
    create: (values) => createLessonType(values.name),
    update: updateLessonType,
    remove: deleteLessonType,
    description: 'Program ve üye kayıtlarında kullanılan dersler.',
    icon: 'lessons',
  },
};

function TrainerFee({ trainer }) {
  const loadFee = useCallback((options) => getTrainerFee(trainer.id, options), [trainer.id]);
  const fee = useResource(loadFee);
  const [notice, setNotice] = useState('');
  return (
    <section className="panel-section">
      <h3>Saatlik ücret</h3>
      <p className="muted">Saatlik çalışma ücreti. Üye aidatından bağımsızdır.</p>
      {notice && (
        <p className="success" role="status">
          {notice}
        </p>
      )}
      <Resource resource={fee}>
        {(data) => (
          <>
            <p className="amount-display">
              {money(data.hourlyFee)} <small>/ saat</small>
            </p>
            <EditForm
              initial={{ hourlyFee: data.hourlyFee }}
              fields={[amountField('hourlyFee', 'Saatlik ücret (₺)')]}
              onSave={async (values) => {
                await updateTrainerFee(trainer.id, values.hourlyFee);
                setNotice('Eğitmenin saatlik ücreti güncellendi.');
                fee.reload();
              }}
            />
          </>
        )}
      </Resource>
    </section>
  );
}

// Ekleme ve düzenleme için ortak form. item varsa düzenleme, yoksa yeni kayıt.
function CatalogEditor({ kind, config, item, onSaved, onCancel }) {
  const fields = [{ ...nameField, label: `${config.singular} adı` }];
  if (kind === 'trainers' && !item) fields.push(amountField('hourlyFee', 'Saatlik ücret (₺)'));
  return (
    <EditForm
      initial={
        kind === 'trainers' && !item ? { name: '', hourlyFee: '' } : { name: item?.name ?? '' }
      }
      fields={fields}
      label={item ? 'Değişiklikleri kaydet' : `${config.singular} ekle`}
      onCancel={onCancel}
      onSave={async (values) => {
        const saved = await (item ? config.update(item.id, values.name) : config.create(values));
        onSaved(saved, Boolean(item));
      }}
    />
  );
}

export default function CatalogPage({ kind }) {
  const config = catalogs[kind];
  const items = useResource(config.load);
  // panel: null = kapalı, 'new' = yeni kayıt formu, 'view' = düğmeler, 'edit' = düzenleme formu
  const [panel, setPanel] = useState(null);
  const closePanel = useCallback(() => setPanel(null), []);
  const newLabel = `Yeni ${config.singular.toLocaleLowerCase('tr-TR')}`;
  const [notice, setNotice] = useState('');
  const [actionError, setActionError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  async function handleDelete(item) {
    const ok = window.confirm(`${item.name} (#${item.id}) silinsin mi? Bu işlem geri alınamaz.`);
    if (!ok) return;
    setDeletingId(item.id);
    setNotice('');
    setActionError(null);
    try {
      const deleted = await config.remove(item.id);
      setPanel(null);
      setNotice(`${deleted.name} silindi.`);
      items.reload();
    } catch (error) {
      // Kayıt kullanımdaysa API 409 ve "önce oturumları taşıyın" mesajı döner; burada gösterilir.
      setActionError(error);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <>
      <PageHeading title={config.title} description={config.description}>
        <button
          className="button secondary icon-only"
          aria-label="Yenile"
          title="Yenile"
          onClick={items.reload}
        >
          <Icon name="refresh" size={17} />
        </button>
        <button
          className="button primary"
          onClick={() => {
            setPanel({ mode: 'new' });
            setNotice('');
            setActionError(null);
          }}
        >
          <Icon name="plus" size={18} />
          {newLabel}
        </button>
      </PageHeading>
      {notice && (
        <p className="success" role="status">
          {notice}
        </p>
      )}
      <div className={panel ? 'split is-open' : 'split'}>
        <Resource resource={items} empty={`Henüz kayıt yok. "${newLabel}" ile ekleyebilirsiniz.`}>
          {(data) => (
            <div className="catalog-grid">
              {data.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  className={
                    panel?.item?.id === item.id ? 'catalog-card is-selected' : 'catalog-card'
                  }
                  onClick={() => {
                    setPanel({ mode: 'view', item });
                    setNotice('');
                    setActionError(null);
                  }}
                >
                  <span className="catalog-icon">
                    <Icon name={config.icon} size={25} />
                  </span>
                  <strong>{item.name}</strong>
                  <Icon name="arrow" size={18} />
                </button>
              ))}
            </div>
          )}
        </Resource>
        {panel && (
          <SidePanel
            title={panel.item?.name ?? newLabel}
            subtitle={panel.item ? `${config.singular} no #${panel.item.id}` : undefined}
            onClose={closePanel}
          >
            {panel.mode === 'view' ? (
              <>
                <div className="panel-actions">
                  <button
                    className="button primary"
                    onClick={() => setPanel({ mode: 'edit', item: panel.item })}
                  >
                    Düzenle
                  </button>
                  <button
                    className="button danger-button"
                    disabled={deletingId === panel.item.id}
                    onClick={() => handleDelete(panel.item)}
                  >
                    {deletingId === panel.item.id ? 'Siliniyor…' : `${config.singular} sil`}
                  </button>
                  <ErrorMessage error={actionError} />
                </div>
                {kind === 'trainers' && <TrainerFee key={panel.item.id} trainer={panel.item} />}
              </>
            ) : (
              <CatalogEditor
                key={panel.item?.id || 'new'}
                kind={kind}
                config={config}
                item={panel.item}
                onCancel={() => setPanel(panel.item ? { mode: 'view', item: panel.item } : null)}
                onSaved={(saved, wasUpdate) => {
                  setPanel({ mode: 'view', item: saved });
                  setNotice(`${saved.name} ${wasUpdate ? 'güncellendi' : 'eklendi'}.`);
                  items.reload();
                }}
              />
            )}
          </SidePanel>
        )}
      </div>
    </>
  );
}
