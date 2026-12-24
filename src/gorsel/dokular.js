// Tüm dokular kodla, canvas üzerinde çizilir: dış görsel dosyası yok, lisans derdi yok,
// indirme boyutu küçük. Her doku tohumlu rastgele sayılarla üretildiği için her açılışta aynıdır.
import * as THREE from 'three';
import { rastgele } from '../harita/geo.js';

export const CEPHE_KARE = 256; // atlas karesi (piksel)
export const CEPHE_STILLERI = 10; // sütun sayısı
export const CEPHE_SATIRLARI = 4; // zemin A, zemin B, üst A, üst B
export const PENCERE_ARALIGI = 2.6; // bir cephe karesinin metre genişliği
export const KAT = 3.1;

// Balat'ın renkli evleri, ahşap konaklar, beton apartmanlar ve taş yapılar.
const STILLER = [
  { ad: 'hardal', renk: '#b98a45', kepenk: '#4d5b3a', cerceve: '#e9e0cc' },
  { ad: 'kiremit', renk: '#9a4a36', kepenk: '#3d3a33', cerceve: '#e8dfcf' },
  { ad: 'camgobegi', renk: '#3f7774', kepenk: '#6b4b32', cerceve: '#eae4d6' },
  { ad: 'mint', renk: '#86a990', kepenk: '#5a4632', cerceve: '#f0ebe0' },
  { ad: 'gulkurusu', renk: '#bf8a83', kepenk: '#4b5340', cerceve: '#efe6da' },
  { ad: 'krem', renk: '#cfc3a6', kepenk: '#5c6a4a', cerceve: '#f3eee3' },
  { ad: 'ahsap', renk: '#6a5240', kepenk: '#3b2c22', cerceve: '#ddd6c6', ahsap: true },
  { ad: 'beton', renk: '#8a8781', kepenk: '#55524d', cerceve: '#b9bcbe', beton: true },
  { ad: 'tas', renk: '#a59d8b', kepenk: '#3a352e', cerceve: '#6d665a', tas: true },
  { ad: 'bizans', renk: '#a99f8c', kepenk: '#3a352e', cerceve: '#6d665a', tas: true, tugla: true },
];
export const STIL = Object.fromEntries(STILLER.map((s, i) => [s.ad, i]));

function renkKaydir(hex, miktar) {
  const c = new THREE.Color(hex);
  const hsl = {};
  c.getHSL(hsl);
  c.setHSL(hsl.h, hsl.s, Math.max(0, Math.min(1, hsl.l + miktar)));
  return '#' + c.getHexString();
}

function kirlet(ctx, x, y, w, h, r, yogunluk = 1) {
  // ince gren
  for (let i = 0; i < 900 * yogunluk; i++) {
    const a = r() * 0.08;
    ctx.fillStyle = r() < 0.5 ? `rgba(0,0,0,${a})` : `rgba(255,255,255,${a * 0.6})`;
    ctx.fillRect(x + r() * w, y + r() * h, 1 + r() * 2, 1 + r() * 2);
  }
  // nem ve is lekeleri
  for (let i = 0; i < 6 * yogunluk; i++) {
    const cx = x + r() * w, cy = y + r() * h, rr = 10 + r() * 50;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rr);
    g.addColorStop(0, `rgba(30,25,20,${0.05 + r() * 0.12})`);
    g.addColorStop(1, 'rgba(30,25,20,0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - rr, cy - rr, rr * 2, rr * 2);
  }
}

function akintilar(ctx, x, y, w, h, r, adet = 5) {
  for (let i = 0; i < adet; i++) {
    const sx = x + r() * w, sy = y + r() * h * 0.6, len = 20 + r() * 80;
    const g = ctx.createLinearGradient(0, sy, 0, sy + len);
    g.addColorStop(0, 'rgba(25,20,15,0.22)');
    g.addColorStop(1, 'rgba(25,20,15,0)');
    ctx.fillStyle = g;
    ctx.fillRect(sx, sy, 2 + r() * 5, len);
  }
}

