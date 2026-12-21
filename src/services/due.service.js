// Aidat takibi isteklerini toplar: listeleme, ekleme, ödendi/bekliyor değiştirme ve silme.
// Ödeme tarihi gönderilmez; API aidat ödendi yapıldığında kendisi belirler.
import { request } from '../api.js';

export function getDues({ period, status } = {}, options) {
  // Dönem veya durum seçilmişse adrese filtre olarak eklenir.
  const query = new URLSearchParams();
  if (period) query.set('period', period);
  if (status) query.set('status', status);
  const suffix = query.size ? `?${query}` : '';
  return request(`/api/dues/getDues${suffix}`, options);
}

export function createDue({ memberId, period, amount, isPaid }) {
  return request('/api/dues/createDue', {
    method: 'POST',
    body: { memberId: Number(memberId), period, amount: Number(amount), isPaid: Boolean(isPaid) },
  });
}

export function updateDueStatus(memberId, period, isPaid) {
  return request(`/api/dues/updateDueStatus/${memberId}/${period}`, { method: 'PUT', body: { isPaid } });
}

export function deleteDue(memberId, period) {
  return request(`/api/dues/deleteDue/${memberId}/${period}`, { method: 'DELETE' });
}
