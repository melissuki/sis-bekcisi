import { describe, it, expect } from 'vitest';
import { METIN } from '../src/hikaye/metinler.js';
import { URUNLER } from '../src/oyun/Dukkan.js';
import { KADRO } from '../src/insan/insanModeli.js';

// Bir metin ağacının yapısı: anahtarlar ve her yaprağın türü (dizi uzunluğu konuşmada değişebilir).
function yapi(d, yol = '', cikti = new Map()) {
  if (typeof d === 'function') cikti.set(yol, 'fonksiyon');
  else if (Array.isArray(d)) cikti.set(yol, 'dizi');
  else if (d && typeof d === 'object') for (const [k, v] of Object.entries(d)) yapi(v, yol ? `${yol}.${k}` : k, cikti);
  else cikti.set(yol, typeof d);
  return cikti;
}

// Bütün konuşma satırlarını topla: [rol, metin] çiftleri.
function satirlar(d, cikti = []) {
  if (Array.isArray(d)) {
    if (d.length === 2 && typeof d[0] === 'string' && typeof d[1] === 'string') cikti.push(d);
    else for (const x of d) satirlar(x, cikti);
  } else if (d && typeof d === 'object') for (const [k, v] of Object.entries(d)) { if (!/siparis|secenekler/i.test(k)) satirlar(v, cikti); }
  return cikti;
}

// Her { siparis: [...] } listesini topla.
function siparisler(d, cikti = []) {
  if (d && typeof d === 'object' && !Array.isArray(d)) {
    for (const [k, v] of Object.entries(d)) {
      if (/siparis/i.test(k) && Array.isArray(v)) cikti.push(v);
      else siparisler(v, cikti);
    }
  } else if (Array.isArray(d)) for (const x of d) siparisler(x, cikti);
  return cikti;
}

describe('hikaye metinleri', () => {
  it('Türkçe ve İngilizce aynı yapıda', () => {
    const tr = yapi(METIN.tr), en = yapi(METIN.en);
    const eksikEn = [...tr.keys()].filter((k) => !en.has(k) && !/\.\d+(\.|$)/.test(k));
    const eksikTr = [...en.keys()].filter((k) => !tr.has(k) && !/\.\d+(\.|$)/.test(k));
    expect(eksikEn).toEqual([]);
    expect(eksikTr).toEqual([]);
  });

  it('her konuşan rolün bir adı var', () => {
    for (const dil of ['tr', 'en']) {
      const m = METIN[dil];
      const roller = new Set(satirlar(m.g1).concat(satirlar(m.g2), satirlar(m.g3), satirlar(m.son)).map(([r]) => r));
      for (const r of roller) if (r && r !== 'sen') expect(m.kisi[r], `${dil}: ${r}`).toBeTruthy();
    }
  });

  it('müşterilerin istediği her şey dükkânda var', () => {
    for (const dil of ['tr', 'en']) {
      for (const liste of siparisler(METIN[dil])) {
        for (const u of liste) {
          expect(URUNLER[u], u).toBeTruthy();
          expect(METIN[dil].urun[u], `${dil}: ${u}`).toBeTruthy();
        }
      }
    }
  });

  it('her mahalle sakininin bir tarifi var', () => {
    for (const ad of ['tahsin', 'nazife', 'elif', 'sevgi', 'kemal', 'sevim', 'yorgo', 'adam', 'yabanci']) expect(KADRO[ad], ad).toBeTruthy();
  });

  it('üç gecenin başlığı ve üç son var', () => {
    for (const dil of ['tr', 'en']) {
      const m = METIN[dil];
      for (const n of [1, 2, 3]) expect(m.gece[n].baslik).toBeTruthy();
      for (const s of ['iyi', 'borc', 'kotu']) expect(m.son[s]).toBeTruthy();
    }
  });
});
