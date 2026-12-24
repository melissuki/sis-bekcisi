# Zemheri

**English** · [Türkçe](#türkçe)

A first-person psychological horror game that runs in the browser and takes place in the real streets of **Balat and Fener, Istanbul**, on the night of 24 December. Every building, street, park, wall and the Golden Horn shoreline is generated from **OpenStreetMap** data: 5,694 buildings, 858 streets and 131 named landmarks, down to the Iron Church, the Ecumenical Patriarchate, the Phanar Greek Orthodox College and the Ahrida Synagogue.

The thing in the streets is **Karakoncolos**, a creature from old Balkan and Anatolian winter folklore that is said to come out on the longest nights of the year, knock on doors and call people by name in the voice of someone they love. The story and characters of this game are original and only inspired by that belief.

The look is a lo-fi night-time video recording: low internal resolution, grain, colour bleed, tracking noise and dithering. All textures, the creature and all sounds are generated in code; the project ships no image, model or audio files. Dialogue is voiced with the browser's speech synthesis.

![A face on the corner](docs/ekran/03-kose.jpg)

| | |
|---|---|
| ![Title screen](docs/ekran/01-menu.jpg) | ![Kiremit Street at night](docs/ekran/02-sokak.jpg) |
| ![Mrs Nazife at her window](docs/ekran/04-nazife.jpg) | ![A face at the window](docs/ekran/05-pencere.jpg) |
| ![Under the street lamp](docs/ekran/06-lamba.jpg) | ![Losing your mind](docs/ekran/07-akil.jpg) |
| ![On all fours](docs/ekran/08-kovalama.jpg) | ![Is the cauldron boiling?](docs/ekran/09-bilmece.jpg) |

**Play in your browser:** https://sis-bekcisi.vercel.app (desktop, headphones recommended)

Trailer: [`docs/tanitim.mp4`](docs/tanitim.mp4)

## Story

24 December, forty minutes past midnight. The last ferry leaves Defne at Fener pier. Her late grandmother Saadet's house on Kiremit Street is being sold in the morning, and she has come for the family photo album. On the way, an old neighbour, Mrs Nazife, calls to her from a candlelit window and tells her two rules: if it calls you, don't turn around; if it asks you something, put "black" in your answer.

Inside the house her phone plays a voice message from her grandmother, three years after her death. Then a face appears at the window, and someone knocks, calling Defne in her grandmother's voice.

Find the four pages torn from Saadet's 1974 diary, keep your mind together, and reach Balat pier by dawn without looking back. There are two endings.

## What makes it scary

- **It watches you from the start.** From the first minute, Karakoncolos peeks from building corners, crouches on roof edges or stands still far down a foggy street. When you look straight at it, it ducks away. In the third chapter it also hunts, and when it chases it drops onto all fours.
- **Your mind slips.** A hidden sanity value falls in the dark, while you are chased and every time you lock eyes with it, and it recovers a little under street lamps. As it falls, the image warps and splits, colour drains out, a heartbeat pulses at the edges, footsteps copy yours from behind, someone whispers your name, a figure stands at the edge of your vision until you look, and a phone call arrives that should not exist.
- **Riddles.** When it catches you, it asks a question. You have nine seconds; only the answer with "black" in it saves you, and each riddle is asked only once.

## How to play

| Action | Keyboard / mouse | Touch |
|---|---|---|
| Walk / look | W A S D / mouse | left thumb / right thumb |
| Run | Shift | run button (hold) |
| Crouch | C | crouch button |
| Flashlight | F or right click | light button |
| Interact / talk | E or left click | interact button |
| Answer | 1 2 3 or click | tap the answer |
| Map | M | map button |
| Pause | Esc | pause button |

It hears running from about 26 m and walking from about 9 m. It sees you from far away when your flashlight is on, and barely at all when you crouch in the dark. Headphones help: its hooves, breathing and whispers are positioned in 3D. Voice acting can be turned off in Settings; subtitles always stay on.

## Running locally

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # 42 tests (Vitest)
npm run build      # static build in dist/
npm run harita     # rebuild public/semtler/balat.json from veri/balat.osm
```

## Architecture

```mermaid
flowchart LR
  OSM[veri/balat.osm<br/>OpenStreetMap export] --> CONV[araclar/<br/>osm.js + semtUret.js]
  CONV --> JSON[public/semtler/balat.json<br/>buildings, streets, terrain]
  JSON --> CITY[src/harita/sehirKur.js<br/>3D city, 100 m chunks]
  JSON --> GRAPH[src/varlik/YolAgi.js<br/>street graph + A*]
  JSON --> HIDE[src/varlik/Saklanma.js<br/>corners and roof edges]
  CITY --> COLL[src/harita/mekansal.js<br/>collision grid, line of sight]
  GRAPH --> AI[src/varlik/Karakoncolos.js<br/>watch / hide / chase / search]
  HIDE --> AI
  COLL --> AI
  COLL --> PLAYER[src/oyuncu/<br/>player, flashlight, sanity]
  AI --> GAME[src/oyun/Oyun.js<br/>chapters, dialogue, riddles, saves]
  PLAYER --> GAME
  GAME --> HALLU[src/oyun/Sanrilar.js<br/>hallucinations]
  GAME --> FX[src/gorsel/SonIsleme.js<br/>lo-fi video look, sanity warp]
  GAME --> AUDIO[src/ses/<br/>Web Audio synthesis, speech]
  GAME --> UI[src/arayuz/<br/>menus, subtitles, choices, map]
```

- **Map conversion (offline, Node).** A small OSM XML reader, multipolygon ring assembly, local metre projection around the district centre, building heights from OSM tags or a deterministic estimate based on type and footprint, a terrain grid where the coastline rule (land on the left) decides water, and a slope model anchored to approximate heights of known buildings.
- **City (browser, Three.js).** Facades use a procedurally drawn texture atlas repeated per window bay and floor in a shader injected into `MeshStandardMaterial`. Hipped tile roofs come from inset polygons; mosques get domes and minarets. The ground blends pavement, cobbles, asphalt and grass from a mask painted from the road and park polygons.
- **Karakoncolos.** The body is built from jointed groups (goat legs, very long arms, five clawed fingers per hand, horns, wet hair, a skull-like face with a torn grin) and blends between five poses. Hiding spots are 10,800 convex building corners and 6,000 roof edges extracted from the map; it picks one where its body stays hidden but its head is in your view. On the ground it is a state machine over A* on the real street network, with vision and hearing.
- **Sanity and hallucinations.** `Akil.js` holds the hidden value; `Sanrilar.js` schedules hallucinations, more often as it falls; the post-processing shader warps, doubles and drains the image and pulses with the heartbeat.
- **Dialogue.** `Konusma.js` reads lines with the Web Speech API, with a pitch and pace per character, and falls back to timed subtitles where speech is not available. Conversations and riddles use numbered choices with an optional countdown.
- **Look and sound.** The scene is rendered at 300 to 540 lines and scaled up in one pass that adds channel offset, tracking noise, grain, ordered dithering and a vignette. Wind, water, footsteps, hooves, a shriek, rasping breath, teeth chattering, a broken laugh, knocks, a ferry horn and a heartbeat are synthesised with the Web Audio API and placed in 3D with HRTF.

### Adding another district

1. Export the area from openstreetmap.org (Export, then the blue Export button) and save it as `veri/<id>.osm`.
2. Add an entry to `src/semtler.js` with the start and end landmarks, the diary page locations and, if you know them, a few approximate elevations.
3. Run `node araclar/donustur.mjs <id>`.

## Map data and licence

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the Open Database License (ODbL). The derived district files in `public/semtler/` are covered by the same licence. The story and characters are original; Karakoncolos is a traditional folk belief.

---

## Türkçe

Tarayıcıda çalışan, 24 Aralık gecesi **Balat ve Fener'in gerçek sokaklarında** geçen birinci şahıs bir psikolojik korku oyunu. Bütün binalar, sokaklar, parklar, surlar ve Haliç kıyısı **OpenStreetMap** verisinden üretildi: 5.694 bina, 858 sokak ve Demir Kilise, Rum Patrikhanesi, Fener Rum Lisesi, Ahrida Sinagogu gibi 131 adlı yer.

Sokaklarda dolaşan şey **Karakoncolos**: Balkanlar'da ve Anadolu'da anlatılan, yılın en uzun gecelerinde çıkıp kapıları çaldığına ve insanı sevdiği birinin sesiyle adından çağırdığına inanılan eski bir kış inancı. Oyunun hikayesi ve karakterleri özgündür, yalnızca bu inançtan esinlenir.

Görüntü, eski bir gece video kaydı gibi: düşük çözünürlük, gren, renk kayması, kaset bozulmaları ve titreşim deseni. Dokuların, yaratığın ve seslerin hepsi kodla üretilir; projede tek bir resim, model ya da ses dosyası yok. Konuşmalar tarayıcının konuşma sentezi ile seslendirilir.

**Tarayıcıda oyna:** https://sis-bekcisi.vercel.app (masaüstü, kulaklık önerilir)

Tanıtım videosu: [`docs/tanitim.mp4`](docs/tanitim.mp4)

### Hikaye

24 Aralık, gece yarısını kırk geçiyor. Son vapur Defne'yi Fener İskelesi'nde bırakıyor. Rahmetli babaannesi Saadet'in Kiremit Caddesi'ndeki evi sabah satılacak; aile albümünü almaya gelmiş. Yolda yaşlı bir komşu, Nazife Hanım, mumla aydınlanan penceresinden ona sesleniyor ve iki kural söylüyor: seni çağırırsa dönme; bir şey sorarsa cevabında "kara" olsun.

Evde telefonuna, üç yıl önce ölen babaannesinden bir sesli mesaj geliyor. Sonra pencerede bir yüz beliriyor ve biri kapıyı çalıp Defne'ye babaannesinin sesiyle sesleniyor.

Saadet'in 1974 tarihli günlüğünden kopan dört sayfayı bul, aklını topla ve arkana bakmadan şafakta Balat İskelesi'ne var. Oyunun iki sonu var.

### Neden korkutucu

- **Baştan beri izliyor.** Daha ilk dakikadan Karakoncolos bina köşelerinden bakar, çatı kenarlarında çömelir ya da sisli bir sokağın sonunda kıpırdamadan durur. Ona doğrudan bakınca saklanır. Üçüncü bölümde avlanır da; kovalarken dört ayak üstüne iner.
- **Aklın kayar.** Gizli bir akıl ölçüsü karanlıkta, kovalanırken ve onunla her göz göze gelişinde düşer, sokak lambalarının altında biraz toparlanır. Düştükçe görüntü dalgalanır ve ikiye bölünür, renkler çekilir, kenarlarda kalp atışıyla nabız atar, arkandan adımlarını taklit eden ayak sesleri gelir, biri adını fısıldar, göz ucunda sen bakana kadar duran bir siluet belirir ve olmaması gereken bir telefon gelir.
- **Bilmeceler.** Yakaladığında bir soru sorar. Dokuz saniyen var; yalnızca içinde "kara" geçen cevap seni kurtarır ve her bilmece bir kez sorulur.

### Nasıl oynanır

| Eylem | Klavye / fare | Dokunmatik |
|---|---|---|
| Yürü / bak | W A S D / fare | sol başparmak / sağ başparmak |
| Koş | Shift | koş düğmesi (basılı tut) |
| Eğil | C | eğil düğmesi |
| El feneri | F ya da sağ tık | fener düğmesi |
| Etkileşim / konuş | E ya da sol tık | etkileşim düğmesi |
| Cevap ver | 1 2 3 ya da tıkla | cevaba dokun |
| Harita | M | harita düğmesi |
| Duraklat | Esc | duraklat düğmesi |

Koşan birini yaklaşık 26 metreden, yürüyeni 9 metreden duyar. Fenerin açıksa seni çok uzaktan görür, karanlıkta eğilirsen neredeyse hiç göremez. Kulaklık önerilir: toynakları, nefesi ve fısıltıları üç boyutlu konumlanır. Seslendirme Ayarlar'dan kapatılabilir; alt yazılar hep açıktır.

### Yerelde çalıştırma

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # 42 test (Vitest)
npm run build      # dist/ klasörüne statik derleme
npm run harita     # veri/balat.osm dosyasından public/semtler/balat.json'u yeniden üret
```

### Mimari

- **Harita dönüştürme (Node, çevrimdışı).** Küçük bir OSM XML okuyucu, çoklu çokgen halkalarının birleştirilmesi, semt merkezine göre metre izdüşümü, OSM etiketlerinden ya da tür ve taban alanına göre kararlı bir tahminle bina yüksekliği, kıyı çizgisi kuralıyla (kara solda) suyu belirleyen bir arazi ızgarası ve bilinen yapıların yaklaşık rakımlarına dayanan bir yamaç modeli.
- **Şehir (tarayıcı, Three.js).** Cepheler, kodla çizilmiş bir doku atlasından pencere aralığı ve kat başına tekrarlanır; bu iş `MeshStandardMaterial` içine eklenen bir shader ile yapılır. Kırma kiremit çatılar içe kaydırılmış çokgenlerden, camilerin kubbe ve minareleri kodla kurulur. Zemin, yol ve park çokgenlerinden boyanmış bir maskeye göre kaldırım, arnavut kaldırımı, asfalt ve çimeni karıştırır.
- **Karakoncolos.** Bedeni eklemli gruplardan kurulur (keçi bacakları, dizleri geçen kollar, elde beşer pençeli parmak, boynuzlar, ıslak saç, yırtık bir sırıtışla kafatasına benzeyen bir yüz) ve beş duruş arasında geçiş yapar. Saklanma yerleri haritadan çıkarılan 10.800 dışbükey bina köşesi ve 6.000 çatı kenarıdır; bedeninin saklı, başının ise görüşünde kalacağı birini seçer. Yerdeyken gerçek sokak ağı üzerinde A* ile yol bulan, gören ve duyan bir durum makinesidir.
- **Akıl ve sanrılar.** `Akil.js` gizli ölçüyü tutar; `Sanrilar.js` ölçü düştükçe sıklaşan sanrıları planlar; son işleme shader'ı görüntüyü dalgalandırır, ikiye böler, rengini çeker ve kalp atışıyla nabız attırır.
- **Konuşmalar.** `Konusma.js` satırları Web Speech API ile, her karaktere ayrı perde ve hızla okur; konuşma sentezi olmayan tarayıcılarda süreli alt yazıya geçer. Konuşmalar ve bilmeceler numaralı, gerekirse geri sayımlı seçeneklerle oynanır.
- **Görüntü ve ses.** Sahne 300-540 satırda çizilir, sonra tek geçişte büyütülüp renk kayması, kaset bozulması, gren, sıralı titreşim ve vinyet eklenir. Rüzgar, su, ayak sesleri, toynaklar, çığlık, hırıltı, diş takırtısı, kırık bir gülüş, kapı vuruşları, vapur düdüğü ve kalp atışı Web Audio API ile sentezlenir ve HRTF ile üç boyutta konumlanır.

### Yeni bir semt eklemek

1. openstreetmap.org'da semti bul, Dışa Aktar'a ve ardından mavi Dışa Aktar düğmesine bas, dosyayı `veri/<kimlik>.osm` olarak kaydet.
2. `src/semtler.js` dosyasına başlangıç ve bitiş yerlerini, günlük sayfalarının yerlerini ve biliniyorsa birkaç yaklaşık rakımı ekle.
3. `node araclar/donustur.mjs <kimlik>` komutunu çalıştır.

### Harita verisi ve lisans

Harita verisi © [OpenStreetMap katkıcıları](https://www.openstreetmap.org/copyright), Open Database License (ODbL) ile lisanslıdır. `public/semtler/` içindeki türetilmiş semt dosyaları da aynı lisansa tabidir. Hikaye ve karakterler özgündür; Karakoncolos geleneksel bir halk inancıdır.
