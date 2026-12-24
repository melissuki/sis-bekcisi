// Akıl sağlığı: gizli bir ölçü. Ekranda çubuk yok; oyuncu onu görüntünün, seslerin ve
// karakterin kendi iç sesinin bozulmasından anlar.
// 1: tamamen yerinde, 0: kayıp. Karanlıkta, kovalanırken ve onu gördükçe azalır;
// ışığın altında yavaşça toparlanır ama hikaye ilerledikçe toparlanabileceği tavan düşer.

export class Akil {
  constructor() {
    this.deger = 1;
    this.tavan = 1;
    this.tukendi = null; // geri çağırma
  }

  /** 0 (yerinde) - 1 (kayıp) arası bozulma. */
  get delilik() {
    return 1 - this.deger;
  }

  /** 0: sağlam, 1: tedirgin (<%80), 2: sarsılmış (<%55), 3: kopuyor (<%30) */
  get kademe() {
    const a = this.deger;
    return a < 0.3 ? 3 : a < 0.55 ? 2 : a < 0.8 ? 1 : 0;
  }

  sifirla(deger = 1, tavan = 1) {
    this.deger = deger;
    this.tavan = tavan;
  }

  /** Ani bir sarsıntı (onu görmek, çığlık, sayfa...). */
  darbe(miktar) {
    this.deger = Math.max(0, this.deger - miktar);
    if (this.deger <= 0 && this.tukendi) this.tukendi();
  }

  /**
   * @param {number} dt
   * @param {object} d durum
   * @param {boolean} d.gece av gecesi mi (ikinci bölümden sonra)
   * @param {boolean} d.karanlik fener kapalı ve yakında ışık yok
   * @param {boolean} d.isikta bir sokak lambasının ya da kandilin altında
   * @param {boolean} d.kovalaniyor
   * @param {boolean} d.yakinda o görünür ve yakın
   * @param {boolean} d.fener fener açık
   */
  guncelle(dt, d) {
    if (this.deger <= 0) return;
    let kayip = d.gece ? 1 / 700 : 1 / 1600;
    if (d.fener) kayip *= 0.5;
    if (d.karanlik) kayip += d.gece ? 1 / 210 : 1 / 600;
    if (d.kovalaniyor) kayip += 1 / 45;
    if (d.yakinda) kayip += 1 / 90;
    let kazanc = 0;
    if (d.isikta && !d.kovalaniyor) kazanc = 1 / 55;
    this.deger += (kazanc - kayip) * dt;
    if (this.deger > this.tavan) this.deger = Math.max(this.tavan, this.deger - dt / 30);
    if (this.deger <= 0) {
      this.deger = 0;
      if (this.tukendi) this.tukendi();
    }
  }
}
