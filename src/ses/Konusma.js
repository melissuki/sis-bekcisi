// Seslendirme: konuşma satırlarını tarayıcının konuşma sentezi (Web Speech API) ile okur.
// Her karakterin kendi perdesi ve hızı vardır; birden çok ses varsa karakterlere ayrı sesler düşer.
// Karakoncolos çok pes ve yavaş konuşur. Tarayıcı desteklemiyorsa ya da kapalıysa sessizce
// yalnızca alt yazı gösterilir; oyunun akışı süre tahminiyle aynı kalır.

const PROFIL = {
  sen: { perde: 1.08, hiz: 1.0, sira: 0 },
  deniz: { perde: 1.3, hiz: 1.08, sira: 1 },
  babaanne: { perde: 0.72, hiz: 0.82, sira: 2 },
  nazife: { perde: 0.62, hiz: 0.86, sira: 3 },
  tahsin: { perde: 0.6, hiz: 0.9, sira: 5 },
  elif: { perde: 1.75, hiz: 1.12, sira: 1 },
  sevgi: { perde: 1.15, hiz: 1.15, sira: 1 },
  kemal: { perde: 0.78, hiz: 0.88, sira: 5 },
  sevim: { perde: 0.95, hiz: 1.02, sira: 3 },
  yorgo: { perde: 0.5, hiz: 0.78, sira: 6 },
  adam: { perde: 0.25, hiz: 0.6, sira: 0 },
  taklit: { perde: 0.55, hiz: 0.7, sira: 2 },
  o: { perde: 0.1, hiz: 0.55, sira: 4 },
};

const bekle = (ms) => new Promise((r) => setTimeout(r, ms));

export class Konusma {
  constructor() {
    this.destek = typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
    this.acik = true;
    this.dil = 'tr';
    this.sesler = [];
    this.seviye = 1;
    if (this.destek) {
      const yukle = () => { this.sesler = speechSynthesis.getVoices(); };
      yukle();
      speechSynthesis.addEventListener?.('voiceschanged', yukle);
    }
  }

  /** Bir rol için dile uyan sesi seçer; aynı dilde birden çok ses varsa rollere dağıtır. */
  _ses(rol) {
    const kod = this.dil === 'tr' ? 'tr' : 'en';
    const uygun = this.sesler.filter((s) => s.lang?.toLowerCase().startsWith(kod));
    if (!uygun.length) return null;
    // Yerel (cihazdaki) sesler daha hızlı başlar ve çevrimdışı da çalışır.
    uygun.sort((a, b) => (b.localService ? 1 : 0) - (a.localService ? 1 : 0));
    const p = PROFIL[rol] || PROFIL.sen;
    return uygun[p.sira % uygun.length];
  }

  /** Okunması yaklaşık kaç ms sürer (ses yoksa alt yazı bu kadar kalır). */
  sure(metin, rol) {
    const p = PROFIL[rol] || PROFIL.sen;
    const kelime = metin.split(/\s+/).length;
    return Math.max(1800, (kelime * 380 + 500) / p.hiz);
  }

  /**
   * Satırı okur; okuma bitince (ya da bitmesi gereken zaman geçince) çözülür.
   * @param {string} rol
   * @param {string} metin
   */
  async soyle(rol, metin, { fisilti = false, telefon = false } = {}) {
    const tahmin = this.sure(metin, rol);
    if (!this.destek || !this.acik || !rol) return bekle(Math.max(2200, metin.length * 62));
    const p = PROFIL[rol] || PROFIL.sen;
    const u = new SpeechSynthesisUtterance(metin.replace(/\.\.\./g, ', '));
    u.lang = this.dil === 'tr' ? 'tr-TR' : 'en-US';
    const ses = this._ses(rol);
    if (ses) u.voice = ses;
    u.pitch = Math.max(0, Math.min(2, p.perde * (telefon ? 1.05 : 1)));
    u.rate = p.hiz * (fisilti ? 0.8 : 1);
    u.volume = Math.max(0, Math.min(1, this.seviye * (fisilti ? 0.45 : 1)));
    return new Promise((coz) => {
      let bitti = false;
      const bitir = () => { if (!bitti) { bitti = true; coz(); } };
      u.onend = bitir;
      u.onerror = bitir;
      // Bazı tarayıcılar onend'i hiç çağırmaz: tahminin iki katı sonra yine de devam et.
      setTimeout(bitir, tahmin * 2 + 1500);
      try { speechSynthesis.speak(u); } catch { bitir(); }
    });
  }

  kes() {
    if (this.destek) speechSynthesis.cancel();
  }

  duraklat(d) {
    if (!this.destek) return;
    if (d) speechSynthesis.pause(); else speechSynthesis.resume();
  }
}
