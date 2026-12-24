// Sis Bekçisi: Balat'ın sokaklarını değneğini taşa vurarak dolaşan, ışığa ve sese gelen varlık.
// Davranışı basit bir durum makinesidir: devriye -> dinleme -> kovalama -> arama.
import * as THREE from 'three';
import { OYUNCU_YARICAP } from '../oyuncu/Oyuncu.js';

export const DURUM = {
  UYKU: 'uyku',
  DEVRIYE: 'devriye',
  DINLIYOR: 'dinliyor',
  KOVALIYOR: 'kovaliyor',
  ARIYOR: 'ariyor',
  YAKALADI: 'yakaladi',
};

const HIZ = { devriye: 1.2, dinliyor: 1.9, kovaliyor: 3.35, ariyor: 1.5 };
const YAKALAMA = 1.15;

/** Bekçinin bedeni: kodla kurulmuş uzun paltolu, yüzü bezle örtülü bir figür. */
export function bekciModeli() {
  const g = new THREE.Group();
  const palto = new THREE.MeshStandardMaterial({ color: 0x15130f, roughness: 1 });
  const ten = new THREE.MeshStandardMaterial({ color: 0xa79f90, roughness: 0.85 });
  const koyu = new THREE.MeshStandardMaterial({ color: 0x050404, roughness: 1 });
  const metal = new THREE.MeshStandardMaterial({ color: 0x2a2620, roughness: 0.5, metalness: 0.6 });
  const profil = [
    [0.0, 0.02], [0.44, 0.03], [0.4, 0.3], [0.33, 0.7], [0.27, 1.02], [0.29, 1.3], [0.33, 1.55], [0.36, 1.7], [0.3, 1.78], [0.13, 1.86], [0.0, 1.88],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const govde = new THREE.Mesh(new THREE.LatheGeometry(profil, 14), palto);
  govde.scale.set(1, 1, 0.78);
  g.add(govde);

  const kafa = new THREE.Group();
  kafa.position.set(0, 1.9, 0);
  const bas = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12), ten);
  bas.scale.set(0.92, 1.22, 0.96);
  bas.position.y = 0.12;
  kafa.add(bas);
  for (const s of [-1, 1]) {
    const goz = new THREE.Mesh(new THREE.CircleGeometry(0.026, 10), koyu);
    goz.position.set(s * 0.052, 0.15, -0.143);
    goz.rotation.y = Math.PI;
    kafa.add(goz);
  }
  const agiz = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.012), koyu);
  agiz.position.set(0, 0.05, -0.147);
  agiz.rotation.y = Math.PI;
  kafa.add(agiz);
  const kalpak = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.165, 0.17, 14), palto);
  kalpak.position.y = 0.3;
  kafa.add(kalpak);
  g.add(kafa);

  const kol = (taraf) => {
    const omuz = new THREE.Group();
    omuz.position.set(taraf * 0.36, 1.68, 0);
    const k = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 1.02, 8), palto);
    k.position.y = -0.5;
    omuz.add(k);
    const el = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), ten);
    el.scale.set(1, 1.6, 0.8);
    el.position.y = -1.04;
    omuz.add(el);
    g.add(omuz);
    return { omuz, el };
  };
  const sag = kol(1), sol = kol(-1);
  sag.omuz.rotation.z = 0.06;
  sol.omuz.rotation.z = -0.06;

  // Değnek: sağ elde, ucu yere vurur.
  const degnek = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.02, 1.2, 6), new THREE.MeshStandardMaterial({ color: 0x2b1f16, roughness: 0.8 }));
  degnek.geometry.translate(0, -0.6, 0);
  degnek.position.y = -1.0;
  sag.omuz.add(degnek);

  // Fener: sol elde, soğuk ve titrek bir ışık.
  const fener = new THREE.Group();
  fener.position.y = -1.18;
  sol.omuz.add(fener);
  const kafes = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.17, 0.12), metal);
  fener.add(kafes);
  const cam = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.1), new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0xbfe0c8, emissiveIntensity: 3 }));
  fener.add(cam);
  const isik = new THREE.PointLight(0xb9e2c9, 5, 16, 1.8);
  fener.add(isik);

  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData = { kafa, sag, sol, degnek, fener, isik, cam, agiz };
  return g;
}

