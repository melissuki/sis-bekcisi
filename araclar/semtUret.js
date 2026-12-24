// OSM verisinden oyunun okuyacağı sıkıştırılmış semt dosyasını üretir.
// Çıktı tarayıcıda Three.js ile 3D'ye çevrilir (src/harita/sehirKur.js).

import { halkalaraBirlestir } from './osm.js';
import {
  izdusum, alan, agirlikMerkezi, temizle, sadelestir, yonlendir, icinde, parcayaEnYakin, karma, rastgele,
} from '../src/harita/geo.js';

export const KAT_YUKSEKLIGI = 3.1;
const OLCEK = 10; // koordinatlar desimetre olarak tam sayıya yuvarlanır

// Yol türüne göre varsayılan genişlik (metre).
const YOL_GENISLIGI = {
  motorway: 14, trunk: 12, trunk_link: 7, primary: 11, primary_link: 7, secondary: 9, secondary_link: 6,
  tertiary: 8, tertiary_link: 6, unclassified: 6, residential: 6, living_street: 5, service: 4.5,
  pedestrian: 6, footway: 2.6, path: 2, steps: 2.8, cycleway: 2.5, track: 3.5,
};

export const YOL_TURLERI = Object.keys(YOL_GENISLIGI);

function sayi(v) {
  if (v == null) return NaN;
  const m = String(v).replace(',', '.').match(/-?\d+(\.\d+)?/);
  return m ? parseFloat(m[0]) : NaN;
}

/** Binanın türünü oyunun kullandığı kısa koda çevirir. */
export function binaTuru(e) {
  const b = e.building || e['building:part'] || 'yes';
  const din = e.religion;
  if (b === 'mosque' || (e.amenity === 'place_of_worship' && din === 'muslim')) return 'cami';
  if (b === 'minaret' || e['tower:type'] === 'minaret') return 'minare';
  if (b === 'synagogue' || din === 'jewish') return 'sinagog';
  if (['church', 'chapel', 'cathedral', 'monastery'].includes(b) || din === 'christian') return 'kilise';
  if (e.amenity === 'place_of_worship') {
    const ad = (e.name || '').toLocaleLowerCase('tr');
    if (/cami|mescid/.test(ad)) return 'cami';
    if (/sinagog/.test(ad)) return 'sinagog';
    if (/kilise|church|ayazma|şapel/.test(ad)) return 'kilise';
    return 'cami';
  }
  if (['school', 'college', 'university', 'kindergarten'].includes(b) || ['school', 'college'].includes(e.amenity)) return 'okul';
  if (['industrial', 'warehouse', 'hangar'].includes(b)) return 'depo';
  if (['commercial', 'retail', 'office', 'hotel'].includes(b)) return 'ticari';
  if (b === 'apartments') return 'apartman';
  if (b === 'roof' || b === 'carport') return 'sundurma';
  if (b === 'ruins' || e.ruins === 'yes') return 'harabe';
  if (['tomb', 'mausoleum'].includes(e.historic) || /türbe/i.test(e.name || '')) return 'turbe';
  if (e.historic || b === 'historic') return 'tarihi';
  return 'konut';
}

/**
 * Bina yüksekliği. Önce OSM etiketleri, yoksa türe ve taban alanına göre
 * Balat'ın dokusuna uygun (çoğu 2-4 katlı) kararlı bir tahmin.
 */
export function binaYuksekligi(e, tur, tabanAlani, tohum) {
  const h = sayi(e.height);
  if (h > 0 && h < 120) return h;
  const kat = sayi(e['building:levels']);
  const catiKat = sayi(e['roof:levels']) || 0;
  if (kat > 0 && kat < 40) return (kat + catiKat * 0.6) * KAT_YUKSEKLIGI + 0.6;
  const r = rastgele(tohum)();
  switch (tur) {
    case 'cami': return Math.min(14, 5.5 + Math.sqrt(tabanAlani) * 0.32);
    case 'kilise': return Math.min(16, 7 + Math.sqrt(tabanAlani) * 0.3);
    case 'sinagog': return 9;
    case 'turbe': return 5.5;
    case 'minare': return 32;
    case 'okul': return 4 * KAT_YUKSEKLIGI + 1;
    case 'depo': return 7 + r * 3;
    case 'sundurma': return 3.2;
    case 'harabe': return 3 + r * 3;
    case 'apartman': return (5 + Math.floor(r * 2)) * KAT_YUKSEKLIGI + 0.5;
  }
  let katlar;
  if (tabanAlani < 30) katlar = 1 + (r < 0.6 ? 1 : 0);
  else if (tabanAlani < 70) katlar = 2 + (r < 0.55 ? 1 : 0);
  else if (tabanAlani < 180) katlar = 3 + (r < 0.5 ? 1 : 0);
  else if (tabanAlani < 450) katlar = 3 + Math.floor(r * 3);
  else katlar = 4 + Math.floor(r * 2);
  return katlar * KAT_YUKSEKLIGI + 0.5;
}

