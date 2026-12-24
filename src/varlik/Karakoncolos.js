// Karakoncolos: zemheri gecelerinde Balat'ın sokaklarına çıkan varlık.
// Oyunun başından beri köşelerden ve çatılardan oyuncuyu gözetler; bakılınca saklanır.
// Av gecesinde (ikinci bölümden sonra) sese ve ışığa gelir, dört ayak üstünde kovalar.
import * as THREE from 'three';
import { OYUNCU_YARICAP } from '../oyuncu/Oyuncu.js';
import { karakoncolosModeli, DURUS, duruşUygula, zemineOturt } from './model.js';

export const DURUM = {
  UYKU: 'uyku', // sahnede yok
  GIZLI: 'gizli', // görünmez; bir sonraki gözetleme yerini bekliyor
  IZLIYOR: 'izliyor', // bir köşeden ya da çatıdan bakıyor
  YAKLASIYOR: 'yaklasiyor', // bir ses duydu, oraya gidiyor
  KOVALIYOR: 'kovaliyor',
  ARIYOR: 'ariyor',
  CEKILIYOR: 'cekiliyor', // saklanmak için geri çekiliyor
  YAKALADI: 'yakaladi',
};

const HIZ = { yaklasiyor: 2.6, kovaliyor: 4.3, ariyor: 1.9, cekiliyor: 3.2 };
const YAKALAMA = 1.1;
const BAKIS_ACISI = 0.17; // radyan: oyuncu bu açıdan dar baktıysa "gördü" sayılır

export class Karakoncolos {
  /**
   * @param {object} p
   * @param {import('./YolAgi.js').YolAgi} p.ag
   * @param {{coz:Function, yukseklik:Function, gorusVar:Function}} p.dunya
   * @param {import('./Saklanma.js').Saklanma} [p.saklanma]
   * @param {(olay:string, veri?:object)=>void} p.olay
   */
  constructor({ ag, dunya, saklanma = null, olay, rnd = Math.random, model = true }) {
    this.ag = ag;
    this.dunya = dunya;
    this.saklanma = saklanma;
    this.olay = olay;
    this.rnd = rnd;
    this.model = model ? karakoncolosModeli() : new THREE.Group();
    this.model.visible = false;
    this.x = 0; this.z = 0; this.y = 0; this.vy = 0;
    this.yon = 0;
    this.durum = DURUM.UYKU;
    this.mod = 'izleyici'; // 'izleyici': yalnızca gözetler; 'avci': kovalar da
    this.yol = [];
    this.yer = null;
    this.sonGorulen = null;
    this.gormeSuresi = 0;
    this.bakilmaSuresi = 0;
    this.goruldu = false;
    this.kayipSure = 0;
    this.algiSayaci = 0;
    this.durumSuresi = 0;
    this.bekleme = 4;
    this.izlemeSuresi = 10;
    this.tepkiSuresi = 0;
    this.adimFazi = 0;
    this.seğirme = 1;
    this.fisiltiSayaci = 6;
    this.saldirganlik = 1;
    this.gorduMu = false;
    this.cekilmeHedefi = null;
  }

  get gorunur() {
    return this.model.visible;
  }

  uyandir(mod = 'izleyici', bekleme = 3) {
    this.mod = mod;
    this.bekleme = bekleme;
    this._gizlen();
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
    this.olay('durum', { onceki, yeni: d });
  }

  _gizlen(bekleme) {
    this.model.visible = false;
    this.yer = null;
    if (bekleme != null) this.bekleme = bekleme;
    this._durum(DURUM.GIZLI);
  }

  _yolKur(hx, hz) {
    const a = this.ag.enYakin(this.x, this.z), b = this.ag.enYakin(hx, hz);
    const yol = a >= 0 && b >= 0 ? this.ag.yol(a, b) : null;
    this.yol = yol ? this.ag.noktalar(yol) : [];
    this.yol.push([hx, hz]);
  }