export class Bekci {
  /**
   * @param {object} p
   * @param {import('./YolAgi.js').YolAgi} p.ag
   * @param {{coz:Function, yukseklik:Function, gorusVar:Function}} p.dunya
   * @param {(olay:string, veri?:object)=>void} p.olay ses ve oyun olayları
   */
  constructor({ ag, dunya, olay, rnd = Math.random }) {
    this.ag = ag;
    this.dunya = dunya;
    this.olay = olay;
    this.rnd = rnd;
    this.model = bekciModeli();
    this.model.visible = false;
    this.x = 0; this.z = 0; this.y = 0;
    this.yon = 0;
    this.durum = DURUM.UYKU;
    this.yol = [];
    this.hedef = null;
    this.sonGorulen = null;
    this.gormeSuresi = 0; // oyuncuyu ardışık görme süresi
    this.kayipSure = 0;
    this.algiSayaci = 0;
    this.adimSayaci = 0;
    this.adimFazi = 0;
    this.durumSuresi = 0;
    this.uzakSure = 0;
    this.kafaSeğirme = 0;
    this.saldirganlik = 1; // her sayfada artar
    this.gorduMu = false;
  }

  uyandir(x, z) {
    this.x = x; this.z = z;
    this.y = this.dunya.yukseklik(x, z);
    this.model.visible = true;
    this._durum(DURUM.DEVRIYE);
  }

  uyut() {
    this.model.visible = false;
    this._durum(DURUM.UYKU);
  }

  _durum(d) {
    if (this.durum === d) return;
    const onceki = this.durum;
    this.durum = d;
    this.durumSuresi = 0;
    this.yol = [];
    this.olay('bekciDurum', { onceki, yeni: d });
  }

  /** Yol ağı üzerinden hedefe yol planlar. */
  _yolKur(hx, hz) {
    const a = this.ag.enYakin(this.x, this.z), b = this.ag.enYakin(hx, hz);
    const yol = this.ag.yol(a, b);
    this.yol = yol ? this.ag.noktalar(yol) : [];
    this.yol.push([hx, hz]);
  }

  /** Oyuncuyu görüyor mu? */
  _goruyor(o) {
    const dx = o.x - this.x, dz = o.z - this.z;
    const d = Math.hypot(dx, dz);
    if (d > 55) return false;
    if (!this.dunya.gorusVar(this.x, this.z, o.x, o.z)) return false;
    // Oyuncu feneri bekçiye tutuyorsa çok uzaktan fark eder.
    if (o.fenerAcik) {
      const f = o.ileri();
      const kosinus = (-dx * f.x - dz * f.z) / (d || 1);
      if (kosinus > 0.93 && d < 45) return true;
    }
    if (d > o.gorunurluk() * (0.85 + this.saldirganlik * 0.15)) return false;
    if (d < 3.2) return true;
    const bx = -Math.sin(this.yon), bz = -Math.cos(this.yon);
    return (dx * bx + dz * bz) / d > Math.cos(1.05);
  }

