// Semt verisinden 3D şehri kurar: zemin, Haliç, binalar, çatılar, cami kubbe ve
// minareleri, surlar, ağaçlar, sokak lambaları ve tramvay rayları.
// Binalar 100 m'lik parçalara bölünür; her parça tek bir ağ (mesh) olur, böylece
// kamera dışında kalan parçalar çizilmez (frustum culling) ve çizim çağrısı az kalır.
import * as THREE from 'three';
import { GeoInsa } from './geoInsa.js';
import { EngelDunyasi } from './mekansal.js';
import { iceKaydir, icinde, agirlikMerkezi, icYaricap, alan, rastgele, karma } from './geo.js';
import { STIL, PENCERE_ARALIGI, KAT, cepheAtlasi, hale } from '../gorsel/dokular.js';
import { malzemeler, zeminMalzemesi, suMalzemesi } from '../gorsel/malzemeler.js';

const PARCA = 100;

/** Binanın cephe stilini türüne ve tohumuna göre seçer. */
export function stilSec(b) {
  const r = rastgele(b.tohum * 7919 + 13);
  const x = r();
  if (b.ad && /fener rum (lise|erkek)/i.test(b.ad)) return STIL.kiremit;
  switch (b.tur) {
    case 'cami': case 'turbe': case 'minare': return STIL.tas;
    case 'kilise': return x < 0.4 ? STIL.bizans : STIL.tas;
    case 'sinagog': return STIL.tas;
    case 'tarihi': case 'harabe': return x < 0.5 ? STIL.tas : x < 0.75 ? STIL.bizans : STIL.ahsap;
    case 'apartman': case 'ticari': return x < 0.6 ? STIL.beton : STIL.krem;
    case 'depo': return STIL.beton;
    case 'okul': return x < 0.5 ? STIL.krem : STIL.hardal;
  }
  // Konutlar: Balat'ın renkli sıvaları, ahşap evler ve araya sıkışmış beton apartmanlar.
  if (x < 0.13) return STIL.ahsap;
  if (x < 0.31) return STIL.beton;
  return [STIL.hardal, STIL.kiremit, STIL.camgobegi, STIL.mint, STIL.gulkurusu, STIL.krem][Math.floor(r() * 6)];
}

function catiTuru(b, stil) {
  if (b.cati === 'flat') return 'duz';
  if (b.cati) return 'egik';
  if (['cami', 'turbe', 'minare'].includes(b.tur)) return 'kursun';
  if (['apartman', 'ticari', 'depo', 'okul'].includes(b.tur) || stil === STIL.beton) return 'duz';
  return 'egik';
}

class Parca {
  constructor() {
    this.cephe = new GeoInsa({ stil: true });
    this.kiremit = new GeoInsa();
    this.duzCati = new GeoInsa();
    this.kursun = new GeoInsa();
    this.tas = new GeoInsa();
    this.altin = new GeoInsa();
  }
}

export class Sehir {
  /**
   * @param {ReturnType<import('./semtVerisi.js').semtiHazirla>} semt
   * @param {{kalite?: 'dusuk'|'yuksek'}} ayar
   */
  constructor(semt, ayar = {}) {
    this.semt = semt;
    this.kalite = ayar.kalite || 'yuksek';
    this.grup = new THREE.Group();
    this.grup.name = 'sehir';
    this.engeller = new EngelDunyasi();
    this.yer = semt.yukselti;
    this.lambalar = []; // {x,y,z, durum: 'acik'|'sonuk'|'titrek', faz}
    this.atlas = cepheAtlasi();
    this.m = malzemeler(this.atlas);
    this.su = suMalzemesi();
    this.parcalar = new Map();
    this._kur();
  }

  _parca(x, z) {
    const k = `${Math.floor(x / PARCA)},${Math.floor(z / PARCA)}`;
    if (!this.parcalar.has(k)) this.parcalar.set(k, new Parca());
    return this.parcalar.get(k);
  }

  _kur() {
    this._zemin();
    this._suYuzeyi();
    for (const b of this.semt.binalar) this._bina(b);
    this._iskeleler();
    this._duvarlar();
    this._rihtim();
    this._raylar();
    for (const [, p] of this.parcalar) this._parcaAglari(p);
    this._agaclar();
    this._sokakLambalari();
  }

