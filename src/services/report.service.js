// Tahsilat raporunu API'den alır; CSV dosyasının indirme adresini üretir.
import { API_URL, request } from '../api.js';

export function getCollectionReport(date, options) {
  const suffix = date ? `?date=${date}` : '';
  return request(`/api/reports/getCollectionReport${suffix}`, options);
}

// CSV bir JSON yanıtı değil, dosyadır. Bu yüzden fetch ile değil, bağlantı (a href) ile indirilir.
export function collectionCsvUrl(date) {
  const suffix = date ? `?date=${date}` : '';
  return `${API_URL}/api/reports/exportCollectionCsv${suffix}`;
}
