// Oyunun yöneticisi: yükleme, menü, bölümler, kayıt noktaları, olaylar ve ana döngü.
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
import { Sayfa } from './Sayfa.js';
import { SisParcaciklari } from '../gorsel/SisParcaciklari.js';
import { SEMTLER } from '../semtler.js';
import { METIN } from '../hikaye/metinler.js';

const KAYIT = 'sisBekcisi.kayit';
const AYAR = 'sisBekcisi.ayar';
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
// Bazı gömülü ya da gizli tarayıcı pencerelerinde localStorage yoktur ya da hata atar.
const depo = {
  al(k) { try { return localStorage.getItem(k); } catch { return null; } },
  yaz(k, v) { try { localStorage.setItem(k, v); } catch { /* kayıt olmadan da oynanır */ } },
  sil(k) { try { localStorage.removeItem(k); } catch { /* yok say */ } },
};

export const ASAMA = { YOL: 0, EV: 1, SAYIM: 2, SAFAK: 3, SON: 4 };

const KALITE = {
  dusuk: { satir: 300, golge: 0, piksel: 1 },
  orta: { satir: 400, golge: 512, piksel: 1 },
  yuksek: { satir: 540, golge: 1024, piksel: 1 },
};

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
    // Sokak lambası ışık havuzu: yalnızca oyuncuya en yakın lambalar gerçek ışık yayar.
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
  }

  _dunyaKur() {
    const sehir = this.sehir;
    this.dunyaDis = {
      coz: (x, z, r) => {
        const c = sehir.engeller.coz(x, z, r);
        return c;
      },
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

    // Başlangıç, ev, sayfalar ve iskele
    const bul = (adlar) => isaretBul(this.semt, Array.isArray(adlar) ? adlar : [adlar]);
    const dugumYakin = (x, z) => { const n = this.ag.enYakin(x, z, 200); return [this.ag.x[n], this.ag.z[n]]; };
    const bas = bul(this.semtAyar.baslangic);
    this.baslangic = dugumYakin(bas.x, bas.z);
    const son = bul(this.semtAyar.bitis);
    this.iskele = this._iskeleNoktasi(son);
    this._evKapisi();
    this.sayfalar = this.semtAyar.sayfalar.map((s, i) => {
      const yer = bul(s.yer);
      const konum = this._duvarNoktasi(yer.x, yer.z);
      const sayfa = new Sayfa(s.kimlik, konum, i);
      this.dis.add(sayfa.grup);
      return Object.assign(sayfa, { ad: yer.ad });
    });
    // İlk hedefe bakan başlangıç yönü
    this.baslangicYon = Math.atan2(-(this.evKapisi.x - this.baslangic[0]), -(this.evKapisi.z - this.baslangic[1]));
    this._nazifeKur();
  }

  /** İskeledeki karar noktası: iskele alanının suya en uzak ucu. */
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
    if (!bina) return { x: nx, z: nz, y: this.sehir.yukseklik(nx, nz), yon: 0, duvarda: false };
    const p = bina.p;
    let iyi = null;
    for (let i = 0; i < p.length; i += 2) {
      const j = (i + 2) % p.length;
      const q = parcayaEnYakin(nx, nz, p[i], p[i + 1], p[j], p[j + 1]);
      if (!iyi || q.d2 < iyi.d2) iyi = { ...q, ex: p[j] - p[i], ez: p[j + 1] - p[i + 1] };
    }
    const L = Math.hypot(iyi.ex, iyi.ez) || 1;
    const ox = iyi.ez / L, oz = -iyi.ex / L; // dış normal
    const px = iyi.x + ox * 0.06, pz = iyi.z + oz * 0.06;
    return { x: px, z: pz, y: this.sehir.yukseklik(px + ox, pz + oz), yon: Math.atan2(ox, oz), duvarda: true, ox, oz };
  }

  /** Babaannenin evi: Kiremit Caddesi'nde, caddeye bakan bir konut. */
  _evKapisi() {
    const cadde = this.semt.yollar.find((y) => y.ad && /Kiremit/i.test(y.ad)) || this.semt.yollar[0];
    const i = Math.floor(cadde.p.length / 4) * 2;
    const x = cadde.p[i], z = cadde.p[i + 1];
    let iyi = null;
    for (const b of this.semt.binalar) {
      if (b.tur !== 'konut') continue;
      const p = b.p;
      for (let k = 0; k < p.length; k += 2) {
        const j = (k + 2) % p.length;
        const q = parcayaEnYakin(x, z, p[k], p[k + 1], p[j], p[j + 1]);
        if (!iyi || q.d2 < iyi.q.d2) iyi = { q, b, ex: p[j] - p[k], ez: p[j + 1] - p[k + 1] };
      }
    }
    const L = Math.hypot(iyi.ex, iyi.ez);
    const ox = iyi.ez / L, oz = -iyi.ex / L;
    this.evKapisi = { x: iyi.q.x + ox * 0.9, z: iyi.q.z + oz * 0.9, ox, oz, kx: iyi.q.x, kz: iyi.q.z };
    const y = this.sehir.yukseklik(this.evKapisi.x, this.evKapisi.z);
    // Kapı, üstünde loş bir lamba
    const kapi = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.2), new THREE.MeshStandardMaterial({ color: 0x3a2418, roughness: 0.7 }));
    kapi.position.set(iyi.q.x + ox * 0.03, y + 1.1, iyi.q.z + oz * 0.03);
    kapi.rotation.y = Math.atan2(ox, oz);
    this.dis.add(kapi);
    const lamba = new THREE.PointLight(0xffb070, 2.2, 7, 1.8);
    lamba.position.set(iyi.q.x + ox * 0.4, y + 2.7, iyi.q.z + oz * 0.4);
    this.dis.add(lamba);
    this.evLambasi = lamba;
    const ampul = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0xffc27a, emissiveIntensity: 3 }));
    ampul.position.copy(lamba.position);
    this.dis.add(ampul);
    this.evBinasi = iyi.b;
  }

  /**
   * Nazife Hanım'ın penceresi: başlangıçla ev arasındaki yolun üçte biri civarında,
   * sokağa bakan bir konutun birinci katında, mumla aydınlanan bir pencere.
   */
  _nazifeKur() {
    const [bx, bz] = this.baslangic || [0, 0];
    const k = this.evKapisi;
    // Yolun %30-50'si arasında, sokağa en yakın konut duvarı
    let iyi = null;
    for (const t of [0.35, 0.3, 0.42, 0.5, 0.25]) {
      const px = bx + (k.x - bx) * t, pz = bz + (k.z - bz) * t;
      const n = this.ag.enYakin(px, pz, 80);
      if (n < 0) continue;
      const nx = this.ag.x[n], nz = this.ag.z[n];
      for (const b of this.semt.binalar) {
        if (b.tur !== 'konut' || (b.h || 0) < 6) continue;
        const p = b.p;
        for (let i = 0; i < p.length; i += 2) {
          const j = (i + 2) % p.length;
          const L = Math.hypot(p[j] - p[i], p[j + 1] - p[i + 1]);
          if (L < 4) continue;
          const q = parcayaEnYakin(nx, nz, p[i], p[i + 1], p[j], p[j + 1]);
          if (q.d2 > 64) continue;
          if (!iyi || q.d2 < iyi.d2) iyi = { d2: q.d2, mx: (p[i] + p[j]) / 2, mz: (p[i + 1] + p[j + 1]) / 2, ex: (p[j] - p[i]) / L, ez: (p[j + 1] - p[i + 1]) / L, nx, nz };
        }
      }
      if (iyi) break;
    }
    if (!iyi) return;
    // Dış normal: duvardan sokağa doğru
    let ox = iyi.ez, oz = -iyi.ex;
    if ((iyi.nx - iyi.mx) * ox + (iyi.nz - iyi.mz) * oz < 0) { ox = -ox; oz = -oz; }
    const zemin = this.sehir.yukseklik(iyi.mx + ox * 2, iyi.mz + oz * 2);
    const g = new THREE.Group();
    g.position.set(iyi.mx + ox * 0.08, zemin + 4.2, iyi.mz + oz * 0.08);
    g.rotation.y = Math.atan2(ox, oz);
    // İçerisi: sıcak, loş bir oda ışığı
    const ic = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.5), new THREE.MeshBasicMaterial({ color: 0x5a3418 }));
    ic.position.z = -0.02;
    g.add(ic);
    const cerceve = new THREE.MeshStandardMaterial({ color: 0x2a1d14, roughness: 0.8 });
    for (const [w, h, x, y] of [[1.3, 0.08, 0, 0.78], [1.3, 0.12, 0, -0.78], [0.08, 1.6, -0.62, 0], [0.08, 1.6, 0.62, 0], [0.05, 1.5, 0, 0]]) {
      const c = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), cerceve);
      c.position.set(x, y, 0.02);
      g.add(c);
    }
    // Yaşlı bir kadın: başörtüsü, şal, solgun yüz
    const kadin = new THREE.Group();
    kadin.position.set(0.18, -0.55, 0.12);
    const sal = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.3, 0.7, 12), new THREE.MeshStandardMaterial({ color: 0x1b1714, roughness: 1 }));
    sal.position.y = 0.3;
    kadin.add(sal);
    const yuz = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), new THREE.MeshStandardMaterial({ color: 0xc9b9a6, roughness: 0.8, emissive: 0x6a5040, emissiveIntensity: 0.9 }));
    yuz.scale.set(0.9, 1.15, 0.9);
    yuz.position.y = 0.8;
    kadin.add(yuz);
    const ortu = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.42), new THREE.MeshStandardMaterial({ color: 0x0d0c0b, roughness: 1 }));
    ortu.position.y = 0.83;
    ortu.rotation.x = -0.35;
    kadin.add(ortu);
    g.add(kadin);
    // Mum ve ışığı
    const mum = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd08a }));
    mum.position.set(-0.25, -0.62, 0.1);
    g.add(mum);
    const isik = new THREE.PointLight(0xffa860, 3.5, 9, 1.6);
    isik.position.set(-0.2, -0.3, 0.5);
    g.add(isik);
    this.dis.add(g);
    this.nazife = { grup: g, kadin, isik, mum, ic, x: iyi.mx + ox * 4.5, z: iyi.mz + oz * 4.5, pencere: g.position.clone(), konustu: false };
  }

  _nazifeSifirla(konustu) {
    const e = this.nazife;
    if (!e) return;
    e.konustu = konustu;
    e.kadin.visible = !konustu;
    e.mum.visible = !konustu;
    e.isik.intensity = konustu ? 0 : 3.5;
    e.ic.material.color.setHex(konustu ? 0x07080a : 0x5a3418);
  }

  /** Nazife ile konuşma: satırlar seslendirilir, oyuncu iki-üç yerde cevap seçer. */
  async _nazifeKonus() {
    const e = this.nazife;
    if (!e || e.konustu || this.durum !== 'oyun') return;
    e.konustu = true;
    this.durum = 'kesit';
    const o = this.oyuncu;
    o.hareketEdebilir = false;
    o.dondurmaBakisi = { x: e.pencere.x, z: e.pencere.z, y: e.pencere.y + 0.25, hiz: 3 };
    this.girdi.birak();
    this.arayuz.altyazi([], { kes: true });
    for (const adim of this.m.nazife.konusma) {
      if (Array.isArray(adim)) { await this.konus([adim]); continue; }
      const i = await this.arayuz.secim(adim.sec.map(([metin]) => metin));
      await this.konus(adim.sec[Math.max(0, i)][1]);
    }
    // Mum söner; pencere kararır.
    await bekle(400);
    this._nazifeSifirla(true);
    this.ses.sigorta();
    await this.konus(this.m.nazife.sonra);
    o.dondurmaBakisi = null;
    o.hareketEdebilir = true;
    this.akil.darbe(0.03);
    this.arayuz.hedef(this.m.hedef.eveGit);
    this.durum = 'oyun';
    this.girdi.kilitle();
    this.saat.getDelta();
    this._kaydet();
  }

  // ---------------------------------------------------------------- menü
  _menuKamera() {
    // Menü arkasında: Kiremit Caddesi boyunca sisli bir bakış; caddenin ilerisinde o duruyor.
    const cadde = this.semt.yollar.find((y) => y.ad && /Kiremit/i.test(y.ad) && y.p.length >= 6) || this.semt.yollar[0];
    const p = cadde.p;
    const i = Math.floor(p.length / 4) * 2;
    const ax = p[i], az = p[i + 1];
    // Kamera noktasından cadde boyunca ~26 m ileri yürü.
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
    this.durum = 'menu';
    this.dis.fog.density = 0.03;
    this.arayuz.oyunIci(false);
    this.girdi.gorunur(false);
    this.girdi.etkin = false;
    this.girdi.birak();
    this.menuVarlik.visible = true;
    this.varlik.uyut();
    this.sanrilar.sifirla();
    this.son.delilik = 0;
    const kayit = this._kayitOku();
    this.arayuz.menu({ kayitVar: !!kayit && kayit.asama > 0 && kayit.asama < ASAMA.SON, dokunmatik: this.girdi.dokunmatik }, {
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

  _kaydet() {
    depo.yaz(KAYIT, JSON.stringify({
      asama: this.asama,
      sayfalar: this.sayfalar.filter((s) => s.alindi).map((s) => s.kimlik),
      sure: this.oyunSuresi,
      yakalanma: this.yakalanma,
      akil: Math.max(0.35, this.akil.deger),
      nazife: !!this.nazife?.konustu,
      kx: this.oyuncu.x, kz: this.oyuncu.z, yaw: this.oyuncu.yaw,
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
    this.olaylar = new Set();
    this.olaySayaci = 20;
    for (const s of this.sayfalar) s.sifirla(kayit?.sayfalar?.includes(s.kimlik));
    this.sehir.lambalar.forEach((l) => { l.sondurulen = false; });
    this.asama = kayit?.asama ?? ASAMA.YOL;
    const sayfaSayisi = kayit?.sayfalar?.length || 0;
    this.akil.sifirla(kayit?.akil ?? 1, 1 - sayfaSayisi * 0.08);
    this.sanrilar.sifirla();
    this._nazifeSifirla(!!kayit?.nazife);
    this.oyuncu.fenerAc(false);
    this.oyuncu.pil = 1;
    this.durum = 'oyun';
    await this.arayuz.kararma(1, 0.01);
    if (this.asama === ASAMA.YOL) this._yolBasla();
    else if (this.asama === ASAMA.EV) this._evBasla();
    else this._sayimBasla(kayit);
    this.arayuz.kararma(0, 2.5);
  }

  /**
   * Konuşma ve iç ses satırlarını gösterir (ve seslendirir). Satırlar [kim, metin] çiftidir.
   * @param {Array<[string, string]>} satirlar
   * @param {{kes?:boolean, ic?:boolean, fisilti?:boolean, telefon?:boolean, konum?:object}} [secenek]
   */
  konus(satirlar, secenek = {}) {
    return this.arayuz.altyazi(satirlar, secenek);
  }

  _disariGec() {
    this.icerde = false;
    this.aktifSahne = this.dis;
    this.oyuncu.dunya = this.dunyaDis;
    this.dis.add(this.kamera);
  }

  _yolBasla() {
    this._disariGec();
    this.asama = ASAMA.YOL;
    this.oyuncu.konumla(this.baslangic[0], this.baslangic[1], this.baslangicYon);
    this.dis.fog.density = 0.016;
    this.sehir.m.cephe.userData.uniforms.uIsikOrani.value = 0.08;
    this.yolBaslangicUzakligi = Math.hypot(this.evKapisi.x - this.oyuncu.x, this.evKapisi.z - this.oyuncu.z);
    // Daha ilk adımdan, köşelerden ve çatılardan izleniyorsun.
    this.varlik.uyandir('izleyici', 14);
    this.arayuz.hedef(this.m.hedef.eveGit);
    (async () => {
      await this.arayuz.bolum(this.m.bolum1);
      await this.konus(this.m.giris);
      if (this.asama !== ASAMA.YOL) return;
      this.ses.titresim(2);
      await bekle(2300);
      if (this.asama !== ASAMA.YOL) return;
      await this.konus(this.m.telefon, { telefon: true });
      await this.konus(this.m.yolaDusus);
      if (this.asama === ASAMA.YOL) this.konus([['', this.girdi.dokunmatik ? this.m.ipucuHaritaDokunmatik : this.m.ipucuHarita]]);
    })();
    this._kaydet();
  }

  async _evBasla() {
    this.asama = ASAMA.EV;
    this.icerde = true;
    this.varlik.uyut();
    this.aktifSahne = this.ev.sahne;
    this.ev.sahne.add(this.kamera);
    this.oyuncu.dunya = this.ev.dunya();
    this.oyuncu.konumla(-0.35, -0.8, 0);
    this.ev.isiklariAc(false);
    this.ev.televizyon(false);
    this.evAdim = 'sigorta';
    this.ev.album.visible = true;
    this.ev.disIsik.intensity = 6;
    this.arayuz.hedef(this.m.hedef.sigorta);
    this._kaydet();
    this.arayuz.altyazi([], { kes: true });
    this.arayuz.bolum(this.m.bolum2);
    await bekle(1500);
    this.konus(this.m.ev.karanlik);
  }

  async _sayimBasla(kayit) {
    this._disariGec();
    this.asama = kayit?.asama === ASAMA.SAFAK ? ASAMA.SAFAK : ASAMA.SAYIM;
    const k = this.evKapisi;
    if (kayit && kayit.asama >= ASAMA.SAYIM && kayit.kx != null) this.oyuncu.konumla(kayit.kx, kayit.kz, kayit.yaw);
    else this.oyuncu.konumla(k.x + k.ox * 0.6, k.z + k.oz * 0.6, Math.atan2(-k.ox, -k.oz));
    this.dis.fog.density = 0.032;
    this.sehir.m.cephe.userData.uniforms.uIsikOrani.value = 0.025;
    this.evLambasi.intensity = 0;
    // Lambaların bir kısmı bu gece hiç yanmayacak.
    const r = rastgele(13);
    this.sehir.lambalar.forEach((l) => { if (r() < 0.35) l.sondurulen = true; });
    this.varlik.uyandir('avci', 6);
    this.varlik.saldirganlik = 1 + this._alinanSayisi() * 0.18;
    this._hedefGuncelle();
    this.arayuz.altyazi([], { kes: true });
    if (!kayit || kayit.asama === ASAMA.EV) {
      await bekle(600);
      this.arayuz.bolum(this.m.bolum3);
    }
    this._kaydet();
  }

  _alinanSayisi() {
    return this.sayfalar.filter((s) => s.alindi).length;
  }

  _hedefGuncelle() {
    const n = this._alinanSayisi();
    if (n < 4) this.arayuz.hedef(this.m.hedef.sayfalar(n));
    else this.arayuz.hedef(this.m.hedef.iskeleyeGit);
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

  // ---------------------------------------------------------------- etkileşim
  _etkilesimAdayi() {
    const o = this.oyuncu;
    const kam = this.kamera.getWorldDirection(new THREE.Vector3());
    const goz = this.kamera.getWorldPosition(new THREE.Vector3());
    const adaylar = [];
    if (this.icerde) {
      for (const n of this.ev.nesneler) {
        if (!this._evNesnesiEtkin(n)) continue;
        adaylar.push({ konum: n.konum, menzil: n.menzil, istem: this.m.istem[n.ad], eylem: () => this._evEylemi(n) });
      }
    } else if (this.asama === ASAMA.YOL) {
      const e = this.nazife;
      if (e && !e.konustu) adaylar.push({ konum: e.pencere, menzil: 11, istem: this.m.istem.konus, eylem: () => this._nazifeKonus() });
      const k = this.evKapisi;
      adaylar.push({ konum: new THREE.Vector3(k.kx, this.sehir.yukseklik(k.x, k.z) + 1.2, k.kz), menzil: 2.6, istem: this.m.istem.kapi, eylem: () => this._kapiyaGir() });
    } else if (this.asama >= ASAMA.SAYIM) {
      for (const s of this.sayfalar) {
        if (s.alindi) continue;
        adaylar.push({ konum: s.dunyaKonumu, menzil: 2.4, istem: this.m.istem.sayfa, eylem: () => this._sayfaAl(s) });
      }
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

  _evNesnesiEtkin(n) {
    switch (n.ad) {
      case 'sigorta': return this.evAdim === 'sigorta';
      case 'album': return this.evAdim === 'album';
      case 'foto': return this.evAdim !== 'sigorta' && !this.olaylar.has('foto');
      case 'televizyon': return this.ev.tvAcik && this.evAdim === 'album';
      case 'cikis': return this.evAdim === 'cik';
    }
    return false;
  }

  async _evEylemi(n) {
    const ev = this.ev;
    switch (n.ad) {
      case 'sigorta':
        this.evAdim = 'bekle';
        this.ses.sigorta();
        ev.isiklariAc(true);
        await bekle(1500);
        this.konus(this.m.ev.isiklar);
        this.evAdim = 'album';
        this.arayuz.hedef(this.m.hedef.albumBul);
        await bekle(5000);
        // Televizyon kendiliğinden açılır.
        ev.televizyon(true);
        this.ses.parazit(2.5, 0.12);
        this.konus(this.m.ev.televizyon);
        this.korkuDarbesi = 0.5;
        break;
      case 'televizyon':
        ev.televizyon(false);
        this.ses.sigorta();
        break;
      case 'foto':
        this.olaylar.add('foto');
        this.konus(this.m.ev.foto, { kes: true });
        break;
      case 'album': {
        this.evAdim = 'bekle';
        ev.album.visible = false;
        this.ses.kagit();
        await this.konus(this.m.ev.album, { kes: true });
        this.ses.titresim(3);
        await bekle(3400);
        this.ses.parazit(1.2, 0.05);
        await this.konus(this.m.ev.mesaj, { kes: true, telefon: true });
        this.akil.darbe(0.08);
        await this.konus(this.m.ev.mesajSonrasi);
        await bekle(800);
        // Salonun penceresinde bir yüz. Işıklar titrer.
        ev.disIsik.intensity = 0;
        ev.pencereYuzu(true);
        this.ses.takirti(-4.6, 1.6, -6.6);
        ev.isiklariAc(false);
        await bekle(120);
        ev.isiklariAc(true);
        await bekle(90);
        ev.isiklariAc(false);
        await bekle(160);
        ev.isiklariAc(true);
        this.korkuDarbesi = 1;
        this.akil.darbe(0.06);
        await this.konus(this.m.ev.pencere);
        await bekle(600);
        ev.pencereYuzu(false);
        await bekle(900);
        // Sokak kapısına üç kez vurulur ve babaannesinin sesiyle seslenir.
        for (let i = 0; i < 3; i++) { this.ses.vurus(-0.35, 1, 1.2, 1.2); await bekle(900); }
        this.konus(this.m.ev.kapiVurus);
        await bekle(1500);
        await this.konus(this.m.ev.kapidaki, { kes: true });
        this.korkuDarbesi = 1;
        await bekle(700);
        this.ses.sigorta();
        ev.isiklariAc(false);
        ev.televizyon(false);
        this.konus(this.m.ev.kapiSonrasi);
        this.evAdim = 'cik';
        this.arayuz.hedef(this.m.hedef.disariCik);
        break;
      }
      case 'cikis':
        this.evAdim = 'bekle';
        this.ses.carpma(0, 1, 0, 0.4);
        await this.arayuz.kararma(1, 1);
        this.asama = ASAMA.SAYIM;
        await this._sayimBasla(null);
        this.arayuz.kararma(0, 2);
        break;
    }
  }

  async _kapiyaGir() {
    this.olaylar.add('kapi');
    this.oyuncu.hareketEdebilir = false;
    this.konus(this.m.yolda.kapida, { kes: true });
    await bekle(2600);
    this.ses.carpma(this.evKapisi.kx, this.oyuncu.y + 1, this.evKapisi.kz, 0.4);
    await this.arayuz.kararma(1, 1.2);
    this.oyuncu.hareketEdebilir = true;
    await this._evBasla();
    this.arayuz.kararma(0, 1.5);
  }

  async _sayfaAl(s) {
    s.al();
    this.ses.kagit();
    const n = this._alinanSayisi();
    this.durum = 'sayfa';
    this.girdi.birak();
    this.ses.duraklat(false);
    await this.arayuz.sayfa(this.m.sayfa[s.kimlik], n);
    this.durum = 'oyun';
    this.girdi.kilitle();
    this.saat.getDelta();
    this.varlik.saldirganlik = 1 + n * 0.18;
    // Her sayfa bir şeyi daha gösterir: akıl biraz sarsılır ve toparlanabileceği tavan düşer.
    this.akil.tavan = 1 - n * 0.08;
    this.akil.darbe(0.04);
    if (n === 4) {
      this.asama = ASAMA.SAFAK;
      this.arayuz.bolum(this.m.bolum4);
      this.ses.can(-96, 20, -51, 2);
    } else if (n === 2) {
      // Sayfayı okurken o da seni okuyordu: yakın bir köşeden bakıyor.
      this.varlik.gozetle(this.oyuncu, { rMin: 9, rMax: 20, catiOrani: 0.6 });
    }
    this._hedefGuncelle();
    this._kaydet();
  }

  // ---------------------------------------------------------------- Karakoncolos'un olayları
  _varlikOlayi(olay, v) {
    const k = this.varlik;
    switch (olay) {
      case 'adim': this.ses.toynak(v.x, v.y + 0.1, v.z, v.kosu); break;
      case 'ciglik': this.ses.ciglik(v.x, v.y + 1.8, v.z); this.korkuDarbesi = 1; this.akil.darbe(0.06); this.son.parazit = Math.max(this.son.parazit, 0.6); setTimeout(() => { this.son.parazit = 0; }, 700); break;
      case 'goruldu':
        // Göz göze geldiniz: kısa bir parazit ve diş takırtısı.
        this.ses.takirti(v.x, v.y + 1.8, v.z);
        this.korkuDarbesi = Math.max(this.korkuDarbesi || 0, 0.75);
        this.son.parazit = 0.45;
        setTimeout(() => { this.son.parazit = 0; }, 350);
        this.gorulmeSayisi = (this.gorulmeSayisi || 0) + 1;
        this.akil.darbe(this.asama >= ASAMA.SAYIM ? 0.08 : 0.045);
        if (this.gorulmeSayisi === 1) setTimeout(() => this.konus(this.m.yolda.ilkGorus), 900);
        break;
      case 'fisilti': { const f = this.ses.fisilti(v.x, v.y + 1.8, v.z); setTimeout(() => f.dur(), 2600); break; }
      case 'duydu': this.ses.hirilti(k.x, k.y + 1.6, k.z, 1.8); break;
      case 'dustu': this.ses.carpma(v.x, this.sehir.yukseklik(v.x, v.z), v.z, 0.5); break;
      case 'yakaladi': this._yakalandi(); break;
    }
  }

  /**
   * Yakalandın: önünde dikilir ve bir soru sorar. Cevabında "kara" geçerse bırakır.
   * Her soru bir kez sorulur; sorular bitince ya da akıl çok azaldığında sormaz.
   */
  async _yakalandi() {
    if (this.durum !== 'oyun') return;
    this.durum = 'kesit';
    this.yakalanma++;
    const o = this.oyuncu, b = this.varlik;
    // Oyuncunun tam önünde dikilir; kamera yüzüne kilitlenir.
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
    // Fener yüzünü yakmasın: titrek ve kısık.
    const eskiGuc = o.fenerGucu;
    o.fenerGucu = 0.18;
    b.model.userData.yuzIsigi.intensity = 0.6;
    this.ses.korkutma();
    this.ses.hirilti(b.x, kafa.y, b.z, 1.4);
    this.son.kirmizi = 0.18;
    this.son.parazit = 0.8;
    this.akil.darbe(0.12);
    // Kamera yüzüne yakınlaşır.
    this.kamera.fov = 46;
    this.kamera.updateProjectionMatrix();
    await bekle(900);
    this.son.parazit = 0.06;
    this.son.kirmizi = 0.07;

    this.sorulanlar = this.sorulanlar || new Set();
    const sorular = this.m.bilmece.sorular.map((q, i) => ({ ...q, i })).filter((q) => !this.sorulanlar.has(q.i));
    let kurtuldu = false;
    if (sorular.length && this.akil.deger > 0.08) {
      const q = sorular[0];
      this.sorulanlar.add(q.i);
      this.girdi.birak();
      await this.konus([...this.m.bilmece.giris, ['o', q.soru]], { kes: true });
      // Doğru cevabın yeri her seferinde değişir.
      const secenekler = [q.dogru, ...q.yanlis].map((metin, k) => ({ metin, dogru: k === 0, r: Math.random() })).sort((x, y) => x.r - y.r);
      const i = await this.arayuz.secim(secenekler.map((s) => s.metin), { sure: 9, baslik: q.soru });
      if (i >= 0) await this.konus([['sen', secenekler[i].metin]]);
      kurtuldu = i >= 0 && secenekler[i].dogru;
    } else if (!sorular.length) {
      await this.konus(this.m.bilmece.bittiyse, { kes: true });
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
      this.konus(this.m.bilmece.dogruysa);
      this.durum = 'oyun';
      this.girdi.kilitle();
      this.saat.getDelta();
      this._kaydet();
      return;
    }
    this.ses.ciglik(b.x, kafa.y, b.z, 1.2);
    this.son.parazit = 1;
    await bekle(700);
    await this.arayuz.kararma(1, 0.15);
    this.son.kirmizi = 0;
    this.son.parazit = 0;
    o.dondurmaBakisi = null;
    o.hareketEdebilir = true;
    this.varlik.uyut();
    this.durum = 'olum';
    this.girdi.birak();
    this.arayuz.olum(this._alinanSayisi() + this.yakalanma, {
      yeniden: () => { this.arayuz.kararma(1, 0.01); this.basla(this._kayitOku()); },
      anaMenu: () => { this.arayuz.kararma(0, 0.5); this._menuGoster(); },
    }, 'yakalandi');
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
    await this.arayuz.kararma(1, 0.4);
    this.son.parazit = 0; this.son.kirmizi = 0;
    o.hareketEdebilir = true;
    this.varlik.uyut();
    this.sanrilar.sifirla();
    this.durum = 'olum';
    this.girdi.birak();
    this.arayuz.olum(0, {
      yeniden: () => { this.arayuz.kararma(1, 0.01); this.basla(this._kayitOku()); },
      anaMenu: () => { this.arayuz.kararma(0, 0.5); this._menuGoster(); },
    }, 'akil');
  }

  async _iskeleSonu() {
    this.durum = 'kesit';
    this.asama = ASAMA.SON;
    const o = this.oyuncu;
    o.hareketEdebilir = false;
    this.arayuz.hedef(this.m.hedef.karar);
    await this.konus(this.m.son.iskele, { kes: true });
    // Arkanda, çok yakında belirir.
    const f = o.ileri();
    const v = this.varlik;
    v.x = o.x - f.x * 3.2; v.z = o.z - f.z * 3.2;
    v.y = this.sehir.yukseklik(v.x, v.z);
    v.yon = Math.atan2(-(o.x - v.x), -(o.z - v.z));
    v.model.visible = true;
    v._durum(DURUM.YAKALADI);
    for (let i = 0; i < 3; i++) { this.ses.toynak(v.x, o.y, v.z, false); await bekle(700); }
    this.ses.hirilti(v.x, o.y + 2, v.z, 2.2);
    this.girdi.birak();
    await this.konus(this.m.son.cagri);
    let secim = await this.arayuz.secim(this.m.son.secenekler, { sure: 10 });
    if (secim < 0) {
      await this.konus(this.m.son.israr);
      secim = await this.arayuz.secim(this.m.son.secenekler, { sure: 8 });
    }
    const tur = secim === 1 ? 'kotu' : 'iyi';
    if (tur === 'iyi') {
      this.ses.vapur(0.9);
      this.ses.carpma(o.x, -0.5, o.z, 0.3);
      this.sisRengi.set(0x3a3846);
      v.uyut();
    } else {
      // Döner: yüz yüze.
      const kafa = new THREE.Vector3();
      v.model.userData.kafa.getWorldPosition(kafa);
      o.dondurmaBakisi = { x: kafa.x, z: kafa.z, y: kafa.y + 0.1, hiz: 6 };
      await bekle(700);
      this.ses.korkutma();
      this.son.parazit = 1;
      this.son.kirmizi = 0.2;
      await bekle(600);
    }
    await this.arayuz.kararma(1, tur === 'iyi' ? 3 : 0.2);
    this.son.parazit = 0; this.son.kirmizi = 0;
    o.dondurmaBakisi = null;
    this.durum = 'son';
    depo.sil(KAYIT);
    const dk = Math.floor(this.oyunSuresi / 60), sn = Math.floor(this.oyunSuresi % 60);
    await this.arayuz.son(tur, { sure: `${dk}:${String(sn).padStart(2, '0')}`, yakalanma: this.yakalanma }, () => {
      this.arayuz.kararma(0, 1);
      o.hareketEdebilir = true;
      this._menuGoster();
    });
  }

  // ---------------------------------------------------------------- yönetmen: korku olayları
  _olay(ad, kosul, eylem) {
    if (this.olaylar.has(ad) || !kosul) return;
    this.olaylar.add(ad);
    eylem();
  }

  _yonetmen(dt) {
    const o = this.oyuncu;
    if (this.asama === ASAMA.YOL) {
      const kalan = Math.hypot(this.evKapisi.x - o.x, this.evKapisi.z - o.z);
      const ilerleme = 1 - kalan / this.yolBaslangicUzakligi;
      this._olay('vapur', this.oyunSuresi > 40, () => { this.ses.vapur(0.7); this.konus(this.m.yolda.vapur); });
      const e = this.nazife;
      if (e && !e.konustu) {
        const de = Math.hypot(e.x - o.x, e.z - o.z);
        this._olay('nazifeSeslenis', de < 22, () => { this.konus(this.m.nazife.seslenis, { kes: true }); this.arayuz.hedef(this.m.hedef.nazife); });
      }
      this._olay('marti1', this.oyunSuresi > 10, () => this.ses.marti(o.x + 30, 15, o.z - 40));
      this._olay('sis', ilerleme > 0.35, () => { this.hedefSis = 0.024; this.konus(this.m.yolda.sis); });
      this._olay('kopek', ilerleme > 0.5, () => this.ses.kopek(o.x - 120, 10, o.z + 80));
      this._olay('uzakGulme', ilerleme > 0.6, () => { const f = o.ileri(); this.ses.gulme(o.x - f.x * 9 + 3, o.y + 3, o.z - f.z * 9); setTimeout(() => this.konus(this.m.yolda.gulme), 1400); });
      this._olay('lambalar', ilerleme > 0.72, () => this._lambalariSondur());
      this._olay('siluet', ilerleme > 0.82, () => this._siluet());
      if (this.hedefSis) this.dis.fog.density += (this.hedefSis - this.dis.fog.density) * dt * 0.2;
    } else if (this.asama >= ASAMA.SAYIM && !this.icerde) {
      this.olaySayaci -= dt;
      if (this.olaySayaci < 0) {
        this.olaySayaci = 25 + Math.random() * 30;
        const r = Math.random();
        const a = Math.random() * Math.PI * 2;
        const ux = o.x + Math.cos(a) * 60, uz = o.z + Math.sin(a) * 60;
        if (r < 0.25) this.ses.kopek(ux, 10, uz);
        else if (r < 0.45) this.ses.marti(ux, 20, uz);
        else if (r < 0.6) { const f = o.ileri(); this.ses.carpma(o.x - f.x * 12, o.y + 1, o.z - f.z * 12, 0.6); this.korkuDarbesi = 0.4; }
        else if (r < 0.75) this._lambaPatlat();
        else this.ses.parazit(1.2, 0.05);
      }
      if (this.asama === ASAMA.SAFAK) {
        // Şafak yaklaşıyor: sis rengi çok yavaşça morarır.
        this.sisRengi.lerp(new THREE.Color(0x1d1c26), dt * 0.004);
        const d = Math.hypot(this.iskele.x - o.x, this.iskele.z - o.z);
        if (d < 7 && this.durum === 'oyun') this._iskeleSonu();
      }
    }
  }

  _lambalariSondur() {
    this.konus(this.m.yolda.lamba);
    const o = this.oyuncu;
    const yakin = this.sehir.acikLambalar
      .map((l) => ({ l, d: Math.hypot(l.x - o.x, l.z - o.z) }))
      .filter((a) => a.d < 70)
      .sort((a, b) => b.d - a.d);
    yakin.forEach(({ l }, i) => setTimeout(() => { l.sondurulen = true; this.ses.sigorta(); }, 600 + i * 450));
    setTimeout(() => yakin.forEach(({ l }) => { if (Math.random() < 0.5) l.sondurulen = false; }), 600 + yakin.length * 450 + 6000);
  }

  _lambaPatlat() {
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

  _siluet() {
    // Sokağın ilerisinde, bir çatının ya da köşenin ardından açıkça bakar.
    if (!this.varlik.gozetle(this.oyuncu, { rMin: 22, rMax: 40, catiOrani: 0.3 })) return;
    this.varlik.izlemeSuresi = 6;
    this.korkuDarbesi = 0.6;
    setTimeout(() => this.konus(this.m.yolda.siluet), 1800);
  }

  // ---------------------------------------------------------------- ana döngü
  _lambaHavuzu() {
    const o = this.oyuncu;
    const liste = this.sehir.acikLambalar;
    const yakinlar = [];
    for (const l of liste) {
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

  _dongu() {
    // sabitDt: tanıtım videosu gibi kare kare kayıtlar için sabit adım.
    const dt = this.sabitDt || Math.min(0.1, this.saat.getDelta());
    this.zaman += dt;
    const t = this.zaman;

    if (this.durum === 'menu' || this.durum === 'yukleniyor') {
      // Menü kamerası: kapının önünde yavaşça dönen, sisli bir bakış.
      const p = this.menuNokta;
      const a = t * 0.05;
      this.kamera.position.set(p.x + Math.sin(a) * 0.4, this.sehir.yukseklik(p.x, p.z) + 1.65 + Math.sin(t * 0.6) * 0.03, p.z + Math.cos(a * 0.7) * 0.4);
      this.kamera.lookAt(this.menuVarlik.position.x + Math.sin(t * 0.13) * 1.5, this.menuVarlik.position.y + 1.4, this.menuVarlik.position.z);
      // Başı arada bir, kemik kırılır gibi yana düşer.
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
      if (oyunda) this.oyunSuresi += dt;
      const g = this.girdi;
      if (oyunda) {
        if (g.yeniBasildi('KeyF', 'Fare2')) { if (this.oyuncu.fenerAc()) this.ses.sigorta(); }
        if (g.yeniBasildi('KeyM', 'Tab') && !this.icerde) {
          this.haritaAcik = !this.haritaAcik;
          this._haritaCiz();
        }
        if (g.yeniBasildi('Escape') && this.girdi.dokunmatik) this.duraklat(true);
      }
      if (this.arayuz._kararTus) for (const k of g.basilanlar) this.arayuz._kararTus(k);
      this.oyuncu.guncelle(dt, g, t);
      if (this.haritaAcik && this.oyuncu.hiz > 0.4) { this.haritaAcik = false; this.arayuz.harita(false); }

      // etkileşim
      const aday = oyunda ? this._etkilesimAdayi() : null;
      this.arayuz.istem(aday?.istem, this.girdi.dokunmatik);
      if (aday && g.yeniBasildi('KeyE', 'Fare0')) aday.eylem();

      // Karakoncolos ve korku
      const v = this.varlik;
      if (!this.icerde) v.guncelle(dt, this.oyuncu);
      let korku = 0;
      if (v.gorunur && !this.icerde) {
        const d = Math.hypot(v.x - this.oyuncu.x, v.z - this.oyuncu.z);
        korku = v.durum === DURUM.KOVALIYOR ? 1 : Math.max(0, 1 - d / 30) * 0.7;
        if (v.durum === DURUM.IZLIYOR && v.goruldu) korku = Math.max(korku, 0.6);
        if (v.durum === DURUM.YAKLASIYOR) korku = Math.max(korku, 0.45);
        this.oyuncu.fenerTitremesi = Math.max(0, 1 - d / 18);
      } else this.oyuncu.fenerTitremesi = 0;
      this.korkuDarbesi = Math.max(0, (this.korkuDarbesi || 0) - dt * 0.5);
      korku = Math.max(korku, this.korkuDarbesi);
      this.korku += (korku - this.korku) * (1 - Math.exp(-dt * 2));
      this._akilGuncelle(dt, oyunda);
      this._yonetmen(dt);

      // dünya
      if (this.icerde) this.ev.guncelle(dt, t);
      else {
        this.sehir.guncelle(t);
        this._lambaHavuzu();
        this.dis.background.copy(this.sisRengi);
        this.dis.fog.color.copy(this.sisRengi);
      }
      for (const s of this.sayfalar) s.guncelle(t, this.oyuncu, this.ses);
      this.sisParcaciklari.mesh.visible = !this.icerde;
      this.sisParcaciklari.guncelle(dt, this.kamera);

      // arayüz
      this.arayuz.saat(40 + this.oyunSuresi / 6);
      this.arayuz.durum(this.oyuncu.dayaniklilik, this.oyuncu.pil, this.oyuncu.fenerAcik);
      const suYakin = this.icerde ? 0 : Math.max(0, 1 - Math.max(0, this.sehir.yer.h(this.oyuncu.x, this.oyuncu.z) - 1.5) / 5);
      this.ses.guncelle(this.kamera, { suYakinligi: suYakin, korku: this.korku, icerde: this.icerde });
      this.son.korku = this.korku;
      if (oyunda && Math.floor(this.oyunSuresi) % 15 === 0 && Math.floor(this.oyunSuresi - dt) % 15 !== 0 && this.asama >= ASAMA.SAYIM) this._kaydet();
    }
    this.girdi.kareSonu();
    this.son.ciz(this.aktifSahne || this.dis, this.kamera, t);
  }

  _akilGuncelle(dt, oyunda) {
    const o = this.oyuncu, v = this.varlik, a = this.akil;
    if (oyunda) {
      const lamba = this.icerde ? (this.ev.isiklarAcik ? 2 : Infinity) : (this.enYakinLamba ?? Infinity);
      const d = Math.hypot(v.x - o.x, v.z - o.z);
      a.guncelle(dt, {
        gece: this.asama >= ASAMA.SAYIM,
        fener: o.fenerAcik,
        karanlik: !o.fenerAcik && lamba > 9,
        isikta: lamba < 6.5,
        kovalaniyor: v.durum === DURUM.KOVALIYOR,
        yakinda: v.gorunur && d < 12 && !this.icerde,
      });
      this.sanrilar.guncelle(dt);
    }
    o.akilKaybi = a.delilik;
    // Görüntü: hafif kayıplar hissedilmez, sonra hızla bozulur.
    const hedef = Math.max(0, (a.delilik - 0.12) / 0.88);
    this.son.delilik += (hedef - this.son.delilik) * (1 - Math.exp(-dt * 0.8));
    // Nabız: akıl kaydıkça kalp sesi duyulur ve görüntü kenardan atar.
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

  _haritaCiz() {
    if (!this.haritaAcik) { this.arayuz.harita(false); return; }
    const hedefler = this.asama === ASAMA.YOL
      ? [{ x: this.evKapisi.x, z: this.evKapisi.z, ad: 'Kiremit Cd.', tamam: false }]
      : [
        ...this.sayfalar.map((s) => ({ x: s.konum.x, z: s.konum.z, ad: s.ad, tamam: s.alindi })),
        ...(this.asama === ASAMA.SAFAK ? [{ x: this.iskele.x, z: this.iskele.z, ad: this.semtAyar.bitis, tamam: false }] : []),
      ];
    this.arayuz.harita(true, { semt: this.semt, oyuncu: this.oyuncu, hedefler, yon: this.oyuncu.yaw });
  }
}
