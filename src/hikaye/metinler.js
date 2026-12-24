// Oyunun bütün metinleri: Türkçe ve İngilizce.
// Karakoncolos, Balkanlar'da ve Anadolu'da anlatılan eski bir kış inancıdır; zemheride,
// Noel ile Epifani arasındaki on iki gecede çıktığına inanılır. Bu oyundaki hikaye,
// karakterler ve olaylar o inançtan esinlenerek bu oyun için yazılmıştır.
//
// Konuşma satırları [rol, metin] çiftidir. Rol '' ise anlatıcıdır (seslendirilmez).
// Roller: sen (Defne), deniz, babaanne, nazife, o (Karakoncolos), taklit (onun babaanne sesi).

export const METIN = {
  tr: {
    baslik: 'ZEMHERİ',
    altBaslik: 'Balat, 24 Aralık gecesi',
    basla: 'Yeni oyun',
    devam: 'Devam et',
    ayarlar: 'Ayarlar',
    hakkinda: 'Hakkında',
    geri: 'Geri',
    surdur: 'Sürdür',
    anaMenu: 'Ana menü',
    yeniden: 'Son kayıttan dene',
    kulaklik: 'Kulaklıkla, ışıklar kapalı oynaman önerilir.',
    yukleniyor: 'Balat yükleniyor',
    tiklaBasla: 'Başlamak için tıkla',
    dil: 'Dil',
    kalite: 'Görüntü',
    kaliteler: { dusuk: 'Düşük', orta: 'Orta', yuksek: 'Yüksek' },
    hassasiyet: 'Fare hassasiyeti',
    ses: 'Ses',
    seslendirme: 'Seslendirme',
    acikKapali: { acik: 'Açık', kapali: 'Kapalı' },
    kontroller: 'W A S D yürü · Shift koş · C eğil · F fener · E etkileşim · M harita · 1 2 3 cevap · Esc duraklat',
    kontrollerDokunmatik: 'Sol başparmakla yürü, sağla bak. Düğmeler: fener, koş, eğil, etkileşim.',
    hakkindaMetin: `Zemheri, Balat ve Fener'in gerçek sokaklarında geçen kısa bir korku oyunudur.
Karakoncolos, kışın en uzun gecelerinde çıktığına inanılan eski bir halk inancıdır; bu oyundaki hikaye ondan esinlenerek yazıldı.
Binalar, sokaklar, kıyı ve simge yapılar OpenStreetMap verisinden üretildi.
Harita verisi © OpenStreetMap katkıcıları, ODbL lisansıyla.
Hikaye, karakterler, sesler ve görseller bu oyun için kodla üretilmiştir. Seslendirme tarayıcının konuşma sentezini kullanır.`,
    etkilesim: 'E',
    dokun: 'Dokun',
    duraklatildi: 'Duraklatıldı',
    harita: 'Balat-Fener',
    haritaIpucu: 'Kapatmak için M',
    sen: 'Defne',
    pil: 'Pil',

    kisi: { sen: 'Defne', deniz: 'Deniz', babaanne: 'Babaanne', nazife: 'Nazife', o: '???', taklit: 'Babaanne' },

    ipucuHarita: 'Haritayı açmak için M tuşuna bas.',
    ipucuHaritaDokunmatik: 'Haritayı açmak için sağ üstteki harita düğmesine dokun.',
    bolum1: 'I. Son Vapur',
    bolum2: 'II. Zemheri',
    bolum3: 'III. Karakoncolos',
    bolum4: 'IV. Şafak',

    giris: [
      ['', '24 Aralık. Gece yarısını kırk geçiyor.'],
      ['', 'Son vapur seni Fener İskelesi\'nde bıraktı.'],
    ],
    telefon: [
      ['deniz', 'Vardın mı? Sesin kesik kesik geliyor.'],
      ['sen', 'Fener\'deyim. Son vapura zor yetiştim.'],
      ['deniz', 'Gece yarısı o evde ne işin var Defne, sabahı bekleseydin.'],
      ['sen', 'Ev yarın sabah satılıyor. Babaannemin albümünü almadan olmaz.'],
      ['deniz', 'Peki. Telefon açık kalsın. Bir şey olursa ara beni.'],
      ['sen', 'Tamam. Kiremit Caddesi\'ne yürüyorum.'],
    ],
    yolaDusus: [['sen', 'Buradan yürüyerek on dakika. Sis bastırmadan varayım.']],

    hedef: {
      eveGit: 'Babaannenin evine git: Kiremit Caddesi',
      nazife: 'Pencereden seslenen kadına git',
      kapiyiAc: 'Kapıyı aç',
      sigorta: 'Sigorta kutusunu bul',
      albumBul: 'Babaannenin albümünü bul',
      disariCik: 'Dışarı çık',
      sayfalar: (n) => `Babaannenin günlüğünden kopan sayfaları bul (${n}/4)`,
      iskeleyeGit: 'Balat İskelesi\'ne git. Şafak sökmeden.',
      karar: 'Arkanı dönme.',
    },

    istem: {
      kapi: 'Kapıyı aç',
      konus: 'Konuş',
      sigorta: 'Sigortayı kaldır',
      album: 'Albümü al',
      cikis: 'Dışarı çık',
      sayfa: 'Sayfayı al',
      televizyon: 'Televizyonu kapat',
      foto: 'Fotoğrafa bak',
    },

    yolda: {
      vapur: [['sen', 'Son vapur da gitti. Dönüş yok artık.']],
      sis: [['sen', 'Bu sis nereden çıktı? Az önce yoktu.']],
      lamba: [['sen', 'Lambalar tek tek sönüyor...']],
      siluet: [['sen', 'Orada biri var. Bana bakıyor.'], ['sen', 'Yok. Yok artık. Gözüm oyun oynuyor.']],
      ilkGorus: [['sen', 'O neydi? Köşede... bir yüz.']],
      gulme: [['sen', 'Biri güldü. Çok yakından.']],
      kapida: [['sen', 'Anahtar hâlâ saksının altında. Babaanne, sen hiç değişmedin.']],
    },

    // Nazife Hanım: pencerede, mumla. Babaannenin kırk yıllık komşusu (ya da öyle sanıyorsun).
    nazife: {
      seslenis: [['nazife', 'Kızım! Hey, kızım! Buraya bak, yukarıya.']],
      konusma: [
        ['nazife', 'Sen Saadet\'in torunu değil misin? Aynı yüz, aynı inat.'],
        { sec: [
          ['Evet, Defne. Siz kimsiniz?', [['sen', 'Evet, ben Defne. Siz kimsiniz?'], ['nazife', 'Nazife. Babaannenle kırk yıl duvar duvara oturduk.']]],
          ['Bu saatte pencerede ne yapıyorsunuz?', [['sen', 'Bu saatte pencerede ne yapıyorsunuz?'], ['nazife', 'Bekliyorum kızım. Zemheri girdi. Bu gece Balat\'ta kimse uyumaz.']]],
        ] },
        ['nazife', 'Zemheri\'nin en uzun gecesi bu. Bizim nineler derdi ki, bu gecelerde o çıkar.'],
        ['nazife', 'Karakoncolos.'],
        { sec: [
          ['Karakoncolos mu? Masal o.', [['sen', 'Karakoncolos mu? Masal o, çocukları korkutmak için.'], ['nazife', 'Masal. Babaannen de öyle derdi. Bir gece ona kadar.']]],
          ['Ne yapar?', [['sen', 'Ne yapar?'], ['nazife', 'Kapıları çalar. İnsanı, sevdiği birinin sesiyle adından çağırır.']]],
        ] },
        ['nazife', 'Dinle beni. Seni çağırırsa dönme. Kim olursa olsun, dönme.'],
        ['nazife', 'Bir şey sorarsa cevabında kara olsun. Kara kazan, kara kepçe de. Başka türlü cevap verme.'],
        ['nazife', 'Işıktan ayrılma. İlk vapurun düdüğüyle gider.'],
        { sec: [
          ['Teşekkür ederim, Nazife Hanım.', [['sen', 'Teşekkür ederim, Nazife Hanım.'], ['nazife', 'Git kızım. Arkana bakma.']]],
          ['Siz de içeri girin, üşüyeceksiniz.', [['sen', 'Siz de içeri girin, üşüyeceksiniz.'], ['nazife', 'Ben artık üşümem. Git kızım. Arkana bakma.']]],
        ] },
      ],
      sonra: [['', 'Penceredeki mum söndü.']],
    },

    ev: {
      karanlik: [['sen', 'Elektrik kesik. Sigorta kapının yanında olmalı.']],
      isiklar: [['sen', 'Tamam. Albüm salondaki masadaydı hep.']],
      televizyon: [['', 'Televizyon kendi kendine açıldı. Ekranda karlı bir sokak. Bu sokak.']],
      foto: [['sen', 'Babaannem ve Nazife Hanım, Fener vapurunda. 1974.'], ['sen', 'Arkalarındaki uzun karaltı ne? Her fotoğrafta var.']],
      album: [['sen', 'Buldum.'], ['', 'Telefonun titriyor. Bir sesli mesaj.']],
      mesaj: [
        ['babaanne', 'Defne... Kızım. Sesimi duyuyorsan Balat\'tasın demek.'],
        ['babaanne', 'Zemheri girdi. Bu gece o çıkar. Ben gençken de çıkmıştı, yetmiş dört kışında.'],
        ['babaanne', 'Seni benim sesimle çağıracak. Bilirsin, ben sana hiç gece seslenmem.'],
        ['babaanne', 'Günlüğümün dört sayfasını mahallede sakladım. Nasıl kurtulacağın orada yazıyor.'],
        ['babaanne', 'Şafakta Balat İskelesi\'ne git. İlk vapur gelene kadar arkana bakma.'],
      ],
      mesajSonrasi: [['sen', 'Babaannem üç yıl önce öldü.'], ['sen', 'Bu mesaj... bu gece gelmiş.']],
      pencere: [['sen', 'Pencerede... biri var.']],
      kapiVurus: [['', 'Sokak kapısına üç kez vuruluyor.']],
      kapidaki: [['taklit', 'Defne... Kızım, aç kapıyı. Benim. Babaannen.'], ['taklit', 'Üşüdüm kızım. Aç.']],
      kapiSonrasi: [['sen', 'Ses kesildi. Arka kapıdan çıkamam, tek kapı var.']],
      cikmadan: [['sen', 'Arka taraftan çıkamam. Tek kapı var.']],
    },

    sayfa: {
      patrikhane: {
        baslik: 'Saadet\'in günlüğü, 24 Aralık 1974',
        metin: `Nazife'nin annesi bütün kapıları kapattı, pencerelere elek astı. Karakoncolos eleğin deliklerini saymadan içeri giremezmiş, sayarken de sabah olurmuş.
Güldüm. Gece yarısı bahçede bir şey de bana güldü.`,
      },
      stefan: {
        baslik: 'Saadet\'in günlüğü, 26 Aralık 1974',
        metin: `Onu ilk Demir Kilise'nin önünde gördüm. Duvarın arkasından yarım yüzüyle bakıyordu. Ben baktıkça uzadı.
Gözlerimi kaçırınca yoktu. Ama hep oradaydı: her köşede, her çatıda. Bakılmayı sever. Bakılınca saklanır.`,
      },
      lise: {
        baslik: 'Saadet\'in günlüğü, 29 Aralık 1974',
        metin: `Üçüncü gece sesleri birbirine karıştırmaya başladım. Annem çağırdı, oysa annem İzmir'de.
Aynada kendimi bir an göremedim. Önce aklını alır, sonra seni. Aklını tutan ışığı tutar, ışığı tutan aklını.`,
      },
      ahrida: {
        baslik: 'Saadet\'in günlüğü, 6 Ocak 1975',
        metin: `Bana sordu: "Kazan kaynıyor mu?" Dilim tutuldu. Nazife'nin dediği geldi aklıma: "Kara kazan kaynıyor, kara kepçe karıştırıyor." Gitti.
Ama o gece Nazife'yi adıyla çağırdı, annesinin sesiyle. Nazife döndü.
Şafakta iskelede bekledim, arkama bakmadım. İlk vapurun düdüğüyle gitti. Bir gün torunumu da çağıracak.`,
      },
      buldun: (n) => `${n}/4`,
    },

    // Yakalandığında sorduğu sorular. Doğru cevapta "kara" geçer.
    bilmece: {
      giris: [['o', 'Hıııı... Defne...']],
      sorular: [
        { soru: 'Kazan kaynıyor mu?', dogru: 'Kara kazan kaynıyor, kara kepçe karıştırıyor.', yanlis: ['Hangi kazan? Bırak beni!', 'Bilmiyorum... bilmiyorum.'] },
        { soru: 'Sokakta kim var?', dogru: 'Kara kedi var, kara köpek var.', yanlis: ['Kimse yok. Sadece ben.', 'Babaannem... babaannem var.'] },
        { soru: 'Elinde ne var?', dogru: 'Kara fener var, kara kandil var.', yanlis: ['Hiçbir şey yok.', 'Fenerim. Sadece fenerim.'] },
        { soru: 'Nereye gidiyorsun?', dogru: 'Kara suya, kara iskeleye.', yanlis: ['Eve gidiyorum.', 'Hiçbir yere. Lütfen.'] },
      ],
      dogruysa: [['o', 'Hhhh...'], ['sen', 'Gitti. Gitti mi?']],
      bittiyse: [['o', 'Artık sormuyorum.']],
      sure: 'Cevap ver',
    },

    son: {
      iskele: [['sen', 'İskele. Ufuk ağarıyor.'], ['', 'Arkandan, çok yakından, toynak sesleri.']],
      cagri: [
        ['taklit', 'Defne. Kızım.'],
        ['taklit', 'Dön de bir bakayım yüzüne. Ne kadar büyümüşsün.'],
      ],
      secenekler: ['Arkana bakma', 'Dön'],
      israr: [['taklit', 'Defne... Babaanneni görmek istemez misin?']],
      iyi: {
        baslik: 'Son: Şafak',
        satirlar: [
          'Babaannenin sesi seni adınla çağırdı. Dönmedin.',
          'Ses önce bir hıçkırığa, sonra bir hırıltıya dönüştü.',
          'İlk vapurun düdüğü Haliç\'i yardı. Sis çekildi.',
          'Telefonun titredi. Deniz: "Neredesin?"',
          '"Eve dönüyorum," diye yazdın. Ve arkana hiç bakmadın.',
        ],
      },
      kotu: {
        baslik: 'Son: Dönen',
        satirlar: [
          'Döndün.',
          'Babaannen oradaydı. Gülümsüyordu.',
          'Gülümsemesi kulaklarına kadar uzadı.',
          'Ertesi sabah Deniz seni Kiremit Caddesi\'nde, bir pencerenin önünde buldu.',
          'Kimseyi tanımadın. Yalnızca bir şey sordun: "Kazan kaynıyor mu?"',
        ],
      },
      sure: 'Süre',
      yakalanma: 'Yakalanma',
      tesekkur: 'Oynadığın için teşekkürler.',
    },

    akil: {
      icSes: {
        1: ['Biri beni izliyor. Eminim.', 'Sadece yorgunum. Sadece sis.', 'Ayak sesleri... benim mi?', 'Az önce o köşede bir şey kıpırdadı.'],
        2: ['Babaannem ölmedi mi? Neden hâlâ onun sesini duyuyorum?', 'Bu sokaktan az önce geçmedim mi?', 'Arkama bakma. Arkama bakma.', 'Ellerim titriyor. Duramıyorum.', 'Nazife Hanım... o da ölmedi miydi?'],
        3: ['Ne zamandır buradayım ben?', 'Kendi adımı unutuyorum. Defne. Defne. Defne.', 'Gülüyor. Duymuyor musun? Gülüyor.', 'Belki hiç gelmedim buraya. Belki hep buradaydım.'],
      },
      isim: '...Defne...',
      yazi: ['ARKANA BAKMA', 'O BURADA', 'DÖN', 'KAZAN KAYNIYOR MU'],
      telefon: [
        ['deniz', 'Defne? Defne, neredesin?'],
        ['deniz', 'Annen beni aradı. Üç gündür kayıpmışsın.'],
        ['deniz', 'Balat mı? Defne, o ev iki yıl önce yıkıldı ki...'],
        ['', 'Hat kesiliyor. Ekranda arama kaydı yok.'],
      ],
    },
    olum: {
      baslik: 'ADINI ALDI',
      alt: () => 'Cevabında kara yoktu.',
      yakalandi: { baslik: 'ADINI ALDI', alt: 'Cevabında kara yoktu.' },
      akil: { baslik: 'AKLINI YİTİRDİN', alt: 'Sesler seni içeri aldı.' },
    },
  },

  en: {
    baslik: 'ZEMHERI',
    altBaslik: 'Balat, the night of 24 December',
    basla: 'New game',
    devam: 'Continue',
    ayarlar: 'Settings',
    hakkinda: 'About',
    geri: 'Back',
    surdur: 'Resume',
    anaMenu: 'Main menu',
    yeniden: 'Retry from checkpoint',
    kulaklik: 'Best played with headphones, lights off.',
    yukleniyor: 'Loading Balat',
    tiklaBasla: 'Click to start',
    dil: 'Language',
    kalite: 'Graphics',
    kaliteler: { dusuk: 'Low', orta: 'Medium', yuksek: 'High' },
    hassasiyet: 'Mouse sensitivity',
    ses: 'Volume',
    seslendirme: 'Voice acting',
    acikKapali: { acik: 'On', kapali: 'Off' },
    kontroller: 'W A S D walk · Shift run · C crouch · F flashlight · E interact · M map · 1 2 3 answer · Esc pause',
    kontrollerDokunmatik: 'Walk with your left thumb, look with your right. Buttons: light, run, crouch, interact.',
    hakkindaMetin: `Zemheri is a short horror game set in the real streets of Balat and Fener, Istanbul.
Karakoncolos is an old folk belief about a creature that comes out on the longest winter nights; this game's story is inspired by it.
Buildings, streets, the shoreline and landmarks were generated from OpenStreetMap data.
Map data © OpenStreetMap contributors, under the ODbL.
The story, characters, sounds and visuals were generated in code for this game. Voices use the browser's speech synthesis.`,
    etkilesim: 'E',
    dokun: 'Tap',
    duraklatildi: 'Paused',
    harita: 'Balat-Fener',
    haritaIpucu: 'Press M to close',
    sen: 'Defne',
    pil: 'Battery',

    kisi: { sen: 'Defne', deniz: 'Deniz', babaanne: 'Grandma', nazife: 'Nazife', o: '???', taklit: 'Grandma' },

    ipucuHarita: 'Press M to open the map.',
    ipucuHaritaDokunmatik: 'Tap the map button at the top right to open the map.',
    bolum1: 'I. The Last Ferry',
    bolum2: 'II. Zemheri',
    bolum3: 'III. Karakoncolos',
    bolum4: 'IV. Dawn',

    giris: [
      ['', '24 December. Forty minutes past midnight.'],
      ['', 'The last ferry left you at Fener pier.'],
    ],
    telefon: [
      ['deniz', 'Are you there yet? You keep cutting out.'],
      ['sen', 'I\'m in Fener. I barely caught the last ferry.'],
      ['deniz', 'What are you doing in that house at midnight, Defne? You could have waited until morning.'],
      ['sen', 'The house is sold tomorrow morning. I\'m not leaving without Grandma\'s album.'],
      ['deniz', 'Fine. Keep your phone on. Call me if anything happens.'],
      ['sen', 'Okay. I\'m walking to Kiremit Street.'],
    ],
    yolaDusus: [['sen', 'Ten minutes on foot from here. Better get there before the fog rolls in.']],

    hedef: {
      eveGit: 'Go to your grandmother\'s house: Kiremit Street',
      nazife: 'Go to the woman calling from the window',
      kapiyiAc: 'Open the door',
      sigorta: 'Find the fuse box',
      albumBul: 'Find your grandmother\'s album',
      disariCik: 'Go outside',
      sayfalar: (n) => `Find the pages torn from Grandma's diary (${n}/4)`,
      iskeleyeGit: 'Go to Balat pier. Before dawn breaks.',
      karar: 'Don\'t turn around.',
    },

    istem: {
      kapi: 'Open the door',
      konus: 'Talk',
      sigorta: 'Flip the fuse',
      album: 'Take the album',
      cikis: 'Go outside',
      sayfa: 'Take the page',
      televizyon: 'Turn off the TV',
      foto: 'Look at the photo',
    },

    yolda: {
      vapur: [['sen', 'The last ferry is gone too. No way back now.']],
      sis: [['sen', 'Where did this fog come from? It wasn\'t here a minute ago.']],
      lamba: [['sen', 'The lamps are going out, one by one...']],
      siluet: [['sen', 'Someone is there. Looking at me.'], ['sen', 'No. Nothing. My eyes are playing tricks.']],
      ilkGorus: [['sen', 'What was that? On the corner... a face.']],
      gulme: [['sen', 'Someone laughed. Very close.']],
      kapida: [['sen', 'The key is still under the flowerpot. Grandma, you never changed.']],
    },

    nazife: {
      seslenis: [['nazife', 'Girl! Hey, girl! Up here, look up.']],
      konusma: [
        ['nazife', 'Aren\'t you Saadet\'s granddaughter? Same face, same stubbornness.'],
        { sec: [
          ['Yes, I\'m Defne. Who are you?', [['sen', 'Yes, I\'m Defne. Who are you?'], ['nazife', 'Nazife. Your grandmother and I lived wall to wall for forty years.']]],
          ['What are you doing at the window this late?', [['sen', 'What are you doing at the window this late?'], ['nazife', 'Waiting, my girl. Zemheri has begun. Nobody in Balat sleeps tonight.']]],
        ] },
        ['nazife', 'This is the longest night of Zemheri. Our grandmothers used to say that on these nights, it comes out.'],
        ['nazife', 'Karakoncolos.'],
        { sec: [
          ['Karakoncolos? That\'s a fairy tale.', [['sen', 'Karakoncolos? That\'s a fairy tale, to scare children.'], ['nazife', 'A fairy tale. Your grandmother said so too. Until one night.']]],
          ['What does it do?', [['sen', 'What does it do?'], ['nazife', 'It knocks on doors. It calls you by your name, in the voice of someone you love.']]],
        ] },
        ['nazife', 'Listen to me. If it calls you, don\'t turn around. Whoever it sounds like, don\'t turn around.'],
        ['nazife', 'If it asks you something, put black in your answer. Say the black cauldron, the black ladle. Never answer any other way.'],
        ['nazife', 'Stay in the light. It leaves with the first ferry\'s horn.'],
        { sec: [
          ['Thank you, Mrs Nazife.', [['sen', 'Thank you, Mrs Nazife.'], ['nazife', 'Go now, my girl. Don\'t look back.']]],
          ['You should go inside, you\'ll catch cold.', [['sen', 'You should go inside, you\'ll catch cold.'], ['nazife', 'I don\'t feel the cold any more. Go now, my girl. Don\'t look back.']]],
        ] },
      ],
      sonra: [['', 'The candle in the window goes out.']],
    },

    ev: {
      karanlik: [['sen', 'The power is out. The fuse box should be by the door.']],
      isiklar: [['sen', 'Okay. The album was always on the living room table.']],
      televizyon: [['', 'The TV turned itself on. On the screen, a snowy street. This street.']],
      foto: [['sen', 'Grandma and Mrs Nazife on the Fener ferry. 1974.'], ['sen', 'What is that tall shadow behind them? It\'s in every photo.']],
      album: [['sen', 'Found it.'], ['', 'Your phone vibrates. A voice message.']],
      mesaj: [
        ['babaanne', 'Defne... my girl. If you can hear me, you are in Balat.'],
        ['babaanne', 'Zemheri has begun. Tonight it comes out. It came out when I was young too, in the winter of seventy-four.'],
        ['babaanne', 'It will call you in my voice. You know I would never call you at night.'],
        ['babaanne', 'I hid four pages of my diary around the neighbourhood. They tell you how to get away.'],
        ['babaanne', 'At dawn, go to Balat pier. Don\'t look back until the first ferry comes.'],
      ],
      mesajSonrasi: [['sen', 'Grandma died three years ago.'], ['sen', 'This message... came tonight.']],
      pencere: [['sen', 'There is... someone at the window.']],
      kapiVurus: [['', 'Three knocks on the front door.']],
      kapidaki: [['taklit', 'Defne... my girl, open the door. It\'s me. Grandma.'], ['taklit', 'I\'m cold, my girl. Open up.']],
      kapiSonrasi: [['sen', 'The voice stopped. I can\'t leave by the back, there is only one door.']],
      cikmadan: [['sen', 'I can\'t get out the back. There is only one door.']],
    },

    sayfa: {
      patrikhane: {
        baslik: 'Saadet\'s diary, 24 December 1974',
        metin: `Nazife's mother shut every door and hung sieves in the windows. They say Karakoncolos cannot come in before it has counted every hole in the sieve, and by the time it is done, it is morning.
I laughed. At midnight, something in the garden laughed back at me.`,
      },
      stefan: {
        baslik: 'Saadet\'s diary, 26 December 1974',
        metin: `The first time I saw it was in front of the Iron Church. It was looking at me from behind a wall with half its face. The longer I looked, the taller it grew.
When I looked away it was gone. But it was always there: on every corner, on every roof. It likes to be looked at. When you look, it hides.`,
      },
      lise: {
        baslik: 'Saadet\'s diary, 29 December 1974',
        metin: `On the third night I began to mix up voices. My mother called me, but my mother is in Izmir.
For a moment I could not see myself in the mirror. First it takes your mind, then it takes you. Whoever keeps the light keeps her mind, and whoever keeps her mind keeps the light.`,
      },
      ahrida: {
        baslik: 'Saadet\'s diary, 6 January 1975',
        metin: `It asked me: "Is the cauldron boiling?" My tongue froze. Then I remembered what Nazife said: "The black cauldron boils, the black ladle stirs." It left.
But that night it called Nazife by her name, in her mother's voice. Nazife turned around.
At dawn I waited on the pier and did not look back. It left with the first ferry's horn. One day it will call my granddaughter too.`,
      },
      buldun: (n) => `${n}/4`,
    },

    bilmece: {
      giris: [['o', 'Hhhhh... Defne...']],
      sorular: [
        { soru: 'Is the cauldron boiling?', dogru: 'The black cauldron boils, the black ladle stirs.', yanlis: ['What cauldron? Let me go!', 'I don\'t know... I don\'t know.'] },
        { soru: 'Who is out in the street?', dogru: 'A black cat, and a black dog.', yanlis: ['Nobody. Only me.', 'Grandma... my grandma is.'] },
        { soru: 'What is in your hand?', dogru: 'A black lantern, and a black candle.', yanlis: ['Nothing.', 'My flashlight. Just my flashlight.'] },
        { soru: 'Where are you going?', dogru: 'To the black water, to the black pier.', yanlis: ['Home.', 'Nowhere. Please.'] },
      ],
      dogruysa: [['o', 'Hhhh...'], ['sen', 'It\'s gone. Is it gone?']],
      bittiyse: [['o', 'No more questions.']],
      sure: 'Answer',
    },

    son: {
      iskele: [['sen', 'The pier. The horizon is getting lighter.'], ['', 'Behind you, very close, the sound of hooves.']],
      cagri: [
        ['taklit', 'Defne. My girl.'],
        ['taklit', 'Turn around and let me see your face. How you\'ve grown.'],
      ],
      secenekler: ['Don\'t look back', 'Turn around'],
      israr: [['taklit', 'Defne... Don\'t you want to see your grandma?']],
      iyi: {
        baslik: 'Ending: Dawn',
        satirlar: [
          'Your grandmother\'s voice called you by name. You did not turn around.',
          'The voice turned into a sob, then into a rasp.',
          'The first ferry\'s horn cut across the Golden Horn. The fog drew back.',
          'Your phone buzzed. Deniz: "Where are you?"',
          '"Coming home," you wrote. And you never looked back.',
        ],
      },
      kotu: {
        baslik: 'Ending: The One Who Turned',
        satirlar: [
          'You turned around.',
          'Your grandmother was there. She was smiling.',
          'Her smile stretched all the way to her ears.',
          'The next morning Deniz found you on Kiremit Street, standing in front of a window.',
          'You did not recognise anyone. You only asked one thing: "Is the cauldron boiling?"',
        ],
      },
      sure: 'Time',
      yakalanma: 'Caught',
      tesekkur: 'Thank you for playing.',
    },

    akil: {
      icSes: {
        1: ['Someone is watching me. I am sure of it.', 'I am just tired. It is just the fog.', 'Those footsteps... are they mine?', 'Something moved on that corner a moment ago.'],
        2: ['Grandma is dead, isn\'t she? Why do I still hear her voice?', 'Didn\'t I just walk down this street?', 'Don\'t look back. Don\'t look back.', 'My hands are shaking. I can\'t make them stop.', 'Mrs Nazife... wasn\'t she dead too?'],
        3: ['How long have I been here?', 'I keep forgetting my own name. Defne. Defne. Defne.', 'It is laughing. Can\'t you hear it? It is laughing.', 'Maybe I never came here. Maybe I was always here.'],
      },
      isim: '...Defne...',
      yazi: ['DON\'T LOOK BACK', 'IT IS HERE', 'TURN AROUND', 'IS THE CAULDRON BOILING'],
      telefon: [
        ['deniz', 'Defne? Defne, where are you?'],
        ['deniz', 'Your mother called me. She says you have been missing for three days.'],
        ['deniz', 'Balat? Defne, that house was torn down two years ago...'],
        ['', 'The line goes dead. There is no call in the log.'],
      ],
    },
    olum: {
      baslik: 'IT TOOK YOUR NAME',
      alt: () => 'There was no black in your answer.',
      yakalandi: { baslik: 'IT TOOK YOUR NAME', alt: 'There was no black in your answer.' },
      akil: { baslik: 'YOU LOST YOUR MIND', alt: 'The voices let you in.' },
    },
  },
};