  /** Oyuncu ona doğrudan bakıyor mu? (kamera yönü, baş noktası ve görüş hattı) */
  bakiliyorMu(o) {
    if (!this.model.visible) return false;
    const hx = this.yer?.kafaX ?? this.x, hz = this.yer?.kafaZ ?? this.z;
    const hy = (this.yer?.y ?? this.y) + (this.yer?.tur === 'cati' ? 1.1 : 1.9);
    const dx = hx - o.x, dy = hy - (o.y + 1.6), dz = hz - o.z;
    const d = Math.hypot(dx, dy, dz);
    if (d > (o.gorusMesafesi ?? 55)) return false;
    const b = o.bakis ? o.bakis() : { x: o.ileri().x, y: 0, z: o.ileri().z };
    const kos = (dx * b.x + dy * b.y + dz * b.z) / d;
    if (kos < Math.cos(BAKIS_ACISI + Math.min(0.25, 2 / d))) return false;
    return this.dunya.gorusVar(o.x, o.z, hx, hz);
  }

  /** Oyuncuyu görüyor mu? (yalnızca yerdeyken; gözetlerken zaten bakıyor) */
  _goruyor(o) {
    const dx = o.x - this.x, dz = o.z - this.z;
    const d = Math.hypot(dx, dz);
    if (d > 55) return false;
    if (!this.dunya.gorusVar(this.x, this.z, o.x, o.z)) return false;
    if (o.fenerAcik) {
      const f = o.ileri();
      const kosinus = (-dx * f.x - dz * f.z) / (d || 1);
      if (kosinus > 0.93 && d < 45) return true;
    }
    if (d > o.gorunurluk() * (0.85 + this.saldirganlik * 0.15)) return false;
    if (d < 3.2) return true;
    const bx = -Math.sin(this.yon), bz = -Math.cos(this.yon);
    return (dx * bx + dz * bz) / d > Math.cos(1.1);
  }

  /** Oyuncunun görmediği, ama yol ağı üstünde bir yerde belirir. */
  _gorunmedenBelir(o, rMin, rMax, arkada = false) {
    const f = o.ileri();
    for (let i = 0; i < 16; i++) {
      const n = this.ag.rastgeleDugum(o.x, o.z, rMin, rMax, this.rnd);
      if (n < 0) return false;
      const x = this.ag.x[n], z = this.ag.z[n];
      if (arkada && ((x - o.x) * f.x + (z - o.z) * f.z) > 0) continue;
      if (!this.dunya.gorusVar(x, z, o.x, o.z) || (arkada && i > 8)) {
        this.x = x; this.z = z; this.y = this.dunya.yukseklik(x, z); this.vy = 0;
        this.yol = [];
        this.yer = null;
        this.model.visible = true;
        return true;
      }
    }
    return false;
  }

  /** Oyun dışından: oyuncunun önündeki bir gözetleme yerine hemen geç (kesitler için). */
  gozetle(o, secenek = {}) {
    const yer = this.saklanma?.sec(o, this.dunya.gorusVar, this.rnd, secenek);
    if (yer) { this._yereGec(yer, o); return true; }
    return this._sokaktaBelir(o, Math.max(24, secenek.rMin ?? 28), Math.max(36, secenek.rMax ?? 44));
  }

  /** Saklanacak köşe yoksa: sokağın ilerisinde, sisin içinde dimdik durur. */
  _sokaktaBelir(o, rMin = 28, rMax = 44) {
    const f = o.ileri();
    let iyi = null, iyiPuan = -Infinity;
    for (let i = 0; i < 14; i++) {
      const n = this.ag.rastgeleDugum(o.x + f.x * (rMin + rMax) / 2, o.z + f.z * (rMin + rMax) / 2, 0, (rMax - rMin) / 2 + 6, this.rnd);
      if (n < 0) break;
      const x = this.ag.x[n], z = this.ag.z[n];
      const d = Math.hypot(x - o.x, z - o.z);
      if (d < rMin - 4 || d > rMax + 6) continue;
      const onde = ((x - o.x) * f.x + (z - o.z) * f.z) / d;
      if (onde < 0.5 || !this.dunya.gorusVar(o.x, o.z, x, z)) continue;
      const puan = onde + this.rnd() * 0.3;
      if (puan > iyiPuan) { iyiPuan = puan; iyi = [x, z]; }
    }
    if (!iyi) return false;
    this._yereGec({ tur: 'sokak', x: iyi[0], z: iyi[1], y: null, kafaX: iyi[0], kafaZ: iyi[1], egim: 0 }, o);
    this.izlemeSuresi = 5 + this.rnd() * 5;
    return true;
  }