function alanTuru(e) {
  if (e.leisure === 'park' || e.leisure === 'garden') return 'park';
  if (e.leisure === 'pitch' || e.leisure === 'playground') return 'saha';
  if (e.landuse === 'grass' || e.landuse === 'meadow' || e.landuse === 'village_green' || e.natural === 'scrub' || e.natural === 'grassland') return 'cim';
  if (e.landuse === 'cemetery' || e.amenity === 'grave_yard') return 'mezarlik';
  if (e.natural === 'wood' || e.landuse === 'forest') return 'koru';
  if (e.amenity === 'parking') return 'otopark';
  if ((e.highway === 'pedestrian' || e.place === 'square') && (e.area === 'yes' || e.place === 'square')) return 'meydan';
  if (e.man_made === 'pier') return 'iskele';
  if (e.landuse === 'construction') return 'insaat';
  return null;
}

function duvarTuru(e) {
  if (e.barrier === 'city_wall' || e.historic === 'citywalls') return 'sur';
  if (e.barrier === 'wall' || e.barrier === 'retaining_wall') return 'duvar';
  if (e.barrier === 'fence') return 'cit';
  return null;
}

const ISARET_TURLERI = new Set(['place_of_worship', 'ferry_terminal', 'library', 'school', 'college', 'fountain', 'public_bath', 'police']);

/**
 * @param {ReturnType<import('./osm.js').osmOku>} osm
 * @param {{ad:string, hucre?:number}} ayar
 */
