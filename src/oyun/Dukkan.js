// Saadet Bakkaliyesi: babaannenin evinin altındaki küçük mahalle bakkalı.
// Dış dünyadan ayrı bir sahnedir. Tezgâhın arkasında raflar, buzdolabı, telefon ve veresiye defteri;
// önünde soba, gazetelik ve vitrin camı. Camın ardında boyanmış bir sokak, kapanınca kepenk.
import * as THREE from 'three';
import { EngelDunyasi } from '../harita/mekansal.js';
import { rastgele } from '../harita/geo.js';
import { tuvalDoku, lekeler } from './Ev.js';
import { karakoncolosModeli, DURUS, duruşUygula } from '../varlik/model.js';

/** Dükkânda satılan mallar: raf, renk ve etiket. Adlar metinlerdeki ürün adlarıyla eşleşir. */
export const URUNLER = {
  ekmek: { tur: 'ekmek' },
  sut: { tur: 'sise', renk: '#e8e6e0', etiket: 'SÜT', kapak: '#2a6ab0' },
  yumurta: { tur: 'kutu', renk: '#c9b08a', etiket: 'YUMURTA', boy: [0.28, 0.07, 0.11] },
  cay: { tur: 'kutu', renk: '#7a1d1d', etiket: 'ÇAY', boy: [0.1, 0.16, 0.07] },
  seker: { tur: 'kutu', renk: '#e6e2d6', etiket: 'ŞEKER', boy: [0.12, 0.17, 0.08] },
  tuz: { tur: 'kutu', renk: '#2c4f86', etiket: 'TUZ', boy: [0.08, 0.14, 0.05] },
  mum: { tur: 'kutu', renk: '#d8cfb8', etiket: 'MUM', boy: [0.16, 0.05, 0.08] },
  kibrit: { tur: 'kutu', renk: '#b8402a', etiket: 'KİBRİT', boy: [0.06, 0.02, 0.04] },
  tutun: { tur: 'kutu', renk: '#5a6a3a', etiket: 'TÜTÜN', boy: [0.09, 0.11, 0.03] },
  pil: { tur: 'kutu', renk: '#2b2b2b', etiket: 'PİL', boy: [0.07, 0.11, 0.02] },
  lokum: { tur: 'kutu', renk: '#c45a7a', etiket: 'LOKUM', boy: [0.14, 0.05, 0.1] },
  leblebi: { tur: 'kutu', renk: '#d9b25a', etiket: 'LEBLEBİ', boy: [0.1, 0.13, 0.05] },
  raki: { tur: 'sise', renk: '#cfd8d0', etiket: 'RAKI', kapak: '#b0302a', ince: true },
  sabun: { tur: 'kutu', renk: '#7aa07a', etiket: 'SABUN', boy: [0.09, 0.04, 0.06] },
  uzum: { tur: 'kutu', renk: '#2a1630', etiket: 'K. ÜZÜM', boy: [0.1, 0.13, 0.05] },
};

