// Oyunun yöneticisi: yükleme, menü, mekânlar (sokak, bakkal, ev), insanlar, etkileşim,
// kayıt noktaları, Karakoncolos'un olayları ve ana döngü. Gecelerin hikayesi Geceler.js'tedir;
// oradaki senaryolar buradaki küçük, beklenebilir yapı taşlarını (konuş, seç, bekle, müşteri,
// teslimat...) kullanır.
import * as THREE from 'three';
import { semtiHazirla, isaretBul } from '../harita/semtVerisi.js';
import { Sehir } from '../harita/sehirKur.js';
import { parcayaEnYakin, rastgele } from '../harita/geo.js';
import { YolAgi } from '../varlik/YolAgi.js';
import { Karakoncolos, DURUM } from '../varlik/Karakoncolos.js';
import { Saklanma } from '../varlik/Saklanma.js';
import { karakoncolosModeli, DURUS, duruşUygula } from '../varlik/model.js';
import { Oyuncu } from '../oyuncu/Oyuncu.js';
import { Akil } from '../oyuncu/Akil.js';
import { Sanrilar } from './Sanrilar.js';
import { Girdi } from '../oyuncu/Girdi.js';
import { Ses } from '../ses/Ses.js';
import { Konusma } from '../ses/Konusma.js';
import { SonIsleme } from '../gorsel/SonIsleme.js';
import { Arayuz } from '../arayuz/Arayuz.js';
import { Ev } from './Ev.js';
import { Dukkan, kepenkDokusu } from './Dukkan.js';
import { Sayfa } from './Sayfa.js';
import { Insan } from '../insan/Insan.js';
import { GECELER } from './Geceler.js';
import { SisParcaciklari } from '../gorsel/SisParcaciklari.js';
import { SEMTLER } from '../semtler.js';
import { METIN } from '../hikaye/metinler.js';

const KAYIT = 'zemheri.kayit';
const AYAR = 'sisBekcisi.ayar';
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const depo = {
  al(k) { try { return localStorage.getItem(k); } catch { return null; } },
  yaz(k, v) { try { localStorage.setItem(k, v); } catch { /* kayıt olmadan da oynanır */ } },
  sil(k) { try { localStorage.removeItem(k); } catch { /* yok say */ } },
};

/** Senaryo iptal edildiğinde (ölüm, ana menü) bekleyen her adım bu hatayla sonlanır. */
export class Iptal extends Error {}

const KALITE = {
  dusuk: { satir: 300, golge: 0, piksel: 1 },
  orta: { satir: 400, golge: 512, piksel: 1 },
  yuksek: { satir: 540, golge: 1024, piksel: 1 },
};

/** Her gecenin havası: sis, pencerelerdeki ışık, sönük lamba oranı, saat. */
const HAVA = [
  null,
  { sis: 0.018, cephe: 0.08, sonuk: 0.05, saat: 21 * 60 + 30 },
  { sis: 0.025, cephe: 0.05, sonuk: 0.18, saat: 21 * 60 + 50 },
  { sis: 0.033, cephe: 0.022, sonuk: 0.38, saat: 22 * 60 + 40 },
];