function cam(ctx, x, y, w, h, r) {
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#1c2733');
  g.addColorStop(0.45, '#0b1016');
  g.addColorStop(1, '#202a33');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  // içeride perde ya da karanlık oda
  if (r() < 0.5) {
    ctx.fillStyle = `rgba(${150 + r() * 60},${130 + r() * 40},${100 + r() * 30},0.18)`;
    ctx.fillRect(x + w * 0.05, y + h * 0.05, w * 0.35, h * 0.9);
    ctx.fillRect(x + w * 0.6, y + h * 0.05, w * 0.35, h * 0.9);
  }
}

function pencere(ctx, x, y, w, h, s, r, { kepenk = true, kemer = false, demir = false } = {}) {
  // pervaz gölgesi
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(x - 3, y - 3, w + 8, h + 9);
  ctx.fillStyle = s.cerceve;
  if (kemer) {
    ctx.beginPath();
    ctx.moveTo(x - 4, y + h + 4);
    ctx.lineTo(x - 4, y + w / 2);
    ctx.arc(x + w / 2, y + w / 2, w / 2 + 4, Math.PI, 0);
    ctx.lineTo(x + w + 4, y + h + 4);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + w / 2);
    ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
    ctx.lineTo(x + w, y + h);
    ctx.clip();
    cam(ctx, x, y, w, h, r);
    ctx.restore();
  } else {
    ctx.fillRect(x - 4, y - 4, w + 8, h + 8);
    cam(ctx, x, y, w, h, r);
    // kayıt (pencere kolları)
    ctx.fillStyle = s.cerceve;
    ctx.fillRect(x + w / 2 - 2, y, 4, h);
    ctx.fillRect(x, y + h * 0.33 - 2, w, 4);
  }
  // denizlik
  ctx.fillStyle = renkKaydir(s.cerceve, -0.15);
  ctx.fillRect(x - 8, y + h + 3, w + 16, 6);
  if (demir) {
    ctx.strokeStyle = '#1d1b19';
    ctx.lineWidth = 3;
    for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x + (w * i) / 5, y); ctx.lineTo(x + (w * i) / 5, y + h); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.stroke();
  }
  if (kepenk) {
    const kapali = r() < 0.3;
    const kw = w / 2 + 2;
    const ciz = (kx) => {
      ctx.fillStyle = s.kepenk;
      ctx.fillRect(kx, y - 2, kw, h + 4);
      ctx.strokeStyle = 'rgba(0,0,0,0.35)';
      ctx.lineWidth = 2;
      for (let yy = y + 4; yy < y + h; yy += 7) { ctx.beginPath(); ctx.moveTo(kx + 3, yy); ctx.lineTo(kx + kw - 3, yy); ctx.stroke(); }
      kirlet(ctx, kx, y, kw, h, r, 0.15);
    };
    if (kapali) { ciz(x - 1); ciz(x + w / 2 - 1); }
    else { ciz(x - kw - 6); ciz(x + w + 6); }
  }
}

