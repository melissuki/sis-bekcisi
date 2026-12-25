// Oyunun bütün metinleri: Türkçe ve İngilizce.
// Karakoncolos, Balkanlar'da ve Anadolu'da anlatılan eski bir kış inancıdır; zemheride, kışın en
// uzun gecelerinde çıktığına inanılır. Bu oyundaki hikaye, karakterler ve olaylar o inançtan
// esinlenerek bu oyun için yazılmıştır.
//
// Konuşma satırları [rol, metin] çiftidir. Rol '' ise anlatıcıdır (seslendirilmez).
// Roller: sen (Defne), deniz, babaanne, tahsin, nazife, elif, sevgi, kemal, sevim, yorgo, adam,
// o (Karakoncolos), taklit (onun babaanne sesi).
// { sec: [[düğme metni, [satırlar]], ...], sure?, kayit? } bir diyalog seçimidir.

const URUN_TR = { ekmek: 'Ekmek', sut: 'Süt', yumurta: 'Yumurta', cay: 'Çay', seker: 'Şeker', tuz: 'Tuz', mum: 'Mum', kibrit: 'Kibrit', tutun: 'Tütün', pil: 'Pil', lokum: 'Lokum', leblebi: 'Leblebi', raki: 'Rakı', sabun: 'Sabun', uzum: 'Kara üzüm', nal: 'Nal' };
const URUN_EN = { ekmek: 'Bread', sut: 'Milk', yumurta: 'Eggs', cay: 'Tea', seker: 'Sugar', tuz: 'Salt', mum: 'Candles', kibrit: 'Matches', tutun: 'Tobacco', pil: 'Batteries', lokum: 'Turkish delight', leblebi: 'Roasted chickpeas', raki: 'Rakı', sabun: 'Soap', uzum: 'Black raisins', nal: 'Horseshoe' };

