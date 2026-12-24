// Sokak ağı: OSM yollarının paylaştığı düğümlerden kurulan bir graf.
// Bekçi devriye ve takipte bu ağ üzerinde A* ile yol bulur.
import { MekansalIzgara } from '../harita/mekansal.js';

class EnKucukYigin {
  constructor() { this.d = []; }
  get bos() { return this.d.length === 0; }
  ekle(oge, oncelik) {
    const d = this.d;
    d.push([oncelik, oge]);
    let i = d.length - 1;
    while (i > 0) {
      const u = (i - 1) >> 1;
      if (d[u][0] <= d[i][0]) break;
      [d[u], d[i]] = [d[i], d[u]];
      i = u;
    }
  }
  al() {
    const d = this.d;
    const ust = d[0];
    const son = d.pop();
    if (d.length) {
      d[0] = son;
      let i = 0;
      for (;;) {
        const l = i * 2 + 1, r = l + 1;
        let k = i;
        if (l < d.length && d[l][0] < d[k][0]) k = l;
        if (r < d.length && d[r][0] < d[k][0]) k = r;
        if (k === i) break;
        [d[k], d[i]] = [d[i], d[k]];
        i = k;
      }
    }
    return ust[1];
  }
}

export class YolAgi {
  /**
   * @param {{p: Float32Array|number[], n: number[], tur: string, alt?: boolean}[]} yollar
   * @param {(x:number,z:number)=>boolean} [yurunur] düğümün yürünebilir olup olmadığı
   */
  constructor(yollar, yurunur = () => true) {
    this.x = [];
    this.z = [];
    this.komsu = [];
    const harita = new Map();
    const dugum = (kimlik, x, z) => {
      if (harita.has(kimlik)) return harita.get(kimlik);
      const i = this.x.length;
      this.x.push(x);
      this.z.push(z);
      this.komsu.push([]);
      harita.set(kimlik, i);
      return i;
    };
    const yasak = new Set(['iskele', 'motorway', 'trunk']);
    for (const y of yollar) {
      if (yasak.has(y.tur) || y.alt) continue;
      let onceki = -1;
      for (let k = 0; k < y.n.length; k++) {
        const x = y.p[k * 2], z = y.p[k * 2 + 1];
        if (!yurunur(x, z)) { onceki = -1; continue; }
        const i = dugum(y.n[k], x, z);
        if (onceki >= 0 && onceki !== i) {
          const L = Math.hypot(this.x[i] - this.x[onceki], this.z[i] - this.z[onceki]);
          this.komsu[i].push([onceki, L]);
          this.komsu[onceki].push([i, L]);
        }
        onceki = i;
      }
    }
    this.izgara = new MekansalIzgara(24);
    for (let i = 0; i < this.x.length; i++) this.izgara.ekle(i, this.x[i], this.z[i], this.x[i], this.z[i]);
  }

  get boyut() {
    return this.x.length;
  }

  /** Noktaya en yakın düğüm (komşusu olan). */
  enYakin(x, z, menzil = 120) {
    let iyi = -1, iyiD = Infinity;
    for (let r = 24; r <= menzil; r *= 2) {
      for (const i of this.izgara.sorgula(x - r, z - r, x + r, z + r)) {
        if (!this.komsu[i].length) continue;
        const d = (this.x[i] - x) ** 2 + (this.z[i] - z) ** 2;
        if (d < iyiD) { iyiD = d; iyi = i; }
      }
      if (iyi >= 0) break;
    }
    return iyi;
  }

  /** A* ile iki düğüm arası en kısa yol; düğüm indeksleri dizisi ya da null. */
  yol(bas, son) {
    if (bas < 0 || son < 0) return null;
    if (bas === son) return [bas];
    const g = new Map([[bas, 0]]);
    const geldi = new Map();
    const acik = new EnKucukYigin();
    const h = (i) => Math.hypot(this.x[i] - this.x[son], this.z[i] - this.z[son]);
    acik.ekle(bas, h(bas));
    const kapali = new Set();
    while (!acik.bos) {
      const u = acik.al();
      if (u === son) {
        const r = [u];
        let c = u;
        while (geldi.has(c)) { c = geldi.get(c); r.push(c); }
        return r.reverse();
      }
      if (kapali.has(u)) continue;
      kapali.add(u);
      for (const [v, L] of this.komsu[u]) {
        const yeni = g.get(u) + L;
        if (yeni < (g.get(v) ?? Infinity)) {
          g.set(v, yeni);
          geldi.set(v, u);
          acik.ekle(v, yeni + h(v));
        }
      }
    }
    return null;
  }

  /** Yol düğümlerini [x,z] noktalarına çevirir. */
  noktalar(yol) {
    return yol.map((i) => [this.x[i], this.z[i]]);
  }

  /** Bir noktanın çevresinde, belirli uzaklık aralığında rastgele bir düğüm. */
  rastgeleDugum(x, z, enAz, enCok, rnd = Math.random) {
    const adaylar = this.izgara.sorgula(x - enCok, z - enCok, x + enCok, z + enCok)
      .filter((i) => {
        if (!this.komsu[i].length) return false;
        const d = Math.hypot(this.x[i] - x, this.z[i] - z);
        return d >= enAz && d <= enCok;
      });
    if (!adaylar.length) return this.enYakin(x, z, enCok * 2);
    return adaylar[Math.floor(rnd() * adaylar.length)];
  }
}