  _yereGec(yer, o) {
    this.yer = yer;
    this.x = yer.x; this.z = yer.z;
    this.y = yer.y ?? this.dunya.yukseklik(yer.x, yer.z);
    this.vy = 0;
    this.yon = Math.atan2(-(o.x - this.x), -(o.z - this.z));
    this.goruldu = false;
    this.bakilmaSuresi = 0;
    this.tepkiSuresi = 0;
    this.izlemeSuresi = 7 + this.rnd() * 9;
    this.model.visible = true;
    this._durum(DURUM.IZLIYOR);
    if (this.model.userData.kafa) duruşUygula(this.model, yer.tur === 'cati' ? DURUS.comel : yer.tur === 'sokak' ? DURUS.dik : DURUS.izle, 1);
  }

  /** Bilmeceye doğru cevap verildi: geri çekilir ve uzun süre saklanır. */
  birak(o, bekleme = 22) {
    this.cekilmeHedefi = null;
    this._durum(DURUM.CEKILIYOR);
    this._cekilmeKur(o);
    this.sonrakiBekleme = bekleme;
  }

  _cekilmeKur(o) {
    // Oyuncudan uzaklaşan, görüş dışına çıkan bir nokta
    const dx = this.x - o.x, dz = this.z - o.z;
    const L = Math.hypot(dx, dz) || 1;
    if (this.yer?.tur === 'kose') {
      // Köşenin arkasına bir adım
      const ux = this.x - this.yer.kafaX, uz = this.z - this.yer.kafaZ;
      const uL = Math.hypot(ux, uz) || 1;
      this.cekilmeHedefi = [this.x + (ux / uL) * 1.6, this.z + (uz / uL) * 1.6];
    } else if (this.yer?.tur === 'cati') {
      this.cekilmeHedefi = [this.x + (dx / L) * 1.5, this.z + (dz / L) * 1.5];
    } else {
      const n = this.ag.rastgeleDugum(this.x + (dx / L) * 25, this.z + (dz / L) * 25, 0, 20, this.rnd);
      if (n >= 0) this._yolKur(this.ag.x[n], this.ag.z[n]);
      else this.cekilmeHedefi = [this.x + (dx / L) * 10, this.z + (dz / L) * 10];
    }
  }

