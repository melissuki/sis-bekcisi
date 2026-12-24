// Semt dosyasını (araclar/semtUret.js çıktısı) okur ve oyunun kullanacağı biçime getirir.
// Three.js'ten bağımsızdır; çarpışma, yapay zeka ve testler de bunu kullanır.

/** Desimetre tamsayı dizisini metreye çevirir. */
function metre(p, olcek) {
  const r = new Float32Array(p.length);
  for (let i = 0; i < p.length; i++) r[i] = p[i] / olcek;
  return r;
}

export class Yukselti {
  constructor({ x0, z0, hucre, gx, gz, veri }) {
    this.x0 = x0; this.z0 = z0; this.hucre = hucre; this.gx = gx; this.gz = gz;
    this.veri = new Float32Array(veri.length);
    for (let i = 0; i < veri.length; i++) this.veri[i] = veri[i] / 10;
  }

  /** Çift doğrusal enterpolasyonla zemin yüksekliği (metre). */
  h(x, z) {
    let fx = (x - this.x0) / this.hucre, fz = (z - this.z0) / this.hucre;
    fx = Math.max(0, Math.min(this.gx - 1.001, fx));
    fz = Math.max(0, Math.min(this.gz - 1.001, fz));
    const i = Math.floor(fx), j = Math.floor(fz);
    const tx = fx - i, tz = fz - j;
    const v = this.veri, g = this.gx;
    const a = v[j * g + i], b = v[j * g + i + 1], c = v[(j + 1) * g + i], d = v[(j + 1) * g + i + 1];
    return a + (b - a) * tx + (c - a) * tz + (a - b - c + d) * tx * tz;
  }

  /** Bir noktanın su olup olmadığı (zemin deniz seviyesinin altında). */
  su(x, z) {
    return this.h(x, z) < 0.15;
  }
}

/**
 * @param {object} ham semtUret çıktısı (JSON)
 */
export function semtiHazirla(ham) {
  const k = ham.olcek;
  const binalar = ham.binalar.map((b, i) => ({
    i,
    p: metre(b.p, k),
    d: b.d ? b.d.map((d) => metre(d, k)) : null,
    h: b.h,
    taban: b.b || 0,
    tur: b.t,
    tohum: b.s,
    ad: b.n || null,
    cati: b.r || null,
  }));
  const yollar = ham.yollar.map((y) => ({ p: metre(y.p, k), w: y.w, tur: y.t, n: y.n, ad: y.a || null, alt: !!y.alt, kopru: !!y.kopru }));
  const alanlar = ham.alanlar.map((a) => ({ p: metre(a.p, k), tur: a.t, ad: a.n || null }));
  const duvarlar = ham.duvarlar.map((d) => ({ p: metre(d.p, k), h: d.h, tur: d.t }));
  return {
    ad: ham.ad,
    merkez: ham.merkez,
    sinir: ham.sinir,
    atif: ham.atif,
    binalar, yollar, alanlar, duvarlar,
    agaclar: metre(ham.agaclar, k),
    lambalar: metre(ham.lambalar, k),
    raylar: ham.raylar.map((r) => metre(r, k)),
    kiyi: (ham.kiyi || []).map((r) => metre(r, k)),
    isaretler: ham.isaretler,
    yukselti: new Yukselti(ham.yukselti),
  };
}

/** İsmi verilen kalıplardan birine uyan ilk işareti bulur (büyük/küçük harf ve Türkçe karakter duyarsız). */
export function isaretBul(semt, kaliplar) {
  const sade = (s) => s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
  for (const kalip of kaliplar) {
    const k = sade(kalip);
    const bulunan = semt.isaretler.find((i) => sade(i.ad).includes(k));
    if (bulunan) return bulunan;
  }
  return null;
}
