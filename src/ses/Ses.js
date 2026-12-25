// Oyunun bütün sesleri Web Audio API ile gerçek zamanlı sentezlenir: ses dosyası yok.
// Rüzgar, Haliç'in kıyıya vuruşu, arnavut kaldırımında ayak sesleri, Karakoncolos'un toynakları,
// çığlığı, hırıltısı ve diş takırtısı, uzak vapur, martılar, köpekler...
// Konumlu sesler HRTF ile kulaklıkta yön verir.

export class Ses {
  constructor() {
    this.hazir = false;
    this.anaSeviye = 0.9;
    this.korku = 0;
  }

  /** Tarayıcılar sesi ancak bir kullanıcı hareketinden sonra açar. */
  baslat() {
    if (this.hazir) { this.ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    const ctx = (this.ctx = new C());
    this.ana = ctx.createGain();
    this.ana.gain.value = this.anaSeviye;
    const sikistir = ctx.createDynamicsCompressor();
    sikistir.threshold.value = -14;
    sikistir.ratio.value = 4;
    this.ana.connect(sikistir).connect(ctx.destination);
    // yankı (dar sokak ve sis için uzun kuyruk)
    this.yanki = ctx.createConvolver();
    this.yanki.buffer = this._yankiTepkisi(2.6, 2.2);
    this.yankiGiris = ctx.createGain();
    this.yankiGiris.gain.value = 0.9;
    this.yankiGiris.connect(this.yanki).connect(this.ana);
    this.gurultu = this._gurultuTamponu(4, 'beyaz');
    this.kahve = this._gurultuTamponu(6, 'kahve');
    this._ortam();
    this.hazir = true;
  }

  seviye(v) {
    this.anaSeviye = v;
    if (this.ana) this.ana.gain.value = v;
  }

  duraklat(d) {
    if (!this.hazir) return;
    if (d) this.ctx.suspend(); else this.ctx.resume();
  }

  _gurultuTamponu(sn, tur) {
    const ctx = this.ctx;
    const b = ctx.createBuffer(1, ctx.sampleRate * sn, ctx.sampleRate);
    const v = b.getChannelData(0);
    let son = 0;
    for (let i = 0; i < v.length; i++) {
      const w = Math.random() * 2 - 1;
      if (tur === 'kahve') { son = (son + 0.02 * w) / 1.02; v[i] = son * 3.5; }
      else v[i] = w;
    }
    return b;
  }

  _yankiTepkisi(sn, sonum) {
    const ctx = this.ctx;
    const n = ctx.sampleRate * sn;
    const b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let k = 0; k < 2; k++) {
      const v = b.getChannelData(k);
      for (let i = 0; i < n; i++) v[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, sonum) * (i < 200 ? i / 200 : 1);
    }
    return b;
  }

  _kaynak(tampon, dongu = true) {
    const s = this.ctx.createBufferSource();
    s.buffer = tampon;
    s.loop = dongu;
    if (dongu) s.loopStart = Math.random();
    return s;
  }

  /** Dünyada bir noktadan gelen ses için HRTF panner; yankı gönderimiyle birlikte. */
  _konumlu(x, y, z, { ref = 4, rolloff = 1.2, yanki = 0.35 } = {}) {
    const ctx = this.ctx;
    const p = ctx.createPanner();
    p.panningModel = 'HRTF';
    p.distanceModel = 'inverse';
    p.refDistance = ref;
    p.rolloffFactor = rolloff;
    p.maxDistance = 400;
    p.positionX.value = x; p.positionY.value = y; p.positionZ.value = z;
    p.connect(this.ana);
    const g = ctx.createGain();
    g.gain.value = yanki;
    p.connect(g).connect(this.yankiGiris);
    return p;
  }