export function semtUret(osm, ayar = {}) {
  const sinir = osm.sinir;
  if (!sinir) throw new Error('OSM dosyasında <bounds> yok');
  const merkez = { lat: (sinir.minlat + sinir.maxlat) / 2, lon: (sinir.minlon + sinir.maxlon) / 2 };
  const iz = izdusum(merkez);
  const [x0, z1] = iz.ileri(sinir.minlat, sinir.minlon);
  const [x1, z0] = iz.ileri(sinir.maxlat, sinir.maxlon);

  const nokta = (id) => {
    const d = osm.dugumler.get(id);
    return d ? iz.ileri(d.lat, d.lon) : null;
  };
  const cizgi = (refs) => {
    const p = [];
    for (const r of refs) { const q = nokta(r); if (q) p.push(q[0], q[1]); }
    return p;
  };
  const yolHaritasi = new Map(osm.yollar.map((y) => [y.id, y]));
  const q = (v) => Math.round(v * OLCEK);
  const qDizi = (p) => p.map(q);

  const binalar = [];
  const alanlar = [];
  const yollar = [];
  const duvarlar = [];
  const agaclar = [];
  const lambalar = [];
  const isaretler = [];
  const kiyi = [];
  const suAlanlari = [];
  const raylar = [];

  const binaEkle = (dis, delikler, e, id) => {
    let p = sadelestir(temizle(dis), 0.15);
    if (p.length < 6) return;
    p = yonlendir(p, true);
    const a = alan(p);
    if (a < 4) return;
    const tur = binaTuru(e);
    const tohum = karma(id);
    const yuk = binaYuksekligi(e, tur, a, tohum);
    const taban = Math.max(0, sayi(e.min_height) || 0);
    const kayit = { p: qDizi(p), h: Math.round(yuk * 10) / 10, t: tur, s: tohum % 997 };
    if (taban > 0) kayit.b = taban;
    if (delikler.length) kayit.d = delikler.map((d) => qDizi(yonlendir(temizle(d), false)));
    if (e.name) kayit.n = e.name;
    if (e['roof:shape']) kayit.r = e['roof:shape'];
    if (e['building:colour']) kayit.c = e['building:colour'];
    binalar.push(kayit);
    if (e.name && (ISARET_TURLERI.has(e.amenity) || e.historic || ['cami', 'kilise', 'sinagog', 'okul', 'turbe'].includes(tur))) {
      const [cx, cz] = agirlikMerkezi(p);
      isaretler.push({ ad: e.name, x: Math.round(cx), z: Math.round(cz), t: tur });
    }
  };

  for (const y of osm.yollar) {
    const e = y.etiket;
    const kapali = y.refs.length >= 4 && y.refs[0] === y.refs[y.refs.length - 1];
    const p = cizgi(y.refs);
    if (p.length < 4) continue;

    if (e.building || (e['building:part'] && !e.building)) {
      if (!kapali || e['building:part']) continue; // parçalar ana binayla çakışır
      binaEkle(p.slice(0, -2), [], e, 'w' + y.id);
      continue;
    }
    if (e.natural === 'coastline') { kiyi.push(p); continue; }
    if ((e.natural === 'water' || e.waterway === 'riverbank') && kapali) { suAlanlari.push(qDizi(yonlendir(p.slice(0, -2)))); continue; }
    if (e.railway === 'tram' || e.railway === 'rail') { raylar.push(qDizi(p)); continue; }

    const at = alanTuru(e);
    if (at && kapali) {
      const k = { p: qDizi(yonlendir(temizle(p.slice(0, -2)))), t: at };
      if (e.name) k.n = e.name;
      alanlar.push(k);
      if (e.name && (e.leisure === 'park' || e.place === 'square')) {
        const [cx, cz] = agirlikMerkezi(p.slice(0, -2));
        isaretler.push({ ad: e.name, x: Math.round(cx), z: Math.round(cz), t: 'park' });
      }
      continue;
    }
    if (e.man_made === 'pier' && !kapali) { yollar.push({ p: qDizi(p), w: 5, t: 'iskele', n: y.refs }); continue; }

    const dt = duvarTuru(e);
    if (dt) {
      const yuk = sayi(e.height) || (dt === 'sur' ? 11 : dt === 'duvar' ? 2.6 : 1.7);
      duvarlar.push({ p: qDizi(p), h: yuk, t: dt });
      continue;
    }
    if (e.highway && YOL_GENISLIGI[e.highway] && !(e.area === 'yes')) {
      if (e.access === 'no' && e.highway === 'service') continue;
      const w = sayi(e.width) || YOL_GENISLIGI[e.highway];
      const k = { p: qDizi(p), w, t: e.highway, n: y.refs };
      if (e.name) k.a = e.name;
      if (e.tunnel === 'yes' || e.layer < 0) k.alt = 1;
      if (e.bridge === 'yes') k.kopru = 1;
      yollar.push(k);
      continue;
    }
    if (e.natural === 'tree_row') { for (let i = 0; i < p.length; i += 2) agaclar.push(q(p[i]), q(p[i + 1])); }
  }

  for (const r of osm.iliskiler) {
    const e = r.etiket;
    if (e.type !== 'multipolygon') continue;
    const parca = (rol) => r.uyeler.filter((u) => u.tur === 'way' && u.rol === rol && yolHaritasi.has(u.ref)).map((u) => yolHaritasi.get(u.ref).refs);
    const dislar = halkalaraBirlestir(parca('outer')).map(cizgi).filter((p) => p.length >= 6);
    const icler = halkalaraBirlestir(parca('inner')).map(cizgi).filter((p) => p.length >= 6);
    if (e.building) {
      for (const d of dislar) binaEkle(d, icler.filter((i) => icinde(i[0], i[1], d)), e, 'r' + r.id);
    } else if (e.natural === 'water' || e.waterway === 'riverbank') {
      for (const d of dislar) suAlanlari.push(qDizi(yonlendir(d)));
    } else {
      const at = alanTuru(e);
      if (at) for (const d of dislar) alanlar.push({ p: qDizi(yonlendir(temizle(d))), t: at, ...(e.name ? { n: e.name } : {}) });
      if (e.name && e.amenity && ISARET_TURLERI.has(e.amenity) && dislar[0]) {
        const [cx, cz] = agirlikMerkezi(dislar[0]);
        isaretler.push({ ad: e.name, x: Math.round(cx), z: Math.round(cz), t: e.amenity === 'college' ? 'okul' : 'tarihi' });
      }
    }
  }

  for (const [, d] of osm.dugumler) {
    const e = d.etiket;
    if (e.natural === 'tree') { const [x, z] = iz.ileri(d.lat, d.lon); agaclar.push(q(x), q(z)); }
    else if (e.highway === 'street_lamp') { const [x, z] = iz.ileri(d.lat, d.lon); lambalar.push(q(x), q(z)); }
    else if (e.name && (ISARET_TURLERI.has(e.amenity) || e.historic)) {
      const [x, z] = iz.ileri(d.lat, d.lon);
      isaretler.push({ ad: e.name, x: Math.round(x), z: Math.round(z), t: e.amenity === 'ferry_terminal' ? 'iskele' : e.historic ? 'tarihi' : e.amenity });
    }
  }
  for (const y of osm.yollar) {
    const e = y.etiket;
    if (e.amenity === 'ferry_terminal' && e.name) {
      const p = cizgi(y.refs);
      const [cx, cz] = agirlikMerkezi(p);
      isaretler.push({ ad: e.name, x: Math.round(cx), z: Math.round(cz), t: 'iskele' });
    }
  }

  const sade = (s) => s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
  const rakimlar = (ayar.rakimlar || []).map(([ad, h]) => {
    const i = isaretler.find((k) => sade(k.ad).includes(sade(ad)));
    return i ? { x: i.x, z: i.z, h } : null;
  }).filter(Boolean);
  const yukselti = yukseltiUret({ x0, z0, x1, z1, hucre: ayar.hucre || 4, kiyi, rakimlar, suAlanlari: suAlanlari.map((p) => p.map((v) => v / OLCEK)), tohum: karma(ayar.ad || 'semt') });

  // Aynı isimli işaretlerden yalnızca ilkini tut.
  const gorulen = new Set();
  const tekIsaretler = isaretler.filter((i) => (gorulen.has(i.ad) ? false : (gorulen.add(i.ad), true)));

  return {
    surum: 1,
    ad: ayar.ad || 'semt',
    olcek: OLCEK,
    merkez,
    sinir: { x0: Math.round(x0), z0: Math.round(z0), x1: Math.round(x1), z1: Math.round(z1) },
    atif: '© OpenStreetMap katkıcıları (ODbL)',
    binalar, alanlar, yollar: yollariSikistir(yollar), duvarlar, agaclar, lambalar, raylar,
    kiyi: kiyi.flatMap((p) => kiyiyiKirp(p, x0, z0, x1, z1)).map(qDizi),
    isaretler: tekIsaretler,
    yukselti,
  };
}

