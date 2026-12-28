# Flow Studio Yönetim Paneli (UI)

- Hazırlayan: Emir Eymür
- Dersler: İnternet Programcılığı I (BPR215) · Yazılım Mimarisi
- Kullanıcı: Stüdyo yöneticisi
- API reposu: [eymuremir/studio-management-api](https://github.com/eymuremir/studio-management-api)

Flow Studio, pilates ve yoga dersleri veren bir stüdyonun yönetim panelidir. Yönetici üyeleri, salonları, eğitmenleri, ders türlerini, ders programını, üye ders kayıtlarını ve aidatları yönetir; haftalık ve aylık tahsilatı bekleyen aidatlardan ayrı görür ve raporu CSV (Excel) olarak indirir. Arayüz verinin tamamını kendi çalıştırdığımız API üzerinden alır; Supabase'e doğrudan bağlanmaz.

## Salonlar ve dersler

- Salon 1: Reformer
- Salon 2: Mat Pilates
- Salon 3: Yoga

## Başlangıç projesi

Bu repo, öğretim elemanının [studio-management-starter](https://github.com/goncakoprulu/studio-management-starter) reposundan başlatıldı. `main` dalı başlangıç kodudur; benim değişikliklerim `developer` dalındadır ve PR ile `main`'e alınır. Hazır gelen kısımlar aşağıda "Başlangıç projesinden gelen bilgiler" başlığı altında korunmuştur.

## Çalıştırma

1. Önce API'yi çalıştırın: [studio-management-api README](https://github.com/eymuremir/studio-management-api#readme) (Supabase bağlantısı dahil).
2. Bu repoda Node.js 22.12 veya üzeriyle:

   ```sh
   npm ci
   npm run dev
   ```

3. Paneli [http://localhost:5173](http://localhost:5173) adresinde açın. API başka adresteyse `.env.example` dosyasını `.env.local` olarak kopyalayıp `VITE_API_URL` değerini değiştirin.
4. Kontrol: `npm test` (servislerin doğru adres, yöntem ve veriyle istek gönderdiğini sınar), `npm run build`.

## Teknik bilgiler

- react 19.3.1 · react-dom 19.3.1 · vite 8.4.1 · @vitejs/plugin-react 6.3.1
- Node.js 22.12+ (geliştirmede v26.15.0) · npm 11.21.3
- Dil ve stil: JavaScript, JSX, CSS · Dallar: `main`, `developer`

## Kendi katkılarım

| Alan | Hazır gelen | Benim eklediğim / değiştirdiğim |
| --- | --- | --- |
| Tasarım | Yeşil-bakır tema, sol menü (`Sidebar`) + üst çubuk (`Toolbar`) | "Orman" teması (`studio-theme.css`), solda simgeli ince menü `NavRail.jsx`, telefonda üst çubuk + açılır menü (Escape / arka plan ile kapanır), seçilen kaydın düğmelerini gösteren **yan panel** `SidePanel.jsx`, logo `Logo.jsx`, stüdyo adı `src/data/studioData.js` |
| Üyeler | Listeleme, arama, ekleme, düzenleme | **Silme**: onay penceresi, kimliğe (id) göre silme, sonuç/hata mesajı |
| Salon, Eğitmen, Ders Türü | Sadece listeleme (+ eğitmen ücreti) | **Ekleme, düzenleme, silme** (`CatalogPage.jsx` tek bileşen üç sayfa); kayıt kullanımdaysa API'nin 409 mesajı gösterilir |
| Ders Programı | Listeleme, filtre, ekleme, düzenleme | **Oturum silme** (seçilen oturumun yan panelinden); **oturuma üye ekleme ve yanlış kaydı kaldırma** (`SessionMembers.jsx`); salon veya eğitmen doluysa API'nin 409 mesajı gösterilir |
| Ders Kayıtları | Kutucuklarla toplu güncelleme | Her ders için **"Kaydı kaldır"** (sadece o kayıt silinir) |
| Aidatlar | Tek üye + tek dönem formu | **Aidat takibi** paneli (`DuesTracker.jsx`): dönem/durum filtresi, yeni aidat, ödendi ↔ bekliyor, silme, ödeme tarihi sütunu |
| Raporlar | — | **Raporlar** sayfası (`ReportsPage.jsx`): bu hafta / bu ay tahsilat, bekleyen aidat; **CSV indirme** (ek özellik) |
| Servisler | dashboard, session, member, trainer, catalog | `due.service.js`, `report.service.js` ve mevcut servislere yeni create/update/delete istekleri; hepsine test |

Her yeni istek ilgili servis dosyasından yapılır; sayfalar adres yazmaz. Örnek akış: `MembersPage.jsx` → `deleteMember(id)` (`member.service.js`) → `request()` (`api.js`) → `DELETE /api/members/deleteMember/{id}`.

---

## Başlangıç projesinden gelen bilgiler

İzmir Tınaztepe Üniversitesi BPR215 dersinde kullanılan React + Vite stüdyo yönetim paneli. Genel Bakış, Ders Programı, Üyeler ve üye işlemleri, Salonlar, Eğitmenler ve Ders Türleri ekranlarını içerir.

## Yerelde çalıştırma

1. [Studio Management API](https://github.com/goncakoprulu/studio-management-api) projesini başlatın. Windows’ta Visual Studio’da `http` profilini seçin; terminalde proje klasöründen `dotnet run --launch-profile http` kullanabilirsiniz.
2. [Swagger’ı açın](http://localhost:5050/swagger/index.html). `GET /api/dashboard/getDashboardSummary` isteğinin JSON döndürdüğünü kontrol edin.
3. Node.js 22.12 veya üzeriyle bu deponun kökünde `npm ci`, ardından `npm run dev` çalıştırın. Paneli [localhost:5173](http://localhost:5173) adresinde açın.
4. API başka adreste çalışıyorsa `.env.example` dosyasını örnek alıp `.env.local` dosyasında `VITE_API_URL` değerini değiştirin ve Vite’ı yeniden başlatın. Bu adrese `/api` veya `/swagger` eklemeyin. Frontend adresi değişirse API’nin izinli CORS adreslerini de kontrol edin.

Üretim derlemesini kontrol etmek için: `npm run build`.

### Önceki sürümden geçiş

API ve UI depolarını birlikte güncelleyin. Çalışan API’yi durdurup güncel sürümü yeniden başlatın; ardından UI’ı yeniden çalıştırın. UI yalnızca işlem adı açıkça yazan adresleri kullanır. Örneğin üye listesi `GET /api/members/getMembers` isteğiyle gelir. Eski kısa adres için bir yedek istek gönderilmez.

Doğrulamak için Swagger’da `GET /api/members/getMembers` isteğini çalıştırın. Ardından tarayıcıda **Network → Fetch/XHR** açıkken **Üyeler** sayfasını açın. Aynı isteği seçip **Response** içindeki üyeleri ekrandaki listeyle karşılaştırın. Bu kontrolü API’nin yerel çalışma modunda yapın; herkese açık demo modu üye listesini göstermez.


## Dosya düzeni

- `src/pages/`: Sayfaların içerikleri ve ekran akışları.
- `src/layouts/DashboardLayout.jsx`: Menü (NavRail), sayfa içeriği ve footer için ortak yerleşim; mobilde menünün açılıp kapanmasını yönetir.
- `src/components/`: NavRail, SidePanel, Logo, StatCard ve ScheduleTable gibi tekrar kullanılan parçalar.
- `src/services/`: İstek adresleri, HTTP yöntemleri ve gönderilecek veri; her konu kendi servisinde.
  - `dashboard.service.js` genel bakış özetini, `session.service.js` ders programını ve oturum işlemlerini yönetir.
  - `member.service.js` üyeler, ders kayıtları ve aidatları; `trainer.service.js` eğitmenleri ve ücretlerini yönetir.
  - `catalog.service.js` salonları ve ders türlerini listeler.
- `src/data/studioData.js`: Stüdyonun adı; menü, alt bilgi ve sekme başlığı buradan okur.
- `src/components/SessionMembers.jsx`: Seçilen oturumun üyeleri. `src/components/DuesTracker.jsx`: Aidat takibi paneli. `src/pages/ReportsPage.jsx`: Tahsilat raporu ve CSV indirme.
- `src/services/due.service.js`, `src/services/report.service.js`: Aidat ve rapor istekleri.
- `src/api.js`: Ortak API adresi, HTTP isteği ve hata işleme.
- `src/hooks/useResource.js`: Bir servis fonksiyonunu çalıştırır; yükleme, hata, iptal ve yenileme durumlarını yönetir.
- `src/studio-theme.css`: Renk, tipografi ve ortak görsel kimlik.

Örneğin üye listesini takip etmek için `MembersPage.jsx` → `getMembers()` (`member.service.js`) → `request()` (`api.js`) yolunu izleyin. Tarayıcıda Geliştirici Araçları → Network → Fetch/XHR bölümünde üye listesi için `GET /api/members/getMembers`, tek üye için `GET /api/members/getMemberById/1`, yeni üye için `POST /api/members/createMember` görünür. Servis adı ile URL’deki işlem adı aynıdır. Yeni bir istek eklerken adresi sayfaya değil ilgili servise yazın. Servis sözleşmesini kontrol etmek için `npm test` çalıştırın.

## Genel Bakış’ta hızlı işlemler

- **Yeni oturum** ve **Yeni üye** bağlantıları ilgili formu açar.
- **Bugünkü oturumlar** bölümünde salon seçimi, yüklenen listeyi ek bir API isteği olmadan filtreler.
- Üye listesindeki arama, ad veya tam üye numarasıyla çalışır.