  guncelle(dt, o) {
    if (this.durum === DURUM.UYKU) return;
    this.durumSuresi += dt;
    const dxo = o.x - this.x, dzo = o.z - this.z;
    const d = Math.hypot(dxo, dzo);
    let hareket = 0;

    if (this.durum === DURUM.YAKALADI) {
      this._canlandir(dt, 0, o);
      return;
    }

    if (this.durum === DURUM.GIZLI) {
      this.bekleme -= dt;
      // Avcıyken gizliyken bile kulağı açık: koşanı duyarsa arkasında belirir.
      if (this.mod === 'avci' && o.gurultu >= 20 && this.rnd() < dt * 0.35 * this.saldirganlik) {
        if (this._gorunmedenBelir(o, 26, 40, true)) {
          this.hedef = [o.x, o.z];
          this._durum(DURUM.YAKLASIYOR);
          this._yolKur(o.x, o.z);
          this.olay('duydu', { x: this.x, z: this.z });
          return;
        }
      }
      if (this.bekleme <= 0) {
        const yer = this.saklanma?.sec(o, this.dunya.gorusVar, this.rnd, this.mod === 'avci'
          ? { rMin: 8, rMax: 22 - this.saldirganlik * 1.5, catiOrani: 0.5 }
          : { rMin: 9, rMax: 19, catiOrani: 0.4 });
        if (yer) this._yereGec(yer, o);
        else if (this.mod === 'avci' && this.rnd() < 0.5 && this._gorunmedenBelir(o, 30, 50)) this._durum(DURUM.ARIYOR);
        else if (!this._sokaktaBelir(o)) this.bekleme = 2;
      }
      return;
    }

    if (this.durum === DURUM.IZLIYOR) {
      // Kendisine bakılmasını ölçer.
      if (this.bakiliyorMu(o)) {
        this.bakilmaSuresi += dt;
        if (!this.goruldu && this.bakilmaSuresi > 0.3) {
          this.goruldu = true;
          this.tepkiSuresi = 0.5 + this.rnd() * 0.9;
          this.olay('goruldu', { x: this.x, z: this.z, y: this.y, uzaklik: d, tur: this.yer?.tur });
        }
      }
      // Gözetlerken arada bir adını fısıldar.
      this.fisiltiSayaci -= dt;
      if (!this.goruldu && this.fisiltiSayaci < 0 && d < 30) {
        this.fisiltiSayaci = 9 + this.rnd() * 10;
        this.olay('fisilti', { x: this.x, z: this.z, y: this.y });
      }
      if (this.goruldu) {
        this.tepkiSuresi -= dt;
        if (this.tepkiSuresi <= 0) {
          const kovala = this.mod === 'avci' && this.rnd() < Math.min(0.85, 0.3 * this.saldirganlik + (o.akilKaybi || 0) * 0.4);
          if (kovala) this._kovalamayaBasla(o);
          else { this._durum(DURUM.CEKILIYOR); this._cekilmeKur(o); this.sonrakiBekleme = this.mod === 'avci' ? 6 + this.rnd() * 8 : 9 + this.rnd() * 10; }
        }
      } else if (d < (this.mod === 'avci' ? 6.5 : 8)) {
        if (this.mod === 'avci' && this.rnd() < 0.6) this._kovalamayaBasla(o);
        else { this._durum(DURUM.CEKILIYOR); this._cekilmeKur(o); this.sonrakiBekleme = 6; }
      } else if (this.durumSuresi > this.izlemeSuresi && !this.bakiliyorMu(o)) {
        this._gizlen(this.mod === 'avci' ? 3 + this.rnd() * 6 : 6 + this.rnd() * 10);
        return;
      }
      this.yon = Math.atan2(-(o.x - this.x), -(o.z - this.z));
      this._canlandir(dt, 0, o);
      return;
    }

    if (this.durum === DURUM.CEKILIYOR) {
      if (this.cekilmeHedefi) {
        const [hx, hz] = this.cekilmeHedefi;
        const ex = hx - this.x, ez = hz - this.z, L = Math.hypot(ex, ez);
        const s = Math.min(L, HIZ.cekiliyor * dt);
        if (L > 0.05) { this.x += (ex / L) * s; this.z += (ez / L) * s; hareket = s / dt; }
        if (L < 0.1 || this.durumSuresi > 1.2) { this._gizlen(this.sonrakiBekleme ?? 8); return; }
      } else {
        hareket = this._yuru(dt, HIZ.cekiliyor * 1.2);
        if (!this.yol.length || (this.durumSuresi > 3 && !this.dunya.gorusVar(this.x, this.z, o.x, o.z)) || this.durumSuresi > 8) {
          this._gizlen(this.sonrakiBekleme ?? 10);
          return;
        }
      }
      this._canlandir(dt, hareket, o);
      return;
    }

    // ---- yerdeki durumlar: algı (saniyede 6 kez)
    this.algiSayaci -= dt;
    if (this.algiSayaci <= 0) {
      this.algiSayaci = 1 / 6;
      const goruyor = this._goruyor(o);
      this.gorduMu = goruyor;
      if (goruyor) {
        this.gormeSuresi += 1 / 6;
        this.sonGorulen = [o.x, o.z];
        this.kayipSure = 0;
        const esik = d < 10 ? 0.15 : 0.55 / this.saldirganlik;
        if (this.durum !== DURUM.KOVALIYOR && this.gormeSuresi >= esik && this.mod === 'avci') this._kovalamayaBasla(o);
      } else {
        this.gormeSuresi = Math.max(0, this.gormeSuresi - 1 / 12);
        if (o.gurultu > 0 && d < o.gurultu * (0.8 + this.saldirganlik * 0.2) && this.durum !== DURUM.KOVALIYOR) {
          if (this.durum !== DURUM.YAKLASIYOR) this.olay('duydu', { x: this.x, z: this.z });
          this._durum(DURUM.YAKLASIYOR);
          this._yolKur(o.x, o.z);
        }
      }
    }

    let hiz = HIZ[this.durum] || 1.9;
    switch (this.durum) {
      case DURUM.YAKLASIYOR:
        if (!this.yol.length) this._durum(DURUM.ARIYOR);
        break;
      case DURUM.KOVALIYOR:
        hiz *= 0.92 + this.saldirganlik * 0.08;
        if (this.gorduMu) this.yol = [[o.x, o.z]];
        else {
          this.kayipSure += dt;
          if (!this.yol.length && this.sonGorulen) this._yolKur(...this.sonGorulen);
          if (this.kayipSure > 6) { this._durum(DURUM.ARIYOR); this.olay('kaybetti'); }
        }
        break;
      case DURUM.ARIYOR:
        if (!this.yol.length) {
          const n = this.ag.rastgeleDugum(this.x, this.z, 8, 30, this.rnd);
          if (n >= 0) this._yolKur(this.ag.x[n], this.ag.z[n]);
        }
        if (this.durumSuresi > 13) { this._durum(DURUM.CEKILIYOR); this._cekilmeKur(o); this.sonrakiBekleme = 8; }
        break;
    }

    // Çatıdan atladıysa düşer.
    const zemin = this.dunya.yukseklik(this.x, this.z);
    if (this.y > zemin + 0.05) {
      this.vy -= 22 * dt;
      this.y = Math.max(zemin, this.y + this.vy * dt);
      if (this.y === zemin) { this.olay('dustu', { x: this.x, z: this.z }); this.vy = 0; }
    } else this.y += (zemin - this.y) * (1 - Math.exp(-dt * 10));

    hareket = this._yuru(dt, hiz);

    if (d < YAKALAMA + OYUNCU_YARICAP && this.mod === 'avci' && Math.abs(this.y - (o.y ?? this.y)) < 1.5) {
      this._durum(DURUM.YAKALADI);
      this.olay('yakaladi');
    }
    this._canlandir(dt, hareket, o);
  }