function cepheKaresi(ctx, ox, oy, S, si, satir, r, isik) {
  const s = STILLER[si];
  const zemin = satir < 2;
  const varyant = satir % 2; // 0: A, 1: B
  // sıva / malzeme
  ctx.fillStyle = s.renk;
  ctx.fillRect(ox, oy, S, S);
  if (s.ahsap) {
    for (let yy = 0; yy < S; yy += 11) {
      ctx.fillStyle = renkKaydir(s.renk, (r() - 0.5) * 0.08);
      ctx.fillRect(ox, oy + yy, S, 10);
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(ox, oy + yy + 9, S, 2);
    }
  } else if (s.tas) {
    for (let yy = 0, sira = 0; yy < S; yy += 26, sira++) {
      const tugla = s.tugla && sira % 3 === 2;
      const yuk = tugla ? 26 : 26;
      if (tugla) {
        for (let k = 0; k < 4; k++) {
          ctx.fillStyle = renkKaydir('#8a3f2c', (r() - 0.5) * 0.1);
          ctx.fillRect(ox, oy + yy + k * 6.5, S, 5);
        }
        continue;
      }
      const kay = (sira % 2) * 22;
      for (let xx = -kay; xx < S; xx += 44) {
        ctx.fillStyle = renkKaydir(s.renk, (r() - 0.5) * 0.12);
        ctx.fillRect(ox + xx + 1, oy + yy + 1, 42, yuk - 2);
      }
      ctx.fillStyle = 'rgba(40,35,30,0.5)';
      ctx.fillRect(ox, oy + yy + yuk - 2, S, 2);
    }
  } else if (s.beton) {
    kirlet(ctx, ox, oy, S, S, r, 0.6);
  }
  kirlet(ctx, ox, oy, S, S, r, s.beton ? 1.4 : 1);

  // kat silmesi (kornişi)
  if (!zemin) {
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(ox, oy, S, 6);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(ox, oy + 6, S, 3);
  }

  const pw = S * (s.tas ? 0.34 : 0.4), ph = S * (s.tas ? 0.5 : 0.52);
  const px = ox + (S - pw) / 2, py = oy + S * 0.18;

  if (zemin) {
    // bodrum/su basman şeridi
    ctx.fillStyle = 'rgba(20,18,15,0.35)';
    ctx.fillRect(ox, oy + S - 28, S, 28);
    if (varyant === 0 || s.tas) {
      pencere(ctx, px, py + 10, pw, ph, s, r, { kepenk: false, kemer: s.tas, demir: true });
      if (isik) { isik.fillStyle = '#000'; }
    } else if (s.beton || r() < 0.5) {
      // dükkan kepengi
      const kx = ox + S * 0.08, kw = S * 0.84, ky = oy + S * 0.12, kh = S * 0.88;
      ctx.fillStyle = '#6f716f';
      ctx.fillRect(kx, ky, kw, kh);
      for (let yy = ky; yy < ky + kh; yy += 6) {
        ctx.fillStyle = `rgba(0,0,0,${0.2 + r() * 0.15})`;
        ctx.fillRect(kx, yy, kw, 2);
      }
      // pas ve yazı karalamaları
      for (let i = 0; i < 4; i++) {
        const g = ctx.createRadialGradient(kx + r() * kw, ky + kh - r() * 40, 0, kx + r() * kw, ky + kh, 50);
        g.addColorStop(0, 'rgba(110,55,25,0.45)');
        g.addColorStop(1, 'rgba(110,55,25,0)');
        ctx.fillStyle = g;
        ctx.fillRect(kx, ky, kw, kh);
      }
      ctx.strokeStyle = `rgba(${r() < 0.5 ? '20,20,20' : '160,30,30'},0.7)`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      let gx = kx + 20 + r() * 40, gy = ky + kh * 0.5;
      ctx.moveTo(gx, gy);
      for (let i = 0; i < 9; i++) { gx += 6 + r() * 12; gy += (r() - 0.5) * 30; ctx.lineTo(gx, gy); }
      ctx.stroke();
    } else {
      // ahşap kapı
      const kx = ox + S * 0.28, kw = S * 0.44, ky = oy + S * 0.08, kh = S * 0.92;
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.fillRect(kx - 6, ky - 6, kw + 12, kh + 6);
      ctx.fillStyle = s.cerceve;
      ctx.fillRect(kx - 4, ky - 4, kw + 8, kh + 4);
      ctx.fillStyle = renkKaydir(s.kepenk, -0.05);
      ctx.fillRect(kx, ky + kh * 0.18, kw, kh * 0.82);
      cam(ctx, kx, ky, kw, kh * 0.16, r);
      ctx.strokeStyle = 'rgba(0,0,0,0.4)';
      ctx.lineWidth = 2;
      ctx.strokeRect(kx + 6, ky + kh * 0.24, kw / 2 - 9, kh * 0.32);
      ctx.strokeRect(kx + kw / 2 + 3, ky + kh * 0.24, kw / 2 - 9, kh * 0.32);
      ctx.strokeRect(kx + 6, ky + kh * 0.62, kw / 2 - 9, kh * 0.3);
      ctx.strokeRect(kx + kw / 2 + 3, ky + kh * 0.62, kw / 2 - 9, kh * 0.3);
      ctx.fillStyle = '#b8a060';
      ctx.fillRect(kx + kw / 2 - 10, ky + kh * 0.58, 5, 5);
    }
  } else {
    const kemer = s.tas;
    pencere(ctx, px, py, pw, ph, s, r, { kepenk: !s.beton && !s.tas, kemer });
    if (isik) {
      // ışık yanan pencere için perde arkası sıcak ışık
      const g = isik.createRadialGradient(px + pw / 2, py + ph / 2, 4, px + pw / 2, py + ph / 2, pw);
      g.addColorStop(0, '#ffd69a');
      g.addColorStop(1, '#a8612a');
      isik.fillStyle = g;
      if (kemer) {
        isik.beginPath();
        isik.moveTo(px, py + ph);
        isik.lineTo(px, py + pw / 2);
        isik.arc(px + pw / 2, py + pw / 2, pw / 2, Math.PI, 0);
        isik.lineTo(px + pw, py + ph);
        isik.fill();
      } else {
        isik.fillRect(px, py, pw, ph);
        isik.fillStyle = '#000';
        isik.fillRect(px + pw / 2 - 2, py, 4, ph);
        isik.fillRect(px, py + ph * 0.33 - 2, pw, 4);
      }
    }
    if (varyant === 1 && !s.tas) {
      // balkon: beton döşeme ve demir korkuluk
      const by = py + ph + 10;
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(ox + S * 0.1, by + 8, S * 0.8, 10);
      ctx.fillStyle = renkKaydir(s.renk, 0.1);
      ctx.fillRect(ox + S * 0.1, by, S * 0.8, 8);
      ctx.strokeStyle = '#1e1c1a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ox + S * 0.1, py + ph - 34);
      ctx.lineTo(ox + S * 0.9, py + ph - 34);
      ctx.stroke();
      for (let xx = ox + S * 0.1; xx <= ox + S * 0.9; xx += 8) {
        ctx.beginPath(); ctx.moveTo(xx, py + ph - 34); ctx.lineTo(xx, by); ctx.stroke();
      }
    }
    akintilar(ctx, px - 10, py + ph, pw + 20, S - (py - oy) - ph, r, 3);
  }
}