  // ---------------------------------------------------------------- sürekli ortam
  _ortam() {
    const ctx = this.ctx;
    // Rüzgar: kahverengi gürültü, yavaşça açılıp kapanan alçak geçiren süzgeç.
    const r = this._kaynak(this.kahve);
    const rf = ctx.createBiquadFilter();
    rf.type = 'lowpass'; rf.frequency.value = 420; rf.Q.value = 0.7;
    this.ruzgar = ctx.createGain();
    this.ruzgar.gain.value = 0.22;
    r.connect(rf).connect(this.ruzgar).connect(this.ana);
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoG = ctx.createGain(); lfoG.gain.value = 260;
    lfo.connect(lfoG).connect(rf.frequency);
    const lfo2 = ctx.createOscillator();
    lfo2.frequency.value = 0.13;
    const lfo2G = ctx.createGain(); lfo2G.gain.value = 0.08;
    lfo2.connect(lfo2G).connect(this.ruzgar.gain);
    r.start(); lfo.start(); lfo2.start();

    // Uzak şehir uğultusu.
    const u = this._kaynak(this.kahve);
    const uf = ctx.createBiquadFilter();
    uf.type = 'bandpass'; uf.frequency.value = 90; uf.Q.value = 0.8;
    const ug = ctx.createGain(); ug.gain.value = 0.18;
    u.connect(uf).connect(ug).connect(this.ana);
    u.start();

    // Kıyıya vuran su: yakınlığa göre açılır.
    const s = this._kaynak(this.gurultu);
    const sf = ctx.createBiquadFilter();
    sf.type = 'bandpass'; sf.frequency.value = 520; sf.Q.value = 0.9;
    this.su = ctx.createGain();
    this.su.gain.value = 0;
    const suDalga = ctx.createGain();
    suDalga.gain.value = 0.5;
    s.connect(sf).connect(suDalga).connect(this.su).connect(this.ana);
    const sl = ctx.createOscillator();
    sl.frequency.value = 0.31;
    const slg = ctx.createGain(); slg.gain.value = 0.45;
    sl.connect(slg).connect(suDalga.gain);
    s.start(); sl.start();

    // Korku dronu: iki yakın frekans, aralarındaki vuru ile tekinsiz bir uğultu.
    this.dron = ctx.createGain();
    this.dron.gain.value = 0;
    const df = ctx.createBiquadFilter();
    df.type = 'lowpass'; df.frequency.value = 260;
    for (const [f, t] of [[49, 'sawtooth'], [51.7, 'sawtooth'], [73.4, 'sine']]) {
      const o = ctx.createOscillator();
      o.type = t; o.frequency.value = f;
      o.connect(df);
      o.start();
    }
    df.connect(this.dron).connect(this.ana);

    // Kalp atışı zamanlayıcısı.
    this.kalpSonraki = 0;
  }

  /** Her kare: dinleyici konumu, kıyıya uzaklık ve korku düzeyi. */
  guncelle(kamera, { suYakinligi = 0, korku = 0, ruzgar = 1, icerde = false } = {}) {
    if (!this.hazir) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const L = ctx.listener;
    const p = kamera.position;
    const f = { x: -Math.sin(kamera.rotation.y), z: -Math.cos(kamera.rotation.y) };
    if (L.positionX) {
      L.positionX.setTargetAtTime(p.x, t, 0.02);
      L.positionY.setTargetAtTime(p.y, t, 0.02);
      L.positionZ.setTargetAtTime(p.z, t, 0.02);
      L.forwardX.setTargetAtTime(f.x, t, 0.02);
      L.forwardY.setTargetAtTime(0, t, 0.02);
      L.forwardZ.setTargetAtTime(f.z, t, 0.02);
      L.upX.value = 0; L.upY.value = 1; L.upZ.value = 0;
    } else {
      L.setPosition(p.x, p.y, p.z);
      L.setOrientation(f.x, 0, f.z, 0, 1, 0);
    }
    this.korku = korku;
    this.su.gain.setTargetAtTime(icerde ? 0 : suYakinligi * 0.35, t, 0.5);
    this.ruzgar.gain.setTargetAtTime((icerde ? 0.04 : 0.2) * ruzgar, t, 0.6);
    this.dron.gain.setTargetAtTime(korku * 0.08, t, 0.4);
    if (korku > 0.25 && t > this.kalpSonraki) {
      this.kalpAtisi(korku);
      this.kalpSonraki = t + 1.25 - korku * 0.75;
    }
  }