export class Oyun {
  constructor(oyunKabi, arayuzKabi, semtKimligi = 'balat') {
    this.semtAyar = SEMTLER[semtKimligi];
    const dokunmatik = matchMedia('(pointer: coarse)').matches;
    this.ayarlar = Object.assign(
      { dil: navigator.language?.startsWith('tr') ? 'tr' : 'en', kalite: dokunmatik ? 'dusuk' : 'orta', hassasiyet: 1, ses: 0.85, seslendirme: 'acik' },
      JSON.parse(depo.al(AYAR) || '{}'),
    );
    this.renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.__test });
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(innerWidth, innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    oyunKabi.appendChild(this.renderer.domElement);
    this.son = new SonIsleme(this.renderer);
    this.kamera = new THREE.PerspectiveCamera(72, innerWidth / innerHeight, 0.05, 260);
    this.arayuz = new Arayuz(arayuzKabi, this.ayarlar);
    this.girdi = new Girdi(this.renderer.domElement, arayuzKabi);
    this.girdi.gorunur(false);
    this.ses = new Ses();
    this.konusma = new Konusma();
    this.arayuz.konusma = this.konusma;
    this._konusmaAyari();
    this.saat = new THREE.Clock();
    this.zaman = 0;
    this.durum = 'yukleniyor';
    this.korku = 0;
    this.akil = new Akil();
    this.akil.tukendi = () => this._akliYitirdi();
    this.insanlar = {};
    this.eylemler = {};
    this.disNoktalar = [];
    this.gozcular = [];
    this.elde = [];
    this.secimler = {};
    this.token = { iptal: true };
    addEventListener('resize', () => this._boyutla());
    this.girdi.kilitBirakildi = () => { if (this.durum === 'oyun') this.duraklat(true); };
    document.addEventListener('visibilitychange', () => { if (document.hidden && this.durum === 'oyun') this.duraklat(true); });
  }

  get m() {
    return METIN[this.ayarlar.dil];
  }

  _konusmaAyari() {
    this.konusma.dil = this.ayarlar.dil;
    this.konusma.acik = this.ayarlar.seslendirme !== 'kapali';
    this.konusma.seviye = this.ayarlar.ses;
  }

  _ayarKaydet() {
    depo.yaz(AYAR, JSON.stringify(this.ayarlar));
  }

  _boyutla() {
    const k = KALITE[this.ayarlar.kalite];
    this.son.yukseklik = k.satir;
    this.renderer.setSize(innerWidth, innerHeight);
    this.son.boyutla(innerWidth, innerHeight, Math.min(devicePixelRatio, 2));
    this.kamera.aspect = innerWidth / innerHeight;
    this.kamera.updateProjectionMatrix();
    if (this.oyuncu) {
      this.oyuncu.fener.castShadow = k.golge > 0;
      if (k.golge) this.oyuncu.fener.shadow.mapSize.set(k.golge, k.golge);
      this.oyuncu.fener.shadow.map?.dispose();
      this.oyuncu.fener.shadow.map = null;
    }
  }

  // ---------------------------------------------------------------- yükleme
  async yukle() {
    this.arayuz.ilerleme(0.05);
    const yanit = await fetch(this.semtAyar.veri);
    const toplam = +yanit.headers.get('content-length') || 1400000;
    const okuyucu = yanit.body.getReader();
    const parcalar = [];
    let alinan = 0;
    for (;;) {
      const { done, value } = await okuyucu.read();
      if (done) break;
      parcalar.push(value);
      alinan += value.length;
      this.arayuz.ilerleme(0.05 + Math.min(0.55, (alinan / toplam) * 0.55));
    }
    const metin = new TextDecoder().decode(await new Blob(parcalar).arrayBuffer());
    this.semt = semtiHazirla(JSON.parse(metin));
    this.arayuz.ilerleme(0.65);
    await bekle(30);
    this.sehir = new Sehir(this.semt, { kalite: this.ayarlar.kalite === 'dusuk' ? 'dusuk' : 'yuksek' });
    this.arayuz.ilerleme(0.9);
    await bekle(30);
    this._sahneKur();
    this._dunyaKur();
    this._boyutla();
    this.arayuz.ilerleme(1);
    this.durum = 'menu';
    this._menuKamera();
    this._menuGoster();
    this.saat.start();
    this.renderer.setAnimationLoop(() => this._dongu());
  }

  _sahneKur() {
    const s = (this.dis = new THREE.Scene());
    this.sisRengi = new THREE.Color(0x0a0d11);
    s.background = this.sisRengi.clone();
    s.fog = new THREE.FogExp2(this.sisRengi.clone(), 0.02);
    s.add(this.sehir.grup);
    this.gokIsigi = new THREE.HemisphereLight(0x34435f, 0x0d0b09, 0.55);
    s.add(this.gokIsigi);
    this.ay = new THREE.DirectionalLight(0x8ea3c7, 0.35);
    this.ay.position.set(-300, 400, -200);
    s.add(this.ay);
    this.lambaIsiklari = [];
    for (let i = 0; i < 7; i++) {
      const l = new THREE.PointLight(0xffa860, 0, 20, 1.7);
      s.add(l);
      this.lambaIsiklari.push(l);
    }
    this.sisParcaciklari = new SisParcaciklari(70);
    s.add(this.sisParcaciklari.mesh);
    s.add(this.kamera);
    this.ev = new Ev();
    this.dukkan = new Dukkan();
  }

  _dunyaKur() {
    const sehir = this.sehir;
    this.dunyaDis = {
      coz: (x, z, r) => sehir.engeller.coz(x, z, r),
      yukseklik: (x, z) => sehir.yukseklik(x, z),
      gecilmez: (x, z) => !sehir.yurunur(x, z),
      gorusVar: (ax, az, bx, bz) => sehir.engeller.gorusVar(ax, az, bx, bz),
    };
    this.oyuncu = new Oyuncu(this.kamera, this.dunyaDis);
    this.oyuncu.adimSesi = (siddet, kosu) => this.ses.adim(siddet, kosu, this.icerde);
    this.ag = new YolAgi(this.semt.yollar, (x, z) => sehir.yurunur(x, z));
    this.saklanma = new Saklanma(this.semt.binalar, this.ag, (x, z) => sehir.yukseklik(x, z));
    this.varlik = new Karakoncolos({ ag: this.ag, dunya: this.dunyaDis, saklanma: this.saklanma, olay: (o, v) => this._varlikOlayi(o, v), rnd: rastgele(1974) });
    this.dis.add(this.varlik.model);
    this.sanrilar = new Sanrilar(this);

    const bul = (adlar) => isaretBul(this.semt, Array.isArray(adlar) ? adlar : [adlar]);
    this.bul = bul;
    this._dukkanCephesi();
    // Teslimat ve olay noktaları: gerçek simge yapıların yanındaki konut kapıları.
    const p = bul(['Aya Yorgi Patrikhane', 'Patrikhane']);
    this.yorgoKapisi = this._kapiNoktasi(p.x, p.z, 'yorgo');
    this.fenerIskele = this._iskeleNoktasi(bul('Fener İskelesi'));
    this.iskele = this._iskeleNoktasi(bul(this.semtAyar.bitis));
    const st = bul(['Sveti Stefan']);
    this.demirKilise = this._duvarNoktasi(st.x, st.z);
    this.sayfalar = this.semtAyar.sayfalar.map((s, i) => {
      const yer = bul(s.yer);
      const konum = this._duvarNoktasi(yer.x, yer.z);
      const sayfa = new Sayfa(s.kimlik, konum, i);
      this.dis.add(sayfa.grup);
      sayfa.sifirla(true);
      return Object.assign(sayfa, { ad: yer.ad });
    });
  }

  /** İskeledeki karar noktası: iskele alanının ortası. */
  _iskeleNoktasi(isaret) {
    let iyi = null, iyiD = Infinity;
    for (const p of this.sehir.iskeleAlanlari) {
      for (let i = 0; i < p.length; i += 2) {
        const d = Math.hypot(p[i] - isaret.x, p[i + 1] - isaret.z);
        if (d < iyiD) { iyiD = d; iyi = p; }
      }
    }
    if (iyi && iyiD < 80) {
      let cx = 0, cz = 0;
      for (let i = 0; i < iyi.length; i += 2) { cx += iyi[i]; cz += iyi[i + 1]; }
      return { x: cx / (iyi.length / 2), z: cz / (iyi.length / 2) };
    }
    const n = this.ag.enYakin(isaret.x, isaret.z);
    return { x: this.ag.x[n], z: this.ag.z[n] };
  }

  /** Bir yapının sokağa bakan duvarında, yere yakın bir nokta ve dışa bakan yön. */
  _duvarNoktasi(x, z) {
    const n = this.ag.enYakin(x, z, 120);
    const nx = this.ag.x[n], nz = this.ag.z[n];
    const bina = this.sehir.engeller.icerde(x, z);
    if (!bina) return { x: nx, z: nz, y: this.sehir.yukseklik(nx, nz), yon: 0, duvarda: false, ox: 0, oz: 1 };
    const p = bina.p;
    let iyi = null;
    for (let i = 0; i < p.length; i += 2) {
      const j = (i + 2) % p.length;
      const q = parcayaEnYakin(nx, nz, p[i], p[i + 1], p[j], p[j + 1]);
      if (!iyi || q.d2 < iyi.d2) iyi = { ...q, ex: p[j] - p[i], ez: p[j + 1] - p[i + 1] };
    }
    const L = Math.hypot(iyi.ex, iyi.ez) || 1;
    const ox = iyi.ez / L, oz = -iyi.ex / L;
    const px = iyi.x + ox * 0.06, pz = iyi.z + oz * 0.06;
    return { x: px, z: pz, y: this.sehir.yukseklik(px + ox, pz + oz), yon: Math.atan2(ox, oz), duvarda: true, ox, oz };
  }

  /**
   * Bir noktaya yakın, sokağa bakan bir konut kapısı: duvarda bir kapı, üstünde loş bir lamba.
   * Kapının önünde durulan nokta (dx, dz) ve kapı eşiği (kx, kz) döner.
   */
  _kapiNoktasi(x, z, ad) {
    const n = this.ag.enYakin(x, z, 120);
    const nx = this.ag.x[n], nz = this.ag.z[n];
    let iyi = null;
    for (const b of this.semt.binalar) {
      if (b.tur !== 'konut') continue;
      const p = b.p;
      for (let i = 0; i < p.length; i += 2) {
        const j = (i + 2) % p.length;
        const L = Math.hypot(p[j] - p[i], p[j + 1] - p[i + 1]);
        if (L < 3) continue;
        const q = parcayaEnYakin(nx, nz, p[i], p[i + 1], p[j], p[j + 1]);
        if (!iyi || q.d2 < iyi.q.d2) iyi = { q, ex: (p[j] - p[i]) / L, ez: (p[j + 1] - p[i + 1]) / L };
      }
    }
    let ox = iyi.ez, oz = -iyi.ex;
    if ((nx - iyi.q.x) * ox + (nz - iyi.q.z) * oz < 0) { ox = -ox; oz = -oz; }
    const kx = iyi.q.x, kz = iyi.q.z;
    const y = this.sehir.yukseklik(kx + ox, kz + oz);
    const g = new THREE.Group();
    g.position.set(kx + ox * 0.03, y, kz + oz * 0.03);
    g.rotation.y = Math.atan2(ox, oz);
    const kapi = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.15), new THREE.MeshStandardMaterial({ color: 0x2c1d14, roughness: 0.8 }));
    kapi.position.y = 1.075;
    g.add(kapi);
    // Kapı açılınca görünen, içeriden vuran sıcak ışık
    const ic = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 2.1), new THREE.MeshBasicMaterial({ color: 0x6a4224 }));
    ic.position.set(0, 1.05, 0.005);
    ic.visible = false;
    g.add(ic);
    const isik = new THREE.PointLight(0xffb070, 0, 6, 1.6);
    isik.position.set(0, 2.2, 0.6);
    g.add(isik);
    const ampul = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0xffc27a, emissiveIntensity: 0 }));
    ampul.position.set(0, 2.45, 0.25);
    g.add(ampul);
    this.dis.add(g);
    return {
      ad, kx, kz, ox, oz, y, grup: g, kapi, ic, isik, ampul,
      dx: kx + ox * 1.3, dz: kz + oz * 1.3,
      lamba(acik) { isik.intensity = acik ? 2.4 : 0; ampul.material.emissiveIntensity = acik ? 3 : 0; },
      ac(acik, renk = 0x6a4224) { ic.visible = acik; kapi.visible = !acik; ic.material.color.setHex(renk); },
    };
  }

  /** Saadet Bakkaliyesi'nin sokaktan görünüşü: Kiremit Caddesi'nde kepenk, tabela, vitrin ışığı. */
  _dukkanCephesi() {
    const cadde = this.semt.yollar.find((y) => y.ad && /Kiremit/i.test(y.ad)) || this.semt.yollar[0];
    const i = Math.floor(cadde.p.length / 4) * 2;
    const x = cadde.p[i], z = cadde.p[i + 1];
    let iyi = null;
    for (const b of this.semt.binalar) {
      if (b.tur !== 'konut') continue;
      const p = b.p;
      for (let k = 0; k < p.length; k += 2) {
        const j = (k + 2) % p.length;
        const L = Math.hypot(p[j] - p[k], p[j + 1] - p[k + 1]);
        if (L < 3.4) continue;
        const q = parcayaEnYakin(x, z, p[k], p[k + 1], p[j], p[j + 1]);
        if (!iyi || q.d2 < iyi.q.d2) iyi = { q, b, ex: p[j] - p[k], ez: p[j + 1] - p[k + 1] };
      }
    }
    const L = Math.hypot(iyi.ex, iyi.ez);
    let ox = iyi.ez / L, oz = -iyi.ex / L;
    if ((x - iyi.q.x) * ox + (z - iyi.q.z) * oz < 0) { ox = -ox; oz = -oz; }
    const k = { x: iyi.q.x + ox * 1.1, z: iyi.q.z + oz * 1.1, ox, oz, kx: iyi.q.x, kz: iyi.q.z };
    this.dukkanKapisi = k;
    const y = this.sehir.yukseklik(k.x, k.z);
    const g = new THREE.Group();
    g.position.set(k.kx + ox * 0.04, y, k.kz + oz * 0.04);
    g.rotation.y = Math.atan2(ox, oz);
    this.dis.add(g);
    this.cepheKepenkMat = new THREE.MeshStandardMaterial({ map: kepenkDokusu(false), roughness: 0.6, metalness: 0.4 });
    this.cepheKepenkIzli = new THREE.MeshStandardMaterial({ map: kepenkDokusu(true), roughness: 0.6, metalness: 0.4 });
    const kepenk = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.5), this.cepheKepenkMat);
    kepenk.position.y = 1.25;
    g.add(kepenk);
    const vitrin = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.3), new THREE.MeshBasicMaterial({ color: 0xc89058 }));
    vitrin.position.set(0, 1.15, -0.01);
    g.add(vitrin);
    const sarili = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 2.9, 12), new THREE.MeshStandardMaterial({ color: 0x4a4640, metalness: 0.5, roughness: 0.6 }));
    sarili.rotation.z = Math.PI / 2;
    sarili.position.set(0, 2.62, 0.12);
    g.add(sarili);
    // Tabela
    const c = document.createElement('canvas');
    c.width = 512; c.height = 96;
    const t = c.getContext('2d');
    t.fillStyle = '#1d3a2c'; t.fillRect(0, 0, 512, 96);
    t.strokeStyle = '#c9b27a'; t.lineWidth = 4; t.strokeRect(6, 6, 500, 84);
    t.fillStyle = '#e6d6a8'; t.font = 'bold 42px serif'; t.textAlign = 'center'; t.textBaseline = 'middle';
    t.fillText('SAADET BAKKALİYESİ', 256, 50);
    const tabelaDoku = new THREE.CanvasTexture(c);
    tabelaDoku.colorSpace = THREE.SRGBColorSpace;
    const tabela = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 0.55), new THREE.MeshStandardMaterial({ map: tabelaDoku, roughness: 0.7, emissive: 0xffffff, emissiveMap: tabelaDoku, emissiveIntensity: 0.15 }));
    tabela.position.set(0, 3.05, 0.06);
    g.add(tabela);
    const isik = new THREE.PointLight(0xffb070, 0, 9, 1.5);
    isik.position.set(0, 1.8, 1.4);
    g.add(isik);
    const kapiLambasi = new THREE.PointLight(0xffc080, 1.8, 6, 1.8);
    kapiLambasi.position.set(0, 3.5, 0.5);
    g.add(kapiLambasi);
    // Nal ve tuz (asılınca/dökülünce görünür)
    const nal = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.014, 6, 12, Math.PI * 1.4), new THREE.MeshStandardMaterial({ color: 0x3a3028, metalness: 0.7, roughness: 0.5 }));
    nal.rotation.z = -Math.PI * 0.2 + Math.PI;
    nal.position.set(0, 2.75, 0.2);
    nal.visible = false;
    g.add(nal);
    const tuz = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.06), new THREE.MeshBasicMaterial({ color: 0xdedad0 }));
    tuz.rotation.x = -Math.PI / 2;
    tuz.position.set(0, 0.012, 0.25);
    tuz.visible = false;
    g.add(tuz);
    this.cephe = { grup: g, kepenk, vitrin, sarili, isik, nal, tuz, kapiLambasi };
    this.evBinasi = iyi.b;
  }

  /** Dükkânın içi ve dışı aynı durumu göstersin: kepenk, ışık, nal, tuz, tırmık izi. */
  dukkanDurumu({ acik, izli, nal, tuz } = {}) {
    const c = this.cephe, d = this.dukkan;
    if (izli != null) {
      this._izli = izli;
      c.kepenk.material = izli ? this.cepheKepenkIzli : this.cepheKepenkMat;
    }
    if (acik != null) {
      d.kepenkDurumu(acik, this._izli);
      c.kepenk.visible = !acik;
      c.vitrin.visible = acik;
      c.sarili.visible = acik;
      c.isik.intensity = acik ? 5 : 0;
    } else if (izli != null) d.kepenkDurumu(d.kepenkAcik, izli);
    if (nal != null) { c.nal.visible = nal; d.nalGoster(nal); }
    if (tuz != null) { c.tuz.visible = tuz; d.tuzGoster(tuz); }
  }

  // ---------------------------------------------------------------- menü
  _menuKamera() {
    // Menü arkasında: Kiremit Caddesi boyunca sisli bir bakış; caddenin ilerisinde o duruyor.
    const cadde = this.semt.yollar.find((y) => y.ad && /Kiremit/i.test(y.ad) && y.p.length >= 6) || this.semt.yollar[0];
    const p = cadde.p;
    const i = Math.floor(p.length / 4) * 2;
    const ax = p[i], az = p[i + 1];
    let kalan = 16, bx = ax, bz = az;
    for (let k = i; k + 3 < p.length && kalan > 0; k += 2) {
      const L = Math.hypot(p[k + 2] - p[k], p[k + 3] - p[k + 1]);
      const t = Math.min(1, kalan / L);
      bx = p[k] + (p[k + 2] - p[k]) * t; bz = p[k + 1] + (p[k + 3] - p[k + 1]) * t;
      kalan -= L;
    }
    this.menuNokta = { x: ax, z: az };
    this.menuVarlik = karakoncolosModeli();
    duruşUygula(this.menuVarlik, DURUS.dik, 1);
    this.dis.add(this.menuVarlik);
    this.menuVarlik.position.set(bx, this.sehir.yukseklik(bx, bz), bz);
    this.menuVarlik.rotation.y = Math.atan2(-(ax - bx), -(az - bz));
  }

  _menuGoster() {
    this._senaryoyuKes();
    this.durum = 'menu';
    this._mekan('dis');
    this.dis.fog.density = 0.03;
    this.arayuz.oyunIci(false);
    this.arayuz.altyazi([], { kes: true });
    this.girdi.gorunur(false);
    this.girdi.etkin = false;
    this.girdi.birak();
    this.menuVarlik.visible = true;
    this.varlik.uyut();
    this.sanrilar.sifirla();
    this.son.delilik = 0;
    this.son.parazit = 0; this.son.kirmizi = 0;
    const kayit = this._kayitOku();
    this.arayuz.menu({ kayitVar: !!kayit && kayit.gece >= 1, dokunmatik: this.girdi.dokunmatik }, {
      basla: () => this.basla(null),
      devam: () => this.basla(this._kayitOku()),
      ayarDegisti: (a) => this._ayarDegisti(a),
    });
  }

  _ayarDegisti(a) {
    this._ayarKaydet();
    this.girdi.hassasiyet = this.ayarlar.hassasiyet;
    this.ses.seviye(this.ayarlar.ses);
    this._konusmaAyari();
    if (a === 'kalite') this._boyutla();
  }

  _kayitOku() {
    try { return JSON.parse(depo.al(KAYIT)); } catch { return null; }
  }

  /** Kayıt noktası: gece, o gecenin adımı, seçimler, akıl. */
  kaydet(adim = 0, ek = {}) {
    this.kayitAdimi = adim;
    depo.yaz(KAYIT, JSON.stringify({
      gece: this.gece, adim, secimler: this.secimler, akil: Math.max(0.4, this.akil.deger),
      sure: this.oyunSuresi, yakalanma: this.yakalanma,
      sayfalar: this.sayfalar.filter((s) => s.alindi).map((s) => s.kimlik), ...ek,
    }));
  }

  // ---------------------------------------------------------------- oyun akışı
  async basla(kayit) {
    this.arayuz.goster('menu', false);
    this.ses.baslat();
    this.ses.seviye(this.ayarlar.ses);
    this.girdi.hassasiyet = this.ayarlar.hassasiyet;
    this.girdi.etkin = true;
    this.girdi.kilitle();
    this.girdi.gorunur(true);
    this.menuVarlik.visible = false;
    this.arayuz.oyunIci(true);
    this.oyunSuresi = kayit?.sure || 0;
    this.yakalanma = kayit?.yakalanma || 0;
    this.secimler = { ...(kayit?.secimler || {}) };
    this.gece = kayit?.gece || 1;
    this.akil.sifirla(kayit?.akil ?? 1, 1);
    this.sanrilar.sifirla();
    for (const s of this.sayfalar) s.sifirla(true);
    this.sorulanlar = new Set();
    this.oyuncu.fenerAc(false);
    this.oyuncu.pil = 1;
    this.oyuncu.hareketEdebilir = true;
    this.oyuncu.dondurmaBakisi = null;
    this.durum = 'oyun';
    await this.arayuz.kararma(1, 0.01);
    this._geceBaslat(this.gece, kayit?.gece === this.gece ? kayit : null);
  }

  /** Bir geceyi baştan (ya da kayıttaki adımından) başlatır. */
  _geceBaslat(n, kayit) {
    this._senaryoyuKes();
    const token = (this.token = { iptal: false });
    this.gece = n;
    this.geceSaati = HAVA[n].saat;
    this.geceSuresi = 0;
    this._havaKur(n);
    this.elde = [];
    this.siparis = null;
    this.serbestRaf = false;
    this.taban = 0;
    this.arayuz.siparisPaneli(null);
    this.dukkan.doldur();
    this.dukkanDurumu({ acik: false, izli: n >= 2, nal: !!this.secimler.nal && n >= 2, tuz: !!this.secimler.tuz && n >= 2 });
    this.dukkan.isiklariAc(true, false);
    this.dukkan.bozuk = n >= 3;
    this.durum = 'oyun';
    GECELER[n](this, kayit).catch((h) => {
      if (h instanceof Iptal || token.iptal) return;
      console.error(h);
    });
  }

  _havaKur(n) {
    const h = HAVA[n];
    this.hedefSis = h.sis;
    this.dis.fog.density = h.sis;
    this.sehir.m.cephe.userData.uniforms.uIsikOrani.value = h.cephe;
    const r = rastgele(13 + n);
    this.sehir.lambalar.forEach((l) => { l.sondurulen = r() < h.sonuk; });
    this.sisRengi.set(0x0a0d11);
  }

  _senaryoyuKes() {
    this.token.iptal = true;
    this.eylemler = {};
    this.disNoktalar = [];
    this.gozcular = [];
    for (const k of Object.values(this.insanlar)) k.kaldir();
    this.takipci = null;
    this.telefonSustur();
    this.radyoKapat();
    this.varlik.uyut();
    this.kamera.fov = 72;
    this.kamera.updateProjectionMatrix();
  }

  // ---------------------------------------------------------------- senaryo yapı taşları
  _kontrol(token) {
    if (token.iptal) throw new Iptal();
  }

  async bekle(ms) {
    const tk = this.token;
    await bekle(ms);
    this._kontrol(tk);
  }

  /** Konuşma ve iç ses satırlarını gösterir (ve seslendirir). */
  async konus(satirlar, secenek = {}) {
    const tk = this.token;
    await this.arayuz.altyazi(satirlar, secenek);
    this._kontrol(tk);
  }

  /**
   * Satırları ve seçimleri sırayla oynatır. Seçim nesnesinde kayit varsa seçilen sıra
   * secimler[kayit]'e yazılır (zaman aşımı -1).
   */
  async diyalog(liste, secenek = {}) {
    for (const adim of liste) {
      if (Array.isArray(adim)) { await this.konus([adim], secenek); continue; }
      await this.secimli(adim, secenek);
    }
  }

  /** Tek bir seçim nesnesini oynatır; seçilen sırayı döner (-1: zaman aşımı). */
  async secimli(adim, secenek = {}) {
    const i = await this.secim(adim.sec.map(([metin]) => metin), { sure: adim.sure || 0 });
    if (adim.kayit) this.secimler[adim.kayit] = i;
    if (i < 0) { if (adim.zamanAsimi) await this.konus(adim.zamanAsimi, secenek); return i; }
    if (adim.sec[i][1].length) await this.konus(adim.sec[i][1], secenek);
    return i;
  }

  async secim(secenekler, s = {}) {
    const tk = this.token;
    this.girdi.birak();
    const i = await this.arayuz.secim(secenekler, s);
    this._kontrol(tk);
    if (this.durum === 'oyun') this.girdi.kilitle();
    return i;
  }

  /** Defter ya da günlük sayfası okunur; okurken oyun durur. */
  async sayfaOku(sayfa, kacinci = 0) {
    const tk = this.token;
    this.ses.kagit();
    this.durum = 'sayfa';
    this.girdi.birak();
    await this.arayuz.sayfa(sayfa, kacinci);
    this._kontrol(tk);
    this.durum = 'oyun';
    this.girdi.kilitle();
    this.saat.getDelta();
  }

  hedef(metin) {
    this.arayuz.hedef(metin);
    this.hedefMetni = metin;
  }

  /** Mekân değiştirir: 'dis' (sokak), 'dukkan' ya da 'ev'. */
  _mekan(ad, nokta) {
    this.mekan = ad;
    this.icerde = ad !== 'dis';
    const sahne = ad === 'dis' ? this.dis : ad === 'dukkan' ? this.dukkan.sahne : this.ev.sahne;
    this.aktifSahne = sahne;
    sahne.add(this.kamera);
    this.oyuncu.dunya = ad === 'dis' ? this.dunyaDis : ad === 'dukkan' ? this.dukkan.dunya() : this.ev.dunya();
    if (nokta) this.oyuncu.konumla(nokta.x, nokta.z, nokta.yaw ?? this.oyuncu.yaw);
    if (ad !== 'dis') { this.haritaAcik = false; this.arayuz.harita(false); }
  }

  /** Kararıp başka bir mekâna geçer. */
  async gec(ad, nokta, { ses = 'kapi' } = {}) {
    const tk = this.token;
    this.oyuncu.hareketEdebilir = false;
    if (ses === 'kapi') this.ses.kapi(true);
    await this.arayuz.kararma(1, 0.6);
    this._kontrol(tk);
    this._mekan(ad, nokta);
    this.oyuncu.hareketEdebilir = true;
    await this.arayuz.kararma(0, 0.8);
    this._kontrol(tk);
  }

  /** Dükkânda oyuncunun tezgâh arkasındaki yeri. */
  get dukkanArkasi() {
    const [x, z] = this.dukkan.oyuncuBaslangic;
    return { x, z, yaw: Math.PI };
  }

  get dukkanOnu() {
    const k = this.dukkanKapisi;
    return { x: k.x + k.ox * 0.4, z: k.z + k.oz * 0.4, yaw: Math.atan2(-k.ox, -k.oz) };
  }

  /** Bir mahalle sakini (bir kez kurulur). */
  kisi(ad) {
    if (!this.insanlar[ad]) this.insanlar[ad] = new Insan(ad);
    return this.insanlar[ad];
  }

  /**
   * Bir nesneyle etkileşimi bekler. nesne: dükkân/ev nesnesinin adı.
   * @returns {Promise<void>}
   */
  eylem(nesne, istem, kosul = null) {
    const tk = this.token;
    return new Promise((coz, red) => {
      this.eylemler[nesne] = {
        istem, kosul,
        eylem: () => { delete this.eylemler[nesne]; if (tk.iptal) red(new Iptal()); else coz(); },
      };
    });
  }

  /** Sokakta bir noktada etkileşimi bekler. */
  disNokta({ x, y, z, menzil = 2.2, istem }) {
    const tk = this.token;
    return new Promise((coz, red) => {
      const n = { konum: new THREE.Vector3(x, y ?? this.sehir.yukseklik(x, z) + 1.2, z), menzil, istem, eylem: null };
      n.eylem = () => { this.disNoktalar = this.disNoktalar.filter((a) => a !== n); if (tk.iptal) red(new Iptal()); else coz(); };
      this.disNoktalar.push(n);
    });
  }

  /** Her karede sınanan bir koşulu bekler (oyuncu bir yere yaklaştı, bir şeye baktı...). */
  bekleKosul(kosul) {
    const tk = this.token;
    return new Promise((coz, red) => {
      this.gozcular.push({ kosul, coz: () => (tk.iptal ? red(new Iptal()) : coz()) });
    });
  }

  yakininda(x, z, r) {
    return this.bekleKosul(() => this.mekan === 'dis' && Math.hypot(this.oyuncu.x - x, this.oyuncu.z - z) < r);
  }

  /** Oyuncu bir noktaya (yaklaşık) bakıyor mu? */
  bakiyorMu(x, y, z, aci = 0.94) {
    const goz = this.kamera.getWorldPosition(new THREE.Vector3());
    const kam = this.kamera.getWorldDirection(new THREE.Vector3());
    const v = new THREE.Vector3(x, y, z).sub(goz).normalize();
    return v.dot(kam) > aci;
  }

  // ---------------------------------------------------------------- tezgâh
  /**
   * Bir müşterinin siparişini tezgâhta bekler. Yanlış verilirse yanlis satırları söylenir.
   * @param {string} kim görünen ad
   * @param {string[]} istenen ürün adları
   * @param {Array} yanlis
   */
  async siparisBekle(kim, istenen, yanlis = []) {
    const tk = this.token;
    this.siparis = { kim, istenen: [...istenen] };
    this._panel();
    this.hedef(this.m.hedef.siparis(kim));
    for (;;) {
      await this.eylem('tezgah', this.m.istem.tezgah, () => this.elde.length > 0);
      this._kontrol(tk);
      const a = [...this.elde].sort().join(','), b = [...istenen].sort().join(',');
      if (a === b) break;
      this.elde = [];
      this._panel();
      if (yanlis.length) await this.konus(yanlis);
    }
    this.ses.poset();
    setTimeout(() => this.ses.kasa(), 350);
    this.elde = [];
    this.siparis = null;
    this._panel();
  }

  _panel() {
    this.arayuz.siparisPaneli(this.siparis || this.elde.length ? { kim: this.siparis?.kim, istenen: this.siparis?.istenen || [], elde: this.elde } : null);
  }

  /** Raftan ürün alma: eller doluysa (4) almaz. */
  _urunAl(urun) {
    if (this.elde.length >= 4) return;
    this.elde.push(urun);
    this.dukkan.urunAlindi(urun);
    this.ses.poset();
    this._panel();
  }

  /**
   * Bir müşteri kapıdan girer, tezgâha gelir, ister, alır, konuşur ve gider.
   * @param {string} ad kadrodaki adı
   * @param {{gelis:Array, siparis?:string[], yanlis?:Array, sonra?:Array}} metin
   */
  async musteri(ad, metin, { oturur = false, gitmez = false } = {}) {
    const d = this.dukkan;
    const k = this.kisi(ad);
    const [ix, iz] = d.kapiIci, [mx, mz] = d.musteriYeri, [dx, dz] = d.kapiDisi;
    k.yerlestir(d.sahne, dx, dz, Math.PI);
    this.ses.cingirak();
    d.cingir();
    this.kapiyiOynat();
    this.hedef(this.m.hedef.musteri);
    await k.yuru([[ix, iz], [mx, mz]], { sonYon: Math.PI });
    this._kontrol(this.token);
    if (metin.gelis) await this.diyalog(metin.gelis);
    if (metin.siparis?.length) {
      await this.siparisBekle(this.m.kisi[ad], metin.siparis, metin.yanlis);
      k.el = 'uzat';
      await this.bekle(500);
      k.el = null;
    }
    if (oturur) {
      const [sx, sz] = d.sobaYani;
      await k.yuru([[sx, sz]], { sonYon: Math.PI * 0.75 });
      this._kontrol(this.token);
      k.oturuyor = true;
    }
    if (metin.sonra) await this.diyalog(metin.sonra);
    if (!gitmez) await this.musteriGitsin(k);
    return k;
  }

  async musteriGitsin(k) {
    const d = this.dukkan;
    k.oturuyor = false;
    await k.yuru([d.kapiIci, d.kapiDisi]);
    this._kontrol(this.token);
    this.ses.cingirak();
    d.cingir();
    this.kapiyiOynat();
    k.kaldir();
    this.hedef(this.m.hedef.bekle);
  }

  kapiyiOynat() {
    let t = 0;
    const d = this.dukkan;
    const adim = () => {
      t += 0.05;
      d.kapiAcik(Math.sin(Math.min(1, t) * Math.PI) * 1.2);
      if (t < 1) setTimeout(adim, 50);
    };
    adim();
  }

  // ---------------------------------------------------------------- telefon ve radyo
  async telefonCal() {
    this.telefonSustur();
    this.zil = this.ses.telefonZili();
    this.hedef(this.m.hedef.telefon);
    try {
      await this.eylem('telefon', this.m.istem.telefon);
    } finally {
      this.telefonSustur();
    }
  }

  telefonSustur() {
    this.zil?.dur();
    this.zil = null;
  }

  radyoAc() {
    this.radyoKapat();
    const r = this.dukkan.radyoNoktasi;
    this.radyoSesi = this.ses.radyo(r.x, r.y, r.z);
  }

  radyoKapat() {
    this.radyoSesi?.dur();
    this.radyoSesi = null;
  }

  // ---------------------------------------------------------------- etkileşim
  _etkilesimAdayi() {
    const o = this.oyuncu;
    const kam = this.kamera.getWorldDirection(new THREE.Vector3());
    const goz = this.kamera.getWorldPosition(new THREE.Vector3());
    const adaylar = [];
    if (this.mekan === 'dukkan') {
      for (const n of this.dukkan.nesneler) {
        if (n.ad === 'urun') {
          if (this.siparis || this.serbestRaf) adaylar.push({ konum: n.konum, menzil: n.menzil, istem: this.m.istem.urun(this.m.urun[n.urun]), eylem: () => this._urunAl(n.urun) });
          continue;
        }
        const e = this.eylemler[n.ad];
        if (e && (!e.kosul || e.kosul())) adaylar.push({ konum: n.konum, menzil: n.menzil, istem: typeof e.istem === 'function' ? e.istem() : e.istem, eylem: e.eylem });
      }
    } else if (this.mekan === 'ev') {
      for (const n of this.ev.nesneler) {
        const e = this.eylemler[n.ad];
        if (e && (!e.kosul || e.kosul())) adaylar.push({ konum: n.konum, menzil: n.menzil, istem: typeof e.istem === 'function' ? e.istem() : e.istem, eylem: e.eylem });
      }
    } else {
      for (const n of this.disNoktalar) adaylar.push(n);
    }
    let iyi = null, iyiPuan = -1;
    for (const a of adaylar) {
      const d = a.konum.distanceTo(goz);
      const yatay = Math.hypot(a.konum.x - o.x, a.konum.z - o.z);
      if (yatay > a.menzil) continue;
      const yon = a.konum.clone().sub(goz).normalize();
      const puan = yon.dot(kam);
      if (puan > 0.55 - Math.max(0, 1.2 - d) * 0.5 && puan > iyiPuan) { iyi = a; iyiPuan = puan; }
    }
    return iyi;
  }

  // ---------------------------------------------------------------- Karakoncolos'un olayları
  _varlikOlayi(olay, v) {
    const k = this.varlik;
    switch (olay) {
      case 'adim': this.ses.toynak(v.x, v.y + 0.1, v.z, v.kosu); break;
      case 'ciglik': this.ses.ciglik(v.x, v.y + 1.8, v.z); this.korkuDarbesi = 1; this.akil.darbe(0.06); this.son.parazit = Math.max(this.son.parazit, 0.6); setTimeout(() => { this.son.parazit = 0; }, 700); break;
      case 'goruldu':
        this.ses.takirti(v.x, v.y + 1.8, v.z);
        this.korkuDarbesi = Math.max(this.korkuDarbesi || 0, 0.75);
        this.son.parazit = 0.45;
        setTimeout(() => { this.son.parazit = 0; }, 350);
        this.akil.darbe(this.gece >= 3 ? 0.07 : 0.04);
        break;
      case 'fisilti': { const f = this.ses.fisilti(v.x, v.y + 1.8, v.z); setTimeout(() => f.dur(), 2600); break; }
      case 'duydu': this.ses.hirilti(k.x, k.y + 1.6, k.z, 1.8); break;
      case 'dustu': this.ses.carpma(v.x, this.sehir.yukseklik(v.x, v.z), v.z, 0.5); break;
      case 'yakaladi': this._yakalandi(); break;
    }
  }

  /**
   * Yakalandın: önünde dikilir ve bir soru sorar. Cevabında "kara" geçerse bırakır.
   */
  async _yakalandi() {
    if (this.durum !== 'oyun') return;
    this.durum = 'kesit';
    this.yakalanma++;
    const o = this.oyuncu, b = this.varlik;
    const f = o.ileri();
    b.x = o.x + f.x * 1.25; b.z = o.z + f.z * 1.25;
    b.y = this.sehir.yukseklik(b.x, b.z);
    b.yon = Math.atan2(-(o.x - b.x), -(o.z - b.z));
    b.model.visible = true;
    for (let i = 0; i < 30; i++) b._canlandir(1 / 30, 0, o);
    const kafa = new THREE.Vector3();
    b.model.userData.kafa.getWorldPosition(kafa);
    o.dondurmaBakisi = { x: kafa.x, z: kafa.z, y: kafa.y + 0.05, hiz: 25 };
    o.hareketEdebilir = false;
    o.fenerAc(true);
    const eskiGuc = o.fenerGucu;
    o.fenerGucu = 0.18;
    b.model.userData.yuzIsigi.intensity = 0.6;
    this.ses.korkutma();
    this.ses.hirilti(b.x, kafa.y, b.z, 1.4);
    this.son.kirmizi = 0.18;
    this.son.parazit = 0.8;
    this.akil.darbe(0.12);
    this.kamera.fov = 46;
    this.kamera.updateProjectionMatrix();
    await bekle(900);
    this.son.parazit = 0.06;
    this.son.kirmizi = 0.07;

    const sorular = this.m.bilmece.sorular.map((q, i) => ({ ...q, i })).filter((q) => !this.sorulanlar.has(q.i));
    let kurtuldu = false;
    if (sorular.length && this.akil.deger > 0.08) {
      const q = sorular[0];
      this.sorulanlar.add(q.i);
      this.girdi.birak();
      await this.arayuz.altyazi([...this.m.bilmece.giris, ['o', q.soru]], { kes: true });
      const secenekler = [q.dogru, ...q.yanlis].map((metin, k) => ({ metin, dogru: k === 0, r: Math.random() })).sort((x, y) => x.r - y.r);
      const i = await this.arayuz.secim(secenekler.map((s) => s.metin), { sure: 9, baslik: q.soru });
      if (i >= 0) await this.arayuz.altyazi([['sen', secenekler[i].metin]]);
      kurtuldu = i >= 0 && secenekler[i].dogru;
    } else if (!sorular.length) {
      await this.arayuz.altyazi(this.m.bilmece.bittiyse, { kes: true });
    }

    o.fenerGucu = eskiGuc;
    b.model.userData.yuzIsigi.intensity = 3.2;
    this.kamera.fov = 72;
    this.kamera.updateProjectionMatrix();
    if (kurtuldu) {
      this.son.kirmizi = 0;
      this.son.parazit = 0;
      o.dondurmaBakisi = null;
      o.hareketEdebilir = true;
      b.birak(o, 24);
      this.arayuz.altyazi(this.m.bilmece.dogruysa);
      this.durum = 'oyun';
      this.girdi.kilitle();
      this.saat.getDelta();
      return;
    }
    this.olum('yakalandi');
  }

  /** Ölüm: çığlık, kararma, ölüm ekranı; "yeniden" son kayıt noktasından başlatır. */
  async olum(tur = 'yakalandi', { ciglik = true } = {}) {
    this.durum = 'kesit';
    this._senaryoyuKes();
    const o = this.oyuncu;
    if (ciglik) {
      this.ses.ciglik(o.x, o.y + 1.8, o.z, 1.2);
      this.son.parazit = 1;
      await bekle(700);
    }
    await this.arayuz.kararma(1, 0.15);
    this.son.kirmizi = 0;
    this.son.parazit = 0;
    o.dondurmaBakisi = null;
    o.hareketEdebilir = true;
    this.kamera.fov = 72;
    this.kamera.updateProjectionMatrix();
    this.sanrilar.sifirla();
    this.arayuz.altyazi([], { kes: true });
    this.arayuz.siparisPaneli(null);
    this.durum = 'olum';
    this.girdi.birak();
    this.arayuz.olum(this.yakalanma, {
      yeniden: () => { this.arayuz.kararma(1, 0.01); this.basla(this._kayitOku()); },
      anaMenu: () => { this.arayuz.kararma(0, 0.5); this._menuGoster(); },
    }, tur);
  }

  async _akliYitirdi() {
    if (this.durum !== 'oyun') return;
    this.durum = 'kesit';
    const o = this.oyuncu;
    o.hareketEdebilir = false;
    this.ses.gulme(o.x + 1, o.y + 1.7, o.z);
    setTimeout(() => this.ses.gulme(o.x - 1.5, o.y + 1.5, o.z + 1), 500);
    setTimeout(() => this.ses.gulme(o.x, o.y + 1.8, o.z - 2), 900);
    for (let i = 0; i < 30; i++) {
      this.son.parazit = 0.4 + i / 30;
      this.son.kirmizi = i / 60;
      await bekle(60);
    }
    this.olum('akil', { ciglik: false });
  }

  /** Son ekranı. */
  async sonaGel(tur) {
    this._senaryoyuKes();
    this.durum = 'son';
    depo.sil(KAYIT);
    this.son.parazit = 0; this.son.kirmizi = 0;
    this.oyuncu.dondurmaBakisi = null;
    this.arayuz.siparisPaneli(null);
    const dk = Math.floor(this.oyunSuresi / 60), sn = Math.floor(this.oyunSuresi % 60);
    await this.arayuz.son(tur, { sure: `${dk}:${String(sn).padStart(2, '0')}`, yakalanma: this.yakalanma }, () => {
      this.arayuz.kararma(0, 1);
      this.oyuncu.hareketEdebilir = true;
      this._menuGoster();
    });
  }

  duraklat(d) {
    if (d && this.durum === 'oyun') {
      this.durum = 'durdu';
      this.ses.duraklat(true);
      this.konusma.duraklat(true);
      this.girdi.birak();
      this.arayuz.duraklat(true, {
        surdur: () => this.duraklat(false),
        anaMenu: () => { this.arayuz.duraklat(false); this.ses.duraklat(false); this.konusma.duraklat(false); this.konusma.kes(); this._menuGoster(); },
        ayarDegisti: (a) => this._ayarDegisti(a),
      });
    } else if (!d && this.durum === 'durdu') {
      this.arayuz.duraklat(false);
      this.ses.duraklat(false);
      this.konusma.duraklat(false);
      this.girdi.kilitle();
      this.durum = 'oyun';
      this.saat.getDelta();
    }
  }

  // ---------------------------------------------------------------- sokak olayları
  lambalariSondur(r = 70) {
    const o = this.oyuncu;
    const yakin = this.sehir.acikLambalar
      .map((l) => ({ l, d: Math.hypot(l.x - o.x, l.z - o.z) }))
      .filter((a) => a.d < r)
      .sort((a, b) => b.d - a.d);
    yakin.forEach(({ l }, i) => setTimeout(() => { l.sondurulen = true; this.ses.sigorta(); }, 600 + i * 450));
    setTimeout(() => yakin.forEach(({ l }) => { if (Math.random() < 0.5) l.sondurulen = false; }), 600 + yakin.length * 450 + 6000);
  }

  lambaPatlat() {
    const o = this.oyuncu;
    let iyi = null, iyiD = 30;
    for (const l of this.sehir.acikLambalar) {
      const d = Math.hypot(l.x - o.x, l.z - o.z);
      if (!l.sondurulen && d < iyiD && d > 5) { iyi = l; iyiD = d; }
    }
    if (!iyi) return;
    iyi.sondurulen = true;
    this.ses.carpma(iyi.x, iyi.y, iyi.z, 0.25);
    this.ses.sigorta();
  }

  /** Oyuncunun önünde, yol ağında belli bir uzaklıkta görünen bir nokta. */
  ondekiNokta(rMin, rMax, onde = 0.7) {
    const o = this.oyuncu, f = o.ileri();
    let iyi = null, iyiPuan = -Infinity;
    for (let i = 0; i < 30; i++) {
      const n = this.ag.rastgeleDugum(o.x + f.x * (rMin + rMax) / 2, o.z + f.z * (rMin + rMax) / 2, 0, (rMax - rMin) / 2 + 6, Math.random);
      if (n < 0) continue;
      const x = this.ag.x[n], z = this.ag.z[n];
      const d = Math.hypot(x - o.x, z - o.z);
      if (d < rMin || d > rMax) continue;
      const on = ((x - o.x) * f.x + (z - o.z) * f.z) / d;
      if (on < onde || !this.dunyaDis.gorusVar(o.x, o.z, x, z)) continue;
      if (on > iyiPuan) { iyiPuan = on; iyi = { x, z }; }
    }
    return iyi;
  }

  /** Arka planda, ara sıra uzak sesler (köpek, martı, düşen bir şey, sönen lamba). */
  _ortamOlaylari(dt) {
    if (this.mekan !== 'dis' || this.durum !== 'oyun') return;
    const o = this.oyuncu;
    this.olaySayaci = (this.olaySayaci ?? 20) - dt;
    if (this.olaySayaci > 0) return;
    this.olaySayaci = (this.gece >= 3 ? 22 : 34) + Math.random() * 30;
    const r = Math.random();
    const a = Math.random() * Math.PI * 2;
    const ux = o.x + Math.cos(a) * 60, uz = o.z + Math.sin(a) * 60;
    if (r < 0.3) this.ses.kopek(ux, 10, uz);
    else if (r < 0.5) this.ses.marti(ux, 20, uz);
    else if (r < 0.65 && this.gece >= 2) { const f = o.ileri(); this.ses.carpma(o.x - f.x * 12, o.y + 1, o.z - f.z * 12, 0.6); this.korkuDarbesi = 0.4; }
    else if (r < 0.8 && this.gece >= 2) this.lambaPatlat();
  }

  // ---------------------------------------------------------------- ana döngü
  _lambaHavuzu() {
    const o = this.oyuncu;
    const yakinlar = [];
    for (const l of this.sehir.acikLambalar) {
      if (l.sondurulen) continue;
      const d = (l.x - o.x) ** 2 + (l.z - o.z) ** 2;
      if (d > 3600) continue;
      yakinlar.push([d, l]);
    }
    yakinlar.sort((a, b) => a[0] - b[0]);
    this.enYakinLamba = yakinlar.length ? Math.sqrt(yakinlar[0][0]) : Infinity;
    this.lambaIsiklari.forEach((isik, i) => {
      const a = yakinlar[i];
      if (!a || this.icerde) { isik.intensity = 0; return; }
      const [d2, l] = a;
      isik.position.set(l.x, l.y - 0.25, l.z);
      const uzak = Math.min(1, Math.max(0, (60 - Math.sqrt(d2)) / 20));
      isik.intensity = 26 * l.parlak * uzak;
    });
  }

  /** Takip eden kişi (üçüncü gecede Elif): oyuncunun bir buçuk metre arkasında yürür. */
  _takipciGuncelle() {
    const k = this.takipci;
    if (!k || this.mekan !== 'dis') return;
    const o = this.oyuncu, f = o.ileri();
    const hx = o.x - f.x * 1.3 + f.z * 0.5, hz = o.z - f.z * 1.3 - f.x * 0.5;
    const d = Math.hypot(hx - k.x, hz - k.z);
    if (d > 14) { k.x = hx; k.z = hz; }
    if (d > 0.4) {
      k.yol = [[hx, hz]];
      k.anlikHiz = Math.min(d * 2.2, Math.max(1.2, o.hiz * 1.1));
    } else k.yol = [];
    const c = this.dunyaDis.coz(k.x, k.z, 0.25);
    if (c) { k.x = c.x; k.z = c.z; }
  }

  _dongu() {
    const dt = this.sabitDt || Math.min(0.1, this.saat.getDelta());
    this.zaman += dt;
    const t = this.zaman;

    if (this.durum === 'menu' || this.durum === 'yukleniyor') {
      const p = this.menuNokta;
      const a = t * 0.05;
      this.kamera.position.set(p.x + Math.sin(a) * 0.4, this.sehir.yukseklik(p.x, p.z) + 1.65 + Math.sin(t * 0.6) * 0.03, p.z + Math.cos(a * 0.7) * 0.4);
      this.kamera.lookAt(this.menuVarlik.position.x + Math.sin(t * 0.13) * 1.5, this.menuVarlik.position.y + 1.4, this.menuVarlik.position.z);
      const kafa = this.menuVarlik.userData.kafa;
      const seg = Math.sin(t * 0.9) > 0.93 ? 0.9 : 0.12;
      kafa.rotation.z += (seg - kafa.rotation.z) * (seg > 0.5 ? 0.6 : 0.05);
      this.sehir.guncelle(t);
      this.oyuncu.x = p.x; this.oyuncu.z = p.z;
      this._lambaHavuzu();
      this.sisParcaciklari.guncelle(dt, this.kamera);
      this.son.korku = 0.1;
      this.son.ciz(this.dis, this.kamera, t);
      return;
    }

    const oyunda = this.durum === 'oyun';
    const kesitte = this.durum === 'kesit';
    if (oyunda || kesitte) {
      if (oyunda) { this.oyunSuresi += dt; this.geceSuresi += dt; }
      const g = this.girdi;
      if (oyunda) {
        if (g.yeniBasildi('KeyF', 'Fare2')) { if (this.oyuncu.fenerAc()) this.ses.sigorta(); }
        if (g.yeniBasildi('KeyM', 'Tab') && this.mekan === 'dis') {
          this.haritaAcik = !this.haritaAcik;
          this._haritaCiz();
        }
        if (g.yeniBasildi('Escape') && this.girdi.dokunmatik) this.duraklat(true);
      }
      if (this.arayuz._kararTus) for (const k of g.basilanlar) this.arayuz._kararTus(k);
      this.oyuncu.guncelle(dt, g, t);
      if (this.haritaAcik && this.oyuncu.hiz > 0.4) { this.haritaAcik = false; this.arayuz.harita(false); }

      const aday = oyunda ? this._etkilesimAdayi() : null;
      this.arayuz.istem(aday?.istem, this.girdi.dokunmatik);
      if (aday && g.yeniBasildi('KeyE', 'Fare0')) aday.eylem();

      // bekleyen koşullar
      if (this.gozcular.length) {
        const kalan = [];
        for (const gz of this.gozcular) { if (gz.kosul()) gz.coz(); else kalan.push(gz); }
        this.gozcular = kalan;
      }

      // insanlar
      this._takipciGuncelle();
      const yuk = (x, z) => this.sehir.yukseklik(x, z);
      for (const k of Object.values(this.insanlar)) {
        if (!k.model.visible || k.model.parent !== this.aktifSahne) continue;
        k.guncelle(dt, { kamera: this.kamera, konusan: this.arayuz.konusan, yukseklik: k.model.parent === this.dis ? yuk : null });
      }

      // Karakoncolos ve korku
      const v = this.varlik;
      if (this.mekan === 'dis') v.guncelle(dt, this.oyuncu);
      let korku = 0;
      if (v.gorunur && this.mekan === 'dis') {
        const d = Math.hypot(v.x - this.oyuncu.x, v.z - this.oyuncu.z);
        korku = v.durum === DURUM.KOVALIYOR ? 1 : Math.max(0, 1 - d / 30) * 0.7;
        if (v.durum === DURUM.IZLIYOR && v.goruldu) korku = Math.max(korku, 0.6);
        if (v.durum === DURUM.YAKLASIYOR) korku = Math.max(korku, 0.45);
        this.oyuncu.fenerTitremesi = Math.max(0, 1 - d / 18);
      } else this.oyuncu.fenerTitremesi = 0;
      this.korkuDarbesi = Math.max(0, (this.korkuDarbesi || 0) - dt * 0.5);
      korku = Math.max(korku, this.korkuDarbesi, this.taban || 0);
      this.korku += (korku - this.korku) * (1 - Math.exp(-dt * 2));
      this._akilGuncelle(dt, oyunda);
      this._ortamOlaylari(dt);

      // dünya
      if (this.mekan === 'ev') this.ev.guncelle(dt, t);
      else if (this.mekan === 'dukkan') this.dukkan.guncelle(dt, t);
      else {
        this.sehir.guncelle(t);
        this._lambaHavuzu();
        if (this.hedefSis) this.dis.fog.density += (this.hedefSis - this.dis.fog.density) * Math.min(1, dt * 0.3);
        this.dis.background.copy(this.sisRengi);
        this.dis.fog.color.copy(this.sisRengi);
      }
      for (const s of this.sayfalar) if (!s.alindi) s.guncelle(t, this.oyuncu, this.ses);
      this.sisParcaciklari.mesh.visible = this.mekan === 'dis';
      this.sisParcaciklari.guncelle(dt, this.kamera);

      // arayüz
      this.arayuz.saat(this.geceSaati + this.geceSuresi / 5);
      this.arayuz.durum(this.oyuncu.dayaniklilik, this.oyuncu.pil, this.oyuncu.fenerAcik);
      const suYakin = this.mekan !== 'dis' ? 0 : Math.max(0, 1 - Math.max(0, this.sehir.yer.h(this.oyuncu.x, this.oyuncu.z) - 1.5) / 5);
      this.ses.guncelle(this.kamera, { suYakinligi: suYakin, korku: this.korku, icerde: this.icerde });
      this.son.korku = this.korku;
    }
    this.girdi.kareSonu();
    this.son.ciz(this.aktifSahne || this.dis, this.kamera, t);
  }

  _akilGuncelle(dt, oyunda) {
    const o = this.oyuncu, v = this.varlik, a = this.akil;
    if (oyunda) {
      const lamba = this.mekan === 'ev' ? (this.ev.isiklarAcik ? 2 : Infinity)
        : this.mekan === 'dukkan' ? (this.dukkan.isiklarAcik ? 2 : Infinity)
          : (this.enYakinLamba ?? Infinity);
      const d = Math.hypot(v.x - o.x, v.z - o.z);
      a.guncelle(dt, {
        gece: this.gece >= 3,
        fener: o.fenerAcik,
        karanlik: !o.fenerAcik && lamba > 9,
        isikta: lamba < 6.5,
        kovalaniyor: v.durum === DURUM.KOVALIYOR,
        yakinda: v.gorunur && d < 12 && this.mekan === 'dis',
      });
      if (this.gece >= 2) this.sanrilar.guncelle(dt);
    }
    o.akilKaybi = a.delilik;
    const hedef = Math.max(0, (a.delilik - 0.12) / 0.88);
    this.son.delilik += (hedef - this.son.delilik) * (1 - Math.exp(-dt * 0.8));
    this.son.nabiz = Math.max(0, this.son.nabiz - dt * 2.2);
    if (a.delilik > 0.4 && oyunda) {
      this.nabizSayaci = (this.nabizSayaci ?? 1) - dt;
      if (this.nabizSayaci <= 0) {
        this.nabizSayaci = 1.15 - a.delilik * 0.55 - this.korku * 0.2;
        this.ses.kalpAtisi(a.delilik);
        this.son.nabiz = 1;
      }
    }
  }

  /** Haritada gösterilecek hedefler senaryodan gelir. */
  haritaHedefleri(liste) {
    this.haritaListesi = liste;
    if (this.haritaAcik) this._haritaCiz();
  }

  _haritaCiz() {
    if (!this.haritaAcik) { this.arayuz.harita(false); return; }
    const k = this.dukkanKapisi;
    const hedefler = [{ x: k.x, z: k.z, ad: 'Saadet Bakkaliyesi', tamam: false }, ...(this.haritaListesi || [])];
    this.arayuz.harita(true, { semt: this.semt, oyuncu: this.oyuncu, hedefler, yon: this.oyuncu.yaw });
  }
}
