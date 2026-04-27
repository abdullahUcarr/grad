# Real-Time E-Commerce Fraud Detection Platform

Gerçek zamanlı transaction verilerini toplayan, Kafka ile işleyen, kural tabanlı fraud tespiti yapan, React dashboard üzerinde görselleştiren ve MCP üzerinden yapay zeka ajanlarına sorgu imkanı sunan uçtan uca bir e-ticaret fraud izleme platformu.

---

## Hızlı Başlangıç

Projeyi tek komutla ayağa kaldırmak için:

```bash
docker compose up -d --build
````

Temel erişim noktaları:

* Frontend: `http://localhost:3000`
* API Service (ingest): `http://localhost:8080`
* Worker Service (query): `http://localhost:8081`

Hızlı test için:

```bash
./auto-test.sh --duration=120 --rate=1 --anomaly-chance=20 --users=25 --sticky-location=true
```

Kullanıcı bazlı manuel test için:

```bash
./manual-input.sh user_1 500 Istanbul
```

---

## İçindekiler

* [1. Proje Özeti](#1-proje-özeti)
* [2. Task Gereksinimleri ile Eşleşme](#2-task-gereksinimleri-ile-eşleşme)
* [3. Sistem Mimarisi](#3-sistem-mimarisi)
* [4. Mimari Diyagram ve Akışlar](#4-mimari-diyagram-ve-akışlar)
* [5. Teknoloji Seçimleri ve Gerekçeleri](#5-teknoloji-seçimleri-ve-gerekçeleri)
* [6. Proje Yapısı](#6-proje-yapısı)
* [7. API Service](#7-api-service)
* [8. Worker Service](#8-worker-service)
* [9. MCP Server](#9-mcp-server)
* [10. Frontend](#10-frontend)
* [11. Veri Modeli ve State Management](#11-veri-modeli-ve-state-management)
* [12. Fraud Detection Motoru](#12-fraud-detection-motoru)
* [13. REST API Dokümantasyonu](#13-rest-api-dokümantasyonu)
* [14. Veri Besleme Scriptleri](#14-veri-besleme-scriptleri)
* [15. Kurulum](#15-kurulum)
* [16. Docker Compose ile Çalıştırma](#16-docker-compose-ile-çalıştırma)
* [17. Kullanım Rehberi](#17-kullanım-rehberi)
* [18. Test ve Doğrulama](#18-test-ve-doğrulama)
* [19. Troubleshooting](#19-troubleshooting)
* [20. Güvenlik, Sınırlamalar ve Ölçeklenebilirlik](#20-güvenlik-sınırlamalar-ve-ölçeklenebilirlik)
* [21. Gelecek İyileştirmeler](#21-gelecek-iyileştirmeler)
* [22. Sonuç](#22-sonuç)
* [23. Teslim Notu](#23-teslim-notu)

---

## 1. Proje Özeti

### 1.1 Projenin Amacı

Bu proje, e-ticaret platformlarında oluşan ödeme işlemlerini gerçek zamanlı olarak toplayan, işleyen, anomali/fraud tespiti yapan, görselleştiren ve yapay zeka ajanlarının sorgulayabileceği şekilde MCP üzerinden dışa açan web tabanlı bir fraud izleme platformudur. Proje, işlem verilerinin sadece saklanmasını değil; aynı zamanda kurallara dayalı olarak değerlendirilmesini, canlı olarak izlenmesini ve kullanıcı bazlı analiz edilmesini hedefler.

### 1.2 Problem Tanımı

E-ticaret sistemlerinde yüksek hacimli transaction akışları içinde şüpheli işlemleri manuel olarak takip etmek mümkün değildir. Özellikle aynı kullanıcıdan kısa sürede gelen yoğun işlem akışı, alışılmışın çok üzerinde tutarlar ve fiziksel olarak imkansız lokasyon geçişleri fraud davranışı göstergesi olabilir. Bu proje, bu tür anomalileri otomatik olarak tespit ederek sistemi hem operasyonel hem analitik açıdan destekler.

### 1.3 Kapsam

Proje aşağıdaki bileşenleri kapsar:

* işlem kabul eden bir API servisi
* kuyruğa alınan verileri işleyip fraud tespiti yapan bir worker servisi
* yapay zeka ajanları için sorgu arayüzü sunan bir MCP server
* canlı veri akışı, grafikler, uyarılar ve kullanıcı bazlı inceleme ekranları içeren bir frontend
* manuel ve otomatik veri üretimi için shell scriptleri
* Docker Compose ile tek komutta çalışan container tabanlı dağıtım yapısı

### 1.4 Temel Özellikler

* Gerçek zamanlı transaction ingest akışı
* Kafka tabanlı asenkron veri işleme
* PostgreSQL üzerinde transaction persistence
* Redis ile kullanıcı bazlı state/cache yönetimi
* Velocity, amount ve location kurallarıyla fraud tespiti
* WebSocket ile canlı akış ve fraud alarm yayını
* Dashboard, fraud radarı, kullanıcı inceleme ve işlem listesi ekranları
* Fraud işlemlerde violated rules bilgisinin gösterilmesi
* MCP tools ile `check_user_status` ve `get_recent_frauds` desteği
* Docker Compose ile tek komutla kurulum ve çalıştırma
* Manuel ve otomatik veri besleme scriptleri

### 1.5 Hedeflenen Senaryo

Bu proje; operasyon ekiplerinin fraud davranışını izlemesi, geliştiricilerin transaction akışını test etmesi ve yapay zeka ajanlarının sistemden anlamlı fraud verileri sorgulaması için tasarlanmıştır. Örnek kullanım senaryoları:

* son 1 saat içinde fraud yoğunluğunu izlemek
* belirli bir kullanıcının işlem geçmişini ve risk durumunu incelemek
* canlı akışta yeni fraud kayıtlarını anlık görmek
* MCP üzerinden son fraud kayıtlarını doğal dil ile sorgulamak

---

## 2. Task Gereksinimleri ile Eşleşme

### 2.1 Çözümün Task ile Eşleştirilmesi

Bu proje, verilen task doğrultusunda mikroservis mimarisi kullanılarak geliştirilmiştir. Sistem; API Service, Worker Service ve MCP Server olmak üzere üç backend servisi ile React tabanlı frontend’den oluşur. Ham transaction verileri API üzerinden alınır, Kafka’ya gönderilir, worker tarafından işlenir, PostgreSQL’e kaydedilir, Redis ile state yönetimi yapılır ve sonuçlar frontend ile MCP üzerinden tüketilir.

### 2.2 Karşılanan Backend Gereksinimleri

* Backend dili olarak **Java + Spring Boot** kullanılmıştır.
* Mimari olarak **microservice** yaklaşımı tercih edilmiştir.
* En az 3 servis şartı sağlanmıştır:

  * API Service
  * Worker Service
  * MCP Server
  
* Queue sistemi olarak **Apache Kafka** kullanılmıştır.
* Transaction verileri **PostgreSQL** üzerinde tutulmaktadır.
* Kullanıcı bazlı anlık state kontrolü için **Redis** kullanılmaktadır.
* Kullanıcı geçmişi ve fraud listeleme endpointleri sağlanmıştır.

### 2.3 Karşılanan Frontend Gereksinimleri

* Frontend tarafında **React** kullanılmıştır.
* Aşağıdaki ekran ve bileşenler bulunmaktadır:

  * canlı veri akış listesi
  * fraud oranlarını gösteren grafik
  * anlık uyarı paneli
  * kullanıcı bazlı detaylı analiz ekranı
  * responsive arayüz
* Ek olarak dark/light mode, risk kartı ve canlı highlight gibi UX geliştirmeleri yapılmıştır.

### 2.4 Karşılanan MCP Gereksinimleri

* MCP Server üzerinden iki tool dışa açılmıştır:

  * `check_user_status`
  * `get_recent_frauds`
  
* MCP katmanı backend query endpointleri ile entegre edilmiştir.
* Claude Desktop ile test edilmiştir.
* Tool handler yapısı ayrı dosyalara bölünerek daha temiz bir mimari kurulmuştur.

### 2.5 Karşılanan Script ve Test Gereksinimleri

* `manual-input.sh` ile belirli kullanıcı için manuel transaction gönderimi yapılabilmektedir.
* `auto-test.sh` ile süre, hız, anomaly chance ve kullanıcı sayısına göre otomatik veri üretimi yapılabilmektedir.
* Scriptler REST API üzerinden sisteme veri besler.
* Fraud senaryosu oluşturmak için kontrollü anomaly üretimi desteklenir.

### 2.6 Task Dışı Ek Geliştirmeler

Task kapsamının ötesinde aşağıdaki iyileştirmeler de eklenmiştir:

* fraud işlemler için **violated rules** gösterimi
* dashboard üzerinde **En Riskli Kullanıcılar** mini kartı
* canlı akışta yeni kayıtlar için **highlight animasyonu**
* KPI hesaplarının frontend yerine backend summary endpointleri ile desteklenmesi
* MCP handler’larının ayrı dosyalara bölünmesi
* Claude Desktop entegrasyon notlarının netleştirilmesi

---

## 3. Sistem Mimarisi

### 3.1 Genel Mimari Yaklaşım

Sistem, sorumlulukları ayrılmış mikroservis mimarisi ile tasarlanmıştır. Veri kabulü, fraud işleme, query erişimi, canlı yayın ve yapay zeka ajan entegrasyonu farklı katmanlara ayrılmıştır. Bu sayede sistem hem daha okunabilir hem de geliştirilmeye daha açık hale gelmiştir.

### 3.2 Mikroservis Yapısı

Sistem aşağıdaki servislerden oluşur:

* **API Service**: Transaction kabul eder ve Kafka’ya yayınlar.
* **Worker Service**: Kafka’dan transaction tüketir, fraud tespiti yapar, PostgreSQL’e yazar, Redis state günceller, query endpointleri ve WebSocket yayını sağlar.
* **MCP Server**: Yapay zeka ajanlarının doğal dil üzerinden sorgu yapabilmesi için tool katmanı sağlar.
* **Frontend**: Dashboard ve analiz ekranlarını sunar.
* **PostgreSQL**: Kalıcı transaction verisi
* **Redis**: Kullanıcı state ve geolocation cache
* **Kafka**: Servisler arası asenkron transaction akışı

### 3.3 Servislerin Sorumlulukları

**API Service**

* gelen transaction request’lerini validate eder
* eksik transaction id / timestamp bilgilerini hazırlar
* veriyi Kafka’ya gönderir

**Worker Service**

* Kafka consumer ile transaction alır
* velocity, amount ve location kurallarıyla fraud tespiti yapar
* sonucu PostgreSQL’e yazar
* Redis üzerinde kullanıcı state bilgisini günceller
* WebSocket ile canlı akış ve fraud alarmı yayınlar
* frontend ve MCP için query endpointleri sunar

**MCP Server**

* tool listesini yayınlar
* AI agent taleplerini backend query endpointlerine çevirir
* sonuçları agent-friendly formatta döner

**Frontend**

* canlı akış ve grafik ekranlarını gösterir
* kullanıcı bazlı analiz sağlar
* fraud kayıtlarını tablo ve KPI formatında sunar
* WebSocket üzerinden anlık değişiklikleri tüketir

### 3.4 Veri Akışının Genel Özeti

1. Kullanıcı veya test scripti API’ye transaction gönderir.
2. API Service bu veriyi Kafka topic’ine yollar.
3. Worker Service Kafka’dan mesajı tüketir.
4. Fraud detection kuralları çalıştırılır.
5. İşlem sonucu PostgreSQL’e kaydedilir.
6. Kullanıcı state ve lokasyon bilgileri Redis’te güncellenir.
7. WebSocket üzerinden frontend’e canlı veri yayılır.
8. Frontend ve MCP query endpointleri üzerinden bu verilere erişir.

### 3.5 Servisler Arası İletişim Modeli

* **API Service → Worker Service**: asenkron, Kafka üzerinden
* **Worker Service → Frontend**: HTTP + WebSocket
* **Worker Service → MCP Server**: HTTP query endpoints
* **Worker Service → PostgreSQL**: JPA persistence
* **Worker Service → Redis**: cache/state erişimi

### 3.6 Senkron ve Asenkron Katmanların Ayrımı

**Asenkron katman**

* transaction ingest
* Kafka publish / consume
* fraud işleme zinciri

**Senkron katman**

* frontend query endpoint çağrıları
* MCP tool çağrıları
* dashboard veri çekme işlemleri
* kullanıcı bazlı sorgular

Bu ayrım sayesinde sistem hem gerçek zamanlı işleme hem de kullanıcı dostu sorgulama ihtiyaçlarını birlikte karşılar.

---

## 4. Mimari Diyagram ve Akışlar

### 4.1 Yüksek Seviye Sistem Diyagramı

```text
Client / Scripts
      |
      v
 API Service  ---> Kafka ---> Worker Service ---> PostgreSQL
                               |        |
                               |        ---> Redis
                               |
                               ---> WebSocket / Query API ---> Frontend
                               |
                               ---> Query API ---> MCP Server ---> Claude Desktop
```

### 4.2 Transaction Veri Akışı

Transaction kabul akışı:

1. Request API Service’e gelir
2. Validation yapılır
3. Transaction ID ve timestamp hazırlanır
4. Kafka’ya publish edilir
5. Worker Service mesajı consume eder
6. İşlem sonucu DB’ye kaydedilir

### 4.3 Fraud Tespiti Akışı

1. Worker transaction’ı alır
2. Kullanıcının son state bilgileri Redis ve DB üzerinden değerlendirilir
3. Velocity, amount ve location kuralları çalıştırılır
4. İhlal edilen kurallar belirlenir
5. En az iki ihlal varsa işlem `FRAUD`, aksi halde `APPROVED` olur
6. `violatedRules` bilgisi de transaction ile birlikte tutulur

### 4.4 Bildirim Akışı

* Tüm işlemler `/topic/all-transactions`
* Fraud işlemler ayrıca `/topic/frauds`

Frontend bu topic’leri dinleyerek:

* canlı akış listesini
* fraud popup uyarısını
* bazı KPI güncellemelerini

anlık olarak yansıtır.

### 4.5 MCP Sorgulama Akışı

1. Claude Desktop, MCP tool çağrısı yapar
2. MCP Server ilgili handler’a yönlenir
3. Handler backend query endpointini çağırır
4. JSON cevap agent tarafından okunabilir metin formatında döner

### 4.6 Frontend Veri Tüketim Akışı

* dashboard chart: query endpoint + canlı veri
* dashboard son 50 işlem: query endpoint + canlı veri
* tüm işlemler: paginated query endpoint
* kullanıcı inceleme: user query endpoint
* fraud radarı: fraud query endpoint
* KPI kartları: backend summary endpointleri

---

## 5. Teknoloji Seçimleri ve Gerekçeleri

### 5.1 Backend Teknolojileri

Backend tarafında Java ve Spring Boot tercih edilmiştir. Bu tercih şu nedenlerle yapılmıştır:

* güçlü ekosistem
* Spring Web, Spring Data JPA, Spring Kafka, WebSocket ve validation desteği
* katmanlı yapı kurmayı kolaylaştırması
* mikroservis mimarisi için uygun olması

### 5.2 Frontend Teknolojileri

Frontend’de React kullanılmıştır. React seçiminin nedenleri:

* component bazlı yapı
* state yönetiminin kolay olması
* gerçek zamanlı UI güncellemelerine uygunluğu
* dashboard ve filtreleme ekranları için esnek geliştirme imkanı

Grafik tarafında Recharts tercih edilmiştir. Çünkü:

* React ile doğal uyum sağlar
* kurulum maliyeti düşüktür
* dashboard ihtiyaçları için yeterli seviyede görselleştirme sunar

### 5.3 Veritabanı Tercihi

Transaction verileri için PostgreSQL kullanılmıştır. Gerekçeler:

* ilişkisel veri yapısına uygunluk
* güçlü sorgu desteği
* Docker ile kolay çalıştırılabilmesi
* transaction kayıtları için güvenilir kalıcılık sağlaması

### 5.4 Kuyruk Sistemi Tercihi

Kuyruk sistemi olarak Apache Kafka kullanılmıştır. Kafka tercihinin nedenleri:

* yüksek hacimli veri akışına uygunluk
* producer/consumer yapısının net olması
* transaction ingest ile fraud işleme katmanını ayırması
* asenkron mimariyi doğal olarak desteklemesi

### 5.5 Redis / Cache Tercihi

Redis, kullanıcı bazlı anlık state kontrolü için kullanılmıştır. Gerekçeler:

* düşük gecikmeli veri erişimi
* son kullanıcı state bilgisini hızlı okuma/yazma
* velocity ve location analizlerinde pratiklik
* geolocation cache için uygun olması

### 5.6 WebSocket Tercihi

WebSocket ile canlı fraud alarmı ve transaction akışı yayınlanmaktadır. Bu tercih sayesinde:

* frontend sürekli polling yapmak zorunda kalmaz
* yeni işlem ve fraud alarmı anlık gösterilir
* canlı dashboard deneyimi sağlanır

### 5.7 MCP Tercihi

MCP Server, yapay zeka ajanlarının fraud verilerine kontrollü şekilde erişmesini sağlar. Bu yaklaşım sayesinde:

* AI araç erişimi backend’den ayrılır
* sadece tanımlı tool’lar dışa açılır
* Claude Desktop gibi istemcilerle doğal entegrasyon sağlanır

### 5.8 Docker ve Containerization Tercihi

Tüm sistem Docker Compose ile çalıştırılabilir olacak şekilde containerize edilmiştir. Bu sayede:

* kurulum kolaylaşır
* servis bağımlılıkları standartlaşır
* değerlendirici taraf için tek komutla çalışma avantajı sağlanır

### 5.9 Open API / Geocoding Kullanım Gerekçesi

Location anomaly kontrolü için şehir isimlerinin koordinata çevrilmesi gerekir. Bu nedenle geocoding yaklaşımı kullanılmıştır. Ayrıca gereksiz dış API çağrılarını azaltmak için sonuçlar Redis üzerinde cache’lenmiştir.

---

## 6. Proje Yapısı

### 6.1 Repository Yapısı

Proje kök dizininde çok servisli bir yapı ile organize edilmiştir. Her ana servis kendi klasörü altında tutulur ve Docker Compose dosyası tüm sistemi üst seviyeden yönetir.

Örnek genel yapı:

```text
kartaca/
├─ api-service/
├─ worker-service/
├─ mcp-server/
├─ frontend/
├─ docker-compose.yml
├─ manual-input.sh
├─ auto-test.sh
└─ README.md
```

### 6.2 Dizin Ağacı

Klasör yapısı servis sorumluluklarına göre ayrılmıştır:

* `api-service/`: transaction kabul ve Kafka producer katmanı
* `worker-service/`: fraud detection, persistence, query API ve WebSocket katmanı
* `mcp-server/`: MCP tools ve AI agent entegrasyonu
* `frontend/`: React dashboard uygulaması
* `manual-input.sh`: manuel veri gönderim scripti
* `auto-test.sh`: otomatik veri besleme ve anomali üretim scripti

### 6.3 Servis Bazlı Klasör Açıklamaları

**API Service**

* controller
* dto
* exception
* service

**Worker Service**

* config
* consumer
* controller
* dto
* entity
* repository
* service
* util

**MCP Server**

* config
* tools
* handlers
* api
* utils
* server / entrypoint dosyaları

**Frontend**

* app
* components
* hooks
* services
* constants
* utils

### 6.4 Script Dosyalarının Konumu

Shell scriptler proje kök dizininde yer alır:

* `manual-input.sh`
* `auto-test.sh`

Bu sayede hem local hem Docker tabanlı testlerde tek yerden erişilebilirler.

### 6.5 Konfigürasyon Dosyalarının Konumu

Önemli konfigürasyon dosyaları:

* kökte `docker-compose.yml`
* servislerin kendi altında Dockerfile ve environment yapılandırmaları
* MCP için Claude Desktop config dosyası kullanıcı makinesinde tutulur
* frontend ve backend servislerinde uygulama yapılandırmaları kendi servis dizinlerinde yer alır

---

## 7. API Service

### 7.1 Servisin Amacı

API Service’in amacı sisteme gelen ham transaction verilerini kabul etmek, temel doğrulama işlemlerini yapmak ve işlenmek üzere Kafka’ya göndermektir.

### 7.2 Sorumlulukları

* gelen request body’yi doğrulamak
* eksik transaction ID bilgisini üretmek
* timestamp bilgisini hazırlamak
* transaction verisini Kafka topic’ine publish etmek
* istemciye hızlı kabul yanıtı dönmek

### 7.3 Dışa Açtığı Endpoint

API Service dışarıya şu endpointi açar:

* `POST /api/transactions`

Bu endpoint transaction ingest giriş noktasıdır.

### 7.4 Request Validation Yaklaşımı

Validation DTO seviyesinde yapılır. Zorunlu alanlar:

* `userId`
* `amount`
* `location`

Ayrıca:

* `amount` pozitif olmalıdır
* boş `userId` veya `location` kabul edilmez

Bu yaklaşım geçersiz verinin daha sisteme girmeden elenmesini sağlar.

### 7.5 Kafka Producer Akışı

API Service, kabul ettiği transaction’ı doğrudan işlemek yerine Kafka’ya yollar. Bunun avantajları:

* worker ile API katmanının ayrılması
* asenkron işleme
* yüksek hacimli veri akışına daha uygun yapı

### 7.6 Transaction Kabul Süreci

İşlem kabul süreci şu şekildedir:

1. Request alınır
2. Validation uygulanır
3. Transaction ID yoksa üretilir
4. Timestamp set edilir
5. Kafka’ya publish edilir
6. İstemciye `202 Accepted` benzeri bir kabul yanıtı dönülür

### 7.7 Hata Yönetimi Mantığı

Hatalar global exception handler üzerinden yönetilir. Amaç:

* istemciye daha anlamlı hata mesajı dönmek
* validation ve format hatalarını standart response yapısı ile sunmak

### 7.8 DTO Yapıları

API Service tarafında temel DTO:

* `TransactionDTO`
* `ErrorResponse`

`TransactionDTO` request kabulü için kullanılır, `ErrorResponse` ise hata dönüşlerinde kullanılır.

### 7.9 Environment Variables

API Service için temel environment/config ihtiyaçları:

* PostgreSQL bağlantı bilgileri
* Kafka bağlantı bilgileri
* servis port bilgisi

### 7.10 Docker Yapılandırması

API Service container içinde çalışacak şekilde yapılandırılmıştır. Docker Compose üzerinden:

* PostgreSQL
* Kafka
* diğer servislerle birlikte ayağa kaldırılır

---

## 8. Worker Service

### 8.1 Servisin Amacı

Worker Service sistemin ana işleme katmanıdır. Kafka’dan gelen transaction’ları tüketir, fraud kurallarını uygular, sonucu veritabanına yazar, kullanıcı state bilgisini günceller ve frontend/MCP için query endpointlerini sağlar.

### 8.2 Sorumlulukları

* Kafka consumer olmak
* fraud detection çalıştırmak
* transaction persistence sağlamak
* Redis üzerinde kullanıcı state tutmak
* query API sunmak
* WebSocket ile canlı yayın yapmak
* geolocation çözümlemek ve cache’lemek

### 8.3 Kafka Consumer Akışı

Worker Service belirlenen topic’i dinler. Mesaj geldiğinde:

1. transaction consume edilir
2. fraud detection çalıştırılır
3. status belirlenir
4. violated rules hesaplanır
5. sonuç persistence katmanına aktarılır

### 8.4 Fraud Detection Akışı

Fraud detection sürecinde:

* velocity kontrolü
* amount kontrolü
* location kontrolü

uygulanır. En az iki kural ihlal edilirse işlem fraud kabul edilir.

### 8.5 Transaction Persistence Akışı

İşlenmiş transaction:

* status bilgisi ile
* gerekiyorsa violated rules bilgisi ile

PostgreSQL’e kaydedilir.

### 8.6 Query API Katmanı

Worker Service aynı zamanda query katmanıdır. Bu sayede frontend ve MCP, işlenmiş transaction verilerine bu servis üzerinden erişir.

Sunulan başlıca endpointler:

* işlem listesi
* kullanıcı işlem geçmişi
* fraud listesi
* summary endpointleri

### 8.7 Summary Endpoint Yapısı

KPI hesaplarının frontend’de büyük liste üzerinden yapılması yerine backend’de summary endpointleri eklenmiştir.

Bu endpointler sayesinde:

* toplam işlem sayısı
* fraud sayısı
* approved sayısı
* toplam tutar
* unique user count
* average amount

gibi bilgiler doğrudan backend’den alınır.

### 8.8 WebSocket Yayın Akışı

Worker Service iki ana yayın yapar:

* tüm işlemler için canlı akış
* fraud işlemler için alarm yayını

Bu yayınlar frontend’in:

* canlı akış paneli
* fraud popup
* kısmi gerçek zamanlı KPI güncellemesi

için kullanılır.

### 8.9 Redis State Yönetimi

Redis üzerinde kullanıcı bazlı son state tutulur:

* son lokasyon
* son timestamp
* son latitude
* son longitude

Bu yapı özellikle location anomaly kontrolü için önemlidir.

### 8.10 Location Resolution Akışı

Location kontrolünde şehir adı koordinata çevrilir. Bu akış:

1. cache kontrolü
2. yoksa dış geocoding çağrısı
3. sonucu Redis’e yazma

şeklinde çalışır.

### 8.11 Violated Rules Yapısı

Fraud veya şüpheli davranış açıklanabilir olsun diye işlem üzerinde hangi kuralların ihlal edildiği ayrıca tutulur.

Örnek:

* `VELOCITY`
* `AMOUNT`
* `LOCATION`

Bu bilgi:

* DB’de saklanır
* frontend tablolarına yansır
* MCP cevaplarında kullanılabilir

### 8.12 Environment Variables

Worker Service için temel environment/config ihtiyaçları:

* PostgreSQL bağlantı bilgileri
* Redis bağlantı bilgileri
* Kafka bağlantı bilgileri
* servis port bilgisi

### 8.13 Docker Yapılandırması

Worker Service Docker Compose ile:

* Kafka
* PostgreSQL
* Redis

ile aynı ağda çalışır ve query endpointleri ile WebSocket yayınını dışarı açar.

---

## 9. MCP Server

### 9.1 Servisin Amacı

MCP Server, yapay zeka ajanlarının fraud sistemine kontrollü ve araç bazlı erişebilmesini sağlar.

### 9.2 MCP Nedir ve Bu Projede Neden Kullanıldı

MCP, tool tabanlı standart bir entegrasyon yaklaşımı sunar. Bu projede kullanılma nedeni:

* AI ajanlarına doğrudan DB ya da servis erişimi vermeden güvenli sorgulama sağlamak
* belirli use-case’leri tool olarak dışa açmak
* Claude Desktop gibi istemcilerle kolay entegrasyon kurmak

### 9.3 MCP Server Mimarisi

MCP katmanı:

* tool tanımlarını barındırır
* gelen tool çağrılarını handler’lara yönlendirir
* backend query endpointlerini çağırır
* sonucu text content olarak döndürür

### 9.4 Tool Tanımları

Projede iki ana tool tanımlanmıştır:

* `check_user_status`
* `get_recent_frauds`

### 9.5 `check_user_status` Tool Açıklaması

Bu tool belirli bir kullanıcıya ait işlem geçmişi ve risk analizi için kullanılır. Amaç:

* kullanıcı bazlı fraud pattern incelemek
* son işlemleri ve riskli işlemleri görmek

### 9.6 `get_recent_frauds` Tool Açıklaması

Bu tool belirli zaman aralığındaki fraud kayıtlarını döndürür. Amaç:

* fraud operasyon görünürlüğü sağlamak
* zaman bazlı fraud yoğunluğu incelemek

### 9.7 Backend ile Entegrasyon Akışı

MCP Server doğrudan query endpointleri ile konuşur. Kendi içinde iş mantığı taşımaz; backend’e delegasyon yapar.

### 9.8 Handler Ayrımı ve Kod Yapısı

Kod temizliği açısından handler yapısı ayrılmıştır:

* tool routing
* API client
* error/success response helper’ları
* tool-specific handler’lar

Bu ayrım yeni tool eklemeyi kolaylaştırır.

### 9.9 Input Validation Mantığı

Her tool kendi input’unu kontrol eder. Örnek:

* `userId` string olmalı
* `startTime` ve `endTime` number olmalı
* `startTime < endTime` olmalı

### 9.10 Error Handling Mantığı

Axios ve sunucu hataları ortak helper yapısı ile normalize edilir. Böylece MCP yanıtları daha tutarlı hale gelir.

### 9.11 Environment Variables

Temel değişken:

* `API_BASE_URL`

Önemli not:

* local Claude Desktop entegrasyonunda query endpoint worker-service üzerinde olduğu için doğru port `8081` olmalıdır.

### 9.12 Docker Yapılandırması

MCP Server container içinde de çalıştırılabilir ve sistem Docker Compose ile tek komutta ayağa kalkar. Ancak Claude Desktop entegrasyon testi, istemcinin stdio tabanlı MCP başlatma modeline uygun olarak local `tsx` komutu ile çalışan MCP süreci üzerinden gerçekleştirilmiştir.

### 9.13 MCP Test Yaklaşımı

MCP testleri iki şekilde yapılmıştır:

* lokal build/run testi
* Claude Desktop üzerinden gerçek tool çağrısı testi

### 9.14 Claude Desktop Entegrasyonu

Claude Desktop config içinde local MCP server tanımlanır.

Önemli noktalar:

* `API_BASE_URL` worker query endpointine işaret etmelidir
* lokal testte doğru adres `http://localhost:8081/api/queries` olmalıdır
* Docker içi servis iletişimi ile local istemci iletişimi farklı değerlendirilmelidir

### 9.15 Örnek MCP Promptları

* `Check the status of user_1`
* `Get recent frauds between 1 and 9999999999999`

### 9.16 Beklenen MCP Çıktıları

Beklenen çıktılar:

* kullanıcı bazlı fraud geçmişi özeti
* zaman aralığına göre fraud listesi
* violated rules bilgileri
* özet yorum yapılabilecek yapılandırılmış veri

---

## 10. Frontend

### 10.1 Frontend’in Amacı

Frontend, sistemdeki fraud ve işlem verilerini kullanıcı dostu, canlı ve analitik bir biçimde görselleştirmek için geliştirilmiştir.

### 10.2 Kullanılan Teknolojiler

* React
* Vite
* Axios
* Recharts
* SockJS / STOMP

### 10.3 Genel UI Yapısı

Arayüz sekme bazlıdır ve ana odak alanları içerir:

* Dashboard / Genel Bakış
* Tüm İşlemler
* Kullanıcı İnceleme
* Fraud Radarı

### 10.4 Sayfalar / Sekmeler

Her sekme farklı bir operasyonel ihtiyacı karşılar:

* sistem genel görünümü
* detaylı işlem listesi
* kullanıcı bazlı analiz
* fraud odaklı izleme

### 10.5 Genel Bakış Ekranı

Bu ekran:

* grafik
* canlı akış
* son 50 işlem
* KPI kartları

gibi özet bileşenleri içerir.

### 10.6 Tüm İşlemler Ekranı

Bu ekran paginated işlem listesi sunar. Filtrelenmiş zaman aralığı için:

* tablo
* raw JSON görünümü
* KPI kartları

mevcuttur.

### 10.7 Kullanıcı İnceleme Ekranı

Belirli bir kullanıcı aranarak:

* işlem geçmişi
* fraud/approved dağılımı
* kullanıcıya ait özet KPI

görüntülenebilir.

### 10.8 Fraud Radarı Ekranı

Bu ekran sadece fraud işlemlere odaklanır. Amaç:

* şüpheli işlemleri hızlı görmek
* fraud hacmi ve kullanıcı dağılımını izlemek

### 10.9 Canlı Akış Paneli

Canlı akış paneli tüm işlemleri anlık gösterir. Ayrıca:

* fraud / approved filtreleri
* akışı duraklatma
* listeyi temizleme

desteklenir.

### 10.10 Anlık Uyarı Paneli

Fraud tespit edildiğinde sağ altta kısa süreli popup alarm gösterilir.

### 10.11 Grafikler ve KPI Kartları

Dashboard’ta grafikler ve KPI kartları vardır. Ek olarak:

* diğer sekmelerde KPI verisi summary endpointlerinden beslenir

### 10.12 En Riskli Kullanıcılar Kartı

Dashboard’ta seçili zaman aralığı için en fazla fraud davranışı sergileyen kullanıcıları özetleyen mini kart bulunur.

### 10.13 Fraud Badge / Violated Rules Gösterimi

Fraud işlemlerde hangi kuralların ihlal edildiği rozet/badge olarak gösterilir. Örnek etiketler:

* Hız
* Tutar
* Konum

### 10.14 WebSocket Tüketim Akışı

Frontend aşağıdaki topic’leri dinler:

* tüm işlemler
* fraud alarmları

Bu sayede tablo, canlı akış ve alarm paneli anlık güncellenir.

### 10.15 Filtreleme ve Pagination Mantığı

* dashboard zaman filtresi
* fraud zaman filtresi
* deep time range
* paginated tablo akışı

birlikte kullanılır.

### 10.16 Responsive Tasarım Yaklaşımı

Arayüz masaüstü öncelikli tasarlanmıştır ancak dar ekranlarda grid kırılarak bileşenler alt alta düşer.

### 10.17 Tema (Dark / Light Mode) Yapısı

Tema geçişleri merkezi theme yapısı ile yönetilir. Amaç:

* senkron renk değişimi
* body ve component düzeyinde tutarlı görünüm

### 10.18 Canlı Akış Highlight Animasyonu

Yeni gelen satırlar kısa süreli pulse/highlight animasyonu ile görsel olarak belirginleştirilir.

### 10.19 Frontend Environment Variables

Temel ihtiyaç:

* backend query endpoint adresi
* websocket endpoint erişimi

### 10.20 Docker Yapılandırması

Frontend container içinde çalışacak şekilde hazırlanmıştır ve Docker Compose üzerinden diğer servislerle birlikte ayağa kaldırılır.

---

## 11. Veri Modeli ve State Management

### 11.1 Transaction Veri Modeli

Sistemin ana veri modeli transaction kaydıdır. Her transaction aşağıdaki temel alanları içerir:

* `transactionId`: benzersiz işlem kimliği
* `userId`: işlemi yapan kullanıcı
* `amount`: işlem tutarı
* `location`: işlem lokasyonu
* `timestamp`: işlem zamanı
* `status`: `APPROVED` veya `FRAUD`
* `violatedRules`: ihlal edilen kuralların listesi / string karşılığı

Bu model hem fraud kararının saklanmasını hem de işlemin sonradan analiz edilmesini sağlar.

### 11.2 User State Veri Modeli

Kullanıcı bazlı anomali kontrolü için sadece transaction kayıtları yeterli değildir. Bu nedenle Redis üzerinde kullanıcı bazlı son durum bilgisi tutulur.

Tutulan temel state alanları:

* son lokasyon
* son işlem zamanı
* son latitude
* son longitude

Bu yapı özellikle location anomaly kontrolü için kritik öneme sahiptir.

### 11.3 Fraud Alert Veri Modeli

Fraud alert veri modeli frontend’e ve canlı alarm mekanizmasına yayınlanan özel DTO yapısıdır. Temel alanlar:

* `transactionId`
* `userId`
* `amount`
* `location`
* `timestamp`
* `message`
* `violatedRules`

Bu yapı sayesinde anlık alarm paneli sadece status değil, fraud’un neden oluştuğunu da gösterebilir.

### 11.4 DTO Yapıları

Projede DTO’lar servis sorumluluklarına göre ayrılmıştır.

Örnek DTO’lar:

* `TransactionDTO`
* `FraudAlertDTO`
* `LocationCoordinatesDTO`
* `ErrorResponse`
* `QuerySummaryResponse`

DTO kullanımı sayesinde:

* request/response katmanı entity’den ayrılmış olur
* validation daha temiz yönetilir
* servisler arası veri taşıma netleşir

### 11.5 Entity Yapıları

Kalıcı veri tarafında ana entity `TransactionEntity`’dir. Bu entity PostgreSQL üzerinde transaction kayıtlarını tutar.

Entity yapısında dikkat çeken alanlar:

* DB primary key olarak `id`
* iş mantığı için benzersiz `transactionId`
* zaman alanı
* fraud status
* `violatedRules`

### 11.6 Redis Key Yapısı

Redis üzerinde kullanıcı state bilgisi kullanıcı bazlı key yapısı ile saklanır.

Örnek anahtar formatı:

```text
user:{userId}:state
```

Geolocation cache için benzer şekilde lokasyon bazlı key kullanılır:

```text
geo:{location}
```

Bu yaklaşım hem okunabilir hem de operasyonel olarak pratiktir.

### 11.7 Cache Stratejisi

Redis iki amaçla kullanılmaktadır:

1. kullanıcı state takibi
2. geolocation cache

Böylece:

* aynı kullanıcı için son state bilgisi hızlıca okunur
* aynı lokasyon için tekrar tekrar dış API çağrısı yapılmaz

### 11.8 Zaman Damgası Kullanımı

Sistemde tüm kritik kontroller timestamp temellidir. Kullanım alanları:

* son 1 dakikadaki işlem sayısı
* son 24 saatteki ortalama tutar
* ardışık lokasyonlar arası zaman farkı
* frontend filtreleme ekranları
* MCP sorguları

Bu nedenle timestamp yönetimi fraud detection mantığının temel parçalarından biridir.

### 11.9 Cache Expiration Politikası

User state ve geolocation cache verileri kalıcı değil, yarı-geçici operasyonel veriler olarak ele alınmıştır. Bu yüzden Redis üzerinde expiration politikası uygulanır.

Bunun faydaları:

* gereksiz veri şişmesini önlemek
* eski kullanıcı state kayıtlarının sistemde birikmesini azaltmak
* lokasyon cache’i güncel tutmak

### 11.10 Geolocation Cache Mantığı

Location anomaly kontrolü için şehir isminin koordinata çevrilmesi gerekir. Geocoding sonucu önce Redis’te aranır, yoksa dış kaynaktan çözülür ve daha sonra cache’e yazılır.

Bu sayede:

* performans iyileşir
* dış API bağımlılığı azalır
* aynı şehir için tekrar sorgu ihtiyacı düşer

---

## 12. Fraud Detection Motoru

### 12.1 Genel Kural Seti

Fraud detection motoru üç ana kurala dayanır:

* Velocity kontrolü
* Amount kontrolü
* Location kontrolü

Sistem, en az iki kural ihlal edildiğinde transaction’ı fraud olarak işaretler. Bu yaklaşım tek bir sinyal ile gereksiz false positive üretimini azaltmayı hedefler.

### 12.2 Velocity Kontrolü

Velocity kontrolü, aynı kullanıcının son 1 dakika içinde yaptığı işlem sayısını inceler.

Kural:

* son 1 dakika içinde 5’ten fazla işlem varsa velocity ihlali oluşur

Bu kural özellikle kısa sürede yoğun işlem yapan kullanıcıları yakalamak için kullanılır.

### 12.3 Amount Kontrolü

Amount kontrolü, yeni transaction tutarını kullanıcının son 24 saatteki ortalama işlem tutarı ile karşılaştırır.

Kural:

* işlem tutarı son 24 saat ortalamasının 3 katından fazlaysa amount ihlali oluşur

Bu yaklaşım kullanıcı davranışındaki ani tutar sıçramalarını yakalamayı amaçlar.

### 12.4 Location Kontrolü

Location kontrolü, ardışık iki işlem arasındaki lokasyon farkını ve zaman aralığını birlikte değerlendirir.

Kural:

* iki işlem arası süre, lokasyonlar arası fiziksel seyahati imkansız kılıyorsa location ihlali oluşur

Örnek:

* birkaç dakika arayla İstanbul ve Antalya’dan işlem yapılması

Bu kontrol için şehirler koordinata çevrilir ve mesafe/zaman ilişkisi değerlendirilir.

### 12.5 En Az İki İhlal Mantığı

Sistem tek bir anomalik sinyal ile fraud kararı vermez. Karar mantığı:

* 0 veya 1 ihlal → `APPROVED`
* 2 veya daha fazla ihlal → `FRAUD`

Bu yaklaşım daha dengeli bir karar mekanizması sağlar.

### 12.6 Violated Rules Üretimi

Her işlem için ihlal edilen kurallar ayrıca hesaplanır. Örnek:

```json
["VELOCITY", "AMOUNT"]
```

Bu bilgi:

* veritabanında saklanır
* frontend rozetlerinde gösterilir
* MCP yanıtlarında anlamlı özet üretmeye yardımcı olur

### 12.7 Risk Seviyesi ve Önerilen Aksiyon Mantığı

Temel fraud kararı `APPROVED / FRAUD` şeklindedir. Bunun yanında bazı analiz akışlarında kullanıcı bazlı genel değerlendirme yapılabilir:

* düşük risk
* orta risk
* yüksek risk

Benzer şekilde önerilen aksiyon mantığı:

* allow
* monitor
* manual review

şeklinde yorumlanabilir. Bu yapı özellikle MCP cevapları için anlamlıdır.

### 12.8 False Positive Yaklaşımı

Fraud tespiti tamamen deterministik kurallara dayandığı için false positive ihtimali vardır. Bu riski azaltmak adına:

* tek kural ile fraud kararı verilmez
* location anomaly için state ve zaman bilgisi birlikte ele alınır
* amount anomaly, kullanıcının kendi geçmişi ile kıyaslanır

### 12.9 Edge Case Yaklaşımı

Sistemde ele alınan edge case’ler:

* ilk işlemde ortalama tutar oluşmaması
* lokasyon çözümlenemediğinde location kontrolünün pas geçilmesi
* Redis state eksik olduğunda location kararının verilmemesi
* boş kullanıcı sorgularında güvenli dönüş yapılması
* fraud olmayan ama tek rule violation içeren işlemlerin yine de görünür olması

### 12.10 Geolocation Tabanlı Yaklaşımın Sınırları

Bu projedeki location anomaly kontrolü şehir ismine dayalıdır. Bu nedenle:

* çok hassas coğrafi doğruluk sağlamaz
* geocoding çözümleyicisine bağımlıdır
* aynı şehir içindeki mikro hareketleri değerlendirmez

Buna rağmen task kapsamındaki “imkansız lokasyon geçişi” ihtiyacını karşılamak için yeterli ve açıklanabilir bir çözüm sunar.

---

## 13. REST API Dokümantasyonu

### 13.1 `POST /api/transactions`

Yeni bir transaction kabul eder ve işlenmek üzere Kafka’ya yollar.

**Örnek request body**

```json
{
  "userId": "user_1",
  "amount": 500,
  "location": "Istanbul"
}
```

**Beklenen davranış**

* request validate edilir
* transaction ID oluşturulabilir
* timestamp set edilir
* veri Kafka’ya publish edilir
* istemciye kabul yanıtı döner

### 13.2 `GET /api/queries/transactions`

Belirli zaman aralığındaki tüm işlemleri sayfalı olarak döndürür.

**Query parametreleri**

* `startTime`
* `endTime`
* `page`
* `size`

### 13.3 `GET /api/queries/transactions/summary`

Belirli zaman aralığındaki tüm işlemler için özet KPI verilerini döndürür.

**Dönen alanlar**

* `totalCount`
* `fraudCount`
* `approvedCount`
* `totalAmount`
* `uniqueUserCount`
* `averageAmount`

**Örnek response**

```json
{
  "totalCount": 245,
  "fraudCount": 38,
  "approvedCount": 207,
  "totalAmount": 421930.0,
  "uniqueUserCount": 25,
  "averageAmount": 1722.16
}
```

### 13.4 `GET /api/queries/user/{userId}`

Belirli kullanıcının seçili zaman aralığındaki işlem geçmişini sayfalı olarak döndürür.

**Query parametreleri**

* `startTime`
* `endTime`
* `page`
* `size`

### 13.5 `GET /api/queries/user/{userId}/summary`

Belirli kullanıcının seçili zaman aralığı için özet KPI verilerini döndürür.

**Örnek response**

```json
{
  "totalCount": 45,
  "fraudCount": 2,
  "approvedCount": 43,
  "totalAmount": 118530.0,
  "uniqueUserCount": 1,
  "averageAmount": 2634.0
}
```

### 13.6 `GET /api/queries/frauds`

Belirli zaman aralığındaki fraud kayıtlarını sayfalı olarak döndürür.

### 13.7 `GET /api/queries/frauds/summary`

Belirli zaman aralığındaki fraud kayıtları için özet KPI verilerini döndürür.

**Örnek response**

```json
{
  "totalCount": 120,
  "fraudCount": 120,
  "approvedCount": 0,
  "totalAmount": 1674820.0,
  "uniqueUserCount": 25,
  "averageAmount": 13956.83
}
```

### 13.8 Request Body Örnekleri

Transaction ingest için örnek:

```json
{
  "userId": "user_9",
  "amount": 12000,
  "location": "Antalya"
}
```

### 13.9 Response Örnekleri

Query endpointleri genel olarak Spring pagination yapısına uygun `content`, `totalPages`, `number`, `size` gibi alanlar içeren yanıtlar döndürür.

Örnek transaction kaydı:

```json
{
  "id": 101,
  "transactionId": "abc-123",
  "userId": "user_9",
  "amount": 12000,
  "location": "Antalya",
  "timestamp": 1770000000000,
  "status": "FRAUD",
  "violatedRules": "AMOUNT,LOCATION"
}
```

### 13.10 Status Code Açıklamaları

* `200 OK`: başarılı query çağrısı
* `202 Accepted`: transaction kabul edildi ve kuyruğa alındı
* `400 Bad Request`: validation veya query param hatası
* `404 Not Found`: yanlış endpoint
* `500 Internal Server Error`: beklenmeyen sunucu hatası

### 13.11 Hata Yanıtları

Validation ve runtime hatalarında standart hata response yapısı kullanılabilir. Örnek alanlar:

* `message`
* `details`
* `timestamp`

### 13.12 Pagination Mantığı

Liste endpointlerinde pagination desteklenir. Kullanım amacı:

* büyük veri setlerini parça parça çekmek
* frontend tablo performansını korumak
* ekran bazlı veri tüketimini optimize etmek

### 13.13 Zaman Aralığı Parametreleri

Query endpointlerinde `startTime` ve `endTime` milisaniye cinsinden timestamp olarak kullanılır. Bu yapı:

* frontend filtreleri
* MCP sorguları
* script testleri

ile uyumlu çalışır.

---

## 14. Veri Besleme Scriptleri

### 14.1 Scriptlerin Amacı

Scriptler sistemin manuel ve otomatik olarak test edilebilmesi için geliştirilmiştir.

### 14.2 `manual-input.sh` Açıklaması

Bu script belirli bir kullanıcı için manuel transaction gönderimi yapar.

Kullanım amacı:

* kontrollü test senaryosu üretmek
* belirli kullanıcı üzerinde fraud davranışı denemek
* kullanıcı inceleme ekranını test etmek

### 14.3 `auto-test.sh` Açıklaması

Bu script rastgele kullanıcılar ve transaction’lar üretir. Desteklediği parametreler sayesinde:

* test süresi
* saniyedeki istek sayısı
* anomaly chance
* kullanıcı sayısı
* sticky location davranışı

ayarlanabilir.

### 14.4 Kullanım Sözdizimi

**Manual input**

```bash
./manual-input.sh <user_id> <amount> <location>
```

**Auto test**

```bash
./auto-test.sh [options]
```

### 14.5 Parametre Açıklamaları

`auto-test.sh` için temel parametreler:

* `--duration=<seconds>`
* `--rate=<requests_per_second>`
* `--anomaly-chance=<percentage>`
* `--users=<count>`
* `--sticky-location=true|false`

### 14.6 Örnek Kullanımlar

**Manual**

```bash
./manual-input.sh user_1 500 Istanbul
```

**Auto**

```bash
./auto-test.sh --duration=120 --rate=1 --anomaly-chance=20 --users=25 --sticky-location=true
```

### 14.7 Anomali Üretim Mantığı

Auto test scripti normal ve anomali transaction’larını birlikte üretir. Anomali üretiminde:

* daha yüksek tutarlar
* kullanıcının “home city” dışındaki lokasyonlar
* belirli olasılık oranları

kullanılır.

Bu yapı fraud detection motorunu gerçekçi şekilde test etmeye yardımcı olur.

### 14.8 Test İçin Önerilen Senaryolar

Önerilen senaryolar:

* düşük hız + orta anomaly chance
* uzun süreli düşük rate akışı
* belirli kullanıcı için manual fraud denemesi
* dashboard ve fraud radarı eş zamanlı testi
* kullanıcı inceleme ve MCP sonuçlarının karşılaştırılması

### 14.9 Beklenen Sistem Davranışları

Script çalışırken sistemden beklenen davranışlar:

* API 202 ile kabul eder
* worker transaction’ları işler
* DB’ye kayıt düşer
* frontend tabloları dolar
* fraud oluştuğunda canlı alarm çıkar
* MCP sorguları bu verileri okuyabilir

---

## 15. Kurulum

### 15.1 Ön Koşullar

Projeyi çalıştırmadan önce aşağıdaki araçların sistemde kurulu olması gerekir:

* Docker Desktop
* Git
* isteğe bağlı olarak lokal geliştirme için:

  * Java
  * Node.js / npm
  * Maven
  * TypeScript / tsx

Projenin temel çalışma modeli Docker Compose olduğu için, minimum zorunlu ihtiyaç Docker Desktop ve Git’tir.

### 15.2 Gerekli Araçlar

Önerilen araçlar:

* Docker Desktop
* Git
* Postman veya benzeri bir API istemcisi
* VS Code
* Git Bash veya bash destekleyen bir terminal

Ek MCP testi için:

* Claude Desktop

### 15.3 Repository’yi Klonlama

Repo klonlandıktan sonra proje kök dizinine geçilir:

```bash
git clone <https://github.com/abdullahUcarr/kartaca-fraud-detection-platform.git>
cd kartaca
```

### 15.4 Ortam Değişkenleri

Servislerin çoğu Docker Compose üzerinden environment değişkenleri ile çalışır. Özellikle dikkat edilmesi gerekenler:

* veritabanı bağlantı bilgileri
* Kafka bağlantı bilgileri
* Redis bağlantı bilgileri
* MCP için `API_BASE_URL`

Claude Desktop ile lokal MCP testinde `API_BASE_URL` şu endpoint’e işaret etmelidir:

```text
http://localhost:8081/api/queries
```

Çünkü query endpointleri Worker Service üzerinde çalışır.

### 15.5 Docker Kurulumu

Docker Desktop çalışır durumda olmalıdır. Windows ortamında WSL2 tabanlı Docker kurulumu önerilir.

Kontrol için:

```bash
docker --version
docker compose version
```

### 15.6 Sistemi Başlatma

Projeyi başlatmak için ana komut:

```bash
docker compose up -d --build
```

Bu komut:

* backend servislerini
* frontend’i
* PostgreSQL
* Redis
* Kafka’yı

birlikte ayağa kaldırır.

Foreground log izlemek istersen:

```bash
docker compose up --build
```

### 15.7 Sağlık Kontrolü

Servisler başladıktan sonra container durumlarını doğrulamak için:

```bash
docker ps
```

Beklenen ana container’lar:

* `api_service`
* `worker_service`
* `mcp_server`
* `fraud_frontend`
* `fraud_postgres`
* `fraud_redis`
* `fraud_kafka`

### 15.8 Çalışan Servisleri Doğrulama

Temel portlar:

* API Service: `http://localhost:8080`
* Worker Service: `http://localhost:8081`
* Frontend: `http://localhost:3000`
* PostgreSQL: `localhost:5432`
* Redis: `localhost:6379`
* Kafka: `localhost:9092`

Doğrulama örnekleri:

* frontend açılıyor mu
* `POST /api/transactions` yanıt veriyor mu
* `GET /api/queries/transactions` veri dönüyor mu

---

## 16. Docker Compose ile Çalıştırma

### 16.1 Tek Komutla Ayağa Kaldırma

Tüm sistem aşağıdaki komutla başlatılır:

```bash
docker compose up -d --build
```

Bu komut:

* API Service
* Worker Service
* MCP Server
* Frontend
* PostgreSQL
* Redis
* Kafka

bileşenlerini birlikte ayağa kaldırır.

### 16.2 Servislerin Portları

Projede kullanılan temel portlar:

| Servis         | Port |
| -------------- | ---: |
| API Service    | 8080 |
| Worker Service | 8081 |
| Frontend       | 3000 |
| PostgreSQL     | 5432 |
| Redis          | 6379 |
| Kafka          | 9092 |

### 16.3 Container İsimleri

Container isimleri Docker Desktop ve log takibi sırasında kolaylık sağlar. Örnek isimler:

* `api_service`
* `worker_service`
* `mcp_server`
* `fraud_frontend`
* `fraud_postgres`
* `fraud_redis`
* `fraud_kafka`

### 16.4 Docker Compose Bağımlılıkları

Servisler bağımlılık ilişkileri ile başlatılır:

* Worker Service, Kafka/Redis/PostgreSQL hazır olduğunda anlamlı çalışır
* Frontend, query endpointleri için Worker Service’e bağlıdır
* MCP Server, query endpointlerine erişmek için Worker Service’i kullanır

### 16.5 Rebuild Gerektiren Durumlar

Aşağıdaki durumlarda rebuild önerilir:

* Dockerfile değişikliği
* dependency değişikliği
* backend source kod değişikliği
* frontend build kaynaklı değişiklik
* MCP server import/handler güncellemesi

Örnek:

```bash
docker compose up --build worker-service
```

veya tüm sistem için:

```bash
docker compose up --build
```

### 16.6 Servisleri Durdurma

Tüm sistemi durdurmak için:

```bash
docker compose down
```

Container’ları kapatır ancak image’ları silmez.

### 16.7 Servisleri Yeniden Başlatma

Tüm servisleri yeniden başlatmak için:

```bash
docker compose restart
```

Belirli servis için:

```bash
docker compose restart worker-service
```

---

## 17. Kullanım Rehberi

### 17.1 Dashboard Kullanımı

Dashboard ekranı sistemin genel canlı görünümünü sunar. Burada görülebilen başlıca bileşenler:

* özet KPI kartları
* zaman bazlı fraud/onay grafiği
* canlı akış paneli
* en riskli kullanıcılar kartı
* son 50 işlem tablosu

Dashboard kısa süreli operasyonel takip için tasarlanmıştır.

### 17.2 Genel İşlemler Ekranı Kullanımı

Bu ekran seçili zaman aralığındaki tüm işlemleri tablo halinde gösterir. Kullanım amacı:

* sistemdeki genel işlem akışını incelemek
* fraud/approved dağılımını görmek
* raw JSON görünümüne bakmak
* pagination ile detaylı kayıt taramak

### 17.3 Kullanıcı İnceleme Kullanımı

Kullanıcı inceleme ekranında bir kullanıcı ID’si girilerek:

* kullanıcıya ait transaction geçmişi
* fraud dağılımı
* toplam tutar ve diğer KPI’lar

izlenebilir.

Bu ekran, belirli kullanıcı davranışını anlamak için kullanılır.

### 17.4 Fraud Radarı Kullanımı

Fraud Radarı sadece fraud kayıtlarını listeler. Amaç:

* şüpheli işlemleri operasyona yakın bir görünümde toplamak
* fraud yoğunluğunu zaman penceresine göre izlemek
* fraud tutarları ve etkilenen kullanıcı sayısını görmek

### 17.5 Canlı Akış Paneli Kullanımı

Canlı akış paneli yeni gelen işlemleri anlık olarak gösterir. Desteklenen özellikler:

* tüm kayıtları gösterme
* sadece fraud kayıtlarını filtreleme
* sadece approved kayıtlarını filtreleme
* akışı duraklatma
* geçmiş listeyi temizleme

### 17.6 Filtrelerin Kullanımı

Arayüzde birden fazla filtre tipi bulunur:

* dashboard zaman filtresi
* fraud radar zaman filtresi
* all transactions / user ekranı deep time range filtresi
* canlı akış filtreleri
* tablo / raw JSON görünüm filtreleri

Bu filtreler birlikte kullanılarak farklı senaryolar test edilebilir.

### 17.7 Dark / Light Mode Kullanımı

Navbar üzerindeki tema butonu ile arayüz dark/light mode arasında geçiş yapar. Tema sistemi:

* body arka planı
* kart renkleri
* tablo alanları
* scrollbar
* yazı renkleri

gibi alanları senkronize biçimde günceller.

### 17.8 MCP Kullanımı

MCP katmanı AI agent sorguları için kullanılır. Örnek senaryolar:

* belirli bir kullanıcının durumunu sormak
* zaman aralığındaki fraud kayıtlarını çekmek

MCP kullanımı özellikle Claude Desktop entegrasyonu ile test edilmiştir.

### 17.9 Scriptlerle Veri Gönderme

Manuel veri gönderimi için:

```bash
./manual-input.sh user_1 500 Istanbul
```

Otomatik veri üretimi için:

```bash
./auto-test.sh --duration=120 --rate=1 --anomaly-chance=20 --users=25 --sticky-location=true
```

### 17.10 Uçtan Uca Demo Senaryosu

Önerilen demo akışı:

1. sistemi Docker Compose ile başlat
2. frontend’i aç
3. `auto-test.sh` ile veri üret
4. dashboard ve canlı akışı izle
5. fraud radar ekranına geç
6. kullanıcı inceleme ekranında bir kullanıcı sorgula
7. MCP ile aynı kullanıcıyı Claude Desktop üzerinden sorgula
8. sonuçları karşılaştır

Bu akış projenin tüm ana yeteneklerini gösterir.

---

## 18. Test ve Doğrulama

### 18.1 Manuel Testler

Manuel testler:

* frontend erişim testi
* API POST testi
* worker query endpoint testi
* kullanıcı bazlı sorgu testi
* fraud radar görüntüleme testi
* canlı akış ve popup testi

### 18.2 Otomatik Veri Besleme Testleri

`auto-test.sh` ile:

* yoğun olmayan ama sürekli veri akışı
* kontrollü anomaly chance
* çok kullanıcılı sistem besleme

testleri yapılmıştır.

### 18.3 Uçtan Uca Test Senaryoları

Uçtan uca senaryo:

* script → API → Kafka → Worker → PostgreSQL/Redis → WebSocket → Frontend → MCP

Bu zincirin uçtan uca çalıştığı doğrulanmıştır.

### 18.4 Fraud Senaryosu Testleri

Fraud oluşturmak için:

* yüksek amount
* farklı şehir
* yoğun işlem akışı

senaryoları kullanılmıştır.

Beklenen davranış:

* işlem `FRAUD` olur
* violated rules üretilir
* frontend’de alarm çıkar
* fraud listesine düşer
* MCP tarafından sorgulanabilir olur

### 18.5 Kullanıcı Bazlı Testler

Belirli kullanıcılar için:

* manuel işlem gönderme
* kullanıcı inceleme ekranında görüntüleme
* MCP ile aynı kullanıcıyı sorgulama

adımları uygulanmıştır.

### 18.6 MCP Testleri

MCP testleri iki düzeyde yapılmıştır:

1. lokal build ve çalıştırma testi
2. Claude Desktop üzerinden gerçek tool çağrısı

Başarılı test senaryoları:

* `check_user_status`
* `get_recent_frauds`

### 18.7 Frontend Entegrasyon Testleri

Frontend üzerinde test edilen alanlar:

* canlı akış
* fraud popup
* KPI kartları
* zaman filtreleri
* raw JSON görünümü
* kullanıcı arama ekranı
* fraud badge gösterimi
* en riskli kullanıcılar kartı

### 18.8 WebSocket Testleri

WebSocket testlerinde doğrulananlar:

* tüm işlemler topic’inin veri taşıması
* fraud topic’inin alarm üretmesi
* canlı akışın anlık güncellenmesi
* yeni satır highlight animasyonunun görünmesi

### 18.9 Docker Üzerinde Test

Sistem Docker Compose ile ayağa kaldırılmış ve tüm ana bileşenlerin container içinde birlikte çalıştığı doğrulanmıştır.

### 18.10 Kabul Kriterleri

Proje aşağıdaki ana kabul kriterlerini karşılar:

* transaction ingest çalışıyor
* fraud detection çalışıyor
* PostgreSQL persistence çalışıyor
* Redis state yönetimi çalışıyor
* Kafka asenkron akışı çalışıyor
* frontend dashboard ve query ekranları çalışıyor
* MCP tools çalışıyor
* shell scriptler veri besleyebiliyor
* sistem Docker Compose ile ayağa kalkabiliyor

---

## 19. Troubleshooting

### İlk Kontrol Komutları

Sorun yaşandığında önce şu komutlarla hızlı durum kontrolü yap:

```bash
docker ps
docker compose logs --tail=200 api-service
docker compose logs --tail=200 worker-service
docker compose logs --tail=200 frontend
docker compose logs --tail=200 mcp-server
```

### 19.1 Genel Sorun Giderme Yaklaşımı

Sistemde bir problem oluştuğunda önerilen teşhis sırası:

1. container’ların ayakta olup olmadığını kontrol et
2. ilgili servisin loglarını incele
3. port ve endpoint doğrulaması yap
4. frontend’in hangi backend servisine bağlandığını kontrol et
5. MCP ve Claude Desktop kullanılıyorsa `API_BASE_URL` ve local config’i doğrula

### 19.2 Port Çakışmaları

Belirti:

* servis ayağa kalkmaz
* tarayıcı veya API istemcisi bağlantı kuramaz

Kontrol edilecek portlar:

* 3000
* 8080
* 8081
* 5432
* 6379
* 9092

Gerekirse çalışan süreçleri veya başka container’ları kapat.

### 19.3 Docker Container Ayağa Kalkmıyor

Aşağıdaki komutları kullan:

```bash
docker compose ps
docker compose logs <service-name>
```

En sık nedenler:

* port çakışması
* yanlış environment değişkeni
* build hatası
* bağımlı servisin henüz hazır olmaması

### 19.4 Docker Build Hataları

Yeniden build al:

```bash
docker compose up --build
```

Belirli servis için:

```bash
docker compose up --build worker-service
```

Kod değişikliği yapıldıysa eski image cache bazen sorun çıkarabilir.

### 19.5 PostgreSQL Bağlantı Sorunları

Belirti:

* worker transaction’ı işliyor gibi görünür ama DB’ye kayıt düşmez
* application startup sırasında datasource hatası oluşur

Kontrol:

* PostgreSQL container ayakta mı
* doğru port ve DB adı kullanılıyor mu
* worker connection string doğru mu

### 19.6 Redis Bağlantı Sorunları

Belirti:

* location kontrolü tutarsız çalışır
* state bilgisi güncellenmez
* kullanıcı bazlı anomali mantığı bozulur

Kontrol:

* Redis container ayakta mı
* host adı Compose içinde doğru mu
* local ve Docker ağ farkı doğru yönetiliyor mu

### 19.7 Kafka Bağlantı Sorunları

Belirti:

* API 202 döner ama veri işlenmez
* worker consumer mesaj almaz

Kontrol:

* Kafka container ayakta mı
* topic dinleniyor mu
* producer ve consumer aynı broker adresini kullanıyor mu

### 19.8 API Service Hataları

Belirti:

* `POST /api/transactions` başarısız olur
* validation hatası döner

Kontrol:

* request body formatı
* zorunlu alanlar
* amount değeri
* API service logları

### 19.9 Worker Service Hataları

Belirti:

* query endpointleri 404/500 verir
* fraud üretilmez
* WebSocket veri taşımaz

Kontrol:

* Worker service gerçekten ayakta mı
* query endpointler `8081` üzerinden mi çağrılıyor
* DB ve Redis bağlantısı çalışıyor mu

### 19.10 Frontend Erişim Sorunları

Belirti:

* `localhost:3000` açılmaz
* Vite ekranı gelmez

Kontrol:

* frontend container port mapping’i
* Vite host ayarı
* Docker logları

### 19.11 Frontend Veri Çekemiyor

Belirti:

* ekran açılır ama tablolar boş gelir
* KPI görünmez

Kontrol:

* query endpointleri gerçekten `8081` üzerinde mi
* seçilen zaman aralığında veri var mı
* frontend service base URL doğru mu

### 19.12 WebSocket Mesajları Gelmiyor

Belirti:

* canlı akış paneli boş kalır
* fraud popup görünmez

Kontrol:

* Worker WebSocket endpoint’i açık mı
* topic isimleri doğru mu
* STOMP / SockJS bağlantısı kuruluyor mu

### 19.13 MCP Server Başlamıyor

Belirti:

* tool’lar görünmez
* MCP process başlatılamaz

Kontrol:

* `npm run build`
* import path’leri
* `tsconfig.json`
* local command / args yapılandırması

### 19.14 Claude Desktop MCP Entegrasyon Sorunları

Belirti:

* tool çağrısı yapılır ama veri gelmez
* 400 veya 500 hataları alınır

Kontrol:

* Claude Desktop config içindeki `API_BASE_URL`
* local MCP command path’i
* query endpoint worker-service üzerinde olduğu için doğru portun `8081` olması

Önemli not: Claude Desktop entegrasyon testi local stdio tabanlı MCP başlatma modeli ile yapılmıştır. Bu yaklaşım MCP test yönteminin belgelenmesi açısından task ile uyumludur.

### 19.15 Script Çalıştırma Sorunları

Belirti:

* `.sh` script çalışmaz
* curl hata verir

Kontrol:

* Git Bash kullanılıyor mu
* script bulunduğun dizinde mi
* API endpoint doğru mu

### 19.16 Geolocation API Sorunları

Belirti:

* location anomaly beklenenden az çıkar
* location resolution null döner

Kontrol:

* dış API yanıt veriyor mu
* city string formatı uygun mu
* Redis cache eski veri tutuyor mu

### 19.17 Boş Veri / Kayıt Görünmeme Sorunları

Belirti:

* ekranlar boş görünür
* eski veriler filtreye takılır

Kontrol:

* seçilen zaman filtresi
* veri gerçekten son 1 gün / son 1 saat içinde mi
* yeni veri üretmek için `auto-test.sh` çalıştır

### 19.18 Dark / Light Mode Sorunları

Belirti:

* body ve kart renkleri farklı anda değişir
* bazı alanlar eski tema renginde kalır

Kontrol:

* theme transition yapısı
* body class / style senkronizasyonu
* tüm ana bileşenlerde ortak theme kullanımını doğrula

### 19.19 Pagination / KPI Uyumsuzluğu

Belirti:

* sayfa değişince KPI mantıksız değişir
* toplamlar sadece görünen 15 kayda göre hesaplanıyor gibi görünür

Çözüm:

* KPI’lar summary endpointlerden beslendiği için backend summary response’unu kontrol et
* frontend’in artık paginated listeden değil summary datadan hesap yaptığından emin ol

### 19.20 Eski Veri Görünmüyor Sorunu

Belirti:

* beklenen kullanıcı kayıtları görünmez

Sebep:

* filtre aralığı dar olabilir
* container veya DB reset olmuş olabilir
* yeni veriler farklı zaman aralığında üretilmiş olabilir

### 19.21 CORS / Network Sorunları

Belirti:

* tarayıcı console’da network veya CORS hatası

Kontrol:

* backend `@CrossOrigin` yapılandırması
* frontend base URL
* container ağ erişimi

### 19.22 localhost ve Docker Ağ Farkları

Önemli ayrım:

* tarayıcıdan erişimde `localhost`
* container’lar arası erişimde service name

Örnek:

* frontend browser için `http://localhost:8081`
* Docker içinden başka bir service için `http://worker-service:8081`

### 19.23 Log İnceleme Rehberi

Genel log komutları:

```bash
docker compose logs
docker compose logs api-service
docker compose logs worker-service
docker compose logs frontend
docker compose logs mcp-server
```

Son satırları görmek için:

```bash
docker compose logs --tail=200 worker-service
```

### 19.24 Sık Karşılaşılan Hata Mesajları

* `404 Not Found` → yanlış endpoint veya yanlış servis portu
* `400 Bad Request` → eksik/yanlış query param veya request body
* `500 Internal Server Error` → servis içi exception, log kontrolü gerekir
* `Cannot find module ...` → MCP import/path problemi
* `connection refused` → ilgili servis ayakta değil

### 19.25 Hızlı Teşhis Kontrol Listesi

Hızlı kontrol listesi:

* Docker container’lar ayakta mı
* frontend doğru porttan açılıyor mu
* API `8080`, query `8081` mantığı doğru mu
* Kafka, Redis, PostgreSQL ayakta mı
* WebSocket bağlantısı kuruluyor mu
* MCP `API_BASE_URL` doğru mu
* Claude Desktop config güncel mi

---

## 20. Güvenlik, Sınırlamalar ve Ölçeklenebilirlik

### 20.1 Güvenlik Notları

Bu proje değerlendirme ve teknik gösterim amaçlı hazırlanmıştır. Üretim ortamına taşınmadan önce aşağıdaki alanların güçlendirilmesi gerekir:

* authentication / authorization
* rate limiting
* secret management
* TLS / HTTPS
* input sanitization ve audit logging

### 20.2 Açık Sınırlamalar

Bu projedeki mevcut sınırlamalar:

* fraud detection kural tabanlıdır, makine öğrenmesi kullanılmamaktadır
* lokasyon kontrolü şehir seviyesindedir, yüksek doğruluklu GPS seviyesi değildir
* MCP araç sayısı iki temel senaryo ile sınırlıdır
* dashboard analytics derinliği operasyonel gösterim seviyesindedir

### 20.3 Ölçeklenebilirlik Notları

Mimari ölçeklenmeye açıktır çünkü:

* ingest ve processing ayrılmıştır
* Kafka ile asenkron katman kurulmuştur
* frontend ayrı servis olarak çalışır
* MCP ayrı katman olarak büyütülebilir

Gelecekte:

* worker sayısı artırılabilir
* fraud kuralları ayrı rule engine’e taşınabilir
* summary endpointler aggregation query ile optimize edilebilir

### 20.4 Geliştirmeye Açık Noktalar

* daha gelişmiş kullanıcı risk skoru
* daha fazla MCP tool
* rule configuration paneli
* admin audit ekranı
* export / report alma desteği

---

## 21. Gelecek İyileştirmeler

### 21.1 Backend Refactor Fikirleri

* fraud detection mantığını daha modüler rule strategy yapısına taşımak
* logger kullanımını standartlaştırmak
* query tarafında projection / aggregation optimizasyonu yapmak
* daha gelişmiş exception modeli kurmak

### 21.2 Frontend UX İyileştirmeleri

* daha fazla mini analytics kartı
* kullanıcı bazlı risk skoru görselleştirmesi
* daha gelişmiş tablo filtreleri
* export / CSV alma
* fraud badge renk haritası iyileştirmeleri

### 21.3 MCP Genişletme Fikirleri

* belirli kullanıcı için son fraud işlemleri tool’u
* riskli kullanıcılar listesi tool’u
* summary/analytics odaklı tool’lar
* doğal dil için daha anlamlı formatlanmış yanıtlar

### 21.4 Yeni Fraud Kuralları

* cihaz / IP bazlı anomaly
* gece saatlerinde anormal aktivite
* kategori / merchant pattern analizi
* art arda başarısız transaction denemeleri

### 21.5 Gelişmiş Summary / Analytics Katmanı

* backend tarafında daha güçlü aggregation sorguları
* zaman bazlı comparative analytics
* fraud trend heatmap
* kullanıcı segment bazlı özetler

---

## 22. Sonuç

### 22.1 Genel Değerlendirme

Bu proje, gerçek zamanlı transaction işleme, fraud detection, canlı dashboard, kullanıcı bazlı analiz, MCP tool desteği ve Docker tabanlı dağıtımı tek bir sistem içinde birleştiren uçtan uca bir çözüm sunmaktadır.

### 22.2 Elde Edilen Çıktılar

Projede aşağıdaki çıktılar başarıyla elde edilmiştir:

* transaction ingest akışı
* Kafka tabanlı asenkron işleme
* PostgreSQL persistence
* Redis state yönetimi
* kural tabanlı fraud tespiti
* WebSocket ile canlı veri yayını
* React dashboard ve analiz ekranları
* MCP tools ile AI agent sorgulama
* manuel ve otomatik veri besleme scriptleri
* Docker Compose ile tek komutla çalışma

### 22.3 Task Uygunluğu Özeti

Proje, verilen task’taki ana backend, frontend, script, MCP ve containerization gereksinimlerini karşılamaktadır. Ayrıca task kapsamının ötesinde:

* violated rules görünürlüğü
* en riskli kullanıcılar kartı
* canlı highlight animasyonu
* backend summary endpointleri
* MCP handler ayrımı

gibi ek geliştirmeler de yapılmıştır. Bu sayede proje yalnızca şartları karşılayan değil, aynı zamanda okunabilirliği, açıklanabilirliği ve demo değeri artırılmış bir çözüm haline getirilmiştir.

---

## 23. Teslim Notu

Bu proje private GitHub repository olarak paylaşılacak şekilde hazırlanmıştır. Teslim sırasında repository erişimi `KartacaCandidate` hesabına verilecek ve bağlantı adresi ilgili e-posta kanalından iletilecektir.

Mimari, Docker Compose çalıştırma akışı, MCP test yöntemi, script kullanımı ve troubleshooting notları README içinde belgelenmiştir.
