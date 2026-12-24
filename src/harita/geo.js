// Coğrafi ve geometrik yardımcılar.
// Oyun dünyası metre cinsindendir: x doğuya, z güneye doğru artar (Three.js'te -z kuzeydir).
// Bu dosyada Three.js yok; hem dönüştürme aracı (Node) hem oyun (tarayıcı) kullanır.

const DUNYA_YARICAPI = 6378137;

/**
 * Enlem/boylamı merkez noktaya göre yerel metreye çevirir.
 * Birkaç kilometrelik bir semt için eşdikdörtgen izdüşüm yeterince doğrudur
 * (hata 1 km'de birkaç santimetre).
 */
export function izdusum(merkez) {
  const lat0 = (merkez.lat * Math.PI) / 180;
  const kx = (Math.PI / 180) * DUNYA_YARICAPI * Math.cos(lat0);
  const kz = (Math.PI / 180) * DUNYA_YARICAPI;
  return {
    ileri(lat, lon) {
      return [(lon - merkez.lon) * kx, -(lat - merkez.lat) * kz];
    },
    geri(x, z) {
      return [merkez.lat - z / kz, merkez.lon + x / kx];
    },
  };
}

/** Düz dizi [x0,z0,x1,z1,...] olarak çokgenin işaretli alanı (saat yönü tersine pozitif, x-z düzleminde). */
export function alan(p) {
  let a = 0;
  const n = p.length / 2;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    a += p[j * 2] * p[i * 2 + 1] - p[i * 2] * p[j * 2 + 1];
  }
  return a / 2;
}

/** Çokgenin ağırlık merkezi. Dejenere çokgende köşelerin ortalamasını verir. */
export function agirlikMerkezi(p) {
  const n = p.length / 2;
  let cx = 0, cz = 0, a = 0;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const f = p[j * 2] * p[i * 2 + 1] - p[i * 2] * p[j * 2 + 1];
    cx += (p[j * 2] + p[i * 2]) * f;
    cz += (p[j * 2 + 1] + p[i * 2 + 1]) * f;
    a += f;
  }
  if (Math.abs(a) < 1e-9) {
    let sx = 0, sz = 0;
    for (let i = 0; i < n; i++) { sx += p[i * 2]; sz += p[i * 2 + 1]; }
    return [sx / n, sz / n];
  }
  return [cx / (3 * a), cz / (3 * a)];
}

/** Işın atma yöntemiyle nokta-çokgen içinde mi testi. */
export function icinde(x, z, p) {
  let ic = false;
  const n = p.length / 2;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const xi = p[i * 2], zi = p[i * 2 + 1];
    const xj = p[j * 2], zj = p[j * 2 + 1];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) ic = !ic;
  }
  return ic;
}

/** Noktanın [ax,az]-[bx,bz] doğru parçasına en yakın noktası ve uzaklığın karesi. */
export function parcayaEnYakin(px, pz, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az;
  const L = dx * dx + dz * dz;
  let t = L > 0 ? ((px - ax) * dx + (pz - az) * dz) / L : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const qx = ax + t * dx, qz = az + t * dz;
  const ex = px - qx, ez = pz - qz;
  return { x: qx, z: qz, t, d2: ex * ex + ez * ez };
}

/** İki doğru parçası kesişiyor mu (uç noktalar dahil değil, görüş hattı testi için). */
export function parcalarKesisir(ax, az, bx, bz, cx, cz, dx, dz) {
  const d1 = (dx - cx) * (az - cz) - (dz - cz) * (ax - cx);
  const d2 = (dx - cx) * (bz - cz) - (dz - cz) * (bx - cx);
  const d3 = (bx - ax) * (cz - az) - (bz - az) * (cx - ax);
  const d4 = (bx - ax) * (dz - az) - (bz - az) * (dx - ax);
  return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
}

/** Ardışık tekrar eden ve kapanış noktasını siler. */
export function temizle(p, esik = 0.05) {
  const c = [];
  for (let i = 0; i < p.length; i += 2) {
    const n = c.length;
    if (n >= 2 && Math.hypot(c[n - 2] - p[i], c[n - 1] - p[i + 1]) < esik) continue;
    c.push(p[i], p[i + 1]);
  }
  while (c.length >= 6 && Math.hypot(c[0] - c[c.length - 2], c[1] - c[c.length - 1]) < esik) c.length -= 2;
  return c;
}

