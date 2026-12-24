// Oyunun bütün metinleri: Türkçe ve İngilizce. Hikaye ve karakterler özgündür.

export const METIN = {
  tr: {
    baslik: 'SİS BEKÇİSİ',
    altBaslik: 'Balat, gece 00:40',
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
    kontroller: 'W A S D yürü · Shift koş · C eğil · F fener · E etkileşim · M harita · Esc duraklat',
    kontrollerDokunmatik: 'Sol başparmakla yürü, sağla bak. Düğmeler: fener, koş, eğil, etkileşim.',
    hakkindaMetin: `Sis Bekçisi, Balat ve Fener'in gerçek sokaklarında geçen kısa bir korku oyunudur.
Binalar, sokaklar, kıyı ve simge yapılar OpenStreetMap verisinden üretildi.
Harita verisi © OpenStreetMap katkıcıları, ODbL lisansıyla.
Hikaye, karakterler, sesler ve görseller bu oyun için kodla üretilmiştir.`,
    etkilesim: 'E',
    dokun: 'Dokun',
    duraklatildi: 'Duraklatıldı',
    harita: 'Balat-Fener',
    haritaIpucu: 'Kapatmak için M',
    sen: 'Sen',
    pil: 'Pil',

    ipucuHarita: 'Haritayı açmak için M tuşuna bas.',
    ipucuHaritaDokunmatik: 'Haritayı açmak için sağ üstteki harita düğmesine dokun.',
    bolum1: 'I. Son Vapur',
    bolum2: 'II. Sayım',
    bolum3: 'III. Şafak',

    giris: [
      ['', 'Aralık. Gece yarısını kırk geçiyor.'],
      ['', 'Son vapur seni Fener İskelesi\'nde bıraktı.'],
      ['Sen', 'Babaannemin evi yarın satılıyor. Albümünü almadan gitmem.'],
      ['Sen', 'Kiremit Caddesi. Buradan yürüyerek on dakika.'],
    ],

    hedef: {
      eveGit: 'Babaannenin evine git: Kiremit Caddesi',
      kapiyiAc: 'Kapıyı aç',
      sigorta: 'Sigorta kutusunu bul',
      albumBul: 'Babaannenin albümünü bul',
      disariCik: 'Dışarı çık',
      sayfalar: (n) => `Defterin sayfalarını bul (${n}/4)`,
      iskeleyeGit: 'Balat İskelesi\'ne git. Şafak sökmeden.',
      karar: 'Defterle ne yapacaksın?',
    },

    istem: {
      kapi: 'Kapıyı aç',
      sigorta: 'Sigortayı kaldır',
      album: 'Albümü al',
      cikis: 'Dışarı çık',
      sayfa: 'Sayfayı al',
      at: 'Defteri Haliç\'e at',
      sakla: 'Defteri sakla',
      televizyon: 'Televizyonu kapat',
      foto: 'Fotoğrafa bak',
      radyo: 'Radyoyu kapat',
    },

    yolda: {
      vapur: [['Sen', 'Son vapur da gitti. Dönüş yok artık.']],
      sis: [['Sen', 'Bu sis nereden çıktı? Az önce yoktu.']],
      lamba: [['Sen', 'Lambalar tek tek sönüyor...']],
      silüet: [['Sen', 'Sokağın sonunda biri mi vardı?']],
      kapida: [['Sen', 'Anahtar hâlâ saksının altında. Babaanne, sen hiç değişmedin.']],
    },

    ev: {
      karanlik: [['Sen', 'Elektrik kesik. Sigorta kapının yanında olmalı.']],
      isiklar: [['Sen', 'Tamam. Albüm salondaki masadaydı hep.']],
      televizyon: [['', 'Televizyon kendi kendine açıldı.']],
      foto: [['Sen', 'Dedemle babaannem, Fener vapurunda. 1974.'], ['Sen', 'Arkadaki uzun adam kim? Her fotoğrafta var.']],
      album: [['Sen', 'Buldum.'], ['', 'Telefonun titriyor. Bir sesli mesaj.']],
      mesaj: [
        ['Babaanne', 'Kızım... Sesimi duyuyorsan hâlâ Balat\'tasın demek.'],
        ['Babaanne', 'Sis Haliç\'ten kalkınca bekçi çıkar. Değneğini taşa vurur, evleri sayar.'],
        ['Babaanne', 'Uyanık olanı, ışığı yananı sayar. Sayılan bir daha dönmez.'],
        ['Babaanne', 'Onun defterini bul. Dört sayfası mahallede saklı. Şafaktan önce iskeleye götür.'],
        ['Babaanne', 'Değneğini duyarsan ışığını söndür. Koşma.'],
      ],
      mesajSonrasi: [['Sen', 'Babaannem üç yıl önce öldü.'], ['Sen', 'Bu mesaj... bu gece gelmiş.']],
      kapiVurus: [['', 'Sokak kapısına üç kez vuruluyor.']],
      cikmadan: [['Sen', 'Arka taraftan çıkamam. Tek kapı var.']],
    },

    sayfa: {
      patrikhane: {
        baslik: 'Sayım Defteri, 1. sayfa',
        metin: `Her gece aynı yoldan geçerim. İskeleden kiliseye, kiliseden sinagoga, oradan tepedeki okula.
Değneğimi taşa vururum, saatleri söylerim. Uyuyan uyusun.
Uyanık olan ışığını söndürsün. Benim işim saymak.`,
      },
      stefan: {
        baslik: 'Sayım Defteri, 2. sayfa',
        metin: `O gece sis erken geldi. Bir evde kandil yanıyordu, perdeye sıçradı.
Bağırdım ama sesim sise karıştı, kimse uyanmadı.
Sabah saydım: yüz on iki evden doksan dokuzu kalmıştı.`,
      },
      lise: {
        baslik: 'Sayım Defteri, 3. sayfa',
        metin: `O günden beri sayıyorum. Eksik on üç evi tamamlamak için.
Uyanık olanı, ışığı yananı sayarım. Sayılan, sisin içinde benimle yürür.
Değneğin sesini duyduklarında artık geç olur.`,
      },
      ahrida: {
        baslik: 'Sayım Defteri, 4. sayfa',
        metin: `Bir kadın beni bir kez gördü. Işığını söndürdü, nefesini tuttu. Ben geçtim, onu sayamadım.
Defterime adını yazdım, üstünü çizemedim.
Torununu tanıyorum. Onda da aynı ışık var.`,
      },
      buldun: (n) => `${n}/4`,
    },

    son: {
      iskele: [['Sen', 'İskele. Ufuk ağarıyor.'], ['', 'Arkandan, çok yakından, değnek sesi geliyor.']],
      iyi: {
        baslik: 'Son: Şafak',
        satirlar: [
          'Defteri Haliç\'in kara suyuna bıraktın.',
          'Değnek sesi bir an durdu. Sonra sisle birlikte çekildi.',
          'Uzaktan ilk vapurun düdüğü geldi.',
          'Babaannenin albümü hâlâ elinde. Son sayfada yeni bir fotoğraf var:',
          'Fener İskelesi\'nde, gün doğarken, sen.',
        ],
      },
      kotu: {
        baslik: 'Son: Yeni Bekçi',
        satirlar: [
          'Defteri sakladın. Kâğıdı sıcaktı.',
          'Sis dağıldığında elinde bir değnek vardı.',
          'Kiremit Caddesi\'nde bir pencerede ışık yanıyor.',
          'Yüz on bir.',
        ],
      },
      sure: 'Süre',
      yakalanma: 'Yakalanma',
      tesekkur: 'Oynadığın için teşekkürler.',
    },

    akil: {
      icSes: {
        1: ['Biri beni izliyor. Eminim.', 'Sadece yorgunum. Sadece sis.', 'Ayak sesleri... benim mi?', 'Az önce o köşede bir şey kıpırdadı.'],
        2: ['Babaannem ölmedi mi? Neden hâlâ onun sesini duyuyorum?', 'Bu sokaktan az önce geçmedim mi?', 'Arkama bakma. Arkama bakma.', 'Ellerim titriyor. Duramıyorum.'],
        3: ['Ne zamandır buradayım ben?', 'Kendi adımı unutuyorum. Defne. Defne. Defne.', 'Gülüyor. Duymuyor musun? Gülüyor.', 'Belki hiç gelmedim buraya. Belki hep buradaydım.'],
      },
      isim: '...Defne...',
      yazi: ['ARKANA BAKMA', 'O BURADA', 'DÖN', 'SAYIYOR'],
      telefon: [
        ['Deniz', 'Defne? Defne, neredesin?'],
        ['Deniz', 'Annen beni aradı. Üç gündür kayıpmışsın.'],
        ['Deniz', 'Balat mı? Defne, o ev iki yıl önce yıkıldı ki...'],
        ['', 'Hat kesiliyor. Ekranda arama kaydı yok.'],
      ],
    },
    olum: {
      baslik: 'SAYILDIN',
      alt: (n) => `${112 - n}. ev`,
      akil: { baslik: 'AKLINI YİTİRDİN', alt: 'Sesler seni içeri aldı.' },
    },
  },

  en: {
    baslik: 'THE FOG WATCHMAN',
    altBaslik: 'Balat, 00:40 a.m.',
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
    tiklaBasla: 'Click to begin',
    dil: 'Language',
    kalite: 'Graphics',
    kaliteler: { dusuk: 'Low', orta: 'Medium', yuksek: 'High' },
    hassasiyet: 'Mouse sensitivity',
    ses: 'Volume',
    kontroller: 'W A S D walk · Shift run · C crouch · F flashlight · E interact · M map · Esc pause',
    kontrollerDokunmatik: 'Walk with your left thumb, look with your right. Buttons: light, run, crouch, interact.',
    hakkindaMetin: `The Fog Watchman is a short horror game set in the real streets of Balat and Fener, Istanbul.
Buildings, streets, the shoreline and landmarks were generated from OpenStreetMap data.
Map data © OpenStreetMap contributors, under the ODbL.
The story, characters, sounds and visuals were generated in code for this game.`,
    etkilesim: 'E',
    dokun: 'Tap',
    duraklatildi: 'Paused',
    harita: 'Balat-Fener',
    haritaIpucu: 'Press M to close',
    sen: 'You',
    pil: 'Battery',

    ipucuHarita: 'Press M to open the map.',
    ipucuHaritaDokunmatik: 'Tap the map button in the top right to open the map.',
    bolum1: 'I. The Last Ferry',
    bolum2: 'II. The Count',
    bolum3: 'III. Dawn',

    giris: [
      ['', 'December. Forty minutes past midnight.'],
      ['', 'The last ferry left you at Fener pier.'],
      ['You', 'Grandma\'s house is sold tomorrow. I\'m not leaving without her album.'],
      ['You', 'Kiremit Street. Ten minutes on foot from here.'],
    ],

    hedef: {
      eveGit: 'Go to your grandmother\'s house: Kiremit Street',
      kapiyiAc: 'Open the door',
      sigorta: 'Find the fuse box',
      albumBul: 'Find your grandmother\'s album',
      disariCik: 'Go outside',
      sayfalar: (n) => `Find the pages of the ledger (${n}/4)`,
      iskeleyeGit: 'Get to Balat pier before dawn.',
      karar: 'What will you do with the ledger?',
    },

    istem: {
      kapi: 'Open the door',
      sigorta: 'Flip the fuse',
      album: 'Take the album',
      cikis: 'Go outside',
      sayfa: 'Take the page',
      at: 'Throw the ledger into the Golden Horn',
      sakla: 'Keep the ledger',
      televizyon: 'Turn off the TV',
      foto: 'Look at the photo',
      radyo: 'Turn off the radio',
    },

    yolda: {
      vapur: [['You', 'That was the last ferry. No way back now.']],
      sis: [['You', 'Where did this fog come from? It wasn\'t here a minute ago.']],
      lamba: [['You', 'The street lamps are going out, one by one...']],
      silüet: [['You', 'Was someone standing at the end of the street?']],
      kapida: [['You', 'The key is still under the flower pot. Grandma, you never changed.']],
    },

    ev: {
      karanlik: [['You', 'The power\'s off. The fuse box should be by the door.']],
      isiklar: [['You', 'Okay. The album was always on the living room table.']],
      televizyon: [['', 'The TV turned itself on.']],
      foto: [['You', 'Grandpa and grandma on the Fener ferry. 1974.'], ['You', 'Who is the tall man behind them? He\'s in every photo.']],
      album: [['You', 'Found it.'], ['', 'Your phone vibrates. A voice message.']],
      mesaj: [
        ['Grandma', 'My girl... if you can hear me, you are still in Balat.'],
        ['Grandma', 'When the fog rises from the Golden Horn, the watchman comes out. He taps his stick on the stones and counts the houses.'],
        ['Grandma', 'He counts whoever is awake, whoever has a light on. The counted never come back.'],
        ['Grandma', 'Find his ledger. Four pages are hidden in the neighbourhood. Take them to the pier before dawn.'],
        ['Grandma', 'If you hear his stick, put out your light. Don\'t run.'],
      ],
      mesajSonrasi: [['You', 'Grandma died three years ago.'], ['You', 'This message... came tonight.']],
      kapiVurus: [['', 'Three knocks on the street door.']],
      cikmadan: [['You', 'There\'s no back door. Only one way out.']],
    },

    sayfa: {
      patrikhane: {
        baslik: 'The Ledger, page 1',
        metin: `Every night I walk the same way. From the pier to the church, from the church to the synagogue, then up to the school on the hill.
I tap my stick on the stones and call the hours. Let the sleeping sleep.
Let the waking put out their lights. My work is counting.`,
      },
      stefan: {
        baslik: 'The Ledger, page 2',
        metin: `That night the fog came early. An oil lamp was burning in a house; it caught the curtain.
I shouted, but my voice sank into the fog. Nobody woke.
In the morning I counted: of a hundred and twelve houses, ninety-nine were left.`,
      },
      lise: {
        baslik: 'The Ledger, page 3',
        metin: `I have been counting ever since, to make up the thirteen lost houses.
I count the waking, the ones with a light. The counted walk with me inside the fog.
By the time they hear the stick, it is too late.`,
      },
      ahrida: {
        baslik: 'The Ledger, page 4',
        metin: `A woman saw me once. She put out her light and held her breath. I passed. I could not count her.
I wrote her name in my ledger, but I could not cross it out.
I know her granddaughter. She carries the same light.`,
      },
      buldun: (n) => `${n}/4`,
    },

    son: {
      iskele: [['You', 'The pier. The sky is getting lighter.'], ['', 'Behind you, very close, the tap of a stick.']],
      iyi: {
        baslik: 'Ending: Dawn',
        satirlar: [
          'You let the ledger sink into the black water of the Golden Horn.',
          'The tapping stopped for a moment. Then it withdrew with the fog.',
          'Far away, the first ferry sounded its horn.',
          'Grandma\'s album is still in your hands. On the last page there is a new photo:',
          'You, at Fener pier, at sunrise.',
        ],
      },
      kotu: {
        baslik: 'Ending: The New Watchman',
        satirlar: [
          'You kept the ledger. The paper was warm.',
          'When the fog lifted, you were holding a stick.',
          'On Kiremit Street, a light is on in a window.',
          'One hundred and eleven.',
        ],
      },
      sure: 'Time',
      yakalanma: 'Caught',
      tesekkur: 'Thank you for playing.',
    },

    akil: {
      icSes: {
        1: ['Someone is watching me. I am sure of it.', 'I am just tired. It is just the fog.', 'Those footsteps... are they mine?', 'Something moved on that corner a moment ago.'],
        2: ['Grandma is dead, isn\'t she? Why do I still hear her voice?', 'Didn\'t I just walk down this street?', 'Don\'t look back. Don\'t look back.', 'My hands are shaking. I can\'t make them stop.'],
        3: ['How long have I been here?', 'I keep forgetting my own name. Defne. Defne. Defne.', 'It is laughing. Can\'t you hear it? It is laughing.', 'Maybe I never came here. Maybe I was always here.'],
      },
      isim: '...Defne...',
      yazi: ['DON\'T LOOK BACK', 'IT IS HERE', 'TURN AROUND', 'IT IS COUNTING'],
      telefon: [
        ['Deniz', 'Defne? Defne, where are you?'],
        ['Deniz', 'Your mother called me. She says you have been missing for three days.'],
        ['Deniz', 'Balat? Defne, that house was torn down two years ago...'],
        ['', 'The line goes dead. There is no call in the log.'],
      ],
    },
    olum: {
      baslik: 'COUNTED',
      akil: { baslik: 'YOU LOST YOUR MIND', alt: 'The voices let you in.' },
      alt: (n) => `House number ${112 - n}`,
    },
  },
};