/** Kıyı çizgisini harita sınırının (biraz payla) içinde kalan parçalara böler. */
export function kiyiyiKirp(p, x0, z0, x1, z1, pay = 40) {
  const parcalar = [];
  let r = [];
  for (let i = 0; i < p.length; i += 2) {
    const ic = p[i] > x0 - pay && p[i] < x1 + pay && p[i + 1] > z0 - pay && p[i + 1] < z1 + pay;
    if (ic) r.push(p[i], p[i + 1]);
    else { if (r.length >= 4) parcalar.push(r); r = []; }
  }
  if (r.length >= 4) parcalar.push(r);
  return parcalar;
}

/** Yolların paylaştığı OSM düğümlerini yerel indekslere çevirir; yapay zekanın yol ağı bunlardan kurulur. */
function yollariSikistir(yollar) {
  const indeks = new Map();
  let sayac = 0;
  for (const y of yollar) {
    y.n = y.n.map((r) => {
      if (!indeks.has(r)) indeks.set(r, sayac++);
      return indeks.get(r);
    });
  }
  return yollar;
}

/**
 * Basit yükselti modeli. Gerçek yükselti verisine bu ortamdan erişilemediği için
 * Haliç kıyısından iç kesime doğru yükselen bir yamaç kurulur: kıyı şeridi düz,
 * sonra Fener-Balat yamacı Yavuz Selim tepesine doğru ~60 m'ye çıkar.
 * Kıyı çizgisinin sağ tarafı (OSM kuralı) su kabul edilir.
 */
