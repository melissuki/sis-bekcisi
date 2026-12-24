import { describe, it, expect } from 'vitest';
import { Akil } from '../src/oyuncu/Akil.js';

const dur = (ek = {}) => ({ gece: true, fener: false, karanlik: false, isikta: false, kovalaniyor: false, yakinda: false, ...ek });

describe('akıl sağlığı', () => {
  it('karanlıkta, ışıktakinden hızlı kayar', () => {
    const a = new Akil(), b = new Akil();
    for (let i = 0; i < 600; i++) { a.guncelle(0.1, dur({ karanlik: true })); b.guncelle(0.1, dur({ fener: true })); }
    expect(a.deger).toBeLessThan(b.deger - 0.2);
  });

  it('lambanın altında toparlanır ama tavanı geçmez', () => {
    const a = new Akil();
    a.sifirla(0.4, 0.7);
    for (let i = 0; i < 2000; i++) a.guncelle(0.1, dur({ isikta: true, fener: true }));
    expect(a.deger).toBeGreaterThan(0.65);
    expect(a.deger).toBeLessThanOrEqual(0.7001);
  });

  it('kovalanırken lambanın altında bile toparlanmaz', () => {
    const a = new Akil();
    a.sifirla(0.6);
    for (let i = 0; i < 100; i++) a.guncelle(0.1, dur({ isikta: true, kovalaniyor: true }));
    expect(a.deger).toBeLessThan(0.6);
  });

  it('kademeler sırayla düşer ve sıfırda bir kez haber verir', () => {
    const a = new Akil();
    let kez = 0;
    a.tukendi = () => kez++;
    expect(a.kademe).toBe(0);
    a.darbe(0.25); expect(a.kademe).toBe(1);
    a.darbe(0.25); expect(a.kademe).toBe(2);
    a.darbe(0.25); expect(a.kademe).toBe(3);
    a.darbe(0.3);
    a.guncelle(0.1, dur());
    expect(a.deger).toBe(0);
    expect(kez).toBe(1);
  });
});
