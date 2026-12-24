// Izgara tabanlı mekansal dizin: binaları ve duvar parçalarını hücrelere yerleştirir.
// Çarpışma, görüş hattı ve nesne yerleştirme bunu kullanır. Three.js'ten bağımsız.
import { icinde, parcayaEnYakin, parcalarKesisir } from './geo.js';

export class MekansalIzgara {
  constructor(hucre = 16) {
    this.hucre = hucre;
    this.kovalar = new Map();
  }

  _anahtar(i, j) {
    return i * 73856093 ^ j * 19349663;
  }

  /** Bir nesneyi kapladığı kutunun tüm hücrelerine ekler. */
  ekle(nesne, minX, minZ, maxX, maxZ) {
    const h = this.hucre;
    for (let i = Math.floor(minX / h); i <= Math.floor(maxX / h); i++) {
      for (let j = Math.floor(minZ / h); j <= Math.floor(maxZ / h); j++) {
        const k = this._anahtar(i, j);
        let kova = this.kovalar.get(k);
        if (!kova) this.kovalar.set(k, (kova = []));
        kova.push(nesne);
      }
    }
  }

  /** Kutuyla kesişen hücrelerdeki nesneler (tekrarsız). */
  sorgula(minX, minZ, maxX, maxZ, cikti = []) {
    const h = this.hucre;
    const gorulen = new Set();
    for (let i = Math.floor(minX / h); i <= Math.floor(maxX / h); i++) {
      for (let j = Math.floor(minZ / h); j <= Math.floor(maxZ / h); j++) {
        const kova = this.kovalar.get(this._anahtar(i, j));
        if (!kova) continue;
        for (const n of kova) if (!gorulen.has(n)) { gorulen.add(n); cikti.push(n); }
      }
    }
    return cikti;
  }
}

/**
 * Engel dünyası: bina çokgenleri ve duvarlar doğru parçası olarak tutulur.
 * Oyuncu ve bekçi bir daire olarak bu parçalara çarpar.
 */
export class EngelDunyasi {
  constructor(hucre = 8) {
    this.parcalar = new MekansalIzgara(hucre);
    this.cokgenler = new MekansalIzgara(24);
    this.sayi = 0;
  }

  /** Kapalı halka (düz dizi) ekler; içine girilemez. */
  cokgenEkle(p, veri = null) {
    let minX = Infinity, minZ = Infinity, maxX = -Infinity, maxZ = -Infinity;
    const n = p.length / 2;
    for (let i = 0; i < n; i++) {
      const x = p[i * 2], z = p[i * 2 + 1];
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
      const j = (i + 1) % n;
      this.parcaEkle(x, z, p[j * 2], p[j * 2 + 1]);
    }
    this.cokgenler.ekle({ p, minX, minZ, maxX, maxZ, veri }, minX, minZ, maxX, maxZ);
  }

  /** Açık bir çizgiyi (duvar, çit) kalınlığı olan engel olarak ekler. */
  cizgiEkle(p, kalinlik = 0.4) {
    for (let i = 0; i + 3 < p.length; i += 2) this.parcaEkle(p[i], p[i + 1], p[i + 2], p[i + 3], kalinlik / 2);
  }

  parcaEkle(ax, az, bx, bz, yaricap = 0) {
    const s = { ax, az, bx, bz, r: yaricap };
    this.parcalar.ekle(s, Math.min(ax, bx) - yaricap, Math.min(az, bz) - yaricap, Math.max(ax, bx) + yaricap, Math.max(az, bz) + yaricap);
    this.sayi++;
  }

  /** Nokta bir binanın içinde mi? */
  icerde(x, z) {
    const adaylar = this.cokgenler.sorgula(x, z, x, z);
    for (const c of adaylar) {
      if (x < c.minX || x > c.maxX || z < c.minZ || z > c.maxZ) continue;
      if (icinde(x, z, c.p)) return c;
    }
    return null;
  }

  /**
   * Daireyi engellerden dışarı iter. Birkaç tur çözerek köşelerde titremeyi önler.
   * @returns {{x:number,z:number,carpti:boolean}}
   */
  coz(x, z, r) {
    let carpti = false;
    for (let tur = 0; tur < 4; tur++) {
      let itildi = false;
      const adaylar = this.parcalar.sorgula(x - r - 1, z - r - 1, x + r + 1, z + r + 1);
      for (const s of adaylar) {
        const q = parcayaEnYakin(x, z, s.ax, s.az, s.bx, s.bz);
        const sinir = r + s.r;
        if (q.d2 < sinir * sinir) {
          const d = Math.sqrt(q.d2);
          if (d > 1e-6) {
            const it = sinir - d;
            x += ((x - q.x) / d) * it;
            z += ((z - q.z) / d) * it;
          } else {
            // tam üstünde: parçanın normaline doğru it
            const nx = -(s.bz - s.az), nz = s.bx - s.ax, l = Math.hypot(nx, nz) || 1;
            x += (nx / l) * sinir;
            z += (nz / l) * sinir;
          }
          itildi = carpti = true;
        }
      }
      if (!itildi) break;
    }
    return { x, z, carpti };
  }

  /** İki nokta arasında engel var mı (görüş hattı). */
  gorusVar(ax, az, bx, bz) {
    const adaylar = this.parcalar.sorgula(Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz));
    for (const s of adaylar) {
      if (parcalarKesisir(ax, az, bx, bz, s.ax, s.az, s.bx, s.bz)) return false;
    }
    return true;
  }

  /** Noktanın en yakın engel parçasına uzaklığı (en çok `menzil`). */
  enYakinUzaklik(x, z, menzil = 4) {
    let m = menzil * menzil;
    for (const s of this.parcalar.sorgula(x - menzil, z - menzil, x + menzil, z + menzil)) {
      const q = parcayaEnYakin(x, z, s.ax, s.az, s.bx, s.bz);
      if (q.d2 < m) m = q.d2;
    }
    return Math.sqrt(m);
  }
}
