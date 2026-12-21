# Pulse Studio Yönetim Paneli

- Hazırlayan: Emir Eymür
- Ders: BPR215 İnternet Programcılığı I
- Kullanıcı: Stüdyo yöneticisi

## Salonlar ve dersler

- Salon 1: Reformer
- Salon 2: Mat Pilates
- Salon 3: Yoga

Pulse Studio, pilates ve yoga dersleri veren bir stüdyonun yönetim panelidir. Yönetici bugünkü dersleri, üyeleri, eğitmenleri ve aidatları tek ekrandan takip eder.

## Teknik bilgiler

- Node.js: 22.12 veya üzeri (geliştirmede v26.15.0) | npm: 11.21.3
- react: 19.3.1 | react-dom: 19.3.1
- vite: 8.4.1 | @vitejs/plugin-react: 6.3.1
- Dil ve stil: JavaScript, JSX, CSS
- Branch'ler: main, developer
- Backend: [Studio Management API](https://github.com/goncakoprulu/studio-management-api) (.NET 10, `http://localhost:5050`)

## Arayüzde yaptığım değişiklikler (developer branch)

- Sol menü (`Sidebar`) ve üst çubuk (`Toolbar`) kaldırıldı; yerine üstte yatay menü `TopNav.jsx` yazıldı. Mobilde menü hamburger düğmesiyle açılır.
- `studio-theme.css` pembe-mor "enerjik fitness" temasıyla baştan yazıldı. Renkler dosyanın başındaki CSS değişkenlerinde (`--pink`, `--violet`, `--ink`).
- Stüdyo adı `src/data/studioData.js` dosyasından gelir; menü, alt bilgi ve sekme başlığı bu dosyayı okur.
- Servisler, `api.js` ve backend değiştirilmedi; tüm API istekleri önceki gibi çalışır.

---

## Proje hakkında (başlangıç README)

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
- `src/layouts/DashboardLayout.jsx`: Üst menü (TopNav), sayfa içeriği ve footer için ortak yerleşim; mobilde menünün açılıp kapanmasını yönetir.
- `src/components/`: TopNav, StatCard ve ScheduleTable gibi tekrar kullanılan parçalar.
- `src/services/`: İstek adresleri, HTTP yöntemleri ve gönderilecek veri; her konu kendi servisinde.
  - `dashboard.service.js` genel bakış özetini, `session.service.js` ders programını ve oturum işlemlerini yönetir.
  - `member.service.js` üyeler, ders kayıtları ve aidatları; `trainer.service.js` eğitmenleri ve ücretlerini yönetir.
  - `catalog.service.js` salonları ve ders türlerini listeler.
- `src/data/studioData.js`: Stüdyonun adı; menü, alt bilgi ve sekme başlığı buradan okur.
- `src/api.js`: Ortak API adresi, HTTP isteği ve hata işleme.
- `src/hooks/useResource.js`: Bir servis fonksiyonunu çalıştırır; yükleme, hata, iptal ve yenileme durumlarını yönetir.
- `src/studio-theme.css`: Renk, tipografi ve ortak görsel kimlik.

Örneğin üye listesini takip etmek için `MembersPage.jsx` → `getMembers()` (`member.service.js`) → `request()` (`api.js`) yolunu izleyin. Tarayıcıda Geliştirici Araçları → Network → Fetch/XHR bölümünde üye listesi için `GET /api/members/getMembers`, tek üye için `GET /api/members/getMemberById/1`, yeni üye için `POST /api/members/createMember` görünür. Servis adı ile URL’deki işlem adı aynıdır. Yeni bir istek eklerken adresi sayfaya değil ilgili servise yazın. Servis sözleşmesini kontrol etmek için `npm test` çalıştırın.

## Genel Bakış’ta hızlı işlemler

- **Yeni oturum** ve **Yeni üye** bağlantıları ilgili formu açar.
- **Bugünkü oturumlar** bölümünde salon seçimi, yüklenen listeyi ek bir API isteği olmadan filtreler.
- Üye listesindeki arama, ad veya tam üye numarasıyla çalışır.
