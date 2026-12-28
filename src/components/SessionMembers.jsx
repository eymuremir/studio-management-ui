// Seçilen oturumun kayıtlı üyelerini gösterir; oturuma üye ekler ve yanlış kaydı kaldırır.
import { useCallback, useState } from 'react';
import { dateLabel } from '../api.js';
import { getMembers } from '../services/member.service.js';
import {
  addSessionMember,
  deleteSessionMember,
  getSessionMembers,
} from '../services/session.service.js';
import useResource from '../hooks/useResource.js';
import { ErrorMessage, Resource } from './Feedback.jsx';
import EditForm from './EditForm.jsx';

export default function SessionMembers({ session, onClose }) {
  // Oturum kimliği, tabloda "Üyeler" düğmesine basılan satırdan gelir.
  const loadRegistered = useCallback(
    (options) => getSessionMembers(session.id, options),
    [session.id],
  );
  const registered = useResource(loadRegistered);
  const allMembers = useResource(getMembers);
  const [notice, setNotice] = useState('');
  const [removeError, setRemoveError] = useState(null);

  async function removeMember(member) {
    const ok = window.confirm(
      `${member.name} (#${member.id}) bu oturumdan çıkarılsın mı? Üye, oturum ve diğer kayıtlar korunur.`,
    );
    if (!ok) return;
    setNotice('');
    setRemoveError(null);
    try {
      await deleteSessionMember(session.id, member.id);
      setNotice(`${member.name} oturumdan çıkarıldı.`);
      registered.reload();
    } catch (error) {
      setRemoveError(error);
    }
  }

  return (
    <section className="panel form-panel">
      <h2>Oturumun üyeleri</h2>
      <p className="muted">
        {session.lesson} · {dateLabel(session.date)} {session.time} · {session.room} ·{' '}
        {session.trainer}
      </p>
      {notice && (
        <p className="success" role="status">
          {notice}
        </p>
      )}
      <ErrorMessage error={removeError} />
      <Resource resource={registered}>
        {(data) => {
          const registeredIds = new Set(data.members.map((member) => member.id));
          return (
            <>
              {data.members.length ? (
                <ul className="lesson-list">
                  {data.members.map((member) => (
                    <li key={member.id}>
                      <span>
                        {member.name} · #{member.id}
                      </span>
                      <button
                        type="button"
                        className="text-button danger"
                        aria-label={`${member.name} #${member.id} kaydını bu oturumdan kaldır`}
                        onClick={() => removeMember(member)}
                      >
                        Kaydı kaldır
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="selection-summary">Bu oturuma henüz üye kaydedilmedi.</p>
              )}
              <Resource resource={allMembers} empty="Önce Üyeler ekranından üye ekleyin.">
                {(items) => (
                  <EditForm
                    initial={{ memberId: '' }}
                    fields={[
                      {
                        name: 'memberId',
                        label: 'Oturuma eklenecek üye',
                        type: 'select',
                        required: true,
                        // Zaten kayıtlı üyeler listede gösterilmez.
                        options: items
                          .filter((member) => !registeredIds.has(member.id))
                          .map((member) => ({
                            id: member.id,
                            name: `${member.name} · #${member.id}`,
                          })),
                      },
                    ]}
                    label="Oturuma ekle"
                    onCancel={onClose}
                    onSave={async (values) => {
                      setNotice('');
                      setRemoveError(null);
                      await addSessionMember(session.id, values.memberId);
                      setNotice('Üye oturuma eklendi.');
                      registered.reload();
                    }}
                  />
                )}
              </Resource>
            </>
          );
        }}
      </Resource>
    </section>
  );
}