  guncelle(dt, o) {
    if (this.durum === DURUM.UYKU) return;
    this.durumSuresi += dt;
    const dxo = o.x - this.x, dzo = o.z - this.z;
    const d = Math.hypot(dxo, dzo);

    if (this.durum === DURUM.YAKALADI) {
      this._model(dt, 0, o);
      return;
    }

    // ---- algı (saniyede 6 kez)
    this.algiSayaci -= dt;
    if (this.algiSayaci <= 0) {
      this.algiSayaci = 1 / 6;
      const goruyor = this._goruyor(o);
      this.gorduMu = goruyor;
      if (goruyor) {
        this.gormeSuresi += 1 / 6;
        this.sonGorulen = [o.x, o.z];
        this.kayipSure = 0;
        // Bir an görmek yetmez; uzaktaysa önce dönüp bakar.
        const esik = d < 10 ? 0.15 : 0.6 / this.saldirganlik;
        if (this.durum !== DURUM.KOVALIYOR && this.gormeSuresi >= esik) {
          this._durum(DURUM.KOVALIYOR);
          this.olay('duduk', { x: this.x, z: this.z });
        }
      } else {
        this.gormeSuresi = Math.max(0, this.gormeSuresi - 1 / 12);
        if (o.gurultu > 0 && d < o.gurultu * (0.8 + this.saldirganlik * 0.2) && this.durum !== DURUM.KOVALIYOR) {
          if (this.durum !== DURUM.DINLIYOR) this.olay('duydu', { x: this.x, z: this.z });
          this._durum(DURUM.DINLIYOR);
          this.hedef = [o.x, o.z];
          this._yolKur(o.x, o.z);
        }
      }
    }

    // ---- durum davranışları
    let hiz = HIZ[this.durum] || 1.2;
    switch (this.durum) {
      case DURUM.DEVRIYE: {
        if (!this.yol.length) {
          // Oyuncunun çevresinde dolaş: kaçınılmaz ama adil olsun.
          const n = this.ag.rastgeleDugum(o.x, o.z, 18, 60 / Math.sqrt(this.saldirganlik), this.rnd);
          if (n >= 0) this._yolKur(this.ag.x[n], this.ag.z[n]);
        }
        break;
      }
      case DURUM.DINLIYOR:
        if (!this.yol.length) this._durum(DURUM.ARIYOR);
        break;
      case DURUM.KOVALIYOR: {
        hiz *= 0.92 + this.saldirganlik * 0.08;
        if (this.gorduMu) {
          // doğrudan üstüne yürü
          this.yol = [[o.x, o.z]];
        } else {
          this.kayipSure += dt;
          if (!this.yol.length && this.sonGorulen) this._yolKur(...this.sonGorulen);
          if (this.kayipSure > 6) { this._durum(DURUM.ARIYOR); this.olay('kaybetti'); }
        }
        break;
      }
      case DURUM.ARIYOR: {
        if (!this.yol.length) {
          const n = this.ag.rastgeleDugum(this.x, this.z, 8, 30, this.rnd);
          if (n >= 0) this._yolKur(this.ag.x[n], this.ag.z[n]);
        }
        if (this.durumSuresi > 14) this._durum(DURUM.DEVRIYE);
        break;
      }
    }

    // ---- çok uzaklaştıysa sisin içinden yeniden belir
    if (this.durum === DURUM.DEVRIYE && d > 95) {
      this.uzakSure += dt;
      if (this.uzakSure > 12) { this.uzakSure = 0; this.sistenBelir(o); }
    } else this.uzakSure = 0;

    // ---- yürüme
    let hareket = 0;
    if (this.yol.length) {
      const [hx, hz] = this.yol[0];
      const ex = hx - this.x, ez = hz - this.z;
      const L = Math.hypot(ex, ez);
      if (L < 0.6) this.yol.shift();
      else {
        const hedefYon = Math.atan2(-ex, -ez);
        let fark = hedefYon - this.yon;
        fark = Math.atan2(Math.sin(fark), Math.cos(fark));
        this.yon += fark * (1 - Math.exp(-dt * (this.durum === DURUM.KOVALIYOR ? 9 : 4)));
        const s = Math.min(L, hiz * dt);
        const r = this.dunya.coz(this.x + (ex / L) * s, this.z + (ez / L) * s, 0.3);
        hareket = Math.hypot(r.x - this.x, r.z - this.z) / Math.max(dt, 1e-4);
        // takıldıysa yolu yenile
        if (hareket < hiz * 0.15 && this.durumSuresi > 1) this.yol.shift();
        this.x = r.x; this.z = r.z;
      }
    }
    this.y += (this.dunya.yukseklik(this.x, this.z) - this.y) * (1 - Math.exp(-dt * 10));

    // ---- yakalama
    if (d < YAKALAMA + OYUNCU_YARICAP && this.durum !== DURUM.UYKU) {
      this._durum(DURUM.YAKALADI);
      this.olay('yakaladi');
    }

    this._model(dt, hareket, o);
  }

