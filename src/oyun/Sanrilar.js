// Sanrılar: akıl kaydıkça oyuncunun gördüğü ve duyduğu ama gerçekte olmayan şeyler.
// Arkadan taklit eden ayak sesleri, adını fısıldayan sesler, göz ucunda beliren ve bakınca
// silinen bir siluet, kendi kendine sönen lambalar, hedef yazısının bir anlığına değişmesi,
// karakterin kendi iç sesi ve sahte bir telefon araması.
import { karakoncolosModeli, DURUS, duruşUygula } from '../varlik/model.js';

const bekle = (ms) => new Promise((r) => setTimeout(r, ms));

export class Sanrilar {
  /** @param {import('./Oyun.js').Oyun} oyun */
  constructor(oyun) {
    this.oyun = oyun;
    this.sayac = 25;
    this.hayalet = karakoncolosModeli();
    duruşUygula(this.hayalet, DURUS.dik, 1);
    this.hayalet.visible = false;
    // Sanrı: gölgesiz ve biraz saydam; gerçeğinden ayırt edilemesin diye çok az.
    this.hayalet.traverse((o) => { if (o.isMesh) o.castShadow = false; });
    this.hayalet.userData.yuzIsigi.intensity = 1.2;
    oyun.dis.add(this.hayalet);
    this.hayaletSure = 0;
    this.kullanilan = new Set();
    this.adimSure = 0;
    this.icSesSirasi = { 1: 0, 2: 0, 3: 0 };
  }

  sifirla() {
    this.sayac = 25;
    this.hayalet.visible = false;
    this.adimSure = 0;
    this.cinlama?.dur();
    this.cinlama = null;
    this.kullanilan.clear();
  }

  guncelle(dt) {
    const oyun = this.oyun;
    const o = oyun.oyuncu;
    const del = oyun.akil.delilik;
    const kademe = oyun.akil.kademe;

    // Göz ucundaki siluet: oyuncu ona bakınca anında kaybolur.
    if (this.hayalet.visible) {
      this.hayaletSure -= dt;
      const h = this.hayalet.position;
      const b = o.bakis();
      const dx = h.x - o.x, dz = h.z - o.z, L = Math.hypot(dx, dz) || 1;
      const kos = (dx * b.x + dz * b.z) / L;
      if (kos > 0.93 || this.hayaletSure <= 0) {
        this.hayalet.visible = false;
        if (kos > 0.93) { oyun.son.parazit = 0.7; setTimeout(() => { oyun.son.parazit = 0; }, 120); }
      } else {
        this.hayalet.rotation.y = Math.atan2(-(o.x - h.x), -(o.z - h.z));
      }
    }

    // Arkadan, oyuncunun adımlarına uyan ayak sesleri
    if (this.adimSure > 0) {
      this.adimSure -= dt;
      if (o.hiz > 0.4) {
        this.adimFaz = (this.adimFaz || 0) + dt * o.hiz * 2.1;
        if (this.adimFaz > Math.PI) {
          this.adimFaz -= Math.PI;
          const f = o.ileri();
          oyun.ses.arkadanAdim(o.x - f.x * 2.2, o.y + 0.1, o.z - f.z * 2.2);
        }
      }
    }

    // Kulak çınlaması: en derinde sürekli
    if (kademe >= 3 && !this.cinlama) this.cinlama = oyun.ses.cinlama(0.035);
    else if (kademe < 3 && this.cinlama) { this.cinlama.dur(); this.cinlama = null; }

    if (del < 0.15 || oyun.icerde || oyun.durum !== 'oyun') return;
    this.sayac -= dt;
    if (this.sayac > 0) return;
    this.sayac = 46 - del * 36 + Math.random() * 14;
    this._sec(kademe);
  }

  _sec(kademe) {
    const secenekler = [
      ['adimlar', 1, 3],
      ['icSes', 1, 3],
      ['isim', 1, 2],
      ['lambalar', 1, 1],
      ['golge', 2, 3],
      ['yazi', 2, 2],
      ['telefon', 2, 1],
      ['yuz', 3, 1],
    ].filter(([ad, en]) => kademe >= en && !(ad === 'telefon' && this.kullanilan.has('telefon')));
    let toplam = secenekler.reduce((a, s) => a + s[2], 0);
    let r = Math.random() * toplam;
    for (const [ad, , agirlik] of secenekler) {
      r -= agirlik;
      if (r <= 0) { this[ad](kademe); this.kullanilan.add(ad); return; }
    }
  }