export const METIN = {
  tr: {
    baslik: 'ZEMHERİ',
    altBaslik: 'Balat, üç gece',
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
    hakkindaMetin: `Zemheri, Balat ve Fener'in gerçek sokaklarında geçen bir korku oyunudur.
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

    kisi: { sen: 'Defne', deniz: 'Deniz', babaanne: 'Babaanne', tahsin: 'Tahsin Amca', nazife: 'Nazife Hanım', elif: 'Elif', sevgi: 'Sevgi', kemal: 'Kemal Reis', sevim: 'Sevim', yorgo: 'Yorgo Efendi', adam: '???', o: '???', taklit: 'Babaanne' },
    urun: URUN_TR,
    elde: 'Elinde',
    siparis: 'Sipariş',
    poset: 'Poşet',
    bilinmeyen: '???',

    ipucuHarita: 'Haritayı açmak için M tuşuna bas.',
    ipucuHaritaDokunmatik: 'Haritayı açmak için sağ üstteki harita düğmesine dokun.',
    ipucuTezgah: 'Müşterinin istediklerini raflardan al, sonra tezgâha koy.',

    gece: [
      null,
      { baslik: 'Birinci gece', alt: '19 Aralık · Saadet Bakkaliyesi' },
      { baslik: 'İkinci gece', alt: '20 Aralık' },
      { baslik: 'Üçüncü gece', alt: '21 Aralık · Zemheri\'nin en uzun gecesi' },
    ],

    hedef: {
      kepengiAc: 'Kepengi aç',
      musteri: 'Müşteriyi karşıla',
      siparis: (kim) => `${kim} bekliyor: istediklerini tezgâha koy`,
      bekle: 'Dükkânda bekle',
      telefon: 'Telefon çalıyor',
      poset: 'Siparişi hazırla, tezgâha koy',
      teslimat: (yer) => `Siparişi götür: ${yer}`,
      kapiyiCal: 'Kapıyı çal',
      dukkanaDon: 'Dükkâna dön',
      radyo: 'Radyoyu kapat',
      defter: 'Veresiye defterine bak',
      kepengiKapat: 'Kepengi kapat',
      yukariCik: 'Yukarı çık',
      uyu: 'Kanepede uyu',
      nalAs: 'Nalı kapının üstüne as',
      tuzDok: 'Eşiğe tuz dök',
      iskele: 'Fener İskelesi\'ne bak: Kemal Reis\'in teknesi',
      elif: (n) => `Elif'i bul. Babaannenin defterinden kopan sayfaları izle (${n}/3)`,
      demirKilise: 'Demir Kilise\'ye git',
      elifiGotur: 'Elif\'i Balat İskelesi\'ne götür. Şafak sökene kadar.',
      karar: 'Arkana bakma.',
    },

    istem: {
      urun: (ad) => `${ad} al`,
      tezgah: 'Tezgâha koy',
      telefon: 'Telefonu aç',
      defter: 'Deftere bak',
      radyoKapat: 'Radyoyu kapat',
      radyoAc: 'Radyoyu aç',
      kepengiAc: 'Kepengi aç',
      kepengiKapat: 'Kepengi kapat',
      disariCik: 'Dışarı çık',
      iceriGir: 'Dükkâna gir',
      yukariCik: 'Yukarı çık',
      dukkanaIn: 'Dükkâna in',
      uyu: 'Uyu',
      kapiCal: 'Kapıyı çal',
      bak: 'Bak',
      al: 'Al',
      nalAs: 'Nalı as',
      tuzDok: 'Eşiğe tuz dök',
      foto: 'Fotoğrafa bak',
      konus: 'Konuş',
      sayfa: 'Sayfayı al',
      televizyon: 'Televizyonu kapat',
    },

    // ------------------------------------------------------------ birinci gece
    g1: {
      giris: [
        ['sen', 'Babaannemin bakkalı. Elli yıl aynı kepenk, aynı raflar.'],
        ['sen', 'Ev cumartesi satılıyor. O zamana kadar dükkânı açık tutup veresiye defterini kapatacağım.'],
      ],
      telefon: [
        ['deniz', 'Gerçekten dükkânı açtın mı? Tek başına?'],
        ['sen', 'Mahalle ona borçlu, Deniz. Üç gece açık tutarım, herkes borcunu öder, biter.'],
        ['deniz', 'Balat\'ta gece yarısına kadar bakkal. Sen de babaannen gibi inatçısın.'],
        ['sen', 'Ekmek gelmiş, raflar dolu. Bir şey olmaz.'],
        ['deniz', 'Kapını kilitle ama. Bir şey olursa ara.'],
      ],
      kepenkSonrasi: [['sen', 'Işıklar yanıyor. Tamam. Gelen olursa istediğini raftan alıp tezgâha koyarım.']],

      tahsin: {
        gelis: [
          ['tahsin', 'Işığı görünce Saadet mi döndü dedim. Hoş geldin kızım.'],
          ['tahsin', 'Ben karşıdaki kahveciyim, Tahsin. Babaannenle kırk yıl aynı sokağın iki ucunda çay içtik.'],
          ['tahsin', 'Bir paket tütün ver bakalım. Sarı paketli olanı.'],
        ],
        siparis: ['tutun'],
        yanlis: [['tahsin', 'Bu değil kızım. Tütün. Arka rafta, yukarıda.']],
        sonra: [
          ['tahsin', 'Saadet her zemheri kepengi erkenden indirirdi. Yatsıdan sonra kimseye açmazdı.'],
          { sec: [
            ['Neden?', [['sen', 'Neden?'], ['tahsin', 'Eski kafalar. Zemheride sokakta bir şey dolaşırmış, kapı çalarmış. Çocukken bize öyle anlattılar.'], ['tahsin', 'Gülme ama. Ben de gülerdim. Yetmiş dört kışında gülmeyi bıraktım.']]],
            ['Ben gece yarısına kadar açık tutacağım.', [['sen', 'Ben gece yarısına kadar açık tutacağım.'], ['tahsin', 'Sen bilirsin. Ama veresiye defterine bir göz at. Son sayfasına.']]],
          ] },
          ['tahsin', 'Hadi. Kahveyi kapatayım. Kapını sıkı kilitle.'],
        ],
      },

      elif: {
        gelis: [
          ['elif', 'İyi akşamlar! Saadet teyze yok mu?'],
          ['sen', 'Ben torunuyum, Defne. Saadet teyze... artık yok.'],
          ['elif', 'Biliyorum. Annem söyledi. Bir ekmek istiyor. Bir de lokum. Lokumu annem istemedi ama.'],
        ],
        siparis: ['ekmek', 'lokum'],
        yanlis: [['elif', 'Abla o değil ki. Ekmek. Bir de lokum.']],
        sonra: [
          ['elif', 'Saadet teyze lokumu hep bedava verirdi.'],
          { sec: [
            ['Bedava olsun.', [['sen', 'Bedava olsun.'], ['elif', 'Yaşasın! Sen de onun gibisin.']]],
            ['Parasını bırak bakalım.', [['sen', 'Parasını bırak bakalım.'], ['elif', 'Of. Tamam. Al.']]],
          ], kayit: 'elifLokum' },
          ['elif', 'Abla...'],
          ['elif', 'Arkandaki teyze kim?'],
        ],
        donus: [['sen', 'Ne?']],
        gidis: [['elif', 'Gitti. Neyse. İyi geceler abla!']],
        palto: [['sen', 'Babaannemin paltosu. Askıda. Kalbim duracaktı.']],
      },

      yorgoTelefon: [
        ['yorgo', 'Alo? Saadet? ...'],
        ['yorgo', 'Ah. Sen torunusun. Kusura bakma kızım, alışkanlık.'],
        ['yorgo', 'Ben Yorgo. Patrikhane\'nin arka sokağındayım. Bir ekmek, bir paket mum, bir de kibrit getirebilir misin? Ayaklarım tutmuyor.'],
        ['sen', 'Getiririm, Yorgo Efendi.'],
      ],
      yorgoSiparis: ['ekmek', 'mum', 'kibrit'],
      posetHazir: [['sen', 'Tamam. Kepengi açık bırakıp çıkayım, beş dakikalık yol.']],
      disarida: [['sen', 'Patrikhane yokuşun öbür tarafında. Haritaya bakayım.']],
      kahveKapandi: [['sen', 'Tahsin Amca kahveyi kapattı. Sokakta bir ben kaldım.']],
      duvardaki: [['sen', 'Orada biri duruyor. Duvara dönük.']],
      duvardakiYok: [['sen', 'Nereye gitti? Az önce oradaydı.']],
      kedi: [['sen', 'Neye tıslıyorsun sen? Orada bir şey yok.']],
      toynakUzak: [['sen', 'Bu ses... at mı? Bu sokaklarda?']],

      yorgo: {
        kapi: [['', 'Kapının ardında ağır, sürüklenen ayak sesleri. Zincir çekiliyor.']],
        konusma: [
          ['yorgo', 'Saadet\'in torunu. Gözlerin ona benziyor.'],
          ['yorgo', 'Dün akşam o da geldi buraya. Bu saatlerde. Kapının önünde durdu, içeri girmedi.'],
          ['sen', 'Babaannem bir ay önce öldü, Yorgo Efendi.'],
          ['yorgo', 'Biliyorum kızım. Cenazesinde ben de vardım.'],
          ['yorgo', 'Ama dün geldi. Senin adını sordu. Söylemedim.'],
          { sec: [
            ['Kimdi o zaman?', [['sen', 'Kimdi o zaman?'], ['yorgo', 'Zemheri gecesi kapıya gelen kim olur? Saadet bilirdi. Defterine yazmıştır.']]],
            ['Size iyi geceler.', [['sen', 'Size iyi geceler, Yorgo Efendi.'], ['yorgo', 'İyi geceler. İyi olsun.']]],
          ] },
          ['yorgo', 'Mumlarını yak. Dönerken de arkana bakma.'],
        ],
      },
      donus: [['sen', 'Dükkâna döneyim. Kepengi açık bıraktım.']],
      toynakArkada: [['sen', 'Arkamda biri var.']],
      kimseYok: [['sen', 'Kimse yok. Sadece kendi ayak seslerim. Sadece...']],

      radyo: [['sen', 'Radyoyu ben açmadım.'], ['sen', 'Babaannemin şarkısı. Hep bunu dinlerdi.']],
      defterSayfa: {
        baslik: 'Veresiye defteri · son sayfa',
        metin: `Tahsin · tütün, iki paket · ödendi
Kemal Reis · rakı, leblebi (otuz iki kalem) ·
Yorgo Efendi · ekmek, mum ·
Nazife · tuz · ödendi
Sevgi · ekmek, süt, lokum (Elif'e) ·

Zemheri, 1974 · Bir isim. Ödenecek.`,
      },
      defterAcik: [['sen', 'Defter açılmış. Son sayfası.']],
      defterSonrasi: [['sen', 'Babaannemin yazısı. "Zemheri, 1974. Bir isim."'], ['sen', 'Kime borcu varmış? Ne demek bir isim?']],

      kemal: {
        gelis: [
          ['kemal', 'Saadet abla! ...'],
          ['kemal', 'Değilsin. Aman, bu karanlıkta hepiniz birbirinize benziyorsunuz.'],
          ['kemal', 'Bir küçük rakı, bir de leblebi. Deftere yaz, Saadet abla bilir.'],
        ],
        siparis: ['raki', 'leblebi'],
        yanlis: [['kemal', 'Yok yok, onu ben ne yapayım. Rakı. Bir de leblebi.']],
        sonra: [
          ['kemal', 'Sana bir şey anlatayım mı? Bu akşam iskelede ağ topluyorum.'],
          ['kemal', 'Suyun içinde bir şey yürüyor. Yürüyor diyorum, yüzmüyor.'],
          ['kemal', 'Tak, tak, tak. Keçi gibi. Sonra bana döndü, adımı söyledi. Kemal! dedi. Rahmetli anamın sesiyle.'],
          ['kemal', 'Hahah. Rakı diyorsun değil mi? Rakı. Haklısın.'],
          ['kemal', 'Senin adın ne kızım?'],
          { sec: [
            ['Defne.', [['sen', 'Defne.'], ['kemal', 'Defne. Güzel isim. Unutmam.']]],
            ['Adımı ne yapacaksın?', [['sen', 'Adımı ne yapacaksın?'], ['kemal', 'Doğru. Doğru söylüyorsun. Gece kimseye adını söyleme. Saadet abla da öyle derdi.']]],
          ], sure: 9, kayit: 'kemalAd', zamanAsimi: [['kemal', 'Utangaç. Aynı Saadet abla.']] },
          ['kemal', 'Hadi, Allah rahatlık versin.'],
        ],
      },

      kapanis: [['sen', 'Yeter bu kadar. Kepengi indirip yukarı çıkayım.']],
      yukarida: [['sen', 'Babaannemin evi. Her şey bıraktığı gibi.'], ['sen', 'Kanepede uyurum. Yatak odasına giremiyorum daha.']],
      vurus: [['', 'Aşağıda, dükkânın kepengine vuruluyor.']],
      kimO: [['sen', 'Kim o?']],
      sessizlik: [['', 'Cevap yok.'], ['', 'Sonra çok yavaş, bir kez daha.']],
      uyku: [['sen', 'Rüzgârdır. Rüzgâr.']],
    },

    // ------------------------------------------------------------ ikinci gece
    g2: {
      giris: [
        ['', 'Akşam. Tapudan dönüyorsun. Sokak ıslak, sis alçak.'],
      ],
      kepenk: [['sen', 'Bunlar dün yoktu.'], ['sen', 'Kepengin üstünde üç uzun çizik. Pençe gibi.']],
      tuzDagilmis: [['sen', 'Eşiğe biri bir şey dökmüş. Tuz mu bu? Dağılmış.']],
      iceride: [['sen', 'Açayım. Ne olacaksa olsun.']],

      nazife: {
        gelis: [
          ['nazife', 'Saadet\'in torunu sensin. Tahsin söyledi. Kepengi görmüşsündür.'],
          ['nazife', 'Bir paket tuz ver kızım. Bir de mum.'],
        ],
        siparis: ['tuz', 'mum'],
        yanlis: [['nazife', 'Tuz, kızım. Mavi paket. Bir de mum.']],
        sonra: [
          ['nazife', 'Dinle beni. Zemheride kapına gelen her sesi tanırsın. Annenin sesi, babaanneninki, kendi sesin. Hiçbiri o değildir.'],
          ['nazife', 'Eşiğe tuz dök. Kapına demir as. Adını sorarsa söyleme. Bir şey sorarsa cevabında kara olsun. Seni çağırırsa dönme.'],
          { sec: [
            ['Bunlara gerçekten inanıyor musunuz?', [['sen', 'Bunlara gerçekten inanıyor musunuz?'], ['nazife', 'İnanmak mı? Yetmiş dört kışında o kapının önündeydim kızım. Saadet\'in yanındaydım.']]],
            ['Babaannem neye borçluydu?', [['sen', 'Babaannem neye borçluydu? Defterde "bir isim" yazıyor.'], ['nazife', 'Oğlunu, yani babanı kurtarmak için bir şey verdi ona. Ne verdiğini bana hiç söylemedi.']]],
          ] },
          ['nazife', 'Al. Bu nal Saadet\'indi, bende emanetti. Kapının üstüne as.'],
          ['nazife', 'İnan ya da inanma. Ama as.'],
        ],
      },
      nalAlindi: [['sen', 'Paslı bir nal. Ağır.']],
      nalAsildi: [['sen', 'Tamam. Asıldı. Babaanne, gördün mü? İnanmıyorum ama astım.']],
      tuzDokuldu: [['sen', 'Eşikte ince bir tuz çizgisi. Babaannem gibi.']],

      sevim: {
        gelis: [
          ['sevim', 'Kızım, Kemal buraya uğradı mı? Kocam. Dün akşam.'],
          { sec: [
            ['Uğradı. İskeleye gidiyordu.', [['sen', 'Uğradı. Rakı aldı, iskeleye gidiyordu.'], ['sevim', 'Yine mi o iskele...']]],
            ['Görmedim.', [['sen', 'Görmedim, Sevim Hanım.'], ['sevim', 'Görmüşsündür. Saklama benden. Ben onu bilirim.']]],
          ] },
          ['sevim', 'Eve gelmedi. Telefonu açmıyor. Teknesi Fener İskelesi\'nde.'],
          ['sevim', 'Bakmaya korkuyorum. Gece yürüdüğün olursa bir bakar mısın? Allah rızası için.'],
          ['sen', 'Bakarım.'],
        ],
      },

      adam: {
        cingirak: [['', 'Kapının çıngırağı çaldı.']],
        kimseYok: [['sen', 'Kimse yok mu? Rüzgâr mı açtı?']],
        tezgahta: [['', 'Tezgâhın önünde biri duruyor. Kapıdan girdiğini görmedin.']],
        sessiz: [['sen', 'Buyurun? Ne istemiştiniz?'], ['', 'Cevap vermiyor. Başını eğmiş, sana bakıyor.']],
        bozukPara: [['sen', 'Tezgâha bir bozuk para bıraktı. 1974 tarihli.']],
        sesi: [['adam', 'Defne.']],
        soru: [['adam', 'Adın ne?']],
        cevap: { sec: [
          ['Defne.', [['sen', 'Defne.']]],
          ['Kara. Adım kara.', [['sen', 'Kara. Adım kara.']]],
        ], sure: 8, kayit: 'adamAd' },
        karanlik: [['', 'Işıklar söndü.']],
        gitti: [['sen', 'Gitti. Kapı... hiç açılmadı ki.']],
        camda: [['sen', 'Karşıda. Lambanın altında. Bana bakıyor.']],
      },

      telefon: [
        ['taklit', 'Defne... Kızım.'],
        ['taklit', 'Yorgo aç kalmış. Ona bir ekmek götür. Bir de süt.'],
        ['sen', 'Kim... kimsiniz?'],
        ['', 'Hat kesildi.'],
      ],
      telefonSonrasi: [['sen', 'Babaannemin sesi. Bu imkânsız.'], ['sen', 'Yorgo Efendi\'ye bakmalıyım. Sevim Hanım\'ın kocasının teknesine de.']],
      telefonSiparis: ['ekmek', 'sut'],

      yorgo: {
        karanlik: [['sen', 'Işıkları sönük. Kapı aralık.']],
        ses: [['yorgo', 'Sen misin kızım? Gel, içeri gel. Üşüdüm.']],
        secim: { sec: [
          ['Poşeti kapıya bırak.', [['sen', 'Poşeti buraya bırakıyorum, Yorgo Efendi. İyi geceler.']]],
          ['İçeri gir.', [['sen', 'Geliyorum.']]],
        ], sure: 10, kayit: 'yorgoIceri' },
        birakti: [['yorgo', 'Gitme. Gitme kızım. Adını söyle de...'], ['sen', 'Bu onun sesi değil.']],
        iceri: [['', 'İçerisi buz gibi. Holün sonunda bir şey eğilmiş, mum yiyor.']],
        kac: [['sen', 'Koş. Koş!']],
      },
      iskele: [['sen', 'Kemal Reis\'in teknesi. Boş.']],
      bere: [['sen', 'Beresi. Islak. Yanında çamurda izler...'], ['sen', 'Toynak izleri. Sudan çıkıp sokağa doğru gidiyor.']],
      catida: [['sen', 'Çatıda... bir şey çömelmiş.']],
      lamba: [['sen', 'Sokağın sonunda biri var. Lambanın altında.']],
      lambaSondu: [['sen', 'Lamba söndü. Ve o... yok.']],
      donus: [['sen', 'Eve. Hemen.']],

      kapanis: [['sen', 'Kepengi indiriyorum. Bu gece kimseye açmıyorum.']],
      yukarida: [['sen', 'Telefonum. Bir sesli mesaj.']],
      mesaj: [
        ['babaanne', 'Defne... Kızım. Bunu dinliyorsan zemheri girmiştir.'],
        ['babaanne', 'Yetmiş dört kışında o geldi. Babanı, altı yaşındaki oğlumu çağırdı. Kapıyı açtı, ben yetiştim.'],
        ['babaanne', 'Bilmecesini bildim ama bırakmadı. Bir isim istedi. Elli yıl sonra, zemheride, kanımdan birinin adını.'],
        ['babaanne', 'Ben bu kışa yetişemedim kızım. Adını söyleme. Üç gece dayan. Şafağı bekle.'],
      ],
      mesajSonrasi: [['sen', 'Bu mesaj... babaannem öleli bir ay oldu. Mesajın tarihi bugün.']],
      pencere: [['sen', 'Pencerede... biri var.']],
      kapiVurus: [['', 'Aşağıda, sokak kapısına üç kez vuruluyor.']],
      kapidaki: [['taklit', 'Defne... Kızım, aç kapıyı. Benim. Babaannen.'], ['taklit', 'Üşüdüm kızım. Aç.']],
      kapiSecim: { sec: [
        ['Kapıyı aç.', [['sen', 'Babaanne?']]],
        ['Kim olduğunu sor.', [['sen', 'Kimsin sen?']]],
        ['Sessiz kal.', []],
      ], sure: 10, kayit: 'kapi' },
      kimsin: [['taklit', 'Benim kızım. Adını söyle de seni tanıyayım.']],
      kimsinSecim: { sec: [
        ['Defne.', [['sen', 'Defne.']]],
        ['Kara kazan kaynıyor.', [['sen', 'Kara kazan kaynıyor, kara kepçe karıştırıyor.']]],
      ], sure: 8, kayit: 'kapiAd' },
      tisladi: [['o', 'Hhhhhh...']],
      gitti: [['', 'Toynak sesleri. Merdivenden aşağı, sokağa.'], ['sen', 'Gitti.']],
      uyku: [['sen', 'Bir gece daha. Bir gece daha dayan.']],
    },

    // ------------------------------------------------------------ üçüncü gece
    g3: {
      giris: [['sen', 'Son gece. Zemheri\'nin en uzun gecesi.'], ['sen', 'Elektrik gidip geliyor. Sis kapının dibinde.']],
      kepenk: [['sen', 'Kepengi açarsam gelirler. Açmazsam borç kapanmaz.']],
      tahsin: {
        gelis: [
          ['tahsin', 'Işığı görünce Saadet mi döndü dedim. Hoş geldin kızım.'],
          ['sen', 'Tahsin Amca? Bunu... ilk gece de söylemiştiniz.'],
          ['tahsin', 'Bir paket tütün ver bakalım. Sarı paketli olanı.'],
        ],
        siparis: ['tutun'],
        yanlis: [['tahsin', 'Tütün kızım. Tütün. Tütün. Tütün.']],
        sonra: [
          ['tahsin', 'Kızım, senin adın neydi? Unuttum.'],
        ],
        secim: { sec: [
          ['Defne.', [['sen', 'Defne.']]],
          ['Kara.', [['sen', 'Kara.']]],
        ], sure: 8, kayit: 'tahsinAd' },
        adVerdi: [['tahsin', 'Defne.'], ['tahsin', 'Defne. Defne. Defne. Defne.']],
        reddetti: [['tahsin', 'Hhhh...'], ['', 'Ayağa kalkıyor. Kalkıyor. Hâlâ kalkıyor.']],
        ayak: [['sen', 'Ayakkabısı yok. Ayakları...']],
      },
      tahsinTelefon: [
        ['tahsin', 'Alo, kızım? Benim, Tahsin.'],
        ['tahsin', 'Bu akşam kahveyi açamadım, hastayım. Dükkânın ışığı yanıyor diye aradım.'],
        ['tahsin', 'Yanında kimse yok değil mi?'],
        ['sen', '...'],
      ],
      sevgi: {
        gelis: [
          ['sevgi', 'Elif burada mı? Elif sende mi?'],
          ['sen', 'Hayır. Bu akşam gelmedi.'],
          ['sevgi', 'Ekmek almaya çıktı, bir saat oldu! Sokakta adımı çağırdığını duydum, kapıyı açtım, kimse yok!'],
          ['sevgi', 'Elinde babaannenin bir defteri vardı. Dükkânın arkasında bulmuş. Bırakmadı.'],
          ['sevgi', 'Ben polise gidiyorum. Sen... sen mahalleyi bilmezsin. Ama bak. Ne olur bak.'],
        ],
      },
      cikis: [['sen', 'Elif babaannemin defterini almış. Sayfaları... sayfaları bırakıyor olabilir.'], ['sen', 'Feneri açık tut. Önce ışıklı sokaklar.']],
      sayfaSonrasi: [
        [['sen', 'Elif\'in eldiveni. Sayfayı bunun altına sıkıştırmış.']],
        [['sen', 'Tokası. Bırakıyor. Bana iz bırakıyor.']],
        [['sen', 'Defterin kapağı. Bundan sonrası... Demir Kilise\'nin yolu.']],
      ],
      demirKilise: [['sen', 'Demir Kilise. Babaannem "demir olan yere girmez" demiş.']],
      elif: {
        bulundu: [
          ['elif', 'Abla! Abla geldin!'],
          ['elif', 'Annem beni çağırdı. Annemin sesiyle. Ama annem değildi. Demirin arkasına saklandım.'],
          ['elif', 'Bu da senin. Son sayfa. Okuyamadım hepsini.'],
        ],
        gel: [['sen', 'Gel. Elimi bırakma. Şafağa kadar iskeleye yürüyeceğiz.'], ['elif', 'Arkamıza bakmayacağız değil mi?'], ['sen', 'Bakmayacağız.']],
        korkuyor: [['elif', 'Abla, arkamızda. Ayak sesleri.'], ['elif', 'Abla bacakları... bacakları çok uzun.'], ['elif', 'Bakma! Bakma!']],
        kayip: [['sen', 'Elif? Elif!']],
      },
    },

    sayfa: {
      patrikhane: {
        baslik: 'Saadet\'in defteri, 19 Aralık 1974',
        metin: `Nazife'nin annesi bütün kapıları kapattı, pencerelere elek astı. Karakoncolos eleğin deliklerini saymadan içeri giremezmiş, sayarken de sabah olurmuş.
Güldüm. Gece yarısı bahçede bir şey de bana güldü.`,
      },
      lise: {
        baslik: 'Saadet\'in defteri, 20 Aralık 1974',
        metin: `Onu ilk Demir Kilise'nin önünde gördüm. Duvarın arkasından yarım yüzüyle bakıyordu. Ben baktıkça uzadı.
Gözlerimi kaçırınca yoktu. Ama hep oradaydı: her köşede, her çatıda. Bakılmayı sever. Bakılınca saklanır. Demir olan yere girmez.`,
      },
      ahrida: {
        baslik: 'Saadet\'in defteri, 21 Aralık 1974',
        metin: `Üçüncü gece Can'ı çağırdı, benim sesimle. Altı yaşında çocuk, kapıyı açtı.
Yetiştim. Bana sordu: "Kazan kaynıyor mu?" Nazife'nin dediği geldi aklıma: "Kara kazan kaynıyor, kara kepçe karıştırıyor." Can'ı bıraktı.`,
      },
      stefan: {
        baslik: 'Saadet\'in defteri, son sayfa',
        metin: `Bırakırken bir borç yazdı bana. Bir isim. Elli yıl sonra, zemheride, kanımdan birinin adını alacak.
Adını söylemezse alamaz. Dönüp yüzüne bakmazsa alamaz. Şafağa kadar dayanırsa borç kapanır.
Torunum, bunu okuyorsan: özür dilerim.`,
      },
      buldun: (n) => `${n}/3`,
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
      iskele: [['sen', 'İskele. Ufuk ağarıyor.'], ['', 'Arkanızda, çok yakında, toynak sesleri.']],
      cagri: [
        ['taklit', 'Defne. Kızım.'],
        ['taklit', 'Dön de bir bakayım yüzüne. Ne kadar büyümüşsün.'],
      ],
      secenekler: ['Arkana bakma', 'Dön'],
      israr: [['taklit', 'Defne... Babaanneni görmek istemez misin?'], ['elif', 'Abla, bakma. Elimi sıkıyorsun, acıyor.']],
      iyi: {
        baslik: 'Son: Şafak',
        satirlar: [
          'Babaannenin sesi seni adınla çağırdı. Dönmedin.',
          'Ses önce bir hıçkırığa, sonra bir hırıltıya dönüştü.',
          'İlk vapurun düdüğü Haliç\'i yardı. Sis çekildi. Elif hâlâ elini tutuyordu.',
          'Cumartesi ev satıldı. Veresiye defterinin son sayfasına kurşun kalemle bir çizgi çektin.',
          'Altına tek kelime yazdın: Ödendi.',
        ],
      },
      borc: {
        baslik: 'Son: Borç',
        satirlar: [
          'Dönmedin. İlk vapurun düdüğü Haliç\'i yardı, sis çekildi.',
          'Sevgi koşarak geldi, Elif\'e sarıldı. Sonra sana döndü, ağlayarak teşekkür etti.',
          '"Kızım," dedi, "adın neydi senin?"',
          'Ağzını açtın. Hiçbir şey gelmedi.',
          'Defterin son sayfasında, babaannenin yazısının altında, artık senin adın yazıyor. Sen onu okuyamıyorsun.',
        ],
      },
      kotu: {
        baslik: 'Son: Dönen',
        satirlar: [
          'Döndün.',
          'Babaannen oradaydı. Gülümsüyordu.',
          'Gülümsemesi kulaklarına kadar uzadı.',
          'Ertesi sabah Sevgi seni dükkânın önünde, kepengin karşısında buldu. Elif yanındaydı, susuyordu.',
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
        2: ['Babaannem ölmedi mi? Neden hâlâ onun sesini duyuyorum?', 'Bu sokaktan az önce geçmedim mi?', 'Arkama bakma. Arkama bakma.', 'Ellerim titriyor. Duramıyorum.', 'Tahsin Amca... onun gözleri hiç kırpılmıyordu.'],
        3: ['Ne zamandır buradayım ben?', 'Kendi adımı unutuyorum. Defne. Defne. Defne.', 'Gülüyor. Duymuyor musun? Gülüyor.', 'Belki hiç gelmedim buraya. Belki hep buradaydım.'],
      },
      isim: '...Defne...',
      yazi: ['ARKANA BAKMA', 'O BURADA', 'DÖN', 'KAZAN KAYNIYOR MU'],
      telefon: [
        ['deniz', 'Defne? Defne, neredesin?'],
        ['deniz', 'Annen beni aradı. Üç gündür kayıpmışsın.'],
        ['deniz', 'Balat mı? Defne, o bakkal iki yıl önce kapandı ki...'],
        ['', 'Hat kesiliyor. Ekranda arama kaydı yok.'],
      ],
    },
    olum: {
      baslik: 'ADINI ALDI',
      alt: () => 'Cevabında kara yoktu.',
      yakalandi: { baslik: 'ADINI ALDI', alt: 'Cevabında kara yoktu.' },
      akil: { baslik: 'AKLINI YİTİRDİN', alt: 'Sesler seni içeri aldı.' },
      kapi: { baslik: 'KAPIYI AÇTIN', alt: 'Babaannen gece kapı çalmazdı.' },
      elif: { baslik: 'ELİF', alt: 'Elini bıraktın.' },
    },
  },

  en: {
    baslik: 'ZEMHERI',
    altBaslik: 'Balat, three nights',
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
    hakkindaMetin: `Zemheri is a horror game set in the real streets of Balat and Fener, Istanbul.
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

    kisi: { sen: 'Defne', deniz: 'Deniz', babaanne: 'Grandma', tahsin: 'Uncle Tahsin', nazife: 'Mrs Nazife', elif: 'Elif', sevgi: 'Sevgi', kemal: 'Captain Kemal', sevim: 'Sevim', yorgo: 'Mr Yorgo', adam: '???', o: '???', taklit: 'Grandma' },
    urun: URUN_EN,
    elde: 'In hand',
    siparis: 'Order',
    poset: 'Bag',
    bilinmeyen: '???',

    ipucuHarita: 'Press M to open the map.',
    ipucuHaritaDokunmatik: 'Tap the map button at the top right to open the map.',
    ipucuTezgah: 'Take what the customer asks for from the shelves, then put it on the counter.',

    gece: [
      null,
      { baslik: 'The first night', alt: '19 December · Saadet\'s Grocery' },
      { baslik: 'The second night', alt: '20 December' },
      { baslik: 'The third night', alt: '21 December · The longest night of Zemheri' },
    ],

    hedef: {
      kepengiAc: 'Raise the shutter',
      musteri: 'Greet the customer',
      siparis: (kim) => `${kim} is waiting: put what they asked for on the counter`,
      bekle: 'Wait in the shop',
      telefon: 'The phone is ringing',
      poset: 'Pack the order and put it on the counter',
      teslimat: (yer) => `Deliver the order: ${yer}`,
      kapiyiCal: 'Knock on the door',
      dukkanaDon: 'Go back to the shop',
      radyo: 'Turn off the radio',
      defter: 'Look at the credit ledger',
      kepengiKapat: 'Pull the shutter down',
      yukariCik: 'Go upstairs',
      uyu: 'Sleep on the sofa',
      nalAs: 'Hang the horseshoe above the door',
      tuzDok: 'Pour salt across the threshold',
      iskele: 'Check Fener pier: Captain Kemal\'s boat',
      elif: (n) => `Find Elif. Follow the pages torn from Grandma's notebook (${n}/3)`,
      demirKilise: 'Go to the Iron Church',
      elifiGotur: 'Take Elif to Balat pier. Hold on until dawn.',
      karar: 'Don\'t look back.',
    },

    istem: {
      urun: (ad) => `Take ${ad.toLowerCase()}`,
      tezgah: 'Put on the counter',
      telefon: 'Answer the phone',
      defter: 'Read the ledger',
      radyoKapat: 'Turn off the radio',
      radyoAc: 'Turn on the radio',
      kepengiAc: 'Raise the shutter',
      kepengiKapat: 'Pull the shutter down',
      disariCik: 'Go outside',
      iceriGir: 'Enter the shop',
      yukariCik: 'Go upstairs',
      dukkanaIn: 'Go down to the shop',
      uyu: 'Sleep',
      kapiCal: 'Knock',
      bak: 'Look',
      al: 'Take',
      nalAs: 'Hang the horseshoe',
      tuzDok: 'Pour salt on the threshold',
      foto: 'Look at the photo',
      konus: 'Talk',
      sayfa: 'Take the page',
      televizyon: 'Turn off the TV',
    },

    g1: {
      giris: [
        ['sen', 'Grandma\'s grocery. Fifty years, the same shutter, the same shelves.'],
        ['sen', 'The house is sold on Saturday. Until then I keep the shop open and close the credit ledger.'],
      ],
      telefon: [
        ['deniz', 'You really opened the shop? On your own?'],
        ['sen', 'The neighbourhood owes her, Deniz. Three nights, everyone pays what they owe, done.'],
        ['deniz', 'A corner shop in Balat until midnight. You\'re as stubborn as she was.'],
        ['sen', 'The bread came, the shelves are full. It\'ll be fine.'],
        ['deniz', 'Lock your door, though. Call me if anything happens.'],
      ],
      kepenkSonrasi: [['sen', 'Lights on. Okay. If someone comes, I take what they want from the shelf and put it on the counter.']],

      tahsin: {
        gelis: [
          ['tahsin', 'I saw the light and thought Saadet was back. Welcome, my girl.'],
          ['tahsin', 'I run the coffeehouse across the street. Tahsin. Your grandmother and I drank tea at the two ends of this street for forty years.'],
          ['tahsin', 'Give me a pack of tobacco. The yellow one.'],
        ],
        siparis: ['tutun'],
        yanlis: [['tahsin', 'Not that, my girl. Tobacco. Back shelf, up top.']],
        sonra: [
          ['tahsin', 'Every Zemheri Saadet pulled the shutter down early. After the night prayer she opened to no one.'],
          { sec: [
            ['Why?', [['sen', 'Why?'], ['tahsin', 'Old superstitions. In Zemheri something walks the streets and knocks on doors. That\'s what they told us as children.'], ['tahsin', 'Don\'t laugh. I used to laugh too. I stopped in the winter of seventy-four.']]],
            ['I\'m staying open until midnight.', [['sen', 'I\'m staying open until midnight.'], ['tahsin', 'Your call. But take a look at the credit ledger. The last page.']]],
          ] },
          ['tahsin', 'Right. Let me close the coffeehouse. Lock your door tight.'],
        ],
      },

      elif: {
        gelis: [
          ['elif', 'Good evening! Isn\'t Auntie Saadet here?'],
          ['sen', 'I\'m her granddaughter, Defne. Auntie Saadet... is gone.'],
          ['elif', 'I know. Mum told me. She wants a loaf of bread. And Turkish delight. Mum didn\'t ask for that, though.'],
        ],
        siparis: ['ekmek', 'lokum'],
        yanlis: [['elif', 'That\'s not it. Bread. And Turkish delight.']],
        sonra: [
          ['elif', 'Auntie Saadet always gave me the Turkish delight for free.'],
          { sec: [
            ['It\'s on the house.', [['sen', 'It\'s on the house.'], ['elif', 'Yay! You\'re just like her.']]],
            ['Leave the money, please.', [['sen', 'Leave the money, please.'], ['elif', 'Ugh. Fine. Here.']]],
          ], kayit: 'elifLokum' },
          ['elif', 'Big sister...'],
          ['elif', 'Who\'s the lady behind you?'],
        ],
        donus: [['sen', 'What?']],
        gidis: [['elif', 'She\'s gone. Anyway. Good night!']],
        palto: [['sen', 'Grandma\'s coat. On the hook. My heart nearly stopped.']],
      },

      yorgoTelefon: [
        ['yorgo', 'Hello? Saadet? ...'],
        ['yorgo', 'Ah. You\'re the granddaughter. Forgive me, my girl. Old habit.'],
        ['yorgo', 'This is Yorgo, behind the Patriarchate. Could you bring me a loaf, a pack of candles and some matches? My legs won\'t carry me.'],
        ['sen', 'I\'ll bring them, Mr Yorgo.'],
      ],
      yorgoSiparis: ['ekmek', 'mum', 'kibrit'],
      posetHazir: [['sen', 'Okay. I\'ll leave the shutter up and go. Five minutes away.']],
      disarida: [['sen', 'The Patriarchate is past the hill. Let me check the map.']],
      kahveKapandi: [['sen', 'Uncle Tahsin closed the coffeehouse. I\'m the only one left on the street.']],
      duvardaki: [['sen', 'Someone is standing there. Facing the wall.']],
      duvardakiYok: [['sen', 'Where did he go? He was right there.']],
      kedi: [['sen', 'What are you hissing at? There\'s nothing there.']],
      toynakUzak: [['sen', 'That sound... a horse? In these streets?']],

      yorgo: {
        kapi: [['', 'Heavy, dragging footsteps behind the door. A chain slides back.']],
        konusma: [
          ['yorgo', 'Saadet\'s granddaughter. You have her eyes.'],
          ['yorgo', 'She came here yesterday evening too. Around this time. Stood at the door, didn\'t come in.'],
          ['sen', 'My grandmother died a month ago, Mr Yorgo.'],
          ['yorgo', 'I know, my girl. I was at her funeral.'],
          ['yorgo', 'But she came yesterday. She asked your name. I didn\'t tell her.'],
          { sec: [
            ['Then who was it?', [['sen', 'Then who was it?'], ['yorgo', 'Who comes knocking on a Zemheri night? Saadet knew. She\'ll have written it in her ledger.']]],
            ['Good night to you.', [['sen', 'Good night, Mr Yorgo.'], ['yorgo', 'Good night. Let it be good.']]],
          ] },
          ['yorgo', 'Light your candles. And on your way back, don\'t look behind you.'],
        ],
      },
      donus: [['sen', 'Back to the shop. I left the shutter up.']],
      toynakArkada: [['sen', 'Someone is behind me.']],
      kimseYok: [['sen', 'No one. Just my own footsteps. Just...']],

      radyo: [['sen', 'I didn\'t turn the radio on.'], ['sen', 'Grandma\'s song. She always listened to this one.']],
      defterSayfa: {
        baslik: 'Credit ledger · last page',
        metin: `Tahsin · tobacco, two packs · paid
Captain Kemal · rakı, chickpeas (thirty-two items) ·
Mr Yorgo · bread, candles ·
Nazife · salt · paid
Sevgi · bread, milk, Turkish delight (for Elif) ·

Zemheri, 1974 · One name. To be paid.`,
      },
      defterAcik: [['sen', 'The ledger is open. The last page.']],
      defterSonrasi: [['sen', 'Grandma\'s handwriting. "Zemheri, 1974. One name."'], ['sen', 'Who did she owe? What does "one name" mean?']],

      kemal: {
        gelis: [
          ['kemal', 'Sister Saadet! ...'],
          ['kemal', 'You\'re not. Ah, in this dark you all look alike.'],
          ['kemal', 'A small rakı and some roasted chickpeas. Put it in the ledger, Sister Saadet knows.'],
        ],
        siparis: ['raki', 'leblebi'],
        yanlis: [['kemal', 'No no, what would I do with that. Rakı. And chickpeas.']],
        sonra: [
          ['kemal', 'Shall I tell you something? Tonight I\'m pulling nets on the pier.'],
          ['kemal', 'Something is walking in the water. Walking, I said, not swimming.'],
          ['kemal', 'Clop, clop, clop. Like a goat. Then it turned and said my name. Kemal! it said. In my late mother\'s voice.'],
          ['kemal', 'Haha. The rakı, you\'re thinking. The rakı. You\'re right.'],
          ['kemal', 'What\'s your name, my girl?'],
          { sec: [
            ['Defne.', [['sen', 'Defne.'], ['kemal', 'Defne. Pretty name. I won\'t forget it.']]],
            ['What do you want my name for?', [['sen', 'What do you want my name for?'], ['kemal', 'True. You\'re right. Don\'t tell anyone your name at night. Sister Saadet used to say so.']]],
          ], sure: 9, kayit: 'kemalAd', zamanAsimi: [['kemal', 'Shy. Just like Sister Saadet.']] },
          ['kemal', 'Right, good night to you.'],
        ],
      },

      kapanis: [['sen', 'That\'s enough. I\'ll pull the shutter down and go upstairs.']],
      yukarida: [['sen', 'Grandma\'s flat. Everything as she left it.'], ['sen', 'I\'ll sleep on the sofa. I can\'t go into her bedroom yet.']],
      vurus: [['', 'Downstairs, someone is banging on the shop\'s shutter.']],
      kimO: [['sen', 'Who is it?']],
      sessizlik: [['', 'No answer.'], ['', 'Then, very slowly, once more.']],
      uyku: [['sen', 'It\'s the wind. The wind.']],
    },

    g2: {
      giris: [
        ['', 'Evening. You are back from the land registry. The street is wet, the fog low.'],
      ],
      kepenk: [['sen', 'These weren\'t here yesterday.'], ['sen', 'Three long scratches across the shutter. Like claws.']],
      tuzDagilmis: [['sen', 'Someone poured something on the threshold. Salt? It\'s scattered.']],
      iceride: [['sen', 'I\'ll open up. Whatever happens, happens.']],

      nazife: {
        gelis: [
          ['nazife', 'So you\'re Saadet\'s granddaughter. Tahsin told me. You\'ll have seen the shutter.'],
          ['nazife', 'Give me a packet of salt, my girl. And candles.'],
        ],
        siparis: ['tuz', 'mum'],
        yanlis: [['nazife', 'Salt, my girl. The blue packet. And candles.']],
        sonra: [
          ['nazife', 'Listen to me. In Zemheri you will know every voice at your door. Your mother\'s, your grandmother\'s, your own. None of them is it.'],
          ['nazife', 'Pour salt across the threshold. Hang iron over your door. If it asks your name, don\'t tell it. If it asks you something, put black in your answer. If it calls you, don\'t turn around.'],
          { sec: [
            ['Do you really believe this?', [['sen', 'Do you really believe this?'], ['nazife', 'Believe? In the winter of seventy-four I stood at that door, my girl. Right next to Saadet.']]],
            ['What did my grandmother owe?', [['sen', 'What did my grandmother owe? The ledger says "one name".'], ['nazife', 'She gave it something to save her son. Your father. She never told me what she gave.']]],
          ] },
          ['nazife', 'Here. This horseshoe was Saadet\'s. I kept it for her. Hang it above the door.'],
          ['nazife', 'Believe it or don\'t. But hang it.'],
        ],
      },
      nalAlindi: [['sen', 'A rusty horseshoe. Heavy.']],
      nalAsildi: [['sen', 'There. It\'s up. See, Grandma? I don\'t believe it, but I hung it.']],
      tuzDokuldu: [['sen', 'A thin line of salt on the threshold. Like Grandma used to.']],

      sevim: {
        gelis: [
          ['sevim', 'My girl, did Kemal come by? My husband. Last night.'],
          { sec: [
            ['He did. He was going to the pier.', [['sen', 'He did. He bought rakı and went to the pier.'], ['sevim', 'That pier again...']]],
            ['I didn\'t see him.', [['sen', 'I didn\'t see him, Mrs Sevim.'], ['sevim', 'You did. Don\'t hide it from me. I know him.']]],
          ] },
          ['sevim', 'He didn\'t come home. He won\'t answer his phone. His boat is at Fener pier.'],
          ['sevim', 'I\'m afraid to look. If you walk out tonight, would you check? For God\'s sake.'],
          ['sen', 'I will.'],
        ],
      },

      adam: {
        cingirak: [['', 'The bell over the door rang.']],
        kimseYok: [['sen', 'Hello? Did the wind open it?']],
        tezgahta: [['', 'Someone is standing at the counter. You didn\'t see them come in.']],
        sessiz: [['sen', 'Yes? What can I get you?'], ['', 'No answer. Head bowed, it is looking at you.']],
        bozukPara: [['sen', 'It left a coin on the counter. Dated 1974.']],
        sesi: [['adam', 'Defne.']],
        soru: [['adam', 'What is your name?']],
        cevap: { sec: [
          ['Defne.', [['sen', 'Defne.']]],
          ['Black. My name is black.', [['sen', 'Black. My name is black.']]],
        ], sure: 8, kayit: 'adamAd' },
        karanlik: [['', 'The lights went out.']],
        gitti: [['sen', 'Gone. But the door... the door never opened.']],
        camda: [['sen', 'Across the street. Under the lamp. Watching me.']],
      },

      telefon: [
        ['taklit', 'Defne... My girl.'],
        ['taklit', 'Yorgo is hungry. Take him a loaf. And some milk.'],
        ['sen', 'Who... who is this?'],
        ['', 'The line goes dead.'],
      ],
      telefonSonrasi: [['sen', 'Grandma\'s voice. That\'s impossible.'], ['sen', 'I have to check on Mr Yorgo. And Mrs Sevim\'s husband\'s boat.']],
      telefonSiparis: ['ekmek', 'sut'],

      yorgo: {
        karanlik: [['sen', 'His lights are off. The door is ajar.']],
        ses: [['yorgo', 'Is that you, my girl? Come, come in. I\'m cold.']],
        secim: { sec: [
          ['Leave the bag at the door.', [['sen', 'I\'m leaving the bag here, Mr Yorgo. Good night.']]],
          ['Go inside.', [['sen', 'Coming.']]],
        ], sure: 10, kayit: 'yorgoIceri' },
        birakti: [['yorgo', 'Don\'t go. Don\'t go, my girl. Tell me your name and...'], ['sen', 'That\'s not his voice.']],
        iceri: [['', 'It is freezing inside. At the end of the hall something is hunched over, eating the candles.']],
        kac: [['sen', 'Run. Run!']],
      },
      iskele: [['sen', 'Captain Kemal\'s boat. Empty.']],
      bere: [['sen', 'His beanie. Wet. And next to it in the mud...'], ['sen', 'Hoofprints. Out of the water and up towards the street.']],
      catida: [['sen', 'On the roof... something is crouching.']],
      lamba: [['sen', 'Someone at the end of the street. Under the lamp.']],
      lambaSondu: [['sen', 'The lamp went out. And it... is gone.']],
      donus: [['sen', 'Home. Now.']],

      kapanis: [['sen', 'Shutter down. I\'m not opening for anyone tonight.']],
      yukarida: [['sen', 'My phone. A voice message.']],
      mesaj: [
        ['babaanne', 'Defne... My girl. If you are hearing this, Zemheri has come.'],
        ['babaanne', 'In the winter of seventy-four it came. It called your father, my six-year-old son. He opened the door. I got there in time.'],
        ['babaanne', 'I answered its riddle, but it would not let go. It wanted a name. Fifty years later, in Zemheri, the name of someone of my blood.'],
        ['babaanne', 'I did not make it to this winter, my girl. Don\'t tell it your name. Hold on for three nights. Wait for dawn.'],
      ],
      mesajSonrasi: [['sen', 'This message... Grandma died a month ago. It\'s dated today.']],
      pencere: [['sen', 'At the window... someone is there.']],
      kapiVurus: [['', 'Downstairs, three knocks on the street door.']],
      kapidaki: [['taklit', 'Defne... My girl, open the door. It\'s me. Your grandma.'], ['taklit', 'I\'m cold, my girl. Open up.']],
      kapiSecim: { sec: [
        ['Open the door.', [['sen', 'Grandma?']]],
        ['Ask who it is.', [['sen', 'Who are you?']]],
        ['Stay silent.', []],
      ], sure: 10, kayit: 'kapi' },
      kimsin: [['taklit', 'It\'s me, my girl. Tell me your name so I know it\'s you.']],
      kimsinSecim: { sec: [
        ['Defne.', [['sen', 'Defne.']]],
        ['The black cauldron is boiling.', [['sen', 'The black cauldron is boiling, the black ladle is stirring.']]],
      ], sure: 8, kayit: 'kapiAd' },
      tisladi: [['o', 'Hhhhhh...']],
      gitti: [['', 'Hooves. Down the stairs, into the street.'], ['sen', 'Gone.']],
      uyku: [['sen', 'One more night. Hold on one more night.']],
    },

    g3: {
      giris: [['sen', 'The last night. The longest night of Zemheri.'], ['sen', 'The power keeps flickering. The fog is at the door.']],
      kepenk: [['sen', 'If I open up, they\'ll come. If I don\'t, the debt stays open.']],
      tahsin: {
        gelis: [
          ['tahsin', 'I saw the light and thought Saadet was back. Welcome, my girl.'],
          ['sen', 'Uncle Tahsin? You... said that on the first night.'],
          ['tahsin', 'Give me a pack of tobacco. The yellow one.'],
        ],
        siparis: ['tutun'],
        yanlis: [['tahsin', 'Tobacco, my girl. Tobacco. Tobacco. Tobacco.']],
        sonra: [
          ['tahsin', 'My girl, what was your name again? I forgot.'],
        ],
        secim: { sec: [
          ['Defne.', [['sen', 'Defne.']]],
          ['Black.', [['sen', 'Black.']]],
        ], sure: 8, kayit: 'tahsinAd' },
        adVerdi: [['tahsin', 'Defne.'], ['tahsin', 'Defne. Defne. Defne. Defne.']],
        reddetti: [['tahsin', 'Hhhh...'], ['', 'He stands up. And up. And still up.']],
        ayak: [['sen', 'He has no shoes. His feet...']],
      },
      tahsinTelefon: [
        ['tahsin', 'Hello, my girl? It\'s me, Tahsin.'],
        ['tahsin', 'I couldn\'t open the coffeehouse tonight, I\'m sick. I saw the shop light was on, so I called.'],
        ['tahsin', 'There\'s no one with you, is there?'],
        ['sen', '...'],
      ],
      sevgi: {
        gelis: [
          ['sevgi', 'Is Elif here? Is Elif with you?'],
          ['sen', 'No. She didn\'t come tonight.'],
          ['sevgi', 'She went out for bread an hour ago! I heard her calling my name in the street, I opened the door, nobody!'],
          ['sevgi', 'She had one of your grandmother\'s notebooks. She found it behind the shop. She wouldn\'t let go of it.'],
          ['sevgi', 'I\'m going to the police. You... you don\'t know the neighbourhood. But look. Please, look.'],
        ],
      },
      cikis: [['sen', 'Elif took Grandma\'s notebook. The pages... she might be leaving the pages.'], ['sen', 'Keep the light on. Lit streets first.']],
      sayfaSonrasi: [
        [['sen', 'Elif\'s mitten. She tucked the page under it.']],
        [['sen', 'Her hair clip. She\'s leaving them. She\'s leaving me a trail.']],
        [['sen', 'The notebook\'s cover. After this... the road to the Iron Church.']],
      ],
      demirKilise: [['sen', 'The Iron Church. Grandma wrote, "it does not enter where there is iron".']],
      elif: {
        bulundu: [
          ['elif', 'Big sister! You came!'],
          ['elif', 'Mum called me. In Mum\'s voice. But it wasn\'t Mum. I hid behind the iron.'],
          ['elif', 'This is yours. The last page. I couldn\'t read all of it.'],
        ],
        gel: [['sen', 'Come. Don\'t let go of my hand. We\'ll walk to the pier until dawn.'], ['elif', 'We won\'t look back, will we?'], ['sen', 'We won\'t.']],
        korkuyor: [['elif', 'Big sister, behind us. Footsteps.'], ['elif', 'Its legs... its legs are so long.'], ['elif', 'Don\'t look! Don\'t look!']],
        kayip: [['sen', 'Elif? Elif!']],
      },
    },

    sayfa: {
      patrikhane: {
        baslik: 'Saadet\'s notebook, 19 December 1974',
        metin: `Nazife's mother shut every door and hung sieves over the windows. Karakoncolos cannot come in until it has counted every hole in the sieve, and while it counts, morning comes.
I laughed. At midnight something in the garden laughed back at me.`,
      },
      lise: {
        baslik: 'Saadet\'s notebook, 20 December 1974',
        metin: `I first saw it in front of the Iron Church. It looked at me with half its face from behind the wall. The longer I looked, the taller it grew.
When I looked away it was gone. But it was always there: on every corner, every roof. It likes to be looked at. When looked at, it hides. It does not enter where there is iron.`,
      },
      ahrida: {
        baslik: 'Saadet\'s notebook, 21 December 1974',
        metin: `On the third night it called Can, in my voice. A six-year-old child, he opened the door.
I got there in time. It asked me: "Is the cauldron boiling?" I remembered what Nazife said: "The black cauldron is boiling, the black ladle is stirring." It let Can go.`,
      },
      stefan: {
        baslik: 'Saadet\'s notebook, last page',
        metin: `As it let go, it wrote me a debt. One name. Fifty years from now, in Zemheri, it will take the name of someone of my blood.
If they do not tell it their name, it cannot take it. If they do not turn to look at its face, it cannot take it. If they hold on until dawn, the debt is closed.
My granddaughter, if you are reading this: I am sorry.`,
      },
      buldun: (n) => `${n}/3`,
    },

    bilmece: {
      giris: [['o', 'Hhhhh... Defne...']],
      sorular: [
        { soru: 'Is the cauldron boiling?', dogru: 'The black cauldron is boiling, the black ladle is stirring.', yanlis: ['What cauldron? Let me go!', 'I don\'t know... I don\'t know.'] },
        { soru: 'Who is in the street?', dogru: 'A black cat is there, a black dog is there.', yanlis: ['No one. Only me.', 'My grandmother... my grandmother is.'] },
        { soru: 'What is in your hand?', dogru: 'A black lantern, a black oil lamp.', yanlis: ['Nothing.', 'My flashlight. Just my flashlight.'] },
        { soru: 'Where are you going?', dogru: 'To the black water, to the black pier.', yanlis: ['I\'m going home.', 'Nowhere. Please.'] },
      ],
      dogruysa: [['o', 'Hhhh...'], ['sen', 'It\'s gone. Is it gone?']],
      bittiyse: [['o', 'I am not asking any more.']],
      sure: 'Answer',
    },

    son: {
      iskele: [['sen', 'The pier. The horizon is turning grey.'], ['', 'Behind you both, very close, the sound of hooves.']],
      cagri: [
        ['taklit', 'Defne. My girl.'],
        ['taklit', 'Turn around and let me see your face. How you\'ve grown.'],
      ],
      secenekler: ['Don\'t look back', 'Turn around'],
      israr: [['taklit', 'Defne... Don\'t you want to see your grandma?'], ['elif', 'Don\'t look. You\'re squeezing my hand, it hurts.']],
      iyi: {
        baslik: 'Ending: Dawn',
        satirlar: [
          'Your grandmother\'s voice called you by name. You did not turn around.',
          'The voice turned into a sob, then into a rasp.',
          'The first ferry\'s horn cut across the Golden Horn. The fog drew back. Elif was still holding your hand.',
          'On Saturday the house was sold. On the last page of the credit ledger you drew a pencil line.',
          'Underneath it you wrote a single word: Paid.',
        ],
      },
      borc: {
        baslik: 'Ending: The Debt',
        satirlar: [
          'You did not turn around. The first ferry\'s horn cut across the Golden Horn and the fog drew back.',
          'Sevgi came running and held Elif. Then she turned to you, crying, thanking you.',
          '"My girl," she said, "what was your name?"',
          'You opened your mouth. Nothing came.',
          'On the last page of the ledger, under your grandmother\'s handwriting, your name is written now. You cannot read it.',
        ],
      },
      kotu: {
        baslik: 'Ending: The One Who Turned',
        satirlar: [
          'You turned around.',
          'Your grandmother was there. She was smiling.',
          'Her smile stretched all the way to her ears.',
          'The next morning Sevgi found you in front of the shop, facing the shutter. Elif was beside you, silent.',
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
        2: ['Grandma is dead, isn\'t she? Why do I still hear her voice?', 'Didn\'t I just walk down this street?', 'Don\'t look back. Don\'t look back.', 'My hands are shaking. I can\'t make them stop.', 'Uncle Tahsin... his eyes never blinked.'],
        3: ['How long have I been here?', 'I keep forgetting my own name. Defne. Defne. Defne.', 'It is laughing. Can\'t you hear it? It is laughing.', 'Maybe I never came here. Maybe I was always here.'],
      },
      isim: '...Defne...',
      yazi: ['DON\'T LOOK BACK', 'IT IS HERE', 'TURN AROUND', 'IS THE CAULDRON BOILING'],
      telefon: [
        ['deniz', 'Defne? Defne, where are you?'],
        ['deniz', 'Your mother called me. She says you have been missing for three days.'],
        ['deniz', 'Balat? Defne, that shop closed two years ago...'],
        ['', 'The line goes dead. There is no call in the log.'],
      ],
    },
    olum: {
      baslik: 'IT TOOK YOUR NAME',
      alt: () => 'There was no black in your answer.',
      yakalandi: { baslik: 'IT TOOK YOUR NAME', alt: 'There was no black in your answer.' },
      akil: { baslik: 'YOU LOST YOUR MIND', alt: 'The voices let you in.' },
      kapi: { baslik: 'YOU OPENED THE DOOR', alt: 'Grandma never knocked at night.' },
      elif: { baslik: 'ELIF', alt: 'You let go of her hand.' },
    },
  },
};
