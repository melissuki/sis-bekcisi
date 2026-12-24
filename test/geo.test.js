import { describe, it, expect } from 'vitest';
import { izdusum, alan, icinde, agirlikMerkezi, iceKaydir, sadelestir, parcalarKesisir, yonlendir, karma, rastgele } from '../src/harita/geo.js';

const kare = [0, 0, 10, 0, 10, 10, 0, 10];

describe('geometri', () => {
  it('izdüşüm gidiş-dönüş tutarlı', () => {
    const iz = izdusum({ lat: 41.03, lon: 28.95 });
    const [x, z] = iz.ileri(41.031, 28.952);
    const [lat, lon] = iz.geri(x, z);
    expect(lat).toBeCloseTo(41.031, 9);
    expect(lon).toBeCloseTo(28.952, 9);
    expect(z).toBeLessThan(0); // kuzey -z
  });
  it('alan ve yön', () => {
    expect(alan(kare)).toBe(100);
    expect(alan(yonlendir(kare, false))).toBe(-100);
  });
  it('içinde testi', () => {
    expect(icinde(5, 5, kare)).toBe(true);
    expect(icinde(11, 5, kare)).toBe(false);
  });
  it('ağırlık merkezi', () => {
    expect(agirlikMerkezi(kare)).toEqual([5, 5]);
  });
  it('içe kaydırma kareyi küçültür, aşırı kaydırmada null döner', () => {
    const k = iceKaydir(kare, 1);
    expect(alan(k)).toBeCloseTo(64);
    expect(iceKaydir(kare, 6)).toBeNull();
    expect(alan(iceKaydir(kare, -1))).toBeCloseTo(144);
  });
  it('sadeleştirme aynı doğru üzerindeki noktaları atar', () => {
    const p = [0, 0, 5, 0, 10, 0, 10, 10, 0, 10, 0, 5];
    expect(sadelestir(p, 0.1).length).toBeLessThan(p.length);
  });
  it('parça kesişimi', () => {
    expect(parcalarKesisir(0, 0, 10, 10, 0, 10, 10, 0)).toBe(true);
    expect(parcalarKesisir(0, 0, 1, 1, 5, 5, 6, 6)).toBe(false);
  });
  it('tohumlu rastgele kararlı', () => {
    const a = rastgele(karma('balat')), b = rastgele(karma('balat'));
    expect(a()).toBe(b());
  });
});