  // ---------------------------------------------------------------- sanrılar
  adimlar() {
    this.adimSure = 4 + Math.random() * 4;
  }

  icSes(kademe) {
    const havuz = this.oyun.m.akil.icSes[Math.min(3, Math.max(1, kademe))];
    const i = this.icSesSirasi[kademe] ?? 0;
    this.icSesSirasi[kademe] = i + 1;
    const satir = havuz[i % havuz.length];
    this.oyun.konus([[this.oyun.m.sen, satir]], { ic: true });
  }

  isim() {
    const o = this.oyun.oyuncu;
    const a = Math.random() * Math.PI * 2;
    const x = o.x + Math.cos(a) * 3, z = o.z + Math.sin(a) * 3;
    const f = this.oyun.ses.fisilti(x, o.y + 1.6, z);
    setTimeout(() => f.dur(), 1600);
    this.oyun.konus([['', this.oyun.m.akil.isim]], { fisilti: true, konum: { x, y: o.y + 1.6, z } });
  }

  lambalar() {
    const oyun = this.oyun, o = oyun.oyuncu;
    const yakin = oyun.sehir.acikLambalar.filter((l) => !l.sondurulen && Math.hypot(l.x - o.x, l.z - o.z) < 45);
    yakin.forEach((l) => { l.sondurulen = true; });
    oyun.ses.sigorta();
    setTimeout(() => { yakin.forEach((l) => { l.sondurulen = false; }); oyun.ses.sigorta(); }, 1800 + Math.random() * 1500);
  }

  golge() {
    const oyun = this.oyun, o = oyun.oyuncu;
    const f = o.ileri();
    // Görüşün kenarında, 35-55 derece yana
    const yan = Math.random() < 0.5 ? -1 : 1;
    const aci = Math.atan2(f.x, f.z) + yan * (0.6 + Math.random() * 0.35);
    for (const uz of [12, 9, 15, 7]) {
      const x = o.x + Math.sin(aci) * uz, z = o.z + Math.cos(aci) * uz;
      if (!oyun.sehir.yurunur(x, z) || !oyun.dunyaDis.gorusVar(o.x, o.z, x, z)) continue;
      this.hayalet.position.set(x, oyun.sehir.yukseklik(x, z), z);
      this.hayalet.visible = true;
      this.hayaletSure = 2.5;
      return;
    }
  }

  async yazi() {
    const oyun = this.oyun;
    const el = oyun.arayuz.kap.querySelector('#hedef');
    if (!el) return;
    const eski = el.innerHTML;
    el.innerHTML = `<span style="color:#c43a32">${oyun.m.akil.yazi[Math.floor(Math.random() * oyun.m.akil.yazi.length)]}</span>`;
    oyun.son.parazit = 0.5;
    await bekle(260);
    oyun.son.parazit = 0;
    await bekle(900);
    if (el.innerHTML.includes('#c43a32') || el.innerHTML.includes('rgb(196')) el.innerHTML = eski;
  }

  async telefon() {
    const oyun = this.oyun;
    oyun.ses.titresim(3);
    await bekle(3300);
    await oyun.konus(oyun.m.akil.telefon, { telefon: true });
  }

  /** Bir anlığına, tam önünde, yüz yüze. Sonra hiçbir şey. */
  async yuz() {
    const oyun = this.oyun, o = oyun.oyuncu;
    const f = o.ileri();
    const x = o.x + f.x * 1.3, z = o.z + f.z * 1.3;
    if (!oyun.dunyaDis.gorusVar(o.x, o.z, x, z)) return;
    const h = this.hayalet;
    duruşUygula(h, DURUS.yakala, 1);
    h.position.set(x, oyun.sehir.yukseklik(x, z), z);
    h.rotation.y = Math.atan2(-(o.x - x), -(o.z - z));
    h.visible = true;
    this.hayaletSure = 0.18;
    oyun.ses.korkutma();
    oyun.son.parazit = 1;
    oyun.korkuDarbesi = 1;
    await bekle(180);
    h.visible = false;
    oyun.son.parazit = 0;
    duruşUygula(h, DURUS.dik, 1);
  }
}