  // ---------------------------------------------------------------- zemin
  _zeminMaskesi() {
    const s = this.semt.sinir;
    const olcek = this.kalite === 'yuksek' ? 1.5 : 0.8; // piksel / metre
    const w = Math.ceil((s.x1 - s.x0) * olcek), h = Math.ceil((s.z1 - s.z0) * olcek);
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    const yol = (p) => {
      ctx.beginPath();
      for (let i = 0; i < p.length; i += 2) {
        const x = (p[i] - s.x0) * olcek, z = (p[i + 1] - s.z0) * olcek;
        i ? ctx.lineTo(x, z) : ctx.moveTo(x, z);
      }
    };
    for (const a of this.semt.alanlar) {
      if (!['park', 'cim', 'mezarlik', 'koru', 'saha'].includes(a.tur)) continue;
      yol(a.p);
      ctx.closePath();
      ctx.fillStyle = a.tur === 'saha' ? 'rgb(90,0,0)' : 'rgb(0,230,0)';
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const asfaltTurleri = new Set(['primary', 'primary_link', 'secondary', 'secondary_link', 'trunk', 'trunk_link', 'tertiary', 'tertiary_link', 'motorway', 'unclassified']);
    const siralanmis = [...this.semt.yollar].filter((y) => !y.alt && y.tur !== 'iskele').sort((a, b) => a.w - b.w);
    for (const y of siralanmis) {
      yol(y.p);
      ctx.lineWidth = y.w * olcek;
      ctx.strokeStyle = asfaltTurleri.has(y.tur) ? '#ff0000' : y.tur === 'path' ? '#000030' : '#0000ff';
      ctx.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.NoColorSpace;
    t.flipY = false; // kanvasın üstü (z0) dokunun v=0'ı olsun
    t.anisotropy = 4;
    this.maskeKanvasi = c;
    return t;
  }

  _zemin() {
    const y = this.yer;
    const s = this.semt.sinir;
    const maske = this._zeminMaskesi();
    this.zeminMalzemesi = zeminMalzemesi(maske, { x: s.x0, z: s.z0 }, { x: s.x1 - s.x0, z: s.z1 - s.z0 });
    // Zemini parçalara böl: her parça kendi ızgarası.
    const adim = PARCA / y.hucre;
    for (let pj = 0; pj < y.gz - 1; pj += adim) {
      for (let pi = 0; pi < y.gx - 1; pi += adim) {
        const g = new GeoInsa();
        const ni = Math.min(adim, y.gx - 1 - pi), nj = Math.min(adim, y.gz - 1 - pj);
        let karaVar = false;
        for (let j = 0; j <= nj; j++) for (let i = 0; i <= ni; i++) {
          const gi = pi + i, gj = pj + j;
          const x = y.x0 + gi * y.hucre, z = y.z0 + gj * y.hucre;
          const h = y.veri[gj * y.gx + gi];
          if (h > -1) karaVar = true;
          // normal: merkezi fark
          const hl = y.veri[gj * y.gx + Math.max(0, gi - 1)], hr = y.veri[gj * y.gx + Math.min(y.gx - 1, gi + 1)];
          const hd = y.veri[Math.max(0, gj - 1) * y.gx + gi], hu = y.veri[Math.min(y.gz - 1, gj + 1) * y.gx + gi];
          const n = new THREE.Vector3(hl - hr, 2 * y.hucre, hd - hu).normalize();
          g.nokta(x, h, z, n.x, n.y, n.z, x / 3, z / 3);
        }
        if (!karaVar) continue;
        const sat = ni + 1;
        for (let j = 0; j < nj; j++) for (let i = 0; i < ni; i++) {
          const a = j * sat + i, b = a + 1, c = a + sat, d = c + 1;
          g.ucgen(a, c, b);
          g.ucgen(b, c, d);
        }
        const mesh = new THREE.Mesh(g.geometri(), this.zeminMalzemesi);
        mesh.receiveShadow = true;
        mesh.name = 'zemin';
        this.grup.add(mesh);
      }
    }
  }

  _suYuzeyi() {
    const s = this.semt.sinir;
    const g = new THREE.PlaneGeometry(s.x1 - s.x0 + 1600, s.z1 - s.z0 + 1600, 1, 1);
    g.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(g, this.su);
    m.position.set((s.x0 + s.x1) / 2, 0, (s.z0 + s.z1) / 2);
    m.receiveShadow = true;
    m.name = 'su';
    this.grup.add(m);
  }

  // ---------------------------------------------------------------- binalar
  _bina(b) {
    const p = b.p;
    const n = p.length / 2;
    const [cx, cz] = agirlikMerkezi(p);
    const parca = this._parca(cx, cz);
    const stil = stilSec(b);
    let enAz = Infinity, toplam = 0;
    for (let i = 0; i < n; i++) {
      const h = this.yer.h(p[i * 2], p[i * 2 + 1]);
      if (h < enAz) enAz = h;
      toplam += h;
    }
    const zemin = Math.max(0.3, toplam / n);
    const alt = Math.min(enAz, zemin) - 1.2 + b.taban;
    const ust = zemin + b.h;
    b.zemin = zemin;
    b.ust = ust;
    if (b.tur !== 'sundurma') this.engeller.cokgenEkle(p, b);
    if (b.d) for (const d of b.d) this.engeller.cokgenEkle(d, b);

    const halkalar = [p, ...(b.d || [])];
    // İbadet yerlerinde kat yok: tek, yüksek bir hacim ve uzun pencereler.
    const katBoyu = ['cami', 'kilise', 'sinagog', 'turbe'].includes(b.tur) ? Math.max(KAT, Math.min((ust - zemin) / 2, 5.5)) : KAT;
    for (const h of halkalar) this._duvarHalkasi(parca.cephe, h, alt, ust, zemin, stil, b.tohum, katBoyu);

    const tur = catiTuru(b, stil);
    if (tur === 'egik' && !b.d) {
      if (!this._egikCati(parca.kiremit, p, ust)) this._duzCati(parca.duzCati, p, b.d, ust, true, parca.cephe, stil, b.tohum, zemin);
    } else if (tur === 'kursun') {
      this._duzCati(parca.kursun, p, b.d, ust, false);
    } else {
      this._duzCati(parca.duzCati, p, b.d, ust, true, parca.cephe, stil, b.tohum, zemin);
    }

    const a = alan(p);
    if (b.tur === 'cami' && a > 45) this._cami(parca, b, p, cx, cz, ust, a);
    else if (b.tur === 'turbe' && a > 12) this._kubbe(parca, p, cx, cz, ust, 0.85, false);
    else if (b.tur === 'kilise' && a > 180) this._kubbe(parca, p, cx, cz, ust + Math.min(3, Math.sqrt(a) * 0.15), 0.35, true);
    else if (b.tur === 'minare') this._minare(parca, cx, cz, zemin, ust);
  }

  _duvarHalkasi(g, p, alt, ust, zemin, stil, tohum, katBoyu = KAT) {
    const n = p.length / 2;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const ax = p[i * 2], az = p[i * 2 + 1], bx = p[j * 2], bz = p[j * 2 + 1];
      const ex = bx - ax, ez = bz - az, L = Math.hypot(ex, ez);
      if (L < 0.05) continue;
      // Pozitif alanlı halkada dış normal (ez, -ex).
      const nx = ez / L, nz = -ex / L;
      const bolme = Math.max(1, Math.round(L / PENCERE_ARALIGI));
      const u1 = L < 1.4 ? L / PENCERE_ARALIGI : bolme;
      const v0 = (alt - zemin) / katBoyu, v1 = (ust - zemin) / katBoyu;
      g.dortgen(
        [[ax, alt, az], [bx, alt, bz], [bx, ust, bz], [ax, ust, az]],
        [nx, 0, nz],
        [[0, v0], [u1, v0], [u1, v1], [0, v1]],
        stil, (tohum + i * 31) % 997,
      );
    }
  }

  /** Kırma çatı: kenardan içe doğru yükselen eğimli şerit ve üstte küçük düz sırt. */
  _egikCati(g, p, ust) {
    const ic = (() => {
      const [cx, cz] = agirlikMerkezi(p);
      const r = icinde(cx, cz, p) ? icYaricap(p, cx, cz) : 2;
      let d = Math.min(r * 0.85, 4.5);
      while (d > 0.6) {
        const q = iceKaydir(p, d);
        if (q) return { q, d };
        d *= 0.7;
      }
      return null;
    })();
    if (!ic) return false;
    const sacak = iceKaydir(p, -0.35) || p;
    const yuk = ic.d * 0.55;
    const n = p.length / 2;
    const bas = (k) => [sacak[k * 2], ust - 0.12, sacak[k * 2 + 1]];
    const tep = (k) => [ic.q[k * 2], ust + yuk, ic.q[k * 2 + 1]];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const a = bas(i), b = bas(j), c = tep(j), d = tep(i);
      const e1 = [b[0] - a[0], 0, b[2] - a[2]];
      const L = Math.hypot(e1[0], e1[2]);
      if (L < 0.05) continue;
      // eğimli yüzün normali
      const ux = c[0] - b[0] + d[0] - a[0], uy = 2 * yuk, uz = c[2] - b[2] + d[2] - a[2];
      const nx = e1[1] * uz - e1[2] * uy, ny = e1[2] * ux - e1[0] * uz, nz = e1[0] * uy - e1[1] * ux;
      const nl = Math.hypot(nx, ny, nz) || 1;
      let N = [nx / nl, ny / nl, nz / nl];
      if (N[1] < 0) N = [-N[0], -N[1], -N[2]];
      const egimBoyu = Math.hypot(ic.d, yuk) / 1.6;
      g.dortgen([a, b, c, d], N, [[0, 0], [L / 1.6, 0], [L / 1.6, egimBoyu], [0, egimBoyu]]);
    }
    this._kapak(g, ic.q, null, ust + yuk, 1.6);
    return true;
  }

