import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { osmOku, halkalaraBirlestir, cozXml } from '../araclar/osm.js';
import { semtUret, binaTuru, binaYuksekligi } from '../araclar/semtUret.js';

const xml = readFileSync(new URL('./ornek/kucuk.osm', import.meta.url), 'utf8');

describe('OSM okuyucu', () => {
  it('düğüm, yol ve etiketleri okur', () => {
    const o = osmOku(xml);
    expect(o.dugumler.size).toBe(10);
    expect(o.yollar).toHaveLength(3);
    expect(o.yollar[0].refs).toEqual(['1', '2', '3', '4', '1']);
    expect(o.yollar[0].etiket.name).toBe('Deneme Camii');
    expect(o.dugumler.get('10').etiket.name).toBe('Deneme & İskelesi');
    expect(o.sinir.maxlon).toBeCloseTo(29.003);
  });
  it('XML kaçışlarını çözer', () => {
    expect(cozXml('A &amp; B &lt;C&gt; &#252;')).toBe('A & B <C> ü');
  });
  it('parçalı yolları kapalı halkaya birleştirir (ters yönlü parça dahil)', () => {
    const h = halkalaraBirlestir([['a', 'b', 'c'], ['a', 'e', 'd'], ['c', 'd']]);
    expect(h).toHaveLength(1);
    expect(h[0]).toHaveLength(5);
  });
  it('kapanmayan parçaları atar', () => {
    expect(halkalaraBirlestir([['a', 'b'], ['c', 'd']])).toHaveLength(0);
  });
});

describe('semt üretimi', () => {
  const semt = semtUret(osmOku(xml), { ad: 'deneme' });
  it('binayı yerel metreye çevirir ve türünü belirler', () => {
    expect(semt.binalar).toHaveLength(1);
    const b = semt.binalar[0];
    expect(b.t).toBe('cami');
    expect(b.n).toBe('Deneme Camii');
    // 0.0002° boylam ≈ 16.8 m, 0.0002° enlem ≈ 22.3 m
    const xs = b.p.filter((_, i) => i % 2 === 0).map((v) => v / semt.olcek);
    expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(16.8, 0);
  });
  it('yolları düğüm indeksleriyle saklar', () => {
    expect(semt.yollar[0].n).toEqual([0, 1]);
    expect(semt.yollar[0].w).toBe(6);
  });
  it('işaretleri ve ağaçları toplar', () => {
    expect(semt.isaretler.map((i) => i.ad)).toContain('Deneme & İskelesi');
    expect(semt.agaclar).toHaveLength(2);
  });
  it('kıyı çizgisinin sağını su, solunu kara sayar', () => {
    const y = semt.yukselti;
    const h = (x, z) => y.veri[Math.round((z - y.z0) / y.hucre) * y.gx + Math.round((x - y.x0) / y.hucre)] / 10;
    // Kıyı z ≈ -89 m'de batıdan doğuya çiziliyor (8 -> 7). Bu yönde ilerlerken
    // sol taraf kuzeydir: kuzey kara, güney su olmalı.
    expect(h(0, -60)).toBeLessThan(0);
    expect(h(0, -104)).toBeGreaterThan(0);
  });
});

describe('bina yüksekliği', () => {
  it('etiket varsa kullanır', () => {
    expect(binaYuksekligi({ height: '12 m' }, 'konut', 100, 1)).toBe(12);
    expect(binaYuksekligi({ 'building:levels': '4' }, 'konut', 100, 1)).toBeCloseTo(13);
  });
  it('etiket yoksa kararlı bir tahmin yapar', () => {
    const a = binaYuksekligi({}, 'konut', 100, 42);
    expect(binaYuksekligi({}, 'konut', 100, 42)).toBe(a);
    expect(a).toBeGreaterThan(6);
    expect(a).toBeLessThan(20);
  });
  it('türleri tanır', () => {
    expect(binaTuru({ building: 'yes', amenity: 'place_of_worship', name: 'Ahrida Sinagogu' })).toBe('sinagog');
    expect(binaTuru({ building: 'church' })).toBe('kilise');
    expect(binaTuru({ building: 'yes', historic: 'tomb' })).toBe('turbe');
    expect(binaTuru({ building: 'yes' })).toBe('konut');
  });
});
