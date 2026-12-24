import { describe, it, expect } from 'vitest';
import { YolAgi } from '../src/varlik/YolAgi.js';
import { Karakoncolos, DURUM } from '../src/varlik/Karakoncolos.js';
import { Saklanma } from '../src/varlik/Saklanma.js';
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
  const binalar = [];
  for (let x = 0; x < 100; x += 20) for (let z = 0; z < 100; z += 20) {
    const p = [x + 4, z + 4, x + 16, z + 4, x + 16, z + 16, x + 4, z + 16];
    engel.cokgenEkle(p);
    binalar.push({ p, h: 9 });
  }
  const ag = new YolAgi(yollar);
  return { ag, engel, saklanma: new Saklanma(binalar, ag) };
}

function oyuncu(x, z, ayar = {}) {
  return {
    x, z, y: 0, fenerAcik: false, egik: false, gurultu: 0, yaw: 0,
    ileri() { return { x: -Math.sin(this.yaw), z: -Math.cos(this.yaw) }; },
    gorunurluk() { return this.fenerAcik ? 42 : this.egik ? 7 : 14; },
    ...ayar,
  };
}

function varlikKur(engel, ag, saklanma = null) {
  const olaylar = [];
  const k = new Karakoncolos({
    ag,
    saklanma,
    model: false,
    dunya: { coz: (x, z, r) => engel.coz(x, z, r), yukseklik: () => 0, gorusVar: (a, b2, c, d) => engel.gorusVar(a, b2, c, d) },
    olay: (o) => olaylar.push(o),
    rnd: (() => { let s = 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(),
  });
  return { k, olaylar };
}

function calistir(k, o, saniye) {
  for (let t = 0; t < saniye; t += 1 / 30) {
    k.guncelle(1 / 30, o);
    if (k.durum === DURUM.YAKALADI) return t;
  }
  return null;
}

/** Varlığı (x, z)'de, yerde ve av kipinde başlatır. */
function yerdeBaslat(k, x, z, durum = DURUM.ARIYOR) {
  k.uyandir('avci', 999);
  k.x = x; k.z = z; k.y = 0;
  k.model.visible = true;
  k._durum(durum);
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

describe('saklanma yerleri', () => {
  const { ag, engel, saklanma } = izgaraSehir();
  it('blok köşelerini ve çatı kenarlarını bulur', () => {
    expect(saklanma.sayi.kose).toBe(100);
    expect(saklanma.sayi.cati).toBeGreaterThan(50);
  });
  it('bedeni saklı, başı görünür bir köşe seçer', () => {
    const o = oyuncu(10, 40, { yaw: -Math.PI / 2 }); // doğuya bakıyor, sokağın ortasında
    let kose = null;
    for (let i = 0; i < 20 && !kose; i++) {
      const yer = saklanma.sec(o, (a, b, c, d) => engel.gorusVar(a, b, c, d), Math.random, { catiOrani: -5, rMin: 10, rMax: 40 });
      if (yer?.tur === 'kose') kose = yer;
    }
    expect(kose).not.toBeNull();
    expect(engel.gorusVar(o.x, o.z, kose.x, kose.z)).toBe(false);
    expect(engel.gorusVar(o.x, o.z, kose.kafaX, kose.kafaZ)).toBe(true);
    expect(kose.x - o.x).toBeGreaterThan(0); // önünde
  });
});

describe('Karakoncolos', () => {
  it('izleyiciyken gözetler, bakılınca saklanır ve hiç kovalamaz', () => {
    const { ag, engel, saklanma } = izgaraSehir();
    const { k, olaylar } = varlikKur(engel, ag, saklanma);
    const o = oyuncu(10, 40, { yaw: -Math.PI / 2 });
    k.uyandir('izleyici', 0);
    k.guncelle(1 / 30, o);
    expect(k.durum).toBe(DURUM.IZLIYOR);
    // Oyuncu tam ona bakar.
    o.bakis = () => {
      const dx = k.yer.kafaX - o.x, dz = k.yer.kafaZ - o.z, dy = (k.yer.y ?? 0) + (k.yer.tur === 'cati' ? 1.1 : 1.9) - 1.6;
      const L = Math.hypot(dx, dy, dz);
      return { x: dx / L, y: dy / L, z: dz / L };
    };
    calistir(k, o, 4);
    expect(olaylar).toContain('goruldu');
    expect(olaylar).not.toContain('ciglik');
    expect([DURUM.GIZLI, DURUM.IZLIYOR, DURUM.CEKILIYOR]).toContain(k.durum);
  });

  it('feneri açık oyuncuyu görünce kovalar ve yakalar', () => {
    const { ag, engel } = izgaraSehir();
    const { k, olaylar } = varlikKur(engel, ag);
    yerdeBaslat(k, 0, 0);
    k.yon = Math.atan2(-60, 0); // doğuya bak
    const o = oyuncu(30, 0, { fenerAcik: true });
    const t = calistir(k, o, 40);
    expect(olaylar).toContain('ciglik');
    expect(t).not.toBeNull();
  });

  it('karanlıkta eğilip binanın arkasında duran oyuncuyu kolay kolay bulamaz', () => {
    const { ag, engel } = izgaraSehir();
    const { k } = varlikKur(engel, ag);
    yerdeBaslat(k, 100, 100);
    const o = oyuncu(10, 10, { egik: true });
    const t = calistir(k, o, 8);
    expect(t).toBeNull();
    expect(k.durum).not.toBe(DURUM.KOVALIYOR);
  });

  it('koşan oyuncunun sesini duyup oraya gider', () => {
    const { ag, engel } = izgaraSehir();
    const { k, olaylar } = varlikKur(engel, ag);
    yerdeBaslat(k, 40, 40);
    const o = oyuncu(30, 50, { gurultu: 26 });
    for (let i = 0; i < 10; i++) k.guncelle(1 / 30, o);
    expect(olaylar).toContain('duydu');
    expect([DURUM.YAKLASIYOR, DURUM.KOVALIYOR]).toContain(k.durum);
  });

  it('dört ayak üstünde koşarken adım sesleri çıkarır', () => {
    const { ag, engel } = izgaraSehir();
    const { k, olaylar } = varlikKur(engel, ag);
    yerdeBaslat(k, 0, 0);
    calistir(k, oyuncu(100, 100, { egik: true }), 6);
    expect(olaylar.filter((o) => o === 'adim').length).toBeGreaterThan(2);
  });

  it('bırakılınca geri çekilip saklanır', () => {
    const { ag, engel } = izgaraSehir();
    const { k } = varlikKur(engel, ag);
    yerdeBaslat(k, 0, 0, DURUM.KOVALIYOR);
    const o = oyuncu(1, 0);
    k.birak(o, 20);
    calistir(k, o, 10);
    expect(k.durum).toBe(DURUM.GIZLI);
    expect(k.gorunur).toBe(false);
  });
});