function etiketli(renk, yazi, w = 128, h = 128) {
  return tuvalDoku(w, h, (g) => {
    g.fillStyle = renk;
    g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.85)';
    g.fillRect(0, h * 0.34, w, h * 0.32);
    g.fillStyle = '#1a1410';
    g.font = `bold ${Math.floor(h * 0.2)}px sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(yazi, w / 2, h / 2);
    g.fillStyle = 'rgba(0,0,0,0.15)';
    g.fillRect(0, h * 0.85, w, h * 0.15);
  });
}

/** Eski mozaik karo. */
function karo() {
  const r = rastgele(31);
  return tuvalDoku(256, 256, (g, w, h) => {
    const k = 32;
    for (let y = 0; y < h; y += k) for (let x = 0; x < w; x += k) {
      const tek = ((x + y) / k) % 2 === 0;
      g.fillStyle = tek ? '#b8ab92' : '#6e3a2c';
      g.fillRect(x, y, k, k);
      g.fillStyle = 'rgba(0,0,0,0.35)';
      g.fillRect(x, y, k, 1); g.fillRect(x, y, 1, k);
      if (tek) { g.fillStyle = 'rgba(70,40,30,0.5)'; g.beginPath(); g.arc(x + k / 2, y + k / 2, 5, 0, Math.PI * 2); g.fill(); }
    }
    lekeler(g, w, h, r, 26, '30,20,10');
  }, [4, 5]);
}

/** Yağlı boya duvar: üstte sararmış krem, altta lambri yeşili. */
function boyaDuvar() {
  const r = rastgele(47);
  return tuvalDoku(256, 256, (g, w, h) => {
    g.fillStyle = '#b9ad8c';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#3f5848';
    g.fillRect(0, h * 0.62, w, h * 0.38);
    g.fillStyle = '#26352b';
    g.fillRect(0, h * 0.61, w, 4);
    lekeler(g, w, h, r, 30, '60,45,20');
    // kabaran boya ve çatlaklar
    g.strokeStyle = 'rgba(40,30,20,0.35)';
    for (let i = 0; i < 14; i++) {
      g.beginPath();
      let x = r() * w, y = r() * h * 0.6;
      g.moveTo(x, y);
      for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 20; y += r() * 14; g.lineTo(x, y); }
      g.stroke();
    }
  }, [2, 1]);
}

/** Camın ardındaki sokak: karşı binalar, sokak lambası, ıslak arnavut kaldırımı. */
function sokakResmi() {
  const r = rastgele(5);
  return tuvalDoku(512, 256, (g, w, h) => {
    const gok = g.createLinearGradient(0, 0, 0, h * 0.5);
    gok.addColorStop(0, '#05070a'); gok.addColorStop(1, '#141820');
    g.fillStyle = gok; g.fillRect(0, 0, w, h);
    // karşı cepheler
    const cepheler = [['#3a2a24', 0, 140], ['#2a3330', 140, 110], ['#4a3022', 250, 130], ['#2c2a30', 380, 132]];
    for (const [c, x, gw] of cepheler) {
      g.fillStyle = c; g.fillRect(x, h * 0.08, gw, h * 0.62);
      for (let yy = h * 0.14; yy < h * 0.6; yy += 44) for (let xx = x + 14; xx < x + gw - 24; xx += 34) {
        const yanik = r() < 0.12;
        g.fillStyle = yanik ? '#d8a050' : '#0b0d10';
        g.fillRect(xx, yy, 16, 26);
        g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(xx - 2, yy + 26, 20, 3);
      }
    }
    // kaldırım
    const yol = g.createLinearGradient(0, h * 0.7, 0, h);
    yol.addColorStop(0, '#1a1c20'); yol.addColorStop(1, '#2c2a28');
    g.fillStyle = yol; g.fillRect(0, h * 0.7, w, h * 0.3);
    for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(255,220,170,${r() * 0.05})`; g.fillRect(r() * w, h * 0.7 + r() * h * 0.3, 6, 2); }
    // lamba
    const lx = w * 0.62, ly = h * 0.22;
    const hale = g.createRadialGradient(lx, ly, 2, lx, ly, 120);
    hale.addColorStop(0, 'rgba(255,190,110,0.85)'); hale.addColorStop(0.15, 'rgba(255,170,90,0.3)'); hale.addColorStop(1, 'rgba(255,160,80,0)');
    g.fillStyle = hale; g.fillRect(lx - 120, ly - 120, 240, 240);
    g.fillStyle = '#0a0a0a'; g.fillRect(lx - 2, ly, 4, h * 0.5);
    const yer = g.createRadialGradient(lx, h * 0.8, 4, lx, h * 0.8, 140);
    yer.addColorStop(0, 'rgba(255,170,90,0.35)'); yer.addColorStop(1, 'rgba(255,170,90,0)');
    g.fillStyle = yer; g.fillRect(lx - 140, h * 0.6, 280, h * 0.4);
    // sis
    g.fillStyle = 'rgba(40,46,56,0.35)'; g.fillRect(0, 0, w, h);
  });
}

/** Kepenk: oluklu, paslı sac. izler: kepengin dış yüzündeki üç uzun tırmık. */
export function kepenkDokusu(izli = false) {
  const r = rastgele(izli ? 66 : 65);
  return tuvalDoku(256, 256, (g, w, h) => {
    for (let y = 0; y < h; y += 8) {
      const v = 70 + r() * 10;
      g.fillStyle = `rgb(${v},${v - 4},${v - 10})`;
      g.fillRect(0, y, w, 8);
      g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(0, y + 6, w, 2);
      g.fillStyle = 'rgba(255,255,255,0.07)'; g.fillRect(0, y, w, 1);
    }
    lekeler(g, w, h, r, 40, '110,50,20');
    if (izli) {
      g.strokeStyle = 'rgba(230,220,200,0.85)';
      g.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        g.beginPath();
        g.moveTo(w * 0.35 + i * 22, h * 0.1);
        g.bezierCurveTo(w * 0.4 + i * 22, h * 0.4, w * 0.3 + i * 26, h * 0.7, w * 0.42 + i * 24, h * 0.98);
        g.stroke();
      }
    }
  });
}

