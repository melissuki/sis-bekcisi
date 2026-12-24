# Sis Bekçisi · The Fog Watchman

**English** · [Türkçe](#türkçe)

A first-person horror game that runs in the browser and takes place in the real streets of **Balat and Fener, Istanbul**. Every building, street, park, wall and the Golden Horn shoreline is generated from **OpenStreetMap** data: 5,694 buildings, 858 streets and 131 named landmarks, down to the Bulgarian St. Stephen Church, the Ecumenical Patriarchate, the Phanar Greek Orthodox College and the Ahrida Synagogue.

The look is a lo-fi night-time video recording: low internal resolution, grain, colour bleed, tracking noise and dithering. All textures and all sounds are generated in code; the project ships no image or audio files.

![Kiremit Street at night](docs/ekran/02-kiremit-caddesi.jpg)

| | |
|---|---|
| ![Title screen](docs/ekran/01-menu.jpg) | ![Grandmother's house](docs/ekran/03-babaannenin-evi.jpg) |
| ![The watchman](docs/ekran/04-bekci.jpg) | ![A ledger page](docs/ekran/05-defter-sayfasi.jpg) |
| ![Map drawn from OSM](docs/ekran/06-harita.jpg) | ![Touch controls](docs/ekran/08-telefon.jpg) |

Trailer: [`docs/tanitim.mp4`](docs/tanitim.mp4)

## Story

December, forty minutes past midnight. The last ferry leaves you at Fener pier. Your late grandmother's house on Kiremit Street is being sold tomorrow and you came for her photo album. Inside the house your phone buzzes with a voice message from her, three years after her death: when the fog rises from the Golden Horn, the watchman walks the streets, tapping his stick on the cobbles and counting the houses. Whoever is awake, whoever has a light on, is counted.

Find the four pages of his ledger and reach Balat pier before dawn. There are two endings.

## How to play

| Action | Keyboard / mouse | Touch |
|---|---|---|
| Walk / look | W A S D / mouse | left thumb / right thumb |
| Run | Shift | run button (hold) |
| Crouch | C | crouch button |
| Flashlight | F or right click | light button |
| Interact | E or left click | interact button |
| Map | M | map button |
| Pause | Esc | pause button |

The watchman hears running from about 26 m and walking from about 9 m. He sees you from far away when your flashlight is on, and barely at all when you crouch in the dark. Headphones help: his stick taps are positioned in 3D.

## Running locally

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # 34 tests (Vitest)
npm run build      # static build in dist/
npm run harita     # rebuild public/semtler/balat.json from veri/balat.osm
```

## Architecture

```mermaid
flowchart LR
  OSM[veri/balat.osm<br/>OpenStreetMap export] --> CONV[araclar/<br/>osm.js + semtUret.js]
  CONV --> JSON[public/semtler/balat.json<br/>buildings, streets, terrain]
  JSON --> CITY[src/harita/sehirKur.js<br/>3D city, 100 m chunks]
  JSON --> GRAPH[src/bekci/YolAgi.js<br/>street graph + A*]
  CITY --> COLL[src/harita/mekansal.js<br/>collision grid, line of sight]
  GRAPH --> AI[src/bekci/Bekci.js<br/>patrol / listen / chase / search]
  COLL --> AI
  COLL --> PLAYER[src/oyuncu/<br/>player, flashlight, input]
  AI --> GAME[src/oyun/Oyun.js<br/>chapters, director, saves]
  PLAYER --> GAME
  GAME --> FX[src/gorsel/SonIsleme.js<br/>lo-fi video look]
  GAME --> AUDIO[src/ses/Ses.js<br/>Web Audio synthesis]
  GAME --> UI[src/arayuz/<br/>menus, subtitles, map]
```

- **Map conversion (offline, Node).** A small OSM XML reader, multipolygon ring assembly, local metre projection around the district centre, building heights from OSM tags or a deterministic estimate based on type and footprint, a terrain grid where the coastline rule (land on the left) decides water, and a slope model anchored to approximate heights of known buildings.
- **City (browser, Three.js).** Facades use a procedurally drawn texture atlas (six plaster colours, Ottoman timber, concrete, cut stone, Byzantine brick-and-stone) repeated per window bay and floor in a shader injected into `MeshStandardMaterial`; a few windows glow. Hipped tile roofs come from inset polygons; mosques get domes and minarets. The ground is one material that blends pavement, cobbles, asphalt and grass from a mask painted from the road and park polygons, with wet patches that make the flashlight glint.
- **Watchman.** A state machine on top of A* over the real street network, with vision (distance, field of view, flashlight, buildings blocking sight) and hearing (the player's noise radius).
- **Look.** The scene is rendered into a half-float target at 300 to 540 lines and scaled up in one full-screen pass that adds channel offset, tracking noise, grain, ordered dithering, a colour grade, glow and a vignette, all stronger as fear rises.
- **Sound.** Wind, water, footsteps, the stick, the whistle, a ferry horn, gulls, a dog, a bell, a heartbeat, a drone and a voice message are all synthesised with the Web Audio API and placed in 3D with HRTF.

### Adding another district

1. Export the area from openstreetmap.org (Export, then the blue Export button) and save it as `veri/<id>.osm`.
2. Add an entry to `src/semtler.js` with the start and end landmarks, the ledger page locations and, if you know them, a few approximate elevations.
3. Run `node araclar/donustur.mjs <id>`.

## Map data and licence

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the Open Database License (ODbL). The derived district files in `public/semtler/` are covered by the same licence. The story and characters are original.

---

## Türkçe

Tarayıcıda çalışan, **Balat ve Fener'in gerçek sokaklarında** geçen birinci şahıs bir korku oyunu. Bütün binalar, sokaklar, parklar, surlar ve Haliç kıyısı **OpenStreetMap** verisinden üretildi: 5.694 bina, 858 sokak ve Sveti Stefan Bulgar Kilisesi, Rum Patrikhanesi, Fener Rum Lisesi, Ahrida Sinagogu gibi 131 adlı yer.

Görüntü, eski bir gece video kaydı gibi: düşük çözünürlük, gren, renk kayması, kaset izleme bozulmaları ve titreşim deseni. Dokuların ve seslerin hepsi kodla üretilir; projede tek bir resim ya da ses dosyası yok.

Tanıtım videosu: [`docs/tanitim.mp4`](docs/tanitim.mp4)

### Hikaye

Aralık, gece yarısını kırk geçiyor. Son vapur seni Fener İskelesi'nde bırakıyor. Kiremit Caddesi'ndeki babaanne evin yarın satılacak; onun fotoğraf albümünü almaya geldin. Evde telefonun titriyor: üç yıl önce ölen babaannenden bir sesli mesaj. Haliç'ten sis kalktığında bekçi çıkarmış, değneğini kaldırım taşına vurup evleri sayarmış. Uyanık olanı, ışığı yananı sayarmış.

Defterinin dört sayfasını bul ve şafak sökmeden Balat İskelesi'ne var. Oyunun iki sonu var.

### Nasıl oynanır

| Eylem | Klavye / fare | Dokunmatik |
|---|---|---|
| Yürü / bak | W A S D / fare | sol başparmak / sağ başparmak |
| Koş | Shift | koş düğmesi (basılı tut) |
| Eğil | C | eğil düğmesi |
| El feneri | F ya da sağ tık | fener düğmesi |
| Etkileşim | E ya da sol tık | etkileşim düğmesi |
| Harita | M | harita düğmesi |
| Duraklat | Esc | duraklat düğmesi |

Bekçi koşan birini yaklaşık 26 metreden, yürüyeni 9 metreden duyar. Fenerin açıksa seni çok uzaktan görür, karanlıkta eğilirsen neredeyse hiç göremez. Kulaklık önerilir: değnek sesleri üç boyutlu konumlanır.

### Yerelde çalıştırma

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # 34 test (Vitest)
npm run build      # dist/ klasörüne statik derleme
npm run harita     # veri/balat.osm dosyasından public/semtler/balat.json'u yeniden üret
```

### Mimari

- **Harita dönüştürme (Node, çevrimdışı).** Küçük bir OSM XML okuyucu, çoklu çokgen halkalarının birleştirilmesi, semt merkezine göre metre izdüşümü, OSM etiketlerinden ya da tür ve taban alanına göre kararlı bir tahminle bina yüksekliği, kıyı çizgisi kuralıyla (kara solda) suyu belirleyen bir arazi ızgarası ve bilinen yapıların yaklaşık rakımlarına dayanan bir yamaç modeli.
- **Şehir (tarayıcı, Three.js).** Cepheler, kodla çizilmiş bir doku atlasından (altı sıva rengi, ahşap konak, beton, kesme taş, Bizans tuğla-taş) pencere aralığı ve kat başına tekrarlanır; bu iş `MeshStandardMaterial` içine eklenen bir shader ile yapılır ve bazı pencerelerde ışık yanar. Kırma kiremit çatılar içe kaydırılmış çokgenlerden, camilerin kubbe ve minareleri kodla kurulur. Zemin tek bir malzemedir: yol ve park çokgenlerinden boyanmış bir maskeye göre kaldırım, arnavut kaldırımı, asfalt ve çimen karışır; ıslak yerlerde fener ışığı parlar.
- **Bekçi.** Gerçek sokak ağı üzerinde A* ile yol bulan bir durum makinesi; görme (uzaklık, görüş açısı, fener, binaların görüşü kesmesi) ve duyma (oyuncunun gürültü yarıçapı) ile karar verir.
- **Görüntü.** Sahne 300-540 satırlık bir hedefe çizilir, sonra tek geçişte büyütülüp renk kayması, kaset bozulması, gren, sıralı titreşim, renk düzenleme, parlama ve vinyet eklenir; korku arttıkça bozulma artar.
- **Ses.** Rüzgar, su, ayak sesleri, değnek, düdük, vapur, martı, köpek, çan, kalp atışı, uğultu ve sesli mesaj Web Audio API ile sentezlenir ve HRTF ile üç boyutta konumlanır.

### Yeni bir semt eklemek

1. openstreetmap.org'da semti bul, Dışa Aktar'a ve ardından mavi Dışa Aktar düğmesine bas, dosyayı `veri/<kimlik>.osm` olarak kaydet.
2. `src/semtler.js` dosyasına başlangıç ve bitiş yerlerini, defter sayfalarının yerlerini ve biliniyorsa birkaç yaklaşık rakımı ekle.
3. `node araclar/donustur.mjs <kimlik>` komutunu çalıştır.

### Harita verisi ve lisans

Harita verisi © [OpenStreetMap katkıcıları](https://www.openstreetmap.org/copyright), Open Database License (ODbL) ile lisanslıdır. `public/semtler/` içindeki türetilmiş semt dosyaları da aynı lisansa tabidir. Hikaye ve karakterler özgündür.
