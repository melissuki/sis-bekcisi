import { describe, it, expect } from 'vitest';
import { YolAgi } from '../src/bekci/YolAgi.js';
import { Bekci, DURUM } from '../src/bekci/Bekci.js';
import { EngelDunyasi } from '../src/harita/mekansal.js';

// 100 m x 100 m'lik ızgara sokaklar (her 20 m'de bir), aralarında bloklar.
function izgaraSehir() {
  const yollar = [];
  let n = 0;
  const id = new Map();
  const k = (x, z) => { const a = `${x},${z}`; if (!id.has(a)) id.set(a, n++); return id.get(a); };
  for (let z = 0; z <= 100; z += 20) {
    const p = [], d = [];
    for (let x = 0; x <= 100; x += 20) { p.push(x, z); d.push(k(x, z)); }
    yollar.push({ p, n: d, tur: 'residential' });
  }
  for (let x = 0; x <= 100; x += 20) {
    const p = [], d = [];
    for (let z = 0; z <= 100; z += 20) { p.push(x, z); d.push(k(x, z)); }
    yollar.push({ p, n: d, tur: 'residential' });
  }
  const engel = new EngelDunyasi();
  for (let x = 0; x < 100; x += 20) for (let z = 0; z < 100; z += 20) {
    engel.cokgenEkle([x + 4, z + 4, x + 16, z + 4, x + 16, z + 16, x + 4, z + 16]);
  }
  return { ag: new YolAgi(yollar), engel };
}

function oyuncu(x, z, ayar = {}) {
  return {
    x, z, fenerAcik: false, egik: false, gurultu: 0, yaw: 0,
    ileri() { return { x: -Math.sin(this.yaw), z: -Math.cos(this.yaw) }; },
    gorunurluk() { return this.fenerAcik ? 42 : this.egik ? 7 : 14; },
    ...ayar,
  };
}

function bekciKur(engel, ag) {
  const olaylar = [];
  const b = new Bekci({
    ag,
    dunya: { coz: (x, z, r) => engel.coz(x, z, r), yukseklik: () => 0, gorusVar: (a, b2, c, d) => engel.gorusVar(a, b2, c, d) },
    olay: (o) => olaylar.push(o),
    rnd: (() => { let s = 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(),
  });
  return { b, olaylar };
}

function calistir(b, o, saniye) {
  for (let t = 0; t < saniye; t += 1 / 30) {
    b.guncelle(1 / 30, o);
    if (b.durum === DURUM.YAKALADI) return t;
  }
  return null;
}

describe('yol ağı', () => {
  const { ag } = izgaraSehir();
  it('kavşakları tek düğümde birleştirir', () => {
    expect(ag.boyut).toBe(36);
  });
  it('A* en kısa yolu bulur', () => {
    const a = ag.enYakin(0, 0), b = ag.enYakin(100, 100);
    const yol = ag.yol(a, b);
    expect(yol[0]).toBe(a);
    expect(yol[yol.length - 1]).toBe(b);
    expect(yol).toHaveLength(11); // 10 kenar, Manhattan uzaklığı 200 m
  });
});

describe('bekçi', () => {
  it('feneri açık oyuncuyu görünce kovalar ve yakalar', () => {
    const { ag, engel } = izgaraSehir();
    const { b, olaylar } = bekciKur(engel, ag);
    b.uyandir(0, 0);
    b.yon = Math.atan2(-(60 - 0), -(0 - 0)); // doğuya bak
    const o = oyuncu(30, 0, { fenerAcik: true });
    const t = calistir(b, o, 40);
    expect(olaylar).toContain('duduk');
    expect(t).not.toBeNull();
  });

  it('karanlıkta eğilip binanın arkasında duran oyuncuyu kolay kolay bulamaz', () => {
    const { ag, engel } = izgaraSehir();
    const { b } = bekciKur(engel, ag);
    b.uyandir(100, 100);
    const o = oyuncu(10, 10, { egik: true });
    // Bir bloğun ortasına yakın, iki yolun da gerisinde: görüş hattı yok.
    const t = calistir(b, o, 8);
    expect(t).toBeNull();
    expect(b.durum).not.toBe(DURUM.KOVALIYOR);
  });

  it('koşan oyuncunun sesini duyup oraya gider', () => {
    const { ag, engel } = izgaraSehir();
    const { b, olaylar } = bekciKur(engel, ag);
    b.uyandir(40, 40);
    const o = oyuncu(40, 60, { gurultu: 26 });
    o.x = 30; o.z = 50; // köşe arkası
    for (let i = 0; i < 10; i++) b.guncelle(1 / 30, o);
    expect(olaylar).toContain('duydu');
    expect([DURUM.DINLIYOR, DURUM.KOVALIYOR]).toContain(b.durum);
  });

  it('değneği yürürken taşa vurur', () => {
    const { ag, engel } = izgaraSehir();
    const { b, olaylar } = bekciKur(engel, ag);
    b.uyandir(0, 0);
    calistir(b, oyuncu(100, 100, { egik: true }), 6);
    expect(olaylar.filter((o) => o === 'vurus').length).toBeGreaterThan(2);
  });
});