  /** Çokgeni üçgenleyip yatay bir kapak olarak ekler. */
  _kapak(g, p, delikler, y, uvOlcek = 2) {
    const v2 = (q) => {
      const r = [];
      for (let i = 0; i < q.length; i += 2) r.push(new THREE.Vector2(q[i], q[i + 1]));
      return r;
    };
    const dis = v2(p);
    const ic = (delikler || []).map(v2);
    const ucgenler = THREE.ShapeUtils.triangulateShape(dis, ic);
    const hepsi = dis.concat(...ic);
    const bas = g.kose;
    for (const v of hepsi) g.nokta(v.x, y, v.y, 0, 1, 0, v.x / uvOlcek, v.y / uvOlcek);
    for (const t of ucgenler) {
      // yukarı bakan yüz için sarımı kontrol et
      const a = hepsi[t[0]], b = hepsi[t[1]], c = hepsi[t[2]];
      const cr = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
      // x-z düzleminde (z güney) yukarı normal için cr < 0 olmalı
      if (cr < 0) g.ucgen(bas + t[0], bas + t[1], bas + t[2]);
      else g.ucgen(bas + t[0], bas + t[2], bas + t[1]);
    }
  }

  _duzCati(g, p, delikler, ust, korkuluk, cephe, stil, tohum, zemin) {
    this._kapak(g, p, delikler, ust);
    if (korkuluk && cephe) {
      // alçak parapet: cephe dokusunun en üst şeridi gibi görünür
      const n = p.length / 2;
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const ax = p[i * 2], az = p[i * 2 + 1], bx = p[j * 2], bz = p[j * 2 + 1];
        const L = Math.hypot(bx - ax, bz - az);
        if (L < 0.05) continue;
        const nx = (bz - az) / L, nz = -(bx - ax) / L;
        // iç yüz (çatıdan bakınca)
        g.dortgen([[bx, ust, bz], [ax, ust, az], [ax, ust + 0.7, az], [bx, ust + 0.7, bz]], [-nx, 0, -nz], [[0, 0], [L / 2, 0], [L / 2, 0.35], [0, 0.35]]);
      }
      this._duvarHalkasi(cephe, p, ust, ust + 0.7, zemin + KAT * 0.97, stil, tohum);
    }
  }

  _kubbe(parca, p, cx, cz, y, oran, kasnak) {
    if (!icinde(cx, cz, p)) return 0;
    const r = Math.min(icYaricap(p, cx, cz) * oran, 11);
    if (r < 1.4) return 0;
    const m = new THREE.Matrix4();
    let taban = y;
    if (kasnak) {
      const k = new THREE.CylinderGeometry(r * 1.02, r * 1.02, r * 0.4, 20, 1, true);
      m.makeTranslation(cx, y + r * 0.2, cz);
      parca.tas.geometriEkle(k, m);
      taban = y + r * 0.4;
    }
    const kubbe = new THREE.SphereGeometry(r, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2);
    m.makeTranslation(cx, taban, cz);
    parca.kursun.geometriEkle(kubbe, m);
    // alem
    const alem = new THREE.ConeGeometry(0.12, 1.2, 6);
    m.makeTranslation(cx, taban + r + 0.6, cz);
    parca.altin.geometriEkle(alem, m);
    return taban + r;
  }

  _cami(parca, b, p, cx, cz, ust, a) {
    const tepe = this._kubbe(parca, p, cx, cz, ust, a > 120 ? 0.82 : 0.7, a > 120) || ust;
    if (a < 70) return;
    // Minare: ağırlık merkezinden en uzak köşenin biraz içine.
    let enUzak = 0, mx = cx, mz = cz;
    for (let i = 0; i < p.length; i += 2) {
      const d = Math.hypot(p[i] - cx, p[i + 1] - cz);
      if (d > enUzak) { enUzak = d; mx = p[i]; mz = p[i + 1]; }
    }
    const k = Math.min(1.6, enUzak * 0.25) / enUzak;
    mx += (cx - mx) * k;
    mz += (cz - mz) * k;
    const boy = Math.min(42, Math.max(tepe - b.zemin + 12, 22 + Math.sqrt(a) * 0.4));
    this._minare(parca, mx, mz, b.zemin, b.zemin + boy);
  }

  _minare(parca, x, z, zemin, tepe) {
    const m = new THREE.Matrix4();
    const H = tepe - zemin;
    const kaide = new THREE.BoxGeometry(2.6, 6, 2.6);
    m.makeTranslation(x, zemin + 3, z);
    parca.tas.geometriEkle(kaide, m);
    const govde1 = new THREE.CylinderGeometry(0.95, 1.1, H * 0.72 - 6, 12, 1, true);
    m.makeTranslation(x, zemin + 6 + (H * 0.72 - 6) / 2, z);
    parca.tas.geometriEkle(govde1, m);
    const serefe = new THREE.CylinderGeometry(1.55, 1.0, 0.7, 12);
    m.makeTranslation(x, zemin + H * 0.72 + 0.35, z);
    parca.tas.geometriEkle(serefe, m);
    const korkuluk = new THREE.CylinderGeometry(1.55, 1.55, 0.9, 12, 1, true);
    m.makeTranslation(x, zemin + H * 0.72 + 1.15, z);
    parca.tas.geometriEkle(korkuluk, m);
    const govde2 = new THREE.CylinderGeometry(0.8, 0.85, H * 0.16, 12, 1, true);
    m.makeTranslation(x, zemin + H * 0.72 + H * 0.08, z);
    parca.tas.geometriEkle(govde2, m);
    const kulah = new THREE.ConeGeometry(0.95, H * 0.12 + 1.5, 12);
    m.makeTranslation(x, zemin + H * 0.88 + (H * 0.12 + 1.5) / 2, z);
    parca.kursun.geometriEkle(kulah, m);
    const alem = new THREE.ConeGeometry(0.1, 1.4, 6);
    m.makeTranslation(x, tepe + 2.1, z);
    parca.altin.geometriEkle(alem, m);
  }

  // ---------------------------------------------------------------- surlar, duvarlar
  _duvarlar() {
    for (const d of this.semt.duvarlar) {
      const kalinlik = d.tur === 'sur' ? 4 : d.tur === 'duvar' ? 0.5 : 0.08;
      const p = d.p;
      this.engeller.cizgiEkle(p, Math.max(0.3, kalinlik));
      for (let i = 0; i + 3 < p.length; i += 2) {
        const ax = p[i], az = p[i + 1], bx = p[i + 2], bz = p[i + 3];
        const L = Math.hypot(bx - ax, bz - az);
        if (L < 0.1) continue;
        const parca = this._parca((ax + bx) / 2, (az + bz) / 2);
        const g = d.tur === 'cit' ? parca.altin : parca.tas;
        const hy = Math.min(this.yer.h(ax, az), this.yer.h(bx, bz));
        const kutu = new THREE.BoxGeometry(L + kalinlik * 0.5, d.h + 1, kalinlik, 1, 1, 1);
        // UV'yi duvar boyuna ölçekle
        const uv = kutu.attributes.uv;
        for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * L / 4, uv.getY(k) * d.h / 4);
        const m = new THREE.Matrix4().makeRotationY(-Math.atan2(bz - az, bx - ax));
        m.setPosition((ax + bx) / 2, hy + (d.h + 1) / 2 - 1, (az + bz) / 2);
        if (d.tur === 'cit') { this._cit(parca, ax, az, bx, bz, hy, d.h); continue; }
        g.geometriEkle(kutu, m);
        if (d.tur === 'sur') {
          // mazgallar
          for (let t = 1.2; t < L - 0.6; t += 2.4) {
            const mx = ax + ((bx - ax) * t) / L, mz = az + ((bz - az) * t) / L;
            const mazgal = new THREE.BoxGeometry(1.2, 1.4, kalinlik * 0.9);
            const mm = new THREE.Matrix4().makeRotationY(-Math.atan2(bz - az, bx - ax));
            mm.setPosition(mx, hy + d.h + 0.7, mz);
            g.geometriEkle(mazgal, mm);
          }
        }
      }
    }
  }

  _cit(parca, ax, az, bx, bz, y, h) {
    const L = Math.hypot(bx - ax, bz - az);
    const m = new THREE.Matrix4();
    for (let t = 0; t <= L; t += 0.18) {
      const x = ax + ((bx - ax) * t) / L, z = az + ((bz - az) * t) / L;
      const c = new THREE.BoxGeometry(0.035, h, 0.035);
      m.makeTranslation(x, y + h / 2, z);
      parca.duzCati.geometriEkle(c, m);
    }
    for (const yy of [0.15, h - 0.1]) {
      const kiris = new THREE.BoxGeometry(L, 0.05, 0.05);
      m.makeRotationY(-Math.atan2(bz - az, bx - ax)).setPosition((ax + bx) / 2, y + yy, (az + bz) / 2);
      parca.duzCati.geometriEkle(kiris, m);
    }
  }

  /** Kıyı boyunca taş rıhtım: suya düşmeyi engeller, kıyıyı düzgün gösterir. */
  _rihtim() {
    for (const p of this.semt.kiyi || []) {
      for (let i = 0; i + 3 < p.length; i += 2) {
        const ax = p[i], az = p[i + 1], bx = p[i + 2], bz = p[i + 3];
        const L = Math.hypot(bx - ax, bz - az);
        if (L < 0.05) continue;
        // kıyıda kara solda: rıhtım duvarını biraz kara tarafına al
        const nx = (bz - az) / L, nz = -(bx - ax) / L; // sağ (su) yönü
        const parca = this._parca((ax + bx) / 2, (az + bz) / 2);
        const y0 = -3, y1 = Math.max(1.3, Math.min(this.yer.h(ax - nx * 3, az - nz * 3), this.yer.h(bx - nx * 3, bz - nz * 3)) + 0.4);
        parca.tas.dortgen([[ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az]], [nx, 0, nz], [[0, 0], [L / 4, 0], [L / 4, (y1 - y0) / 4], [0, (y1 - y0) / 4]]);
        // üst taş (bordür)
        parca.tas.dortgen([[ax, y1, az], [bx, y1, bz], [bx - nx * 0.6, y1, bz - nz * 0.6], [ax - nx * 0.6, y1, az - nz * 0.6]], [0, 1, 0], [[0, 0], [L / 4, 0], [L / 4, 0.15], [0, 0.15]]);
        if (!this.iskeleUzerinde(ax, az, bx, bz)) this.engeller.parcaEkle(ax - nx * 0.3, az - nz * 0.3, bx - nx * 0.3, bz - nz * 0.3, 0.25);
      }
    }
  }

  iskeleUzerinde(ax, az, bx, bz) {
    const mx = (ax + bx) / 2, mz = (az + bz) / 2;
    return (this.iskeleAlanlari || []).some((p) => {
      for (let i = 0; i < p.length; i += 2) if (Math.hypot(p[i] - mx, p[i + 1] - mz) < 12) return true;
      return false;
    });
  }

  _raylar() {
    const g = new GeoInsa();
    for (const r of this.semt.raylar) {
      for (let i = 0; i + 3 < r.length; i += 2) {
        const ax = r[i], az = r[i + 1], bx = r[i + 2], bz = r[i + 3];
        const L = Math.hypot(bx - ax, bz - az);
        if (L < 0.05) continue;
        const nx = -(bz - az) / L, nz = (bx - ax) / L;
        for (const o of [-0.72, 0.72]) {
          const y0 = this.yer.h(ax, az) + 0.06, y1 = this.yer.h(bx, bz) + 0.06;
          const w = 0.035;
          g.dortgen(
            [[ax + nx * (o - w), y0, az + nz * (o - w)], [bx + nx * (o - w), y1, bz + nz * (o - w)], [bx + nx * (o + w), y1, bz + nz * (o + w)], [ax + nx * (o + w), y0, az + nz * (o + w)]],
            [0, 1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]],
          );
        }
      }
    }
    if (!g.bos()) this.grup.add(new THREE.Mesh(g.geometri(), this.m.ray));
  }

  _iskeleler() {
    const g = new GeoInsa();
    this.iskeleAlanlari = [];
    for (const a of this.semt.alanlar) {
      if (a.tur !== 'iskele') continue;
      this.iskeleAlanlari.push(a.p);
      this._kapak(g, a.p, null, 0.9, 3);
      const n = a.p.length / 2;
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const ax = a.p[i * 2], az = a.p[i * 2 + 1], bx = a.p[j * 2], bz = a.p[j * 2 + 1];
        const L = Math.hypot(bx - ax, bz - az);
        if (L < 0.05) continue;
        g.dortgen([[ax, -1.5, az], [bx, -1.5, bz], [bx, 0.9, bz], [ax, 0.9, az]], [(bz - az) / L, 0, -(bx - ax) / L], [[0, 0], [L / 3, 0], [L / 3, 0.8], [0, 0.8]]);
      }
    }
    for (const y of this.semt.yollar) {
      if (y.tur !== 'iskele') continue;
      const p = y.p;
      for (let i = 0; i + 3 < p.length; i += 2) {
        const ax = p[i], az = p[i + 1], bx = p[i + 2], bz = p[i + 3];
        const L = Math.hypot(bx - ax, bz - az);
        const nx = -(bz - az) / L * y.w / 2, nz = (bx - ax) / L * y.w / 2;
        const dortgen = [ax + nx, az + nz, bx + nx, bz + nz, bx - nx, bz - nz, ax - nx, az - nz];
        this.iskeleAlanlari.push(dortgen);
        this._kapak(g, alan(dortgen) > 0 ? dortgen : dortgen, null, 0.9, 3);
      }
    }
    if (!g.bos()) {
      const m = new THREE.Mesh(g.geometri(), this.m.iskele);
      m.receiveShadow = true;
      this.grup.add(m);
    }
  }

  /** Nokta bir isknazifen üstünde mi (suyun üstünde yürünebilir). */
  iskelede(x, z) {
    return this.iskeleAlanlari.some((p) => icinde(x, z, p));
  }

  /** Oyuncu ve bekçi için zemin yüksekliği: iskelede iskele yüzeyi, değilse arazi. */
  yukseklik(x, z) {
    const h = this.yer.h(x, z);
    if (h < 0.9 && this.iskelede(x, z)) return 0.9;
    return h;
  }

  /** Yürünebilir mi: binada değil, suda değil (iskele hariç), harita içinde. */
  yurunur(x, z) {
    const s = this.semt.sinir;
    if (x < s.x0 + 5 || x > s.x1 - 5 || z < s.z0 + 5 || z > s.z1 - 5) return false;
    if (this.yer.h(x, z) < 0.25 && !this.iskelede(x, z)) return false;
    return !this.engeller.icerde(x, z);
  }

  _parcaAglari(p) {
    const ekle = (g, m, golge = true) => {
      if (g.bos()) return;
      const mesh = new THREE.Mesh(g.geometri(), m);
      mesh.castShadow = golge;
      mesh.receiveShadow = true;
      this.grup.add(mesh);
    };
    ekle(p.cephe, this.m.cephe);
    ekle(p.kiremit, this.m.kiremit);
    ekle(p.duzCati, this.m.duzCati);
    ekle(p.kursun, this.m.kursun);
    ekle(p.tas, this.m.tas);
    ekle(p.altin, this.m.altin, false);
  }

  // ---------------------------------------------------------------- ağaçlar
  _agacGeometrisi(tohum) {
    const r = rastgele(tohum);
    const g = new GeoInsa();
    const m = new THREE.Matrix4();
    const dal = (x, y, z, yon, boy, kalin, derin) => {
      const silindir = new THREE.CylinderGeometry(kalin * 0.65, kalin, boy, derin > 2 ? 5 : 3, 1, true);
      silindir.translate(0, boy / 2, 0);
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), yon);
      m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, 1, 1));
      g.geometriEkle(silindir, m);
      if (derin === 0 || kalin < 0.03) return;
      const ux = x + yon.x * boy, uy = y + yon.y * boy, uz = z + yon.z * boy;
      const adet = derin > 2 ? 3 : 2;
      for (let i = 0; i < adet; i++) {
        const yeni = yon.clone().add(new THREE.Vector3((r() - 0.5) * 1.3, r() * 0.5, (r() - 0.5) * 1.3)).normalize();
        dal(ux, uy, uz, yeni, boy * (0.62 + r() * 0.15), kalin * 0.62, derin - 1);
      }
    };
    dal(0, -0.3, 0, new THREE.Vector3(0, 1, 0), 2.6 + r(), 0.22, 3);
    return g.geometri();
  }

  _agaclar() {
    const noktalar = [];
    for (let i = 0; i < this.semt.agaclar.length; i += 2) noktalar.push([this.semt.agaclar[i], this.semt.agaclar[i + 1]]);
    // Parklara seyrek ağaç dik.
    for (const a of this.semt.alanlar) {
      if (!['park', 'koru', 'mezarlik'].includes(a.tur)) continue;
      const r = rastgele(karma(a.ad || String(a.p[0])));
      let minX = Infinity, minZ = Infinity, maxX = -Infinity, maxZ = -Infinity;
      for (let i = 0; i < a.p.length; i += 2) {
        minX = Math.min(minX, a.p[i]); maxX = Math.max(maxX, a.p[i]);
        minZ = Math.min(minZ, a.p[i + 1]); maxZ = Math.max(maxZ, a.p[i + 1]);
      }
      const ara = a.tur === 'mezarlik' ? 6 : 9;
      for (let x = minX; x < maxX; x += ara) for (let z = minZ; z < maxZ; z += ara) {
        const px = x + (r() - 0.5) * ara * 0.8, pz = z + (r() - 0.5) * ara * 0.8;
        if (r() < 0.35 || !icinde(px, pz, a.p) || this.engeller.icerde(px, pz)) continue;
        noktalar.push([px, pz]);
      }
    }
    const turler = [this._agacGeometrisi(3), this._agacGeometrisi(5), this._agacGeometrisi(9)];
    // Ağaçları 100 m'lik parçalara ve türe göre grupla: görüş dışındakiler çizilmez.
    const gruplar = new Map();
    const r = rastgele(77);
    for (const [x, z] of noktalar) {
      if (this.yer.h(x, z) < 0.3) continue;
      const tur = Math.floor(r() * turler.length);
      const k = `${Math.floor(x / PARCA)},${Math.floor(z / PARCA)},${tur}`;
      if (!gruplar.has(k)) gruplar.set(k, { tur, liste: [] });
      gruplar.get(k).liste.push([x, z, 0.8 + r() * 0.7, r() * Math.PI * 2]);
      this.engeller.parcaEkle(x - 0.01, z, x + 0.01, z, 0.3);
    }
    const m = new THREE.Matrix4();
    for (const [, { tur, liste }] of gruplar) {
      const im = new THREE.InstancedMesh(turler[tur], this.m.agac, liste.length);
      liste.forEach(([x, z, s, a], k) => {
        m.compose(new THREE.Vector3(x, this.yer.h(x, z), z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), a), new THREE.Vector3(s, s, s));
        im.setMatrixAt(k, m);
      });
      im.castShadow = true;
      im.receiveShadow = true;
      im.computeBoundingSphere();
      this.grup.add(im);
    }
    this.agacSayisi = noktalar.length;
  }

  // ---------------------------------------------------------------- sokak lambaları
  _sokakLambalari() {
    const r = rastgele(1923);
    const yerler = [];
    for (let i = 0; i < this.semt.lambalar.length; i += 2) yerler.push([this.semt.lambalar[i], this.semt.lambalar[i + 1]]);
    const uygun = new Set(['residential', 'tertiary', 'secondary', 'primary', 'living_street', 'unclassified', 'pedestrian', 'service']);
    for (const y of this.semt.yollar) {
      if (!uygun.has(y.tur) || y.alt) continue;
      const p = y.p;
      let kalan = 10 + r() * 14, taraf = r() < 0.5 ? 1 : -1;
      for (let i = 0; i + 3 < p.length; i += 2) {
        const ax = p[i], az = p[i + 1], bx = p[i + 2], bz = p[i + 3];
        const L = Math.hypot(bx - ax, bz - az);
        let t = kalan;
        while (t < L) {
          const nx = -(bz - az) / L, nz = (bx - ax) / L;
          const o = y.w / 2 + 0.3;
          const x = ax + ((bx - ax) * t) / L + nx * o * taraf, z = az + ((bz - az) * t) / L + nz * o * taraf;
          if (this.yer.h(x, z) > 0.3 && !this.engeller.icerde(x, z) && this.engeller.enYakinUzaklik(x, z, 0.5) > 0.3) yerler.push([x, z]);
          taraf = -taraf;
          t += 24 + r() * 14;
        }
        kalan = t - L;
      }
    }
    const direk = new THREE.CylinderGeometry(0.06, 0.09, 4.2, 6);
    direk.translate(0, 2.1, 0);
    const kol = new THREE.BoxGeometry(0.06, 0.06, 0.7);
    kol.translate(0, 4.05, 0.3);
    const fenerGovde = new THREE.CylinderGeometry(0.18, 0.12, 0.42, 6);
    fenerGovde.translate(0, 3.78, 0.62);
    const direkInsa = new GeoInsa();
    const m4 = new THREE.Matrix4();
    const acikFener = [], sonukFener = [];
    for (const [x, z] of yerler) {
      const y = this.yer.h(x, z);
      const aci = r() * Math.PI * 2;
      m4.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), aci), new THREE.Vector3(1, 1, 1));
      direkInsa.geometriEkle(direk, m4);
      direkInsa.geometriEkle(kol, m4);
      const u = r();
      const durum = u < 0.22 ? 'sonuk' : u < 0.32 ? 'titrek' : 'acik';
      const bas = new THREE.Vector3(0, 3.6, 0.62).applyMatrix4(m4);
      this.lambalar.push({ x: bas.x, y: bas.y, z: bas.z, durum, faz: r() * 100, parlak: durum === 'sonuk' ? 0 : 1 });
      (durum === 'sonuk' ? sonukFener : acikFener).push(m4.clone());
      this.engeller.parcaEkle(x - 0.01, z, x + 0.01, z, 0.12);
    }
    // Direkler tek ağda, fener camları örneklenmiş (instanced) ağlarda.
    const direkAg = new THREE.Mesh(direkInsa.geometri(), this.m.demir);
    direkAg.castShadow = true;
    this.grup.add(direkAg);
    const fenerAg = (liste, mat) => {
      if (!liste.length) return null;
      const im = new THREE.InstancedMesh(fenerGovde, mat, liste.length);
      liste.forEach((m, k) => im.setMatrixAt(k, m));
      im.computeBoundingSphere();
      this.grup.add(im);
      return im;
    };
    this.fenerCamlari = fenerAg(acikFener, this.m.feneri);
    fenerAg(sonukFener, this.m.feneriSonuk);

    // Sisli havada lambaların etrafındaki hale: tek bir Points nesnesi.
    const acik = this.lambalar.filter((l) => l.durum !== 'sonuk');
    const konum = new Float32Array(acik.length * 3);
    const parlak = new Float32Array(acik.length);
    acik.forEach((l, i) => { konum.set([l.x, l.y - 0.1, l.z], i * 3); parlak[i] = 1; });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(konum, 3));
    g.setAttribute('aParlak', new THREE.BufferAttribute(parlak, 1));
    this.haleMalzeme = new THREE.ShaderMaterial({
      uniforms: { tHale: { value: hale() }, uBoyut: { value: 520 }, uSisRengi: { value: new THREE.Color() } },
      vertexShader: `
attribute float aParlak;
uniform float uBoyut;
varying float vParlak;
varying float vUzak;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vUzak = -mv.z;
  vParlak = aParlak;
  gl_PointSize = uBoyut * 2.4 / max(1.0, -mv.z);
  gl_Position = projectionMatrix * mv;
}`,
      fragmentShader: `
uniform sampler2D tHale;
varying float vParlak;
varying float vUzak;
void main() {
  vec4 t = texture2D(tHale, gl_PointCoord);
  float sis = exp(-vUzak * 0.035);
  gl_FragColor = vec4(t.rgb * vParlak * (0.35 + 0.65 * sis), t.a * vParlak);
}`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.haleler = new THREE.Points(g, this.haleMalzeme);
    this.haleler.frustumCulled = false;
    this.acikLambalar = acik;
    this.grup.add(this.haleler);
  }

  /** Her karede: su dalgası, titreyen lambalar. */
  guncelle(t) {
    this.su.userData.uniforms.uZaman.value = t;
    const p = this.haleler.geometry.attributes.aParlak;
    for (let i = 0; i < this.acikLambalar.length; i++) {
      const l = this.acikLambalar[i];
      if (l.durum === 'titrek') {
        const f = Math.sin(t * 13 + l.faz) + Math.sin(t * 31.7 + l.faz * 2) + Math.sin(t * 2.1 + l.faz);
        l.parlak = f > 1.2 ? 0.1 : f > 0.4 ? 0.7 : 1;
      }
      p.array[i] = l.parlak * (l.sondurulen ? 0 : 1);
    }
    p.needsUpdate = true;
  }
}
