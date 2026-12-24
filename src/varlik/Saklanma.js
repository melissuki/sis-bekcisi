// Karakoncolos'un saklanıp oyuncuyu gözetleyebileceği yerler: bina köşeleri ve çatı kenarları.
// Hepsi bir kez, semt verisinden çıkarılır; oyun sırasında yalnızca oyuncunun çevresi taranır.

const HUCRE = 24;

export class Saklanma {
  /**
   * @param {{p:number[], h:number}[]} binalar metre cinsinden çokgenler (x, z sırayla)
   * @param {{enYakin:Function, x:Float64Array, z:Float64Array}} ag yol ağı: sokağa yakın yerleri seçmek için
   * @param {(x:number, z:number)=>number} yukseklik zemin yüksekliği
   */
  constructor(binalar, ag, yukseklik = () => 0) {
    this.kume = new Map();
    this.sayi = { kose: 0, cati: 0 };
    // Bir noktanın en yakın sokak parçasına (yol ağının kenarlarına) uzaklığı r'den az mı?
    const sokagaYakin = (x, z, r) => {
      for (const i of ag.izgara.sorgula(x - 40, z - 40, x + 40, z + 40)) {
        for (const [j] of ag.komsu[i]) {
          const ax = ag.x[i], az = ag.z[i], ex = ag.x[j] - ax, ez = ag.z[j] - az;
          const L2 = ex * ex + ez * ez || 1;
          const t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / L2));
          if (Math.hypot(ax + ex * t - x, az + ez * t - z) < r) return true;
        }
      }
      return false;
    };
    for (const b of binalar) {
      const p = b.p;
      const n = p.length / 2;
      if (n < 3) continue;
      // Saat yönü/tersi: dış normal için işaret
      let alan = 0;
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        alan += p[i * 2] * p[j * 2 + 1] - p[j * 2] * p[i * 2 + 1];
      }
      const yon = alan > 0 ? 1 : -1;
      for (let i = 0; i < n; i++) {
        const a = (i + n - 1) % n, c = (i + 1) % n;
        const x = p[i * 2], z = p[i * 2 + 1];
        const e1x = x - p[a * 2], e1z = z - p[a * 2 + 1];
        const e2x = p[c * 2] - x, e2z = p[c * 2 + 1] - z;
        const L1 = Math.hypot(e1x, e1z), L2 = Math.hypot(e2x, e2z);
        if (L1 < 2.5 || L2 < 2.5) continue;
        // Kenarların dış normalleri
        const n1x = (yon * e1z) / L1, n1z = (-yon * e1x) / L1;
        const n2x = (yon * e2z) / L2, n2z = (-yon * e2x) / L2;
        // Dışbükey köşe mi? (iki kenar dışa doğru kırılıyor)
        const capraz = (e1x * e2z - e1z * e2x) * yon;
        if (capraz > 0 && (n1x * n2x + n1z * n2z) < 0.5) {
          let bx = n1x + n2x, bz = n1z + n2z;
          const bL = Math.hypot(bx, bz) || 1;
          bx /= bL; bz /= bL;
          if (sokagaYakin(x + bx * 2, z + bz * 2, 7)) this._ekle({ tur: 'kose', x, z, bx, bz, n1x, n1z, n2x, n2z });
        }
        // Çatı kenarı: uzun, sokağa bakan kenarın ortası
        if (b.h >= 6 && b.h <= 22 && L2 > 5) {
          const mx = x + e2x / 2, mz = z + e2z / 2;
          if (sokagaYakin(mx + n2x * 3, mz + n2z * 3, 6)) {
            this._ekle({ tur: 'cati', x: mx, z: mz, ox: n2x, oz: n2z, y: yukseklik(mx - n2x, mz - n2z) + b.h, h: b.h });
          }
        }
      }
    }
  }

  _ekle(s) {
    const k = `${Math.floor(s.x / HUCRE)},${Math.floor(s.z / HUCRE)}`;
    if (!this.kume.has(k)) this.kume.set(k, []);
    this.kume.get(k).push(s);
    this.sayi[s.tur]++;
  }

  /** (x, z) çevresinde, [rMin, rMax] aralığındaki adaylar. */
  yakindakiler(x, z, rMin, rMax) {
    const sonuc = [];
    const i0 = Math.floor((x - rMax) / HUCRE), i1 = Math.floor((x + rMax) / HUCRE);
    const j0 = Math.floor((z - rMax) / HUCRE), j1 = Math.floor((z + rMax) / HUCRE);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const liste = this.kume.get(`${i},${j}`);
      if (!liste) continue;
      for (const s of liste) {
        const d = Math.hypot(s.x - x, s.z - z);
        if (d >= rMin && d <= rMax) sonuc.push(s);
      }
    }
    return sonuc;
  }

  /**
   * Oyuncunun görebileceği ama bedeninin saklı kalacağı bir gözetleme yeri seçer.
   * @returns {{tur:string, x:number, z:number, y:number|null, bakisX:number, bakisZ:number, egim:number, kafaX:number, kafaZ:number}|null}
   */
  sec(o, gorusVar, rnd = Math.random, { rMin = 10, rMax = 24, catiOrani = 0.4 } = {}) {
    const f = o.ileri();
    const adaylar = this.yakindakiler(o.x, o.z, rMin, rMax);
    const puanli = [];
    for (const s of adaylar) {
      const dx = s.x - o.x, dz = s.z - o.z;
      const d = Math.hypot(dx, dz);
      const onde = (dx * f.x + dz * f.z) / d; // 1: tam önünde
      if (onde < 0.35) continue; // arkasında gözetlemez; görülmek ister
      let yer = null;
      if (s.tur === 'kose') {
        // Beden köşenin arkasında, baş köşeden taşar.
        for (const [nx, nz, kx, kz] of [[s.n1x, s.n1z, s.n2x, s.n2z], [s.n2x, s.n2z, s.n1x, s.n1z]]) {
          // Bedeni, kenarlardan birinin dışında ama köşenin gerisinde durur.
          const bx = s.x + nx * 0.5 - kx * 0.22, bz = s.z + nz * 0.5 - kz * 0.22;
          const hx = s.x + nx * 0.5 + kx * 0.6, hz = s.z + nz * 0.5 + kz * 0.6;
          if (gorusVar(o.x, o.z, bx, bz)) continue;
          if (!gorusVar(o.x, o.z, hx, hz)) continue;
          // Eğilme yönü: oyuncuya göre sağ mı sol mu?
          const sag = (kx * -f.z + kz * f.x) > 0 ? 1 : -1;
          yer = { tur: 'kose', x: bx, z: bz, y: null, kafaX: hx, kafaZ: hz, egim: sag };
          break;
        }
      } else {
        // Çatı kenarı oyuncuya bakmalı ve sokaktan görünmeli.
        if (dx * s.ox + dz * s.oz > -d * 0.3) continue;
        const sx = s.x + s.ox * 1.2, sz = s.z + s.oz * 1.2;
        if (!gorusVar(o.x, o.z, sx, sz)) continue;
        yer = { tur: 'cati', x: s.x - s.ox * 0.35, z: s.z - s.oz * 0.35, y: s.y, kafaX: sx, kafaZ: sz, egim: 0 };
      }
      if (!yer) continue;
      // Görüş ortasına yakın ve orta uzaklıkta olanlar daha iyi; biraz da rastlantı.
      let puan = onde * 1.2 + (1 - Math.abs(d - 15) / 15) + rnd() * 0.9;
      if (yer.tur === 'cati') puan += catiOrani - 0.2;
      puanli.push([puan, yer]);
    }
    if (!puanli.length) return null;
    puanli.sort((a, b) => b[0] - a[0]);
    const yer = puanli[0][1];
    yer.bakisX = o.x; yer.bakisZ = o.z;
    return yer;
  }
}