/** Bina cepheleri için renk ve ışık atlası. */
export function cepheAtlasi() {
  const S = CEPHE_KARE;
  const c = document.createElement('canvas');
  c.width = S * CEPHE_STILLERI;
  c.height = S * CEPHE_SATIRLARI;
  const e = document.createElement('canvas');
  e.width = c.width;
  e.height = c.height;
  const ctx = c.getContext('2d');
  const ictx = e.getContext('2d');
  ictx.fillStyle = '#000';
  ictx.fillRect(0, 0, e.width, e.height);
  const r = rastgele(1453);
  for (let si = 0; si < CEPHE_STILLERI; si++) {
    for (let satir = 0; satir < CEPHE_SATIRLARI; satir++) {
      // Shader v'yi alttan sayar (doku dikey çevrilir); bu yüzden zemin katları
      // kanvasın en altına, üst katlar en üstüne çizilir.
      const kanvasSatiri = CEPHE_SATIRLARI - 1 - satir;
      ctx.save();
      ctx.beginPath();
      ctx.rect(si * S, kanvasSatiri * S, S, S);
      ctx.clip();
      ictx.save();
      ictx.beginPath();
      ictx.rect(si * S, kanvasSatiri * S, S, S);
      ictx.clip();
      cepheKaresi(ctx, si * S, kanvasSatiri * S, S, si, satir, r, satir >= 2 ? ictx : null);
      ctx.restore();
      ictx.restore();
    }
  }
  const renk = new THREE.CanvasTexture(c);
  renk.colorSpace = THREE.SRGBColorSpace;
  const isik = new THREE.CanvasTexture(e);
  isik.colorSpace = THREE.SRGBColorSpace;
  for (const t of [renk, isik]) {
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    t.anisotropy = 4;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
  }
  return { renk, isik };
}