  /** Oyuncunun görmediği bir yerde, 50-80 m ötede belirir. */
  sistenBelir(o) {
    for (let i = 0; i < 12; i++) {
      const n = this.ag.rastgeleDugum(o.x, o.z, 50, 80, this.rnd);
      if (n < 0) return;
      const x = this.ag.x[n], z = this.ag.z[n];
      if (!this.dunya.gorusVar(x, z, o.x, o.z)) {
        this.x = x; this.z = z; this.y = this.dunya.yukseklik(x, z);
        this.yol = [];
        return;
      }
    }
  }

  _model(dt, hareket, o) {
    const m = this.model;
    const u = m.userData;
    const yurur = hareket > 0.2;
    const adimHizi = this.durum === DURUM.KOVALIYOR ? 2.4 : 1.15;
    if (yurur) {
      const onceki = this.adimFazi;
      this.adimFazi += dt * adimHizi * Math.PI;
      // Değneğin taşa vurduğu an: her iki adımda bir.
      if (Math.floor(onceki / Math.PI) !== Math.floor(this.adimFazi / Math.PI)) {
        this.adimSayaci++;
        if (this.adimSayaci % 2 === 0 || this.durum === DURUM.KOVALIYOR) this.olay('vurus', { x: this.x, z: this.z, guc: this.durum === DURUM.KOVALIYOR ? 1 : 0.8 });
      }
    }
    const faz = this.adimFazi;
    m.position.set(this.x, this.y + (yurur ? Math.abs(Math.sin(faz)) * 0.04 : 0), this.z);
    m.rotation.y = this.yon;
    m.rotation.z = yurur ? Math.sin(faz) * 0.035 : 0;
    // Değnek ileri savrulur, vuruş anında yere iner.
    u.sag.omuz.rotation.x = 0.3 + Math.cos(faz * 2) * 0.12;
    u.degnek.rotation.x = 0.45 + Math.sin(faz * 2) * 0.2;
    u.sol.omuz.rotation.x = 0.22 + Math.sin(faz) * 0.06;
    // Kafa: oyuncuyu görünce ona döner; arada bir tekinsizce seğirir.
    this.kafaSeğirme -= dt;
    let kafaY = 0, kafaZ = 0;
    if (this.gorduMu || this.durum === DURUM.YAKALADI) {
      const hedef = Math.atan2(-(o.x - this.x), -(o.z - this.z)) - this.yon;
      kafaY = Math.atan2(Math.sin(hedef), Math.cos(hedef));
      kafaY = Math.max(-1.3, Math.min(1.3, kafaY));
    } else if (this.kafaSeğirme < 0) {
      if (this.kafaSeğirme < -0.25) this.kafaSeğirme = 2 + this.rnd() * 5;
      kafaZ = 0.5;
    }
    u.kafa.rotation.y += (kafaY - u.kafa.rotation.y) * (1 - Math.exp(-dt * 6));
    u.kafa.rotation.z += (kafaZ - u.kafa.rotation.z) * (1 - Math.exp(-dt * 20));
    // Fener titrer.
    const t = performance.now() / 1000;
    u.isik.intensity = 4.5 + Math.sin(t * 9.1) * 0.8 + Math.sin(t * 23.7) * 0.6;
  }
}
