// Her sayfanın altında görünen ortak alt bilgiyi gösterir.
import { studio } from '../data/studioData.js';

export default function AppFooter() {
  return <footer className="app-footer"><span>{studio.name} · Yönetim paneli</span><span>İZTÜ · Studio Management</span></footer>;
}