  // ---------------------------------------------------------------- tek seferlik sesler
  _zarf(g, t, atak, tepe, sonum) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(tepe, t + atak);
    g.gain.exponentialRampToValueAtTime(0.0001, t + atak + sonum);
  }

  _gurultuPatlamasi(hedef, t, { frek = 1800, q = 1, sure = 0.06, guc = 0.5, tur = 'bandpass' } = {}) {
    const ctx = this.ctx;
    const s = this._kaynak(this.gurultu, false);
    const f = ctx.createBiquadFilter();
    f.type = tur; f.frequency.value = frek; f.Q.value = q;
    const g = ctx.createGain();
    this._zarf(g, t, 0.002, guc, sure);
    s.connect(f).connect(g).connect(hedef);
    s.start(t, Math.random() * 3, sure + 0.05);
  }

  _ton(hedef, t, { frek, bitis = frek, sure = 0.2, guc = 0.3, tur = 'sine', atak = 0.005 }) {
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    o.type = tur;
    o.frequency.setValueAtTime(frek, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, bitis), t + sure);
    const g = ctx.createGain();
    this._zarf(g, t, atak, guc, sure);
    o.connect(g).connect(hedef);
    o.start(t);
    o.stop(t + atak + sure + 0.05);
    return o;
  }

  /** Arnavut kaldırımında ayak sesi. */
  adim(siddet = 0.5, kosu = false, icerde = false) {
    if (!this.hazir) return;
    const t = this.ctx.currentTime;
    const hedef = this.ctx.createGain();
    hedef.gain.value = 0.9;
    hedef.connect(this.ana);
    const y = this.ctx.createGain(); y.gain.value = icerde ? 0.05 : 0.12;
    hedef.connect(y).connect(this.yankiGiris);
    this._gurultuPatlamasi(hedef, t, { frek: icerde ? 700 : 1100 + Math.random() * 900, q: 1.4, sure: kosu ? 0.05 : 0.07, guc: 0.25 * siddet });
    this._gurultuPatlamasi(hedef, t + 0.012, { frek: 3200 + Math.random() * 1500, q: 3, sure: 0.025, guc: 0.08 * siddet });
    this._ton(hedef, t, { frek: icerde ? 95 : 130, bitis: 60, sure: 0.07, guc: 0.35 * siddet });
  }

  /** Bir nesnenin taşa vuruşu: tok bir tahta sesi ve sokakta yankılanan çıt (kapı, kepenk). */
  vurus(x, y, z, guc = 0.8) {
    if (!this.hazir) return;
    const t = this.ctx.currentTime;
    const p = this._konumlu(x, y, z, { ref: 5, rolloff: 1.1, yanki: 0.7 });
    this._gurultuPatlamasi(p, t, { frek: 2400, q: 9, sure: 0.03, guc: 1.3 * guc });
    this._ton(p, t, { frek: 820, bitis: 420, sure: 0.09, guc: 0.6 * guc, tur: 'triangle' });
    this._ton(p, t, { frek: 180, bitis: 90, sure: 0.12, guc: 0.4 * guc });
  }

  /** Karakoncolos'un adımı: keçi toynağının taşa çarpışı; koşarken avuçlarının şaplağı da. */
  toynak(x, y, z, kosu = false) {
    if (!this.hazir) return;
    const t = this.ctx.currentTime;
    const p = this._konumlu(x, y, z, { ref: kosu ? 5 : 3, rolloff: 1.15, yanki: 0.6 });
    const g = kosu ? 1 : 0.6;
    this._gurultuPatlamasi(p, t, { frek: 3300 + Math.random() * 800, q: 12, sure: 0.02, guc: 0.9 * g });
    this._ton(p, t, { frek: 1250, bitis: 700, sure: 0.04, guc: 0.35 * g, tur: 'square' });
    this._ton(p, t, { frek: 140, bitis: 60, sure: 0.1, guc: 0.4 * g });
    if (kosu) {
      // ikinci toynak ve avuç şaplağı, hemen ardından
      this._gurultuPatlamasi(p, t + 0.07, { frek: 2900, q: 10, sure: 0.02, guc: 0.7 });
      this._gurultuPatlamasi(p, t + 0.16, { frek: 900, q: 0.8, sure: 0.05, guc: 0.6 });
      this._gurultuPatlamasi(p, t + 0.2, { frek: 1100, q: 0.8, sure: 0.04, guc: 0.45 });
    }
  }

  /** Avı görünce attığı çığlık: insan sesine benzeyip benzemeyen, kırık ve yükselen. */
  ciglik(x, y, z, guc = 1) {
    if (!this.hazir) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const p = this._konumlu(x, y, z, { ref: 10, rolloff: 0.7, yanki: 1.2 });
    const g = ctx.createGain(); g.gain.value = 0.55 * guc;
    // formant süzgeçleri: "aaa" ile "iii" arası
    const f1 = ctx.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 850; f1.Q.value = 5;
    const f2 = ctx.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 2300; f2.Q.value = 7;
    f2.frequency.linearRampToValueAtTime(3100, t + 1.4);
    g.connect(f1).connect(p); g.connect(f2).connect(p);
    for (const [taban, kayma] of [[620, 1.0], [655, 1.04], [930, 0.97], [1240, 1.02]]) {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(taban * 0.6, t);
      o.frequency.exponentialRampToValueAtTime(taban * 1.35 * kayma, t + 0.35);
      o.frequency.exponentialRampToValueAtTime(taban * 1.05 * kayma, t + 1.6);
      const v = ctx.createOscillator(); v.frequency.value = 9 + Math.random() * 6;
      const vg = ctx.createGain(); vg.gain.value = taban * 0.06;
      v.connect(vg).connect(o.frequency);
      const e = ctx.createGain();
      e.gain.setValueAtTime(0.0001, t);
      e.gain.exponentialRampToValueAtTime(0.4, t + 0.08);
      e.gain.setValueAtTime(0.4, t + 1.2);
      e.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
      o.connect(e).connect(g);
      o.start(t); v.start(t); o.stop(t + 1.9); v.stop(t + 1.9);
    }
    this._gurultuPatlamasi(g, t, { frek: 2600, q: 0.8, sure: 1.6, guc: 0.5 });
  }

  /** Yakından gelen hırıltılı nefes. */
  hirilti(x, y, z, sure = 1.6) {
    if (!this.hazir) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const p = this._konumlu(x, y, z, { ref: 2, rolloff: 1.6, yanki: 0.3 });
    const s = this._kaynak(this.kahve, false);
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 520; f.Q.value = 1.6;
    const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 48;
    const og = ctx.createGain(); og.gain.value = 0.35;
    const am = ctx.createGain(); am.gain.value = 0;
    o.connect(og).connect(am.gain);
    const e = ctx.createGain();
    e.gain.setValueAtTime(0.0001, t);
    e.gain.exponentialRampToValueAtTime(1.2, t + sure * 0.4);
    e.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    s.connect(f).connect(am).connect(e).connect(p);
    s.start(t, Math.random() * 3, sure + 0.1); o.start(t); o.stop(t + sure + 0.1);
  }

  /** Diş takırtısı: gözetlerken çenesini hızlı hızlı vurur. */
  takirti(x, y, z) {
    if (!this.hazir) return;
    const t = this.ctx.currentTime;
    const p = this._konumlu(x, y, z, { ref: 3, rolloff: 1.3, yanki: 0.5 });
    const kez = 9 + Math.floor(Math.random() * 8);
    for (let i = 0; i < kez; i++) this._gurultuPatlamasi(p, t + i * (0.045 + Math.random() * 0.02), { frek: 4200 + Math.random() * 1500, q: 14, sure: 0.012, guc: 0.5 });
  }

  /** Boğuk, kesik kesik bir gülme. */
  gulme(x, y, z) {
    if (!this.hazir) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const p = this._konumlu(x, y, z, { ref: 3, rolloff: 1.2, yanki: 0.9 });
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = 3;
    const f2 = ctx.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 1150; f2.Q.value = 4;
    const g = ctx.createGain(); g.gain.value = 0.7;
    g.connect(f).connect(p); g.connect(f2).connect(p);
    for (let i = 0; i < 6; i++) {
      const b = t + i * 0.19;
      this._ton(g, b, { frek: 260 - i * 14, bitis: 190 - i * 12, sure: 0.12, guc: 0.4 - i * 0.04, tur: 'sawtooth', atak: 0.01 });
      this._gurultuPatlamasi(g, b, { frek: 1200, q: 0.8, sure: 0.1, guc: 0.25 });
    }
  }

  /** Aklını yitirmeye yaklaşırken kulakta çınlama. Döndürülen nesne ile susturulur. */
  cinlama(guc = 0.05) {
    if (!this.hazir) return { dur() {} };
    const ctx = this.ctx, t = ctx.currentTime;
    const o = ctx.createOscillator(); o.frequency.value = 6800 + Math.random() * 1600;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(guc, t + 2);
    o.connect(g).connect(this.ana);
    o.start(t);
    return { dur: () => { g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.6); setTimeout(() => o.stop(), 3000); } };
  }

  /** Arkadan, çok yakından, oyuncunun kendi adımlarını taklit eden ayak sesi. */
  arkadanAdim(x, y, z) {
    if (!this.hazir) return;
    const t = this.ctx.currentTime;
    const p = this._konumlu(x, y, z, { ref: 2, rolloff: 1.2, yanki: 0.3 });
    this._gurultuPatlamasi(p, t, { frek: 1300, q: 1.4, sure: 0.06, guc: 0.3 });
    this._ton(p, t, { frek: 125, bitis: 60, sure: 0.07, guc: 0.35 });
  }

  kalpAtisi(korku) {
    if (!this.hazir) return;
    const t = this.ctx.currentTime;
    const g = this.ctx.createGain();
    g.gain.value = 0.5 + korku * 0.6;
    g.connect(this.ana);
    this._ton(g, t, { frek: 62, bitis: 38, sure: 0.16, guc: 0.6 });
    this._ton(g, t + 0.24, { frek: 55, bitis: 35, sure: 0.2, guc: 0.4 });
  }

  /** Sayfanın etrafında süren fısıltı. Döndürülen nesne ile susturulur. */
  fisilti(x, y, z) {
    if (!this.hazir) return { dur() {} };
    const ctx = this.ctx;
    const p = this._konumlu(x, y, z, { ref: 1.5, rolloff: 2.2, yanki: 0.5 });
    const s = this._kaynak(this.gurultu);
    const cikis = ctx.createGain();
    cikis.gain.value = 0.55;
    const ritim = ctx.createOscillator();
    ritim.type = 'square';
    ritim.frequency.value = 3.7;
    const rg = ctx.createGain(); rg.gain.value = 0.5;
    const taban = ctx.createGain(); taban.gain.value = 0.5;
    ritim.connect(rg).connect(taban.gain);
    for (const [f, q] of [[620, 6], [1300, 8], [2600, 7], [4100, 5]]) {
      const b = ctx.createBiquadFilter();
      b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q;
      const kay = ctx.createOscillator();
      kay.frequency.value = 0.4 + Math.random() * 1.3;
      const kg = ctx.createGain(); kg.gain.value = f * 0.18;
      kay.connect(kg).connect(b.frequency);
      kay.start();
      s.connect(b).connect(taban);
    }
    taban.connect(cikis).connect(p);
    s.start(); ritim.start();
    return { dur: () => { cikis.gain.setTargetAtTime(0, ctx.currentTime, 0.3); setTimeout(() => { s.stop(); ritim.stop(); }, 1500); } };
  }

  /** Telefon titreşimi. */
  titresim(kez = 3) {
    if (!this.hazir) return;
    const t = this.ctx.currentTime;
    for (let i = 0; i < kez; i++) {
      const o = this.ctx.createOscillator();
      o.type = 'sawtooth'; o.frequency.value = 165;
      const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420;
      const g = this.ctx.createGain();
      const b = t + i * 1.1;
      g.gain.setValueAtTime(0.0001, b);
      g.gain.exponentialRampToValueAtTime(0.22, b + 0.03);
      g.gain.setValueAtTime(0.22, b + 0.45);
      g.gain.exponentialRampToValueAtTime(0.0001, b + 0.5);
      o.connect(f).connect(g).connect(this.ana);
      o.start(b); o.stop(b + 0.55);
    }
  }

  /** Sesli mesaj: kelimeleri seçilmeyen, boğuk ve hışırtılı bir yaşlı kadın sesi. */
  sesliMesaj(sure = 9) {
    if (!this.hazir) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const cikis = ctx.createGain();
    cikis.gain.value = 0.0001;
    cikis.gain.exponentialRampToValueAtTime(0.5, t + 0.3);
    cikis.gain.setValueAtTime(0.5, t + sure - 0.4);
    cikis.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    const hat = ctx.createBiquadFilter();
    hat.type = 'bandpass'; hat.frequency.value = 1300; hat.Q.value = 0.7;
    cikis.connect(hat).connect(this.ana);
    // Ses telleri: perdesi hafifçe dolaşan testere dişi, ağız boşluğu biçimlendiricileri.
    const ses = ctx.createOscillator();
    ses.type = 'sawtooth';
    ses.frequency.setValueAtTime(205, t);
    for (let i = 0; i < sure * 3; i++) ses.frequency.linearRampToValueAtTime(180 + Math.random() * 60, t + i / 3);
    const hece = ctx.createGain();
    hece.gain.value = 0;
    for (let k = 0; k < sure * 5; k++) {
      const b = t + k * 0.2 + Math.random() * 0.05;
      const sessiz = Math.random() < 0.18;
      hece.gain.setTargetAtTime(sessiz ? 0 : 0.5 + Math.random() * 0.5, b, 0.03);
      hece.gain.setTargetAtTime(0.05, b + 0.12, 0.04);
    }
    for (const [f, q] of [[700, 5], [1200, 6], [2500, 8]]) {
      const b = ctx.createBiquadFilter();
      b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q;
      for (let k = 0; k < sure * 5; k++) b.frequency.setTargetAtTime(f * (0.7 + Math.random() * 0.6), t + k * 0.2, 0.05);
      ses.connect(b).connect(hece);
    }
    hece.connect(cikis);
    const cizirti = this._kaynak(this.gurultu);
    const cg = ctx.createGain(); cg.gain.value = 0.06;
    cizirti.connect(cg).connect(cikis);
    ses.start(t); ses.stop(t + sure);
    cizirti.start(t); cizirti.stop(t + sure);
  }

  /** Uzaktan vapur düdüğü. */
  vapur(guc = 0.6) {
    if (!this.hazir) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const p = this._konumlu(400, 10, -300, { ref: 200, rolloff: 0.3, yanki: 1.2 });
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 650;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(guc, t + 0.4);
    g.gain.setValueAtTime(guc, t + 2.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 3.6);
    for (const fr of [98, 147, 196.5]) {
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = fr;
      o.connect(f); o.start(t); o.stop(t + 3.7);
    }
    f.connect(g).connect(p);
  }

  /** Gecenin içinde martı çığlığı. */
  marti(x, y, z) {
    if (!this.hazir) return;
    const t = this.ctx.currentTime;
    const p = this._konumlu(x, y, z, { ref: 15, rolloff: 0.8, yanki: 0.8 });
    for (let i = 0; i < 3; i++) {
      const b = t + i * 0.32;
      this._ton(p, b, { frek: 1650, bitis: 950, sure: 0.22, guc: 0.12, tur: 'sawtooth', atak: 0.02 });
      this._ton(p, b, { frek: 3300, bitis: 1900, sure: 0.18, guc: 0.04, tur: 'sine', atak: 0.02 });
    }
  }

  /** Uzakta uluyan bir köpek. */
  kopek(x, y, z) {
    if (!this.hazir) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const p = this._konumlu(x, y, z, { ref: 25, rolloff: 0.6, yanki: 1 });
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(420, t);
    o.frequency.linearRampToValueAtTime(690, t + 0.6);
    o.frequency.linearRampToValueAtTime(610, t + 2.2);
    o.frequency.linearRampToValueAtTime(380, t + 3);
    const v = ctx.createOscillator(); v.frequency.value = 5.5;
    const vg = ctx.createGain(); vg.gain.value = 14;
    v.connect(vg).connect(o.frequency);
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 800; f.Q.value = 1.5;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.18, t + 0.4);
    g.gain.setValueAtTime(0.18, t + 2.4);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 3.1);
    o.connect(f).connect(g).connect(p);
    o.start(t); v.start(t); o.stop(t + 3.2); v.stop(t + 3.2);
  }

  /** Uzak bir kilise çanı: uyumsuz kısmi titreşimler. */
  can(x, y, z, kez = 3) {
    if (!this.hazir) return;
    const t = this.ctx.currentTime;
    const p = this._konumlu(x, y, z, { ref: 40, rolloff: 0.5, yanki: 1.2 });
    for (let k = 0; k < kez; k++) {
      const b = t + k * 2.4;
      for (const [oran, g] of [[1, 0.2], [2.0, 0.12], [2.42, 0.1], [3.0, 0.06], [4.2, 0.05], [5.4, 0.03]]) {
        this._ton(p, b, { frek: 196 * oran, sure: 4 / oran + 0.5, guc: g, atak: 0.003 });
      }
    }
  }

  /** Kapı çarpması / ani darbe. */
  carpma(x, y, z, guc = 1) {
    if (!this.hazir) return;
    const t = this.ctx.currentTime;
    const p = this._konumlu(x, y, z, { ref: 6, rolloff: 1, yanki: 1 });
    this._gurultuPatlamasi(p, t, { frek: 300, q: 0.7, sure: 0.25, guc: 0.9 * guc, tur: 'lowpass' });
    this._ton(p, t, { frek: 90, bitis: 40, sure: 0.4, guc: 0.8 * guc });
  }

  /** Yakalanma anının sesi: uyumsuz, yükselen bir çığlık ve gürültü. */
  korkutma() {
    if (!this.hazir) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const g = ctx.createGain();
    g.gain.value = 0.9;
    g.connect(this.ana);
    const y = ctx.createGain(); y.gain.value = 0.6;
    g.connect(y).connect(this.yankiGiris);
    for (const f of [311, 330, 466, 622, 659]) this._ton(g, t, { frek: f * 0.8, bitis: f * 1.4, sure: 1.4, guc: 0.13, tur: 'sawtooth', atak: 0.01 });
    this._gurultuPatlamasi(g, t, { frek: 1500, q: 0.4, sure: 1.2, guc: 0.6 });
    this._ton(g, t, { frek: 70, bitis: 30, sure: 1.6, guc: 0.8 });
  }

  /** Kağıt hışırtısı. */
  kagit() {
    if (!this.hazir) return;
    const t = this.ctx.currentTime;
    for (let i = 0; i < 5; i++) this._gurultuPatlamasi(this.ana, t + i * 0.045 + Math.random() * 0.02, { frek: 3500 + Math.random() * 2500, q: 1.2, sure: 0.05, guc: 0.12 });
  }

  /** Sigorta kolu ve ampullerin vızıltısı. */
  sigorta() {
    if (!this.hazir) return;
    const t = this.ctx.currentTime;
    this._gurultuPatlamasi(this.ana, t, { frek: 2000, q: 2, sure: 0.04, guc: 0.6 });
    this._ton(this.ana, t, { frek: 100, bitis: 100, sure: 0.6, guc: 0.08, tur: 'sawtooth' });
  }

  /** Radyo/televizyon karıncası. */
  parazit(sure = 1.5, guc = 0.2) {
    if (!this.hazir) return;
    const t = this.ctx.currentTime;
    this._gurultuPatlamasi(this.ana, t, { frek: 1800, q: 0.5, sure, guc });
  }

  // ---------------------------------------------------------------- bakkal
  /** Kapı çıngırağı: pirinç bir zilin iki üç vuruşu. */
  cingirak() {
    if (!this.hazir) return;
    const t = this.ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const b = t + i * 0.09 + Math.random() * 0.02;
      for (const [f, g] of [[2350, 0.09], [3720, 0.05], [5100, 0.03]]) this._ton(this.ana, b, { frek: f * (1 + (Math.random() - 0.5) * 0.01), sure: 0.7 - i * 0.15, guc: g * (1 - i * 0.25) });
    }
  }

  /** Çevirmeli telefonun zili: iki saniye çalar, dört saniye susar. Durdurmak için dur(). */
  telefonZili() {
    if (!this.hazir) return { dur() {} };
    const ctx = this.ctx;
    let acik = true;
    const cal = () => {
      if (!acik) return;
      const t = ctx.currentTime;
      for (let i = 0; i < 40; i++) {
        const b = t + i * 0.05;
        this._ton(this.ana, b, { frek: 1180, sure: 0.035, guc: 0.06, tur: 'square' });
        this._ton(this.ana, b + 0.025, { frek: 1420, sure: 0.025, guc: 0.04, tur: 'square' });
      }
    };
    cal();
    const zaman = setInterval(cal, 4000);
    return { dur: () => { acik = false; clearInterval(zaman); } };
  }

  /** Kepenk: sacın yuvarlanarak açılıp kapanması. */
  kepenk(acil = true) {
    if (!this.hazir) return;
    const t = this.ctx.currentTime;
    const sure = 1.6;
    for (let i = 0; i < 26; i++) {
      const b = t + (i / 26) * sure;
      this._gurultuPatlamasi(this.ana, b, { frek: 600 + Math.random() * 500, q: 1.5, sure: 0.06, guc: 0.25 });
      this._gurultuPatlamasi(this.ana, b + 0.01, { frek: 2600, q: 6, sure: 0.02, guc: 0.06 });
    }
    this._gurultuPatlamasi(this.ana, t + sure, { frek: acil ? 900 : 400, q: 0.7, sure: 0.25, guc: 0.6 });
  }

  /** Kepenge vurulan yumruk ya da avuç: metalik, boğuk. */
  kepengeVur(guc = 1) {
    if (!this.hazir) return;
    const t = this.ctx.currentTime;
    this._gurultuPatlamasi(this.ana, t, { frek: 320, q: 0.8, sure: 0.35, guc: 0.9 * guc });
    this._ton(this.ana, t, { frek: 180, bitis: 120, sure: 0.5, guc: 0.25 * guc, tur: 'triangle' });
    this._gurultuPatlamasi(this.ana, t + 0.01, { frek: 1700, q: 4, sure: 0.25, guc: 0.15 * guc });
  }

  /** Yazar kasanın çekmecesi ve zili. */
  kasa() {
    if (!this.hazir) return;
    const t = this.ctx.currentTime;
    this._gurultuPatlamasi(this.ana, t, { frek: 900, q: 1, sure: 0.12, guc: 0.3 });
    this._ton(this.ana, t + 0.12, { frek: 2900, sure: 0.5, guc: 0.08 });
    this._ton(this.ana, t + 0.12, { frek: 4350, sure: 0.35, guc: 0.04 });
  }

  /** Naylon poşet hışırtısı. */
  poset() {
    if (!this.hazir) return;
    const t = this.ctx.currentTime;
    for (let i = 0; i < 9; i++) this._gurultuPatlamasi(this.ana, t + i * 0.035 + Math.random() * 0.03, { frek: 5000 + Math.random() * 3000, q: 0.9, sure: 0.05, guc: 0.09 });
  }

  /** Kedinin tıslaması: konumlu. */
  kedi(x, y, z) {
    if (!this.hazir) return;
    const t = this.ctx.currentTime;
    const p = this._konumlu(x, y, z, { ref: 3, rolloff: 1.2, yanki: 0.4 });
    this._gurultuPatlamasi(p, t, { frek: 4200, q: 0.8, sure: 1.1, guc: 0.45 });
    this._ton(p, t + 0.9, { frek: 520, bitis: 380, sure: 0.5, guc: 0.12, tur: 'sawtooth' });
  }

  /** Eski radyo: hicaz makamında basit bir ezgi ve karınca. Durdurmak için dur(). */
  radyo(x = 0, y = 2.5, z = 0) {
    if (!this.hazir) return { dur() {} };
    const ctx = this.ctx;
    const p = this._konumlu(x, y, z, { ref: 2, rolloff: 1, yanki: 0.25 });
    const cikis = ctx.createGain();
    cikis.gain.value = 0.5;
    const bant = ctx.createBiquadFilter();
    bant.type = 'bandpass'; bant.frequency.value = 1100; bant.Q.value = 0.6;
    cikis.connect(bant).connect(p);
    // karınca
    const k = this._kaynak(this.gurultu, true);
    const kg = ctx.createGain(); kg.gain.value = 0.035;
    k.connect(kg).connect(cikis);
    k.start();
    // Hicaz: re mi♭ fa♯ sol la si♭ do re
    const dizi = [293.7, 311.1, 370, 392, 440, 466.2, 523.3, 587.3];
    const ezgi = [4, 3, 2, 1, 2, 1, 0, 0, 1, 2, 3, 4, 5, 4, 3, 2, 2, 3, 2, 1, 0, -1, 0, 0];
    let i = 0, acik = true;
    const nota = () => {
      if (!acik) return;
      const t = ctx.currentTime;
      const n = ezgi[i % ezgi.length];
      const f = n < 0 ? dizi[0] * 0.89 : dizi[n];
      const uzun = i % 8 === 7;
      this._ton(cikis, t, { frek: f, sure: uzun ? 1.1 : 0.42, guc: 0.12, tur: 'triangle', atak: 0.03 });
      this._ton(cikis, t, { frek: f * 2.01, sure: uzun ? 0.8 : 0.3, guc: 0.03, tur: 'sine', atak: 0.02 });
      if (i % 4 === 0) this._ton(cikis, t, { frek: dizi[0] / 2, sure: 0.9, guc: 0.06, tur: 'sine', atak: 0.05 });
      i++;
      zaman = setTimeout(nota, uzun ? 1200 : 470);
    };
    let zaman = setTimeout(nota, 300);
    return {
      dur: () => {
        acik = false;
        clearTimeout(zaman);
        const t = ctx.currentTime;
        cikis.gain.setTargetAtTime(0.0001, t, 0.05);
        setTimeout(() => { try { k.stop(); } catch { /* */ } }, 400);
      },
      bozul: (v) => { kg.gain.value = 0.035 + v * 0.3; bant.frequency.value = 1100 - v * 600; },
    };
  }

  /** Sokak kapısının kilidi ve menteşesi. */
  kapi(acilis = true) {
    if (!this.hazir) return;
    const t = this.ctx.currentTime;
    this._gurultuPatlamasi(this.ana, t, { frek: 2400, q: 6, sure: 0.05, guc: 0.3 });
    if (acilis) this._ton(this.ana, t + 0.1, { frek: 420, bitis: 610, sure: 0.7, guc: 0.035, tur: 'sawtooth', atak: 0.1 });
  }
}
