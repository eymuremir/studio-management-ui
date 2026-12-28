// Üye listesini ve aramayı gösterir. Satıra basınca üyenin düğmeleri sağdaki panelde açılır.
import { useCallback, useState } from 'react';
import {
  createMember,
  deleteMember,
  getMemberById,
  getMembers,
  updateMember,
} from '../services/member.service.js';
import useResource from '../hooks/useResource.js';
import { ErrorMessage, PageHeading, Resource } from '../components/Feedback.jsx';
import EditForm, { nameField } from '../components/EditForm.jsx';
import Icon from '../components/Icon.jsx';
import SidePanel from '../components/SidePanel.jsx';

function MemberEditor({ id, onSaved, onCancel }) {
  const loadMember = useCallback((options) => getMemberById(id, options), [id]);
  const member = useResource(id ? loadMember : null);
  const form = (data) => (
    <EditForm
      initial={{ name: data.name }}
      fields={[nameField]}
      label={id ? 'Üyeyi güncelle' : 'Üyeyi ekle'}
      onCancel={onCancel}
      onSave={async (values) => {
        // Üye numarası varsa mevcut kaydı güncelleriz, yoksa yeni üye ekleriz.
        const saved = await (id ? updateMember(id, values.name) : createMember(values.name));
        onSaved(saved);
      }}
    />
  );
  return id ? <Resource resource={member}>{form}</Resource> : form({ name: '' });
}
export default function MembersPage({ startCreating = false }) {
  // Sayfa listeyi getMembers ile ister; yükleme ve hata durumlarını useResource izler.
  const members = useResource(getMembers);
  const [query, setQuery] = useState('');
  // panel: null = kapalı, 'new' = yeni üye formu, 'view' = düğmeler, 'edit' = düzenleme formu
  const [panel, setPanel] = useState(startCreating ? { mode: 'new' } : null);
  const closePanel = useCallback(() => setPanel(null), []);
  const [notice, setNotice] = useState('');
  const [deleteError, setDeleteError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  async function handleDelete(member) {
    // Silmeden önce kullanıcıya hangi kaydın (ad + numara) silineceği sorulur.
    const ok = window.confirm(
      `${member.name} (#${member.id}) silinsin mi?\nÜyenin ders kayıtları ve aidatları da silinir. Bu işlem geri alınamaz.`,
    );
    if (!ok) return;
    setDeletingId(member.id);
    setNotice('');
    setDeleteError(null);
    try {
      const deleted = await deleteMember(member.id);
      setPanel(null);
      setNotice(`${deleted.name} (#${deleted.id}) silindi.`);
      // Silme başarılı olunca liste API'den yeniden alınır; silinen kayıt geri gelmez.
      members.reload();
    } catch (error) {
      setDeleteError(error);
    } finally {
      setDeletingId(null);
    }
  }
  return (
    <>
      <PageHeading
        title="Üyeler"
        description="Üye bilgilerini görüntüleyin, yeni üyelerinizi kaydedin."
      >
        <button
          className="button secondary icon-only"
          aria-label="Yenile"
          title="Yenile"
          onClick={members.reload}
        >
          <Icon name="refresh" size={17} />
        </button>
        <button
          className="button primary"
          onClick={() => {
            setPanel({ mode: 'new' });
            setNotice('');
            setDeleteError(null);
          }}
        >
          <Icon name="plus" size={18} />
          Yeni üye
        </button>
      </PageHeading>
      {notice && (
        <p className="success" role="status">
          {notice}
        </p>
      )}
      <div className={panel ? 'split is-open' : 'split'}>
        <section className="panel">
          <div className="panel-heading">
            <h2>Üye listesi</h2>
            <label className="field search-field">
              <span>Üye ara</span>
              <input
                type="search"
                placeholder="Ad veya üye no…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
          </div>
          <Resource
            resource={members}
            empty="Henüz üye bulunmuyor. Yeni üye butonuyla ilk kaydı oluşturabilirsiniz."
          >
            {(data) => {
              const term = query.trim().replace(/^#/, '').toLocaleLowerCase('tr-TR');
              const filtered = data.filter(
                (member) =>
                  member.name.toLocaleLowerCase('tr-TR').includes(term) ||
                  String(member.id) === term,
              );
              return filtered.length ? (
                <div
                  className="table-scroll compact-table"
                  role="region"
                  aria-label="Üye listesi"
                  tabIndex="0"
                >
                  <table>
                    <thead>
                      <tr>
                        <th>Üye</th>
                        <th>Üye no</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((member) => (
                        <tr
                          key={member.id}
                          className={
                            panel?.member?.id === member.id
                              ? 'select-row is-selected'
                              : 'select-row'
                          }
                          onClick={() => {
                            setPanel({ mode: 'view', member });
                            setNotice('');
                            setDeleteError(null);
                          }}
                        >
                          <td className="lesson-name">
                            {/* Klavyeyle de seçilebilsin diye ad bir düğmedir; tıklama satıra iletilir. */}
                            <button type="button" className="row-select">
                              <span className="initial">{member.name.slice(0, 1)}</span>
                              {member.name}
                            </button>
                          </td>
                          <td>#{member.id}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="feedback empty" role="status">
                  Aramanızla eşleşen üye bulunamadı.
                </div>
              );
            }}
          </Resource>
        </section>
        {panel && (
          <SidePanel
            title={panel.member?.name ?? 'Yeni üye'}
            subtitle={panel.member ? `Üye no #${panel.member.id}` : 'Ad ve soyadı girip kaydedin.'}
            onClose={closePanel}
          >
            {panel.mode === 'view' ? (
              <div className="panel-actions">
                <button
                  className="button primary"
                  onClick={() => setPanel({ mode: 'edit', member: panel.member })}
                >
                  Düzenle
                </button>
                <a className="button secondary" href={`#registrations/${panel.member.id}`}>
                  <Icon name="check" size={17} />
                  Ders kayıtları
                </a>
                <a className="button secondary" href={`#dues/${panel.member.id}`}>
                  <Icon name="dues" size={17} />
                  Aidatlar
                </a>
                <button
                  className="button danger-button"
                  disabled={deletingId === panel.member.id}
                  onClick={() => handleDelete(panel.member)}
                >
                  {deletingId === panel.member.id ? 'Siliniyor…' : 'Üyeyi sil'}
                </button>
                <ErrorMessage error={deleteError} />
              </div>
            ) : (
              <MemberEditor
                key={panel.member?.id || 'new'}
                id={panel.member?.id}
                onCancel={() =>
                  setPanel(panel.member ? { mode: 'view', member: panel.member } : null)
                }
                onSaved={(member) => {
                  setPanel({ mode: 'view', member });
                  setQuery('');
                  setNotice(`${member.name} kaydedildi.`);
                  // Kayıt başarılı olunca listeyi API'den yeniden alırız.
                  members.reload();
                }}
              />
            )}
          </SidePanel>
        )}
      </div>
    </>
  );
}