function tuval(boyut, ciz, tohum) {
  const c = document.createElement('canvas');
  c.width = c.height = boyut;
  const ctx = c.getContext('2d');
  ciz(ctx, boyut, rastgele(tohum));
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Arnavut kaldırımı: düzensiz, yuvarlatılmış taşlar ve aralarında koyu derz. */
export function arnavutKaldirimi() {
  return tuval(512, (ctx, S, r) => {
    ctx.fillStyle = '#1b1a18';
    ctx.fillRect(0, 0, S, S);
    const sira = 16;
    for (let j = 0; j < sira; j++) {
      const y = (j / sira) * S;
      let x = (j % 2) * 14 - 20;
      while (x < S + 20) {
        const w = 22 + r() * 16, h = S / sira - 3;
        const l = 0.28 + r() * 0.22;
        const c = new THREE.Color().setHSL(0.08 + r() * 0.05, 0.08 + r() * 0.06, l);
        ctx.fillStyle = '#' + c.getHexString();
        ctx.beginPath();
        ctx.roundRect(x + 1.5, y + 1.5 + (r() - 0.5) * 2, w, h, 8);
        ctx.fill();
        // aşınmış üst yüz parlaklığı
        const g = ctx.createRadialGradient(x + w * 0.4, y + h * 0.35, 1, x + w * 0.5, y + h * 0.5, w * 0.6);
        g.addColorStop(0, 'rgba(255,255,255,0.12)');
        g.addColorStop(1, 'rgba(0,0,0,0.18)');
        ctx.fillStyle = g;
        ctx.fill();
        x += w + 3;
      }
    }
    kirlet(ctx, 0, 0, S, S, r, 1.5);
  }, 7);
}

export function asfalt() {
  return tuval(512, (ctx, S, r) => {
    ctx.fillStyle = '#2a2a2b';
    ctx.fillRect(0, 0, S, S);
    for (let i = 0; i < 26000; i++) {
      const v = 25 + r() * 40;
      ctx.fillStyle = `rgb(${v},${v},${v + 2})`;
      ctx.fillRect(r() * S, r() * S, 1 + r() * 2, 1 + r() * 2);
    }
    ctx.strokeStyle = 'rgba(10,10,10,0.7)';
    ctx.lineWidth = 1.5;
    for (let k = 0; k < 7; k++) {
      ctx.beginPath();
      let x = r() * S, y = r() * S;
      ctx.moveTo(x, y);
      for (let i = 0; i < 14; i++) { x += (r() - 0.5) * 30; y += (r() - 0.5) * 30; ctx.lineTo(x, y); }
      ctx.stroke();
    }
    kirlet(ctx, 0, 0, S, S, r, 2);
  }, 11);
}

/** Kaldırım ve meydan taşı (kare plaka). */
export function kaldirim() {
  return tuval(512, (ctx, S, r) => {
    ctx.fillStyle = '#1e1d1b';
    ctx.fillRect(0, 0, S, S);
    const n = 8, a = S / n;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const l = 0.2 + r() * 0.08;
      ctx.fillStyle = '#' + new THREE.Color().setHSL(0.09, 0.07, l).getHexString();
      ctx.fillRect(i * a + 2, j * a + 2, a - 4, a - 4);
    }
    kirlet(ctx, 0, 0, S, S, r, 2.5);
  }, 13);
}

