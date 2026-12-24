import { describe, it, expect } from 'vitest';
import { EngelDunyasi } from '../src/harita/mekansal.js';
import { Yukselti, semtiHazirla, isaretBul } from '../src/harita/semtVerisi.js';
import { readFileSync } from 'node:fs';

const kare = [0, 0, 10, 0, 10, 10, 0, 10];

describe('engel dünyası', () => {
  const d = new EngelDunyasi();
  d.cokgenEkle(kare);
  d.cizgiEkle([20, -5, 20, 15], 0.4);

  it('binanın içini tanır', () => {
    expect(d.icerde(5, 5)).toBeTruthy();
    expect(d.icerde(12, 5)).toBeNull();
  });
  it('duvara yaslanan daireyi dışarı iter', () => {
    const r = d.coz(10.1, 5, 0.35);
    expect(r.carpti).toBe(true);
    expect(r.x).toBeCloseTo(10.35, 5);
  });
  it('açık alanda daireye dokunmaz', () => {
    const r = d.coz(15, 5, 0.35);
    expect(r.carpti).toBe(false);
    expect(r.x).toBe(15);
  });
  it('kalın çizgi engeline de çarpar', () => {
    const r = d.coz(20.3, 5, 0.35);
    expect(r.carpti).toBe(true);
    expect(r.x).toBeCloseTo(20.55, 5);
  });
  it('görüş hattını binalar keser', () => {
    expect(d.gorusVar(-5, 5, 15, 5)).toBe(false);
    expect(d.gorusVar(-5, -5, 15, -5)).toBe(true);
  });
});

describe('yükselti', () => {
  const y = new Yukselti({ x0: 0, z0: 0, hucre: 10, gx: 2, gz: 2, veri: [0, 100, 0, 100] });
  it('çift doğrusal enterpolasyon', () => {
    expect(y.h(5, 5)).toBeCloseTo(5);
    expect(y.h(0, 0)).toBe(0);
    expect(y.h(10, 10)).toBeCloseTo(10, 1);
  });
  it('sınır dışını kenara kıstırır', () => {
    expect(y.h(-50, 5)).toBe(0);
  });
});

describe('Balat verisi', () => {
  const semt = semtiHazirla(JSON.parse(readFileSync(new URL('../public/semtler/balat.json', import.meta.url), 'utf8')));
  it('hikayedeki yerler haritada var', () => {
    for (const ad of ['Sveti Stefan', 'Ahrida', 'Fener Rum Lisesi', 'Patrikhane', 'Balat İskelesi', 'Fener İskelesi']) {
      expect(isaretBul(semt, [ad]), ad).toBeTruthy();
    }
  });
  it('Haliç su, Yavuz Selim tepesi kara ve yüksek', () => {
    const iskele = isaretBul(semt, ['Fener İskelesi']);
    expect(semt.yukselti.h(iskele.x + 120, iskele.z - 60)).toBeLessThan(0);
    const cami = isaretBul(semt, ['Yavuz Sultan Selim Câmi']);
    expect(semt.yukselti.h(cami.x, cami.z)).toBeGreaterThan(20);
  });
});
