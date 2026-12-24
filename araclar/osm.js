// OpenStreetMap XML (.osm) okuyucu.
// Dosya düzenli bir yapıda olduğu için tam bir XML ayrıştırıcıya gerek yok:
// node, way ve relation öğelerini düzenli ifadelerle tek geçişte okuyoruz.

const OZNITELIK = /(\w[\w:]*)="([^"]*)"/g;
const ETIKET = /<tag k="([^"]*)" v="([^"]*)"\s*\/>/g;

function oznitelikler(s) {
  const o = {};
  for (const m of s.matchAll(OZNITELIK)) o[m[1]] = m[2];
  return o;
}

function etiketler(govde) {
  const t = {};
  if (!govde) return t;
  for (const m of govde.matchAll(ETIKET)) t[cozXml(m[1])] = cozXml(m[2]);
  return t;
}

export function cozXml(s) {
  return s.indexOf('&') < 0
    ? s
    : s
        .replace(/&quot;/g, '"')
        .replace(/&apos;/g, "'")
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
        .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
        .replace(/&amp;/g, '&');
}

/**
 * @param {string} xml .osm dosyasının içeriği
 * @returns {{sinir: {minlat:number,minlon:number,maxlat:number,maxlon:number}|null,
 *   dugumler: Map<string,{lat:number,lon:number,etiket:Object}>,
 *   yollar: {id:string, refs:string[], etiket:Object}[],
 *   iliskiler: {id:string, uyeler:{tur:string,ref:string,rol:string}[], etiket:Object}[]}}
 */
export function osmOku(xml) {
  const sonuc = { sinir: null, dugumler: new Map(), yollar: [], iliskiler: [] };

  const b = xml.match(/<bounds\s([^>]*)\/>/);
  if (b) {
    const o = oznitelikler(b[1]);
    sonuc.sinir = { minlat: +o.minlat, minlon: +o.minlon, maxlat: +o.maxlat, maxlon: +o.maxlon };
  }

  // Kendiliğinden kapanan ya da gövdeli node öğeleri.
  const DUGUM = /<node\s([^>]*?)(\/>|>([\s\S]*?)<\/node>)/g;
  for (const m of xml.matchAll(DUGUM)) {
    const o = oznitelikler(m[1]);
    if (o.visible === 'false') continue;
    sonuc.dugumler.set(o.id, { lat: +o.lat, lon: +o.lon, etiket: etiketler(m[3]) });
  }

  const YOL = /<way\s([^>]*?)(\/>|>([\s\S]*?)<\/way>)/g;
  for (const m of xml.matchAll(YOL)) {
    const o = oznitelikler(m[1]);
    if (o.visible === 'false') continue;
    const g = m[3] || '';
    const refs = [...g.matchAll(/<nd ref="(\d+)"/g)].map((r) => r[1]);
    sonuc.yollar.push({ id: o.id, refs, etiket: etiketler(g) });
  }

  const ILISKI = /<relation\s([^>]*?)(\/>|>([\s\S]*?)<\/relation>)/g;
  for (const m of xml.matchAll(ILISKI)) {
    const o = oznitelikler(m[1]);
    if (o.visible === 'false') continue;
    const g = m[3] || '';
    const uyeler = [...g.matchAll(/<member\s([^>]*)\/>/g)].map((u) => {
      const a = oznitelikler(u[1]);
      return { tur: a.type, ref: a.ref, rol: a.role || '' };
    });
    sonuc.iliskiler.push({ id: o.id, uyeler, etiket: etiketler(g) });
  }
  return sonuc;
}

/**
 * Çoklu çokgen (multipolygon) ilişkisinin parçalı yollarını kapalı halkalara birleştirir.
 * @param {string[][]} parcalar her biri düğüm kimliği dizisi olan yol parçaları
 * @returns {string[][]} kapalı halkalar (ilk düğüm sonda tekrar edilmez)
 */
export function halkalaraBirlestir(parcalar) {
  const kalan = parcalar.filter((p) => p.length >= 2).map((p) => p.slice());
  const halkalar = [];
  while (kalan.length) {
    let halka = kalan.shift();
    let ilerledi = true;
    while (halka[0] !== halka[halka.length - 1] && ilerledi) {
      ilerledi = false;
      const son = halka[halka.length - 1];
      for (let i = 0; i < kalan.length; i++) {
        const p = kalan[i];
        if (p[0] === son) { halka = halka.concat(p.slice(1)); }
        else if (p[p.length - 1] === son) { halka = halka.concat(p.slice(0, -1).reverse()); }
        else continue;
        kalan.splice(i, 1);
        ilerledi = true;
        break;
      }
    }
    if (halka.length >= 4 && halka[0] === halka[halka.length - 1]) halkalar.push(halka.slice(0, -1));
  }
  return halkalar;
}