export function cim() {
  return tuval(512, (ctx, S, r) => {
    ctx.fillStyle = '#2c3321';
    ctx.fillRect(0, 0, S, S);
    for (let i = 0; i < 30000; i++) {
      const h = 0.18 + r() * 0.1, l = 0.12 + r() * 0.18;
      ctx.fillStyle = '#' + new THREE.Color().setHSL(h, 0.35, l).getHexString();
      ctx.fillRect(r() * S, r() * S, 1, 2 + r() * 4);
    }
    for (let i = 0; i < 30; i++) {
      const x = r() * S, y = r() * S, rr = 20 + r() * 60;
      const g = ctx.createRadialGradient(x, y, 0, x, y, rr);
      g.addColorStop(0, 'rgba(70,55,35,0.5)');
      g.addColorStop(1, 'rgba(70,55,35,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2);
    }
  }, 17);
}

export function toprak() {
  return tuval(256, (ctx, S, r) => {
    ctx.fillStyle = '#3b3128';
    ctx.fillRect(0, 0, S, S);
    kirlet(ctx, 0, 0, S, S, r, 4);
  }, 19);
}

/** Alaturka kiremit sıraları; yosun ve kir. */
export function kiremit() {
  return tuval(512, (ctx, S, r) => {
    ctx.fillStyle = '#4a2418';
    ctx.fillRect(0, 0, S, S);
    const sira = 12, sutun = 14, h = S / sira, w = S / sutun;
    for (let j = 0; j < sira; j++) for (let i = 0; i < sutun; i++) {
      const x = i * w + (j % 2) * (w / 2), y = j * h;
      const c = new THREE.Color().setHSL(0.03 + r() * 0.03, 0.45 + r() * 0.2, 0.26 + r() * 0.12);
      const g = ctx.createLinearGradient(x, 0, x + w, 0);
      g.addColorStop(0, '#' + c.clone().multiplyScalar(0.6).getHexString());
      g.addColorStop(0.5, '#' + c.getHexString());
      g.addColorStop(1, '#' + c.clone().multiplyScalar(0.55).getHexString());
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(x + 1, y, w - 2, h + 4, [w / 2, w / 2, 3, 3]);
      ctx.fill();
      if (r() < 0.12) {
        ctx.fillStyle = 'rgba(60,70,40,0.55)';
        ctx.fillRect(x + 2, y + h * 0.5, w - 4, h * 0.5);
      }
    }
    kirlet(ctx, 0, 0, S, S, r, 2);
  }, 23);
}

/** Kurşun kaplı kubbe ve külah. */
export function kursun() {
  return tuval(256, (ctx, S, r) => {
    ctx.fillStyle = '#6b6f72';
    ctx.fillRect(0, 0, S, S);
    for (let i = 0; i < S; i += 16) {
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(i, 0, 2, S);
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(i + 2, 0, 2, S);
    }
    for (let i = 0; i < S; i += 40) { ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(0, i, S, 2); }
    kirlet(ctx, 0, 0, S, S, r, 1.5);
  }, 29);
}

/** Kesme taş duvar (surlar, minareler, avlu duvarları). */
export function kesmeTas() {
  return tuval(512, (ctx, S, r) => {
    ctx.fillStyle = '#3f3a33';
    ctx.fillRect(0, 0, S, S);
    const h = 32;
    for (let y = 0, sira = 0; y < S; y += h, sira++) {
      if (sira % 4 === 3) {
        for (let k = 0; k < 5; k++) {
          ctx.fillStyle = '#' + new THREE.Color().setHSL(0.03, 0.45, 0.22 + r() * 0.08).getHexString();
          ctx.fillRect(0, y + k * 6.4 + 1, S, 5);
        }
        continue;
      }
      for (let x = -(sira % 2) * 30; x < S; x += 60) {
        ctx.fillStyle = '#' + new THREE.Color().setHSL(0.1, 0.1, 0.35 + r() * 0.15).getHexString();
        ctx.fillRect(x + 2, y + 2, 56, h - 4);
      }
    }
    kirlet(ctx, 0, 0, S, S, r, 3);
    akintilar(ctx, 0, 0, S, S, r, 12);
  }, 31);
}

/** Düz çatılar için ziftli beton. */
export function duzCati() {
  return tuval(256, (ctx, S, r) => {
    ctx.fillStyle = '#3a3836';
    ctx.fillRect(0, 0, S, S);
    kirlet(ctx, 0, 0, S, S, r, 3);
  }, 37);
}

/** Lamba ve fener hale sprite'ı. */
export function hale() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,240,210,1)');
  g.addColorStop(0.15, 'rgba(255,200,140,0.55)');
  g.addColorStop(0.5, 'rgba(255,170,100,0.12)');
  g.addColorStop(1, 'rgba(255,170,100,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Yerde süzülen sis parçacığı için yumuşak leke. */
export function sisLekesi() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  const r = rastgele(41);
  for (let i = 0; i < 14; i++) {
    const x = 34 + r() * 60, y = 34 + r() * 60, rr = 20 + r() * 30;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rr);
    g.addColorStop(0, 'rgba(255,255,255,0.18)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  }
  return new THREE.CanvasTexture(c);
}
