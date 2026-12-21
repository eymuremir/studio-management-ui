// Salon, eğitmen ve ders türlerini ortak bir liste yapısıyla gösterir; ekleme, düzenleme ve silme yapar.
import { useCallback, useState } from 'react';
import { money } from '../api.js';
import {
  createLessonType, createRoom, deleteLessonType, deleteRoom, getLessonTypes, getRooms, updateLessonType, updateRoom,
} from '../services/catalog.service.js';
import {
  createTrainer, deleteTrainer, getTrainerFee, getTrainers, updateTrainer, updateTrainerFee,
} from '../services/trainer.service.js';
import useResource from '../hooks/useResource.js';
import { ErrorMessage, PageHeading, Resource } from '../components/Feedback.jsx';
import EditForm, { amountField, nameField } from '../components/EditForm.jsx';
import Icon from '../components/Icon.jsx';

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
    <section className="panel form-panel">
      <h2>{trainer.name} · Eğitmen ücreti</h2>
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
    <section className="panel form-panel">
      <h2>{item ? `${item.name} · Düzenle` : `Yeni ${config.singular.toLocaleLowerCase('tr-TR')}`}</h2>
      <EditForm
        initial={kind === 'trainers' && !item ? { name: '', hourlyFee: '' } : { name: item?.name ?? '' }}
        fields={fields}
        label={item ? 'Değişiklikleri kaydet' : `${config.singular} ekle`}
        onCancel={onCancel}
        onSave={async (values) => {
          const saved = await (item ? config.update(item.id, values.name) : config.create(values));
          onSaved(saved, Boolean(item));
        }}
      />
    </section>
  );
}

export default function CatalogPage({ kind }) {
  const config = catalogs[kind];
  const items = useResource(config.load);
  const [selected, setSelected] = useState(null);
  // editing: null = form kapalı, {} = yeni kayıt, {id, name} = düzenleme
  const [editing, setEditing] = useState(null);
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
      if (selected?.id === item.id) setSelected(null);
      if (editing?.id === item.id) setEditing(null);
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
        <button className="button secondary" onClick={items.reload}>
          <Icon name="refresh" size={17} />
          Yenile
        </button>
        <button
          className="button primary"
          onClick={() => {
            setEditing({});
            setNotice('');
            setActionError(null);
          }}
        >
          <Icon name="plus" size={18} />
          Yeni {config.singular.toLocaleLowerCase('tr-TR')}
        </button>
      </PageHeading>
      {notice && (
        <p className="success" role="status">
          {notice}
        </p>
      )}
      <ErrorMessage error={actionError} />
      {editing && (
        <CatalogEditor
          key={editing.id || 'new'}
          kind={kind}
          config={config}
          item={editing.id ? editing : null}
          onCancel={() => setEditing(null)}
          onSaved={(saved, wasUpdate) => {
            setEditing(null);
            setNotice(`${saved.name} ${wasUpdate ? 'güncellendi' : 'eklendi'}.`);
            items.reload();
          }}
        />
      )}
      <Resource resource={items} empty={`Henüz kayıt yok. "Yeni ${config.singular.toLocaleLowerCase('tr-TR')}" ile ekleyebilirsiniz.`}>
        {(data) => (
          <div className="catalog-grid">
            {data.map((item) => (
              <article key={item.id} className="catalog-card">
                <span className="catalog-icon">
                  <Icon name={config.icon} size={25} />
                </span>
                <h2>{item.name}</h2>
                {kind === 'trainers' && (
                  <button
                    className="button secondary"
                    onClick={() => setSelected(item)}
                    aria-pressed={selected?.id === item.id}
                  >
                    {selected?.id === item.id ? 'Ücret bilgisi açık' : 'Saatlik ücreti yönet'}
                  </button>
                )}
                <div className="row-actions catalog-actions">
                  <button
                    className="text-button"
                    onClick={() => {
                      setEditing(item);
                      setNotice('');
                      setActionError(null);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    aria-label={`${item.name} düzenle`}
                  >
                    Düzenle
                  </button>
                  <button
                    className="text-button danger"
                    disabled={deletingId === item.id}
                    onClick={() => handleDelete(item)}
                    aria-label={`${item.name} sil`}
                  >
                    {deletingId === item.id ? 'Siliniyor…' : 'Sil'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </Resource>
      {kind === 'trainers' && selected && <TrainerFee key={selected.id} trainer={selected} />}
    </>
  );
}
