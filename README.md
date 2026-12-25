# Zemheri

**English** · [Türkçe](#türkçe)

A first-person psychological horror game that runs in the browser and takes place in the real streets of **Balat and Fener, Istanbul**, over three nights in the coldest part of winter. Every building, street, park, wall and the Golden Horn shoreline is generated from **OpenStreetMap** data: 5,694 buildings, 858 streets and 131 named landmarks, down to the Iron Church, the Ecumenical Patriarchate, the Phanar Greek Orthodox College and the Ahrida Synagogue.

You keep your late grandmother's corner shop open for the three nights before her house is sold. You serve the neighbours, carry deliveries through the fog and close the shutter at night. Each night the routine goes a little more wrong. The horror is built slowly, in the spirit of the Chilla's Art games: ordinary work, long silences, people who are slightly off, and a few moments that are not.

The thing in the streets is **Karakoncolos**, a creature from old Balkan and Anatolian winter folklore that is said to come out on the longest nights of the year, knock on doors and call people by name in the voice of someone they love. The story and characters of this game are original and only inspired by that belief.

The look is a lo-fi night-time video recording: low internal resolution, grain, colour bleed, tracking noise and dithering. All textures, people, the creature and all sounds are generated in code; the project ships no image, model or audio files. Dialogue is voiced with the browser's speech synthesis.

![A man in a long coat at the counter](docs/ekran/03-adam.jpg)

| | |
|---|---|
| ![Title screen](docs/ekran/01-menu.jpg) | ![Uncle Tahsin at the counter](docs/ekran/02-dukkan.jpg) |
| ![Who is the woman behind you?](docs/ekran/13-palto.jpg) | ![Mr Yorgo at his door](docs/ekran/05-yorgo.jpg) |
| ![Across the street, behind the glass](docs/ekran/04-cam.jpg) | ![Under the street lamp](docs/ekran/06-lamba.jpg) |
| ![A face at the window](docs/ekran/10-pencere.jpg) | ![Uncle Tahsin, on the third night](docs/ekran/11-tahsin.jpg) |
| ![Walking Elif to the pier](docs/ekran/12-elif.jpg) | ![Is the cauldron boiling?](docs/ekran/09-bilmece.jpg) |

**Play in your browser:** https://sis-bekcisi.vercel.app (desktop, headphones recommended)

Trailer: [`docs/tanitim.mp4`](docs/tanitim.mp4)

## Story

Defne's grandmother Saadet has died, and her house on Kiremit Street, with the little shop below it, is being sold on Saturday. Until then Defne keeps "Saadet Bakkaliyesi" open in the evenings and closes the credit ledger. The last page of the ledger has an entry in her grandmother's hand: "Zemheri, 1974. One name. To be paid."

- **Night 1.** Uncle Tahsin from the coffeehouse buys tobacco and tells you to lock your door. Elif, nine years old, wants bread and Turkish delight and asks who the woman behind you is. Mr Yorgo phones in an order, and on the way to his door a man stands facing a wall. On the way back, footsteps follow you. In the shop the radio has turned itself on. Kemal the fisherman buys rakı and asks your name. Upstairs, something knocks on the shutter.
- **Night 2.** There are three long scratches on the shutter. Mrs Nazife brings the old rules and a horseshoe. A tall man in a long coat comes in without opening the door, wants something he never names, then stands across the street watching the window. Your grandmother calls you on the phone, a month after her death. Mr Yorgo's door is dark and open, Kemal's boat is empty, and at night something knocks on the door in your grandmother's voice.
- **Night 3.** Uncle Tahsin comes in again and says the same words as on the first night, without blinking. Elif is missing. Follow three pages torn from Saadet's 1974 diary to the Iron Church, then walk Elif to Balat pier before dawn, and do not turn around when it calls you.

What you said over the three nights decides which of the three endings you get.

## What makes it scary

- **The routine.** Most of each night is ordinary work: customers, the phone, deliveries, the shutter. The routine lulls you, so when one small thing in it changes, it lands.
- **People who are slightly off.** Every neighbour talks to you, looks at you and blinks, until one of them stops blinking. Some customers are not customers.
- **It gets worse each night.** Night 1 is odd but harmless. Night 2 crosses the line. On night 3 you are hunted.
- **Names.** It wants a name. Old rules say you should never tell it yours at night, and that you should put "black" in your answer. Mrs Nazife's horseshoe and a line of salt on the threshold help, if you put them up.
- **Your mind slips.** A hidden sanity value falls in the dark and every time you lock eyes with it. As it falls, the image warps, colour drains out, footsteps copy yours and someone whispers your name.
- **Riddles.** When it catches you, it asks a question. Only the answer with "black" in it saves you.

## How to play

| Action | Keyboard / mouse | Touch |
|---|---|---|
| Walk / look | W A S D / mouse | left thumb / right thumb |
| Run | Shift | run button (hold) |
| Crouch | C | crouch button |
| Flashlight | F or right click | light button |
| Interact / talk / take from a shelf | E or left click | interact button |
| Answer | 1 2 3 or click | tap the answer |
| Map | M | map button |
| Pause | Esc | pause button |

In the shop, take what the customer asks for from the shelves and put it on the counter. The order panel at the top left shows what is still missing. It hears running from about 26 m and walking from about 9 m. It sees you from far away when your flashlight is on, and barely at all when you crouch in the dark. Headphones help: its hooves, breathing and whispers are positioned in 3D. Voice acting can be turned off in Settings; subtitles always stay on.

## Running locally

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # 47 tests (Vitest)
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
  AI --> GAME[src/oyun/Oyun.js<br/>dialogue, orders, riddles, saves]
  PLAYER --> GAME
  NIGHTS[src/oyun/Geceler.js<br/>the three nights] --> GAME
  PEOPLE[src/insan/<br/>neighbours] --> GAME
  SHOP[src/oyun/Dukkan.js<br/>the corner shop] --> GAME
  GAME --> HALLU[src/oyun/Sanrilar.js<br/>hallucinations]
  GAME --> FX[src/gorsel/SonIsleme.js<br/>lo-fi video look, sanity warp]
  GAME --> AUDIO[src/ses/<br/>Web Audio synthesis, speech]
  GAME --> UI[src/arayuz/<br/>menus, subtitles, choices, map]
```

- **Map conversion (offline, Node).** A small OSM XML reader, multipolygon ring assembly, local metre projection around the district centre, building heights from OSM tags or a deterministic estimate based on type and footprint, a terrain grid where the coastline rule (land on the left) decides water, and a slope model anchored to approximate heights of known buildings.
- **City (browser, Three.js).** Facades use a procedurally drawn texture atlas repeated per window bay and floor in a shader injected into `MeshStandardMaterial`. Hipped tile roofs come from inset polygons; mosques get domes and minarets. The ground blends pavement, cobbles, asphalt and grass from a mask painted from the road and park polygons.
- **Karakoncolos.** The body is built from jointed groups (goat legs, very long arms, five clawed fingers per hand, horns, wet hair, a skull-like face with a torn grin) and blends between five poses. Hiding spots are 10,800 convex building corners and 6,000 roof edges extracted from the map; it picks one where its body stays hidden but its head is in your view. On the ground it is a state machine over A* on the real street network, with vision and hearing.
- **People.** `insanModeli.js` builds each neighbour from a recipe (height, build, clothes, headscarf, hat, glasses, beard, a face drawn on a canvas) out of jointed groups. `Insan.js` walks them along paths, turns their heads towards you, blinks and moves the mouth while they speak.
- **The three nights.** `Geceler.js` writes each night as a script out of small steps: serve a customer, wait for an order, carry a bag to a door, wait until the player looks at something, save a checkpoint.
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

Tarayıcıda çalışan, zemheride üç gece boyunca **Balat ve Fener'in gerçek sokaklarında** geçen birinci şahıs bir psikolojik korku oyunu. Bütün binalar, sokaklar, parklar, surlar ve Haliç kıyısı **OpenStreetMap** verisinden üretildi: 5.694 bina, 858 sokak ve Demir Kilise, Rum Patrikhanesi, Fener Rum Lisesi, Ahrida Sinagogu gibi 131 adlı yer.

Evi satılmadan önceki üç gece rahmetli babaannenin bakkalını açık tutuyorsun. Mahalleliye bakıyor, sisin içinden siparişleri götürüyor, gece kepengi indiriyorsun. Her gece bu düzen biraz daha bozuluyor. Korku, Chilla's Art oyunlarındaki gibi yavaş kurulur: gündelik işler, uzun sessizlikler, biraz tuhaf insanlar ve hiç de zararsız olmayan birkaç an.

Sokaklarda dolaşan şey **Karakoncolos**: Balkanlar'da ve Anadolu'da anlatılan, yılın en uzun gecelerinde çıkıp kapıları çaldığına ve insanı sevdiği birinin sesiyle adından çağırdığına inanılan eski bir kış inancı. Oyunun hikayesi ve karakterleri özgündür, yalnızca bu inançtan esinlenir.

Görüntü, eski bir gece video kaydı gibi: düşük çözünürlük, gren, renk kayması, kaset bozulmaları ve titreşim deseni. Dokuların, insanların, yaratığın ve seslerin hepsi kodla üretilir; projede tek bir resim, model ya da ses dosyası yok. Konuşmalar tarayıcının konuşma sentezi ile seslendirilir.

**Tarayıcıda oyna:** https://sis-bekcisi.vercel.app (masaüstü, kulaklık önerilir)

Tanıtım videosu: [`docs/tanitim.mp4`](docs/tanitim.mp4)

### Hikaye

Defne'nin babaannesi Saadet öldü. Kiremit Caddesi'ndeki evi, altındaki küçük dükkânla birlikte cumartesi satılıyor. O güne kadar Defne akşamları "Saadet Bakkaliyesi"ni açık tutuyor ve veresiye defterini kapatıyor. Defterin son sayfasında babaannesinin el yazısıyla bir satır var: "Zemheri, 1974. Bir isim. Ödenecek."

- **Birinci gece.** Kahveci Tahsin Amca tütün alıp kapını sıkı kilitlemeni söylüyor. Dokuz yaşındaki Elif ekmekle lokum istiyor ve arkandaki teyzenin kim olduğunu soruyor. Yorgo Efendi telefonla sipariş veriyor; kapısına giderken duvara dönük duran biri var. Dönüşte arkandan ayak sesleri geliyor. Dükkânda radyo kendi kendine açılmış. Balıkçı Kemal Reis rakı alıp adını soruyor. Yukarıda biri kepenge vuruyor.
- **İkinci gece.** Kepengin üstünde üç uzun çizik var. Nazife Hanım eski kuralları ve bir nal getiriyor. Uzun paltolu bir adam kapıyı açmadan içeri giriyor, adını hiç söylemediği bir şey istiyor, sonra karşı kaldırımdan vitrine bakıyor. Babaannen, ölümünden bir ay sonra, seni telefonla arıyor. Yorgo Efendi'nin kapısı karanlık ve aralık, Kemal Reis'in teknesi boş; gece biri kapıyı babaannenin sesiyle çalıyor.
- **Üçüncü gece.** Tahsin Amca yine geliyor ve gözünü hiç kırpmadan ilk gecenin sözlerini tekrarlıyor. Elif kayıp. Saadet'in 1974 günlüğünden kopan üç sayfanın izini Demir Kilise'ye kadar sür, sonra Elif'i şafak sökmeden Balat İskelesi'ne götür; seni çağırınca da arkana dönme.

Üç gece boyunca söylediklerin, üç sondan hangisini göreceğini belirler.

### Neden korkutucu

- **Gündelik düzen.** Her gecenin çoğu sıradan işlerle geçer: müşteriler, telefon, siparişler, kepenk. Bu düzen insanı uyuşturur; içindeki küçük bir şey değiştiğinde de tam o yüzden çarpar.
- **Biraz tuhaf insanlar.** Her komşu seninle konuşur, sana bakar, göz kırpar; ta ki biri kırpmayı bırakana kadar. Bazı müşteriler müşteri değildir.
- **Her gece daha kötü.** Birinci gece tuhaf ama zararsızdır. İkinci gece çizgiyi aşar. Üçüncü gece avlanırsın.
- **İsimler.** Bir isim istiyor. Eski kurallara göre gece kimseye adını söylememeli, cevabına "kara" katmalısın. Nazife Hanım'ın nalı ve eşiğe dökülen tuz da işe yarar, tabii asarsan.
- **Aklın kayar.** Gizli bir akıl ölçüsü karanlıkta ve onunla her göz göze gelişinde düşer. Düştükçe görüntü dalgalanır, renkler çekilir, ayak seslerin taklit edilir ve biri adını fısıldar.
- **Bilmeceler.** Yakaladığında bir soru sorar. Yalnızca içinde "kara" geçen cevap seni kurtarır.

### Nasıl oynanır

| Eylem | Klavye / fare | Dokunmatik |
|---|---|---|
| Yürü / bak | W A S D / fare | sol başparmak / sağ başparmak |
| Koş | Shift | koş düğmesi (basılı tut) |
| Eğil | C | eğil düğmesi |
| El feneri | F ya da sağ tık | fener düğmesi |
| Etkileşim / konuş / raftan al | E ya da sol tık | etkileşim düğmesi |
| Cevap ver | 1 2 3 ya da tıkla | cevaba dokun |
| Harita | M | harita düğmesi |
| Duraklat | Esc | duraklat düğmesi |

Dükkânda müşterinin istediklerini raflardan alıp tezgâha koy; sol üstteki sipariş paneli neyin eksik olduğunu gösterir. Koşan birini yaklaşık 26 metreden, yürüyeni 9 metreden duyar. Fenerin açıksa seni çok uzaktan görür, karanlıkta eğilirsen neredeyse hiç göremez. Kulaklık önerilir: toynakları, nefesi ve fısıltıları üç boyutlu konumlanır. Seslendirme Ayarlar'dan kapatılabilir; alt yazılar hep açıktır.

### Yerelde çalıştırma

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # 47 test (Vitest)
npm run build      # dist/ klasörüne statik derleme
npm run harita     # veri/balat.osm dosyasından public/semtler/balat.json'u yeniden üret
```

### Mimari

- **Harita dönüştürme (Node, çevrimdışı).** Küçük bir OSM XML okuyucu, çoklu çokgen halkalarının birleştirilmesi, semt merkezine göre metre izdüşümü, OSM etiketlerinden ya da tür ve taban alanına göre kararlı bir tahminle bina yüksekliği, kıyı çizgisi kuralıyla (kara solda) suyu belirleyen bir arazi ızgarası ve bilinen yapıların yaklaşık rakımlarına dayanan bir yamaç modeli.
- **Şehir (tarayıcı, Three.js).** Cepheler, kodla çizilmiş bir doku atlasından pencere aralığı ve kat başına tekrarlanır; bu iş `MeshStandardMaterial` içine eklenen bir shader ile yapılır. Kırma kiremit çatılar içe kaydırılmış çokgenlerden, camilerin kubbe ve minareleri kodla kurulur. Zemin, yol ve park çokgenlerinden boyanmış bir maskeye göre kaldırım, arnavut kaldırımı, asfalt ve çimeni karıştırır.
- **Karakoncolos.** Bedeni eklemli gruplardan kurulur (keçi bacakları, dizleri geçen kollar, elde beşer pençeli parmak, boynuzlar, ıslak saç, yırtık bir sırıtışla kafatasına benzeyen bir yüz) ve beş duruş arasında geçiş yapar. Saklanma yerleri haritadan çıkarılan 10.800 dışbükey bina köşesi ve 6.000 çatı kenarıdır; bedeninin saklı, başının ise görüşünde kalacağı birini seçer. Yerdeyken gerçek sokak ağı üzerinde A* ile yol bulan, gören ve duyan bir durum makinesidir.
- **İnsanlar.** `insanModeli.js` her komşuyu bir tariften (boy, yapı, kıyafet, başörtüsü, şapka, gözlük, sakal, tuvale çizilmiş bir yüz) eklemli gruplarla kurar. `Insan.js` onları yollar boyunca yürütür, başlarını sana çevirir, göz kırptırır ve konuşurken ağızlarını oynatır.
- **Üç gece.** `Geceler.js` her geceyi küçük adımlardan bir senaryo olarak yazar: müşteriye bak, siparişi bekle, poşeti bir kapıya götür, oyuncu bir şeye bakana kadar bekle, kayıt noktası al.
- **Akıl ve sanrılar.** `Akil.js` gizli ölçüyü tutar; `Sanrilar.js` ölçü düştükçe sıklaşan sanrıları planlar; son işleme shader'ı görüntüyü dalgalandırır, ikiye böler, rengini çeker ve kalp atışıyla nabız attırır.
- **Konuşmalar.** `Konusma.js` satırları Web Speech API ile, her karaktere ayrı perde ve hızla okur; konuşma sentezi olmayan tarayıcılarda süreli alt yazıya geçer. Konuşmalar ve bilmeceler numaralı, gerekirse geri sayımlı seçeneklerle oynanır.
- **Görüntü ve ses.** Sahne 300-540 satırda çizilir, sonra tek geçişte büyütülüp renk kayması, kaset bozulması, gren, sıralı titreşim ve vinyet eklenir. Rüzgar, su, ayak sesleri, toynaklar, çığlık, hırıltı, diş takırtısı, kırık bir gülüş, kapı vuruşları, vapur düdüğü ve kalp atışı Web Audio API ile sentezlenir ve HRTF ile üç boyutta konumlanır.

### Yeni bir semt eklemek

1. openstreetmap.org'da semti bul, Dışa Aktar'a ve ardından mavi Dışa Aktar düğmesine bas, dosyayı `veri/<kimlik>.osm` olarak kaydet.
2. `src/semtler.js` dosyasına başlangıç ve bitiş yerlerini, günlük sayfalarının yerlerini ve biliniyorsa birkaç yaklaşık rakımı ekle.
3. `node araclar/donustur.mjs <kimlik>` komutunu çalıştır.

### Harita verisi ve lisans

Harita verisi © [OpenStreetMap katkıcıları](https://www.openstreetmap.org/copyright), Open Database License (ODbL) ile lisanslıdır. `public/semtler/` içindeki türetilmiş semt dosyaları da aynı lisansa tabidir. Hikaye ve karakterler özgündür; Karakoncolos geleneksel bir halk inancıdır.