  _kovalamayaBasla(o) {
    const catidan = this.yer?.tur === 'cati';
    if (catidan) {
      // Çatının kenarından sokağa atlar.
      this.x += this.yer.ox * 1.2; this.z += this.yer.oz * 1.2;
      this.vy = 2;
    }
    this.yer = null;
    this._durum(DURUM.KOVALIYOR);
    this.sonGorulen = [o.x, o.z];
    this.gorduMu = true;
    this.yol = [[o.x, o.z]];
    this.olay('ciglik', { x: this.x, z: this.z, y: this.y });
  }

  _yuru(dt, hiz) {
    if (!this.yol.length) return 0;
    const [hx, hz] = this.yol[0];
    const ex = hx - this.x, ez = hz - this.z;
    const L = Math.hypot(ex, ez);
    if (L < 0.6) { this.yol.shift(); return 0; }
    const hedefYon = Math.atan2(-ex, -ez);
    let fark = hedefYon - this.yon;
    fark = Math.atan2(Math.sin(fark), Math.cos(fark));
    this.yon += fark * (1 - Math.exp(-dt * (this.durum === DURUM.KOVALIYOR ? 10 : 5)));
    const s = Math.min(L, hiz * dt);
    const r = this.dunya.coz(this.x + (ex / L) * s, this.z + (ez / L) * s, 0.3);
    const hareket = Math.hypot(r.x - this.x, r.z - this.z) / Math.max(dt, 1e-4);
    if (hareket < hiz * 0.15 && this.durumSuresi > 1) this.yol.shift();
    this.x = r.x; this.z = r.z;
    return hareket;
  }