/** Veresiye defterinin açık sayfası: kurşun kalemle borç listesi. */
export function defterSayfasi(satirlar, baslik) {
  return tuvalDoku(512, 360, (g, w, h) => {
    g.fillStyle = '#e6dcc4'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(80,110,160,0.35)';
    for (let y = 40; y < h; y += 28) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.strokeStyle = 'rgba(170,60,60,0.5)'; g.beginPath(); g.moveTo(54, 0); g.lineTo(54, h); g.stroke();
    g.fillStyle = '#2a2420';
    g.font = 'italic 20px serif';
    if (baslik) g.fillText(baslik, 64, 30);
    satirlar.forEach((s, i) => {
      g.fillStyle = s.kirmizi ? '#7a1a14' : '#2a2420';
      g.fillText(s.metin, 64, 62 + i * 28);
      if (s.cizik) { g.strokeStyle = '#2a2420'; g.beginPath(); g.moveTo(60, 56 + i * 28); g.lineTo(60 + g.measureText(s.metin).width + 8, 56 + i * 28); g.stroke(); }
    });
  });
}

export class Dukkan {
  constructor() {
    this.sahne = new THREE.Scene();
    this.sahne.background = new THREE.Color(0x030303);
    this.sahne.fog = new THREE.Fog(0x050505, 6, 22);
    this.engeller = new EngelDunyasi(2);
    this.nesneler = [];
    this.urunMeshleri = {};
    this.isiklarAcik = true;
    this.kepenkAcik = false;
    this.titreme = 0;
    // Müşterinin tezgâh önündeki yeri ve kapıdan giriş yolu
    this.musteriYeri = [0.05, -1.3];
    this.kapiIci = [0.2, 0.45];
    this.kapiDisi = [0.2, 2.4];
    this.sobaYani = [-1.75, -0.35];
    this.oyuncuBaslangic = [0, -3.1];
    this._kur();
  }

  dunya() {
    return {
      coz: (x, z, r) => this.engeller.coz(x, z, r),
      yukseklik: () => 0,
      gecilmez: () => false,
      gorusVar: (ax, az, bx, bz) => this.engeller.gorusVar(ax, az, bx, bz),
    };
  }