export function yukseltiUret({ x0, z0, x1, z1, hucre, kiyi, suAlanlari = [], rakimlar = [], tohum = 1 }) {
  const gx = Math.ceil((x1 - x0) / hucre) + 1;
  const gz = Math.ceil((z1 - z0) / hucre) + 1;
  // Kıyı parçalarını kaba bir ızgaraya yerleştir.
  const parcalar = [];
  for (const p of kiyi) for (let i = 0; i + 3 < p.length; i += 2) parcalar.push([p[i], p[i + 1], p[i + 2], p[i + 3]]);
  const KOVA = 64;
  const kovalar = new Map();
  const anahtar = (i, j) => i * 100003 + j;
  for (const s of parcalar) {
    const i0 = Math.floor(Math.min(s[0], s[2]) / KOVA), i1 = Math.floor(Math.max(s[0], s[2]) / KOVA);
    const j0 = Math.floor(Math.min(s[1], s[3]) / KOVA), j1 = Math.floor(Math.max(s[1], s[3]) / KOVA);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const k = anahtar(i, j);
      if (!kovalar.has(k)) kovalar.set(k, []);
      kovalar.get(k).push(s);
    }
  }
  const enYakin = (x, z) => {
    const ci = Math.floor(x / KOVA), cj = Math.floor(z / KOVA);
    let iyi = null, iyiD = Infinity;
    for (let r = 0; r < 40; r++) {
      for (let i = ci - r; i <= ci + r; i++) for (let j = cj - r; j <= cj + r; j++) {
        if (Math.max(Math.abs(i - ci), Math.abs(j - cj)) !== r) continue;
        const k = kovalar.get(anahtar(i, j));
        if (!k) continue;
        for (const s of k) {
          const t = parcayaEnYakin(x, z, s[0], s[1], s[2], s[3]);
          if (t.d2 < iyiD) { iyiD = t.d2; iyi = s; }
        }
      }
      if (iyi && Math.sqrt(iyiD) < (r - 1) * KOVA) break;
    }
    return { s: iyi, d: Math.sqrt(iyiD) };
  };

  const rnd = rastgele(tohum);
  const dalgalar = Array.from({ length: 4 }, () => ({ fx: (rnd() - 0.5) * 0.012, fz: (rnd() - 0.5) * 0.012, f: rnd() * 6.28 }));
  const veri = new Int16Array(gx * gz);
  for (let j = 0; j < gz; j++) {
    for (let i = 0; i < gx; i++) {
      const x = x0 + i * hucre, z = z0 + j * hucre;
      let h;
      if (suAlanlari.some((p) => icinde(x, z, p))) h = -4;
      else if (parcalar.length) {
        const { s, d } = enYakin(x, z);
        // Kıyı çizgisinde kara solda, su sağdadır.
        const capraz = (s[2] - s[0]) * (z - s[1]) - (s[3] - s[1]) * (x - s[0]);
        // x-z düzleminde z güneye baktığı için işaret terstir: kara (sol) negatif, su (sağ) pozitif.
        const su = capraz > 0;
        if (su) h = -Math.min(5, 0.6 + d * 0.25);
        else {
          let dalga = 0;
          for (const w of dalgalar) dalga += Math.sin(x * w.fx + z * w.fz + w.f);
          if (rakimlar.length) {
            // Ters uzaklık ağırlıklı ortalama (IDW) ile bilinen rakımlar arası yüzey,
            // kıyıdan uzaklaştıkça bu yüzeye çıkan bir yamaç.
            let pay = 0, payda = 0;
            for (const r of rakimlar) {
              const w = 1 / Math.max(1, (r.x - x) ** 2 + (r.z - z) ** 2);
              pay += r.h * w; payda += w;
            }
            const ic = pay / payda;
            const t = Math.min(1, Math.max(0, (d - 25) / 230));
            const yamac = t * t * (3 - 2 * t);
            h = 1.6 + Math.min(d, 6) * 0.06 + Math.max(0, ic - 1.6) * yamac + dalga * 0.8 * yamac;
          } else {
            const t = Math.min(1, Math.max(0, (d - 110) / 680));
            const yamac = t * t * (3 - 2 * t);
            h = 1.6 + Math.min(d, 6) * 0.08 + yamac * 58 + dalga * 1.4 * yamac;
          }
        }
      } else h = 2;
      veri[j * gx + i] = Math.round(h * 10);
    }
  }
  return { x0: Math.round(x0), z0: Math.round(z0), hucre, gx, gz, veri: Array.from(veri) };
}