/** Ramer-Douglas-Peucker sadeleştirme (kapalı halka için ilk noktayı korur). */
export function sadelestir(p, tolerans) {
  const n = p.length / 2;
  if (n <= 4) return p.slice();
  const tut = new Uint8Array(n);
  tut[0] = tut[n - 1] = 1;
  const yigin = [[0, n - 1]];
  const t2 = tolerans * tolerans;
  while (yigin.length) {
    const [a, b] = yigin.pop();
    let enUzak = -1, enD = 0;
    for (let i = a + 1; i < b; i++) {
      const { d2 } = parcayaEnYakin(p[i * 2], p[i * 2 + 1], p[a * 2], p[a * 2 + 1], p[b * 2], p[b * 2 + 1]);
      if (d2 > enD) { enD = d2; enUzak = i; }
    }
    if (enD > t2) { tut[enUzak] = 1; yigin.push([a, enUzak], [enUzak, b]); }
  }
  const s = [];
  for (let i = 0; i < n; i++) if (tut[i]) s.push(p[i * 2], p[i * 2 + 1]);
  return s.length >= 6 ? s : p.slice();
}

/** Halkanın saat yönü tersine (pozitif alan) olmasını sağlar. */
export function yonlendir(p, pozitif = true) {
  if ((alan(p) > 0) === pozitif) return p;
  const r = [];
  for (let i = p.length - 2; i >= 0; i -= 2) r.push(p[i], p[i + 1]);
  return r;
}

/**
 * Çokgeni içe doğru d metre kaydırır (köşe başına açıortay, sivri köşede sınırlı).
 * Çatı eğimi için kullanılır. Sonuç geçersizse (alan işareti döner ya da çok küçülür) null.
 */
export function iceKaydir(p, d) {
  const q = yonlendir(p, true);
  const n = q.length / 2;
  const r = new Array(q.length);
  for (let i = 0; i < n; i++) {
    const a = (i + n - 1) % n, c = (i + 1) % n;
    const x = q[i * 2], z = q[i * 2 + 1];
    let e1x = x - q[a * 2], e1z = z - q[a * 2 + 1];
    let e2x = q[c * 2] - x, e2z = q[c * 2 + 1] - z;
    const l1 = Math.hypot(e1x, e1z) || 1, l2 = Math.hypot(e2x, e2z) || 1;
    e1x /= l1; e1z /= l1; e2x /= l2; e2z /= l2;
    // Saat yönü tersine halkada içe dönük normal (x-z düzleminde z güneye) = (-ez, ex)
    const n1x = -e1z, n1z = e1x, n2x = -e2z, n2z = e2x;
    let bx = n1x + n2x, bz = n1z + n2z;
    const bl = Math.hypot(bx, bz);
    if (bl < 1e-6) { bx = n1x; bz = n1z; } else { bx /= bl; bz /= bl; }
    const cos = bx * n1x + bz * n1z;
    const k = d >= 0 ? Math.min(d / Math.max(cos, 0.35), d * 2.5) : Math.max(d / Math.max(cos, 0.35), d * 2.5);
    r[i * 2] = x + bx * k;
    r[i * 2 + 1] = z + bz * k;
  }
  const a0 = alan(q), a1 = alan(r);
  if (a1 <= 0 || (d > 0 && a1 < a0 * 0.08)) return null;
  // Kaydırılmış kenarlar birbirini kesiyorsa geçersiz say.
  for (let i = 0; i < n; i++) {
    const i2 = (i + 1) % n;
    for (let j = i + 2; j < n; j++) {
      const j2 = (j + 1) % n;
      if (j2 === i) continue;
      if (parcalarKesisir(r[i * 2], r[i * 2 + 1], r[i2 * 2], r[i2 * 2 + 1], r[j * 2], r[j * 2 + 1], r[j2 * 2], r[j2 * 2 + 1])) return null;
    }
  }
  return r;
}

/** Çokgenin çevresi. */
export function cevre(p) {
  let c = 0;
  const n = p.length / 2;
  for (let i = 0, j = n - 1; i < n; j = i++) c += Math.hypot(p[i * 2] - p[j * 2], p[i * 2 + 1] - p[j * 2 + 1]);
  return c;
}

/** Çokgen içine sığan yaklaşık en büyük daire yarıçapı (merkezden kenarlara en kısa uzaklık). */
export function icYaricap(p, cx, cz) {
  let m = Infinity;
  const n = p.length / 2;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const { d2 } = parcayaEnYakin(cx, cz, p[j * 2], p[j * 2 + 1], p[i * 2], p[i * 2 + 1]);
    if (d2 < m) m = d2;
  }
  return Math.sqrt(m);
}

/** Dizgiden kararlı 32 bit tohum (FNV-1a). */
export function karma(s) {
  let h = 2166136261;
  const str = String(s);
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/** Tohumlu, hızlı sözde rastgele sayı üreteci (mulberry32). */
export function rastgele(tohum) {
  let a = tohum >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