  _kutu(w, h, d, mat, x, y, z, engel = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y + h / 2, z);
    m.castShadow = true;
    m.receiveShadow = true;
    this.sahne.add(m);
    if (engel) this.engeller.cokgenEkle([x - w / 2, z - d / 2, x + w / 2, z - d / 2, x + w / 2, z + d / 2, x - w / 2, z + d / 2]);
    return m;
  }

  _duvar(ax, az, bx, bz, mat, bosluklar = [], H = 3) {
    const L = Math.hypot(bx - ax, bz - az);
    const dx = (bx - ax) / L, dz = (bz - az) / L;
    let t = 0;
    const parcalar = [];
    for (const [b0, b1, ust = 2.2, alt = 0] of [...bosluklar, [L, L]]) {
      if (b0 > t) parcalar.push([t, b0, 0, H]);
      if (b1 > b0 && ust < H) parcalar.push([b0, b1, ust, H]);
      if (b1 > b0 && alt > 0) parcalar.push([b0, b1, 0, alt]);
      t = b1;
    }
    for (const [t0, t1, y0, y1] of parcalar) {
      const w = t1 - t0;
      const g = new THREE.PlaneGeometry(w, y1 - y0);
      g.attributes.uv.array.forEach((v, i, a) => { a[i] = i % 2 === 0 ? v * w / 2.2 : (y0 + v * (y1 - y0)) / 3; });
      const m = new THREE.Mesh(g, mat);
      m.position.set(ax + dx * (t0 + w / 2), (y0 + y1) / 2, az + dz * (t0 + w / 2));
      m.rotation.y = Math.atan2(dz, -dx) + Math.PI;
      m.receiveShadow = true;
      this.sahne.add(m);
      if (y0 === 0) this.engeller.cizgiEkle([ax + dx * t0, az + dz * t0, ax + dx * t1, az + dz * t1], 0.15);
    }
  }

  /** Bir rafa ürünler dizer; ilkini etkileşim noktası yapar. */
  _urunDiz(ad, x, y, z, adet, yon = 'x') {
    const u = URUNLER[ad];
    const grup = new THREE.Group();
    let mat, geo;
    if (u.tur === 'sise') {
      mat = new THREE.MeshStandardMaterial({ map: etiketli(u.renk, u.etiket, 64, 128), roughness: 0.3 });
      geo = new THREE.CylinderGeometry(u.ince ? 0.03 : 0.04, u.ince ? 0.035 : 0.045, u.ince ? 0.28 : 0.22, 10);
      geo.translate(0, u.ince ? 0.14 : 0.11, 0);
    } else if (u.tur === 'ekmek') {
      mat = new THREE.MeshStandardMaterial({ color: 0xb07a3a, roughness: 0.9 });
      geo = new THREE.CapsuleGeometry(0.05, 0.22, 4, 8);
      geo.rotateZ(Math.PI / 2);
      geo.scale(1, 0.75, 1);
      geo.translate(0, 0.04, 0);
    } else {
      const [w, h, d] = u.boy;
      mat = new THREE.MeshStandardMaterial({ map: etiketli(u.renk, u.etiket), roughness: 0.8 });
      geo = new THREE.BoxGeometry(w, h, d);
      geo.translate(0, h / 2, 0);
    }
    const aralik = u.tur === 'ekmek' ? 0.13 : (u.boy ? u.boy[0] + 0.02 : 0.1);
    for (let i = 0; i < adet; i++) {
      const m = new THREE.Mesh(geo, mat);
      if (yon === 'x') m.position.set(x + (i - (adet - 1) / 2) * aralik, y, z);
      else m.position.set(x, y, z + (i - (adet - 1) / 2) * aralik);
      if (u.tur === 'ekmek') { m.rotation.y = yon === 'x' ? 0.1 * (i % 3 - 1) : Math.PI / 2; m.position.y += (i % 2) * 0.05; }
      m.castShadow = true;
      grup.add(m);
    }
    this.sahne.add(grup);
    this.urunMeshleri[ad] = grup;
    this.nesneler.push({ ad: 'urun', urun: ad, konum: new THREE.Vector3(x, y + 0.08, z), menzil: 1.5 });
    return grup;
  }

  _kur() {
    const s = this.sahne;
    const duvarMat = new THREE.MeshStandardMaterial({ map: boyaDuvar(), roughness: 0.95, side: THREE.DoubleSide });
    const ahsap = new THREE.MeshStandardMaterial({ color: 0x3a2618, roughness: 0.65 });
    const koyuAhsap = new THREE.MeshStandardMaterial({ color: 0x24170f, roughness: 0.6 });
    const metal = new THREE.MeshStandardMaterial({ color: 0x5a5c58, roughness: 0.45, metalness: 0.6 });
    const tezgahUstu = new THREE.MeshStandardMaterial({ color: 0x6a6a64, roughness: 0.35, metalness: 0.15 });

    const yer = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 6.2), new THREE.MeshStandardMaterial({ map: karo(), roughness: 0.6 }));
    yer.rotation.x = -Math.PI / 2;
    yer.position.set(0, 0, -2);
    yer.receiveShadow = true;
    s.add(yer);
    const tavan = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 6.2), new THREE.MeshStandardMaterial({ color: 0x6d675a, roughness: 1, side: THREE.DoubleSide }));
    tavan.rotation.x = Math.PI / 2;
    tavan.position.set(0, 3, -2);
    s.add(tavan);

    // Duvarlar: ön (kapı ve vitrin), arka, yanlar (sol yanda eve çıkan kapı)
    this._duvar(-2.6, 1, 2.6, 1, duvarMat, [[2.3, 3.3, 2.2], [3.6, 4.9, 2.25, 0.85]]);
    this._duvar(2.6, -5, -2.6, -5, duvarMat);
    this._duvar(2.6, 1, 2.6, -5, duvarMat);
    this._duvar(-2.6, -5, -2.6, 1, duvarMat, [[0.9, 1.8, 2.1]]);
    // Kapıdan dışarı yürünmez: dışarı çıkmak kapıyla etkileşimdir.
    this.engeller.cizgiEkle([-0.3, 1, 0.7, 1], 0.1);

    // Kapı: camlı ahşap, üstünde çıngırak; vitrin camı
    const cam = new THREE.MeshStandardMaterial({ color: 0x8090a0, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.16 });
    const kapiKanat = new THREE.Group();
    kapiKanat.position.set(-0.3, 0, 1.02);
    const kk = new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.2, 0.05), koyuAhsap);
    kk.position.set(0.5, 1.1, 0);
    kapiKanat.add(kk);
    const kcam = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.2), cam);
    kcam.position.set(0.5, 1.4, 0.03);
    kapiKanat.add(kcam);
    // Kanadın camı açık görünsün diye kutunun o kısmını oyarız: yerine ince çerçeve
    kk.geometry = new THREE.BoxGeometry(1.0, 2.2, 0.05);
    s.add(kapiKanat);
    this.kapiKanat = kapiKanat;
    this.kapiKanatMesh = kk;
    // kapı kanadını iki parçalı çerçeve yapalım (camın arkası görünsün)
    kapiKanat.remove(kk);
    for (const [w, h, x, y] of [[1.0, 0.75, 0.5, 0.375], [1.0, 0.25, 0.5, 2.075], [0.15, 1.2, 0.075, 1.4], [0.15, 1.2, 0.925, 1.4]]) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), koyuAhsap);
      p.position.set(x, y, 0);
      p.castShadow = true;
      kapiKanat.add(p);
    }
    const vitrin = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.4), cam);
    vitrin.position.set(1.65, 1.55, 1.0);
    s.add(vitrin);
    // vitrin önü: gazetelik ve sergilenen kutular
    this._kutu(1.3, 0.85, 0.35, koyuAhsap, 1.65, 0, 0.78);
    // çıngırak
    const cingirak = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.08, 8), new THREE.MeshStandardMaterial({ color: 0xb08a3a, metalness: 0.8, roughness: 0.3 }));
    cingirak.position.set(0.2, 2.15, 0.92);
    s.add(cingirak);
    this.cingirak = cingirak;

    // Camın ardında sokak resmi ve dış ışık; kepenk kapanınca önüne iner.
    const sokak = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), new THREE.MeshBasicMaterial({ map: sokakResmi(), fog: false }));
    sokak.position.set(0.6, 2.2, 7.5);
    sokak.rotation.y = Math.PI;
    s.add(sokak);
    this.sokakResmi = sokak;
    const kaldirim = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), new THREE.MeshStandardMaterial({ color: 0x1c1c1e, roughness: 0.4 }));
    kaldirim.rotation.x = -Math.PI / 2;
    kaldirim.position.set(0.6, 0, 4.4);
    s.add(kaldirim);
    this.disIsik = new THREE.PointLight(0xffa860, 7, 9, 1.4);
    this.disIsik.position.set(2.2, 3.2, 4.2);
    s.add(this.disIsik);
    this.kepenkMat = new THREE.MeshStandardMaterial({ map: kepenkDokusu(false), roughness: 0.6, metalness: 0.4 });
    this.kepenkIzliMat = new THREE.MeshStandardMaterial({ map: kepenkDokusu(true), roughness: 0.6, metalness: 0.4 });
    this.kepenk = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3), this.kepenkMat);
    this.kepenk.position.set(0.2, 1.5, 1.35);
    this.kepenk.rotation.y = Math.PI;
    s.add(this.kepenk);

    // Soba ve borusu, yanında hasır sandalye
    const soba = this._kutu(0.45, 0.75, 0.45, new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.5, metalness: 0.5 }), -2.15, 0, -0.9);
    const boru = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 10), metal);
    boru.position.set(-2.15, 1.85, -0.9);
    s.add(boru);
    this.sobaIsik = new THREE.PointLight(0xff6a2a, 1.4, 3.5, 1.5);
    this.sobaIsik.position.set(-1.85, 0.4, -0.9);
    s.add(this.sobaIsik);
    soba.userData.ates = true;
    const sandalye = this._kutu(0.42, 0.45, 0.42, ahsap, -1.65, 0, -0.3);
    this._kutu(0.42, 0.5, 0.05, ahsap, -1.65, 0.45, -0.52, false);
    this.sandalye = sandalye;

    // Yan raflar (müşteri tarafı): konserve, deterjan, bisküvi. Arkası duvara dayalı açık raflar.
    for (const [x, d] of [[2.55, -1]]) {
      this._kutu(0.05, 2.2, 2.0, ahsap, x, 0, -0.9, false);
      const x0 = Math.min(x, x + d * 0.42), x1 = Math.max(x, x + d * 0.42);
      this.engeller.cokgenEkle([x0, -1.9, x1, -1.9, x1, 0.1, x0, 0.1]);
      for (let k = 0; k < 4; k++) {
        const yy = 0.3 + k * 0.5;
        const tahta = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.03, 2.0), koyuAhsap);
        tahta.position.set(x + d * 0.19, yy, -0.9);
        s.add(tahta);
        const r = rastgele(k * 13 + (x > 0 ? 7 : 3));
        for (let i = 0; i < 12; i++) {
          const c = new THREE.Color().setHSL(r(), 0.35 + r() * 0.2, 0.25 + r() * 0.2);
          const h = 0.12 + r() * 0.12;
          const kutu = r() < 0.5;
          const geo = kutu ? new THREE.BoxGeometry(0.1, h, 0.12) : new THREE.CylinderGeometry(0.045, 0.045, h * 0.8, 10);
          const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: c, roughness: kutu ? 0.8 : 0.35, metalness: kutu ? 0 : 0.5 }));
          m.position.set(x + d * (0.12 + r() * 0.12), yy + 0.015 + (kutu ? h / 2 : h * 0.4), -1.78 + i * 0.16);
          m.castShadow = true;
          s.add(m);
        }
      }
    }

    // Tezgâh: odanın enine; sağ uçtan arkaya geçilir.
    this._kutu(3.0, 0.95, 0.62, koyuAhsap, -0.1, 0, -2.05);
    const ust = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.05, 0.7), tezgahUstu);
    ust.position.set(-0.1, 0.975, -2.05);
    ust.receiveShadow = true;
    s.add(ust);
    this.tezgahNoktasi = new THREE.Vector3(0.05, 1.0, -2.0);
    this.nesneler.push({ ad: 'tezgah', konum: this.tezgahNoktasi, menzil: 1.4 });
    // kasa
    const kasa = this._kutu(0.36, 0.22, 0.3, new THREE.MeshStandardMaterial({ color: 0x4a4a46, metalness: 0.6, roughness: 0.4 }), 0.75, 1.0, -2.1, false);
    kasa.rotation.y = 0.2;
    // telefon: siyah, çevirmeli
    const tel = new THREE.Group();
    tel.position.set(-1.25, 1.0, -2.1);
    const govde = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.09, 0.22), new THREE.MeshStandardMaterial({ color: 0x0d0d0d, roughness: 0.3 }));
    govde.position.y = 0.045;
    tel.add(govde);
    const ahize = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.16, 4, 8), govde.material);
    ahize.rotation.z = Math.PI / 2;
    ahize.position.y = 0.11;
    tel.add(ahize);
    this.ahize = ahize;
    const kadran = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.01, 16), new THREE.MeshStandardMaterial({ color: 0xd0c8b0 }));
    kadran.rotation.x = Math.PI / 2 - 0.5;
    kadran.position.set(0, 0.07, 0.09);
    tel.add(kadran);
    s.add(tel);
    this.telefon = tel;
    this.nesneler.push({ ad: 'telefon', konum: new THREE.Vector3(-1.25, 1.1, -2.1), menzil: 1.5 });
    // veresiye defteri
    this.defterMat = new THREE.MeshStandardMaterial({ map: defterSayfasi([]), roughness: 0.9 });
    const defter = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.3), this.defterMat);
    defter.rotation.x = -Math.PI / 2;
    defter.rotation.z = 0.15;
    defter.position.set(-0.62, 1.006, -2.15);
    s.add(defter);
    this.defter = defter;
    this.nesneler.push({ ad: 'defter', konum: new THREE.Vector3(-0.62, 1.02, -2.15), menzil: 1.4 });
    // ekmek sepeti tezgâhın sağ ucunda
    const sepet = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.18, 14, 1, true), new THREE.MeshStandardMaterial({ color: 0x8a6a3a, roughness: 1, side: THREE.DoubleSide }));
    sepet.position.set(1.15, 1.09, -2.05);
    s.add(sepet);
    this._urunDiz('ekmek', 1.15, 1.02, -2.05, 4);

    // Arka raflar (tezgâhın arkasında, arka duvarda)
    this._kutu(3.4, 2.3, 0.35, ahsap, -0.65, 0, -4.8);
    const raflar = [
      [0.45, ['cay', 'seker', 'tuz']],
      [0.95, ['mum', 'kibrit', 'sabun']],
      [1.45, ['tutun', 'pil', 'lokum']],
      [1.95, ['leblebi', 'raki', 'uzum']],
    ];
    for (const [yy, urunler] of raflar) {
      const tahta = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.03, 0.4), koyuAhsap);
      tahta.position.set(-0.65, yy, -4.58);
      s.add(tahta);
      urunler.forEach((ad, i) => this._urunDiz(ad, -1.8 + i * 1.15, yy + 0.015, -4.55, ad === 'raki' ? 3 : 4));
      // aralara satılmayan ama rafı dolduran kutular
      const r = rastgele(Math.floor(yy * 100));
      for (let i = 0; i < 14; i++) {
        const xx = -2.25 + i * 0.25;
        if (urunler.some((_, j) => Math.abs(xx - (-1.8 + j * 1.15)) < 0.34)) continue;
        const c = new THREE.Color().setHSL(r(), 0.3 + r() * 0.3, 0.22 + r() * 0.25);
        const h = 0.1 + r() * 0.2;
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.16, h, 0.18), new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 }));
        m.position.set(xx, yy + 0.015 + h / 2, -4.6);
        s.add(m);
      }
    }
    // radyo (en üst rafta)
    const radyo = this._kutu(0.42, 0.24, 0.18, new THREE.MeshStandardMaterial({ color: 0x5a3a22, roughness: 0.5 }), 0.6, 2.48, -4.62, false);
    this.radyoNoktasi = new THREE.Vector3(0.6, 2.6, -4.62);
    this.nesneler.push({ ad: 'radyo', konum: this.radyoNoktasi, menzil: 2.2 });
    this.radyo = radyo;

    // Buzdolabı: camlı, içi aydınlık
    this._kutu(0.8, 1.9, 0.7, new THREE.MeshStandardMaterial({ color: 0xd8d6cc, roughness: 0.4, metalness: 0.2 }), 1.95, 0, -4.5);
    const bcam = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 1.4), new THREE.MeshStandardMaterial({ color: 0x9fb8c4, emissive: 0x6a8a9a, emissiveIntensity: 0.5, transparent: true, opacity: 0.35 }));
    bcam.position.set(1.95, 1.05, -4.14);
    s.add(bcam);
    this.buzIsik = new THREE.PointLight(0xc8e0ff, 1.2, 2.2, 1.6);
    this.buzIsik.position.set(1.95, 1.2, -3.9);
    s.add(this.buzIsik);
    this._urunDiz('sut', 1.95, 1.3, -4.25, 4);
    this._urunDiz('yumurta', 1.95, 0.75, -4.25, 2);

    // Eve çıkan kapı (sol duvarda, tezgâhın arkasında)
    const evKapisi = this._kutu(0.06, 2.1, 0.9, koyuAhsap, -2.58, 0, -3.65, false);
    this.evKapisiMesh = evKapisi;
    this.nesneler.push({ ad: 'evKapisi', konum: new THREE.Vector3(-2.5, 1.2, -3.65), menzil: 1.6 });
    // Dükkân kapısı (içeriden): kepenk açma/kapama ve dışarı çıkma
    this.nesneler.push({ ad: 'kapi', konum: new THREE.Vector3(0.2, 1.2, 0.95), menzil: 1.7 });
    // Askılık: babaannenin paltosu (Elif'in "arkandaki teyze" dediği)
    const askilik = this._kutu(0.08, 1.75, 0.08, koyuAhsap, -2.3, 0, -2.7, false);
    const palto = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.26, 1.15, 10, 1, true), new THREE.MeshStandardMaterial({ color: 0x2a2420, roughness: 1, side: THREE.DoubleSide }));
    palto.position.set(-2.3, 1.1, -2.62);
    s.add(palto);
    const omuz = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), palto.material);
    omuz.position.set(-2.3, 1.66, -2.62);
    omuz.scale.set(1.2, 0.7, 0.8);
    s.add(omuz);
    const esarp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshStandardMaterial({ color: 0x3a2a3a, roughness: 1 }));
    esarp.position.set(-2.3, 1.82, -2.62);
    esarp.scale.set(1, 1.15, 0.9);
    s.add(esarp);
    this.askilik = [askilik, palto, omuz, esarp];

    // Duvarda babaannenin fotoğrafı ve takvim
    const cer = this._kutu(0.36, 0.46, 0.03, koyuAhsap, 1.4, 1.65, -4.97, false);
    cer.castShadow = false;
    this.fotoMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 });
    const foto = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.4), this.fotoMat);
    foto.position.set(1.4, 1.88, -4.95);
    s.add(foto);
    this.foto = foto;
    this.nesneler.push({ ad: 'foto', konum: new THREE.Vector3(1.4, 1.88, -4.95), menzil: 2.2 });

    // Işıklar: iki floresan ve tezgâhın üstünde sıcak bir ampul
    this.floresanlar = [];
    for (const [x, z] of [[0, -0.3], [-0.3, -3.6]]) {
      const isik = new THREE.PointLight(0xe8f0ff, 0, 7, 1.4);
      isik.position.set(x, 2.8, z);
      isik.castShadow = z < -2;
      isik.shadow.mapSize.set(512, 512);
      s.add(isik);
      const tup = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.2, 8), new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0xe8f4ff, emissiveIntensity: 0 }));
      tup.rotation.z = Math.PI / 2;
      tup.position.set(x, 2.92, z);
      s.add(tup);
      this.floresanlar.push({ isik, tup, faz: Math.random() * 10 });
    }
    this.ampul = new THREE.PointLight(0xffb870, 0, 4.5, 1.5);
    this.ampul.position.set(-0.3, 2.3, -2.1);
    s.add(this.ampul);
    this.ortam = new THREE.HemisphereLight(0x5a6070, 0x2a2018, 0.12);
    s.add(this.ortam);

    // Camın dışında bekleyebilen şeyler: o ve paltolu adam (yerleri oyun ayarlar)
    this.camVarlik = karakoncolosModeli();
    duruşUygula(this.camVarlik, DURUS.dik, 1);
    this.camVarlik.visible = false;
    this.camVarlik.userData.yuzIsigi.intensity = 1.2;
    this.camVarlik.userData.yuzIsigi.distance = 2;
    s.add(this.camVarlik);
  }

  /** Kapının üstündeki nal ve eşikteki tuz çizgisi. */
  nalGoster(acik) {
    if (!this.nal) {
      this.nal = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.014, 6, 12, Math.PI * 1.4), new THREE.MeshStandardMaterial({ color: 0x3a3028, metalness: 0.7, roughness: 0.5 }));
      this.nal.rotation.z = -Math.PI * 0.2 + Math.PI;
      this.nal.position.set(0.2, 2.32, 0.95);
      this.sahne.add(this.nal);
    }
    this.nal.visible = acik;
  }

  tuzGoster(acik) {
    if (!this.tuz) {
      this.tuz = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.05), new THREE.MeshBasicMaterial({ color: 0xdedad0 }));
      this.tuz.rotation.x = -Math.PI / 2;
      this.tuz.position.set(0.2, 0.01, 0.9);
      this.sahne.add(this.tuz);
    }
    this.tuz.visible = acik;
  }

  /** Kepenk: açıkken camın ardında sokak, kapalıyken oluklu sac. izli: tırmık izli yüz. */
  kepenkDurumu(acik, izli = false) {
    this.kepenkAcik = acik;
    this.kepenk.visible = !acik;
    this.kepenk.material = izli ? this.kepenkIzliMat : this.kepenkMat;
    this.sokakResmi.visible = acik;
    this.disIsik.visible = acik;
  }

  isiklariAc(acik = true, titret = true) {
    this.isiklarAcik = acik;
    this.titreme = acik && titret ? 1.4 : 0;
  }

  /** Raftan alındıkça ürün sayısı azalır görünsün diye bir tanesini gizler. */
  urunAlindi(ad) {
    const g = this.urunMeshleri[ad];
    if (!g) return;
    const gorunur = g.children.filter((c) => c.visible);
    if (gorunur.length > 1) gorunur[gorunur.length - 1].visible = false;
  }

  doldur() {
    for (const g of Object.values(this.urunMeshleri)) g.children.forEach((c) => { c.visible = true; });
  }

  defterGoster(satirlar, baslik) {
    this.defterMat.map?.dispose();
    this.defterMat.map = defterSayfasi(satirlar, baslik);
    this.defterMat.needsUpdate = true;
  }

  kapiAcik(aci) {
    this.kapiKanat.rotation.y = -aci;
  }

  guncelle(dt, t) {
    if (this.titreme > 0) this.titreme -= dt;
    for (const f of this.floresanlar) {
      let g = this.isiklarAcik ? 6 : 0;
      // Floresan arada bir göz kırpar; titremede kesik kesik yanar.
      if (this.isiklarAcik && Math.sin(t * 0.7 + f.faz) > 0.995) g *= 0.3;
      if (this.titreme > 0 && Math.sin(t * 37 + f.faz) > 0) g *= 0.08;
      if (this.bozuk && Math.sin(t * 23 + f.faz * 3) > 0.6) g *= 0.15;
      f.isik.intensity = g;
      f.tup.material.emissiveIntensity = g * 0.3;
    }
    this.ampul.intensity = this.isiklarAcik ? 2.4 : (this.yalnizAmpul ? 2.2 : 0);
    this.ortam.intensity = this.isiklarAcik ? 0.22 : 0.05;
    this.sobaIsik.intensity = 1.2 + Math.sin(t * 7) * 0.15 + Math.sin(t * 13.3) * 0.1;
    this.cingirak.rotation.z *= 0.9;
  }

  cingir() {
    this.cingirak.rotation.z = 0.6;
  }
}