  // ---------------------------------------------------------------- canlandırma
  _canlandir(dt, hareket, o) {
    const m = this.model;
    const kosuyor = this.durum === DURUM.KOVALIYOR || (this.durum === DURUM.CEKILIYOR && hareket > 2.5);
    const yurur = hareket > 0.2;
    // Yürüyüş ve dörtnala döngüsü: adım sesleri modelden bağımsız
    if (yurur) {
      const onceki = this.adimFazi;
      this.adimFazi += dt * (kosuyor ? 2.6 : 1.1) * Math.PI;
      if (Math.floor(onceki / Math.PI) !== Math.floor(this.adimFazi / Math.PI)) {
        this.olay('adim', { x: this.x, z: this.z, y: this.y, kosu: kosuyor });
      }
    }
    if (!m.visible || !m.userData.kafa) {
      m.position.set(this.x, this.y, this.z);
      return;
    }
    const u = m.userData;
    let durus = DURUS.dik;
    if (this.durum === DURUM.YAKALADI) durus = DURUS.yakala;
    else if (kosuyor && yurur) durus = DURUS.kos;
    else if (this.durum === DURUM.IZLIYOR || (this.durum === DURUM.CEKILIYOR && !yurur)) durus = this.yer?.tur === 'cati' ? DURUS.comel : this.yer?.tur === 'sokak' ? DURUS.dik : DURUS.izle;
    const oran = 1 - Math.exp(-dt * (this.durum === DURUM.YAKALADI ? 14 : 7));
    duruşUygula(m, { ...durus, havada: true }, oran);

    // Yürüyüş ve dörtnala döngüsü
    if (yurur) {
      const f = this.adimFazi;
      if (kosuyor) {
        // Dörtnala: arka bacaklar birlikte, kollar birlikte, zıt fazda.
        const a = Math.sin(f), b = Math.sin(f + Math.PI);
        u.solBacak.uyluk.rotation.x += a * 0.55; u.sagBacak.uyluk.rotation.x += a * 0.5;
        u.solBacak.diz.rotation.x -= Math.max(0, a) * 0.5; u.sagBacak.diz.rotation.x -= Math.max(0, a) * 0.5;
        u.solKol.omuz.rotation.x += b * 0.6; u.sagKol.omuz.rotation.x += b * 0.55;
        u.solKol.dirsek.rotation.x -= Math.max(0, -b) * 0.6; u.sagKol.dirsek.rotation.x -= Math.max(0, -b) * 0.6;
        u.govde.rotation.x += Math.sin(f * 2) * 0.06;
      } else {
        const a = Math.sin(f);
        u.solBacak.uyluk.rotation.x += a * 0.35; u.sagBacak.uyluk.rotation.x -= a * 0.35;
        u.solKol.omuz.rotation.x -= a * 0.18; u.sagKol.omuz.rotation.x += a * 0.18;
        u.govde.rotation.z += Math.sin(f) * 0.06; // sendeleyerek
      }
    }
    zemineOturt(m);

    // Baş: oyuncuya döner; arada bir kemik kırılır gibi seğirir.
    let kafaY = 0, kafaZ = 0;
    if (this.durum === DURUM.IZLIYOR || this.gorduMu || this.durum === DURUM.YAKALADI) {
      const hedef = Math.atan2(-(o.x - this.x), -(o.z - this.z)) - this.yon;
      kafaY = Math.max(-1.4, Math.min(1.4, Math.atan2(Math.sin(hedef), Math.cos(hedef))));
    }
    this.seğirme -= dt;
    if (this.seğirme < 0) {
      kafaZ = (this.rnd() < 0.5 ? -1 : 1) * (0.6 + this.rnd() * 0.5);
      if (this.seğirme < -0.18) this.seğirme = 0.8 + this.rnd() * 3.5;
    }
    this.kafaYumusak = (this.kafaYumusak || 0) + (kafaY - (this.kafaYumusak || 0)) * (1 - Math.exp(-dt * 6));
    u.kafa.rotation.y += this.kafaYumusak;
    u.kafa.rotation.z += kafaZ;
    // Çene: gözetlerken dişlerini takırdatır.
    if (this.durum === DURUM.IZLIYOR) u.cene.rotation.x += Math.sin(performance.now() * 0.045) * 0.05;
    // Parmaklar: ayrı ayrı kıvrılıp açılır.
    const t = performance.now() / 1000;
    for (const kol of [u.solKol, u.sagKol]) {
      kol.parmaklar.forEach((zincir, i) => {
        const k = this.durum === DURUM.YAKALADI ? 0.15 : 0.25 + Math.max(0, Math.sin(t * (1.3 + i * 0.7) + i * 2)) * 0.5;
        zincir.forEach((e, j) => { if (j > 0 || i < 4) e.rotation.x = k * (j + 1) * 0.5; });
      });
    }

    // Köşeden bakarken bedeni köşenin dışına doğru yatar.
    let egimZ = 0;
    if (this.durum === DURUM.IZLIYOR && this.yer?.tur === 'kose') {
      const lx = Math.cos(this.yon), lz = -Math.sin(this.yon); // modelin yerel +X'i
      const s = (this.yer.kafaX - this.x) * lx + (this.yer.kafaZ - this.z) * lz;
      egimZ = s > 0 ? -0.5 : 0.5;
    }
    m.rotation.set(0, this.yon, egimZ);
    m.position.set(this.x, this.y, this.z);
  }
}
