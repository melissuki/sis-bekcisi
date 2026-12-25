// Ekrandaki her şey (menüler, alt yazılar, hedef, defter sayfası, harita) DOM ile çizilir.
// Oyun mantığı yalnızca bu sınıfın yöntemlerini çağırır.
import { METIN } from '../hikaye/metinler.js';

const $ = (s, k = document) => k.querySelector(s);
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));

export class Arayuz {
  constructor(kap, ayarlar) {
    this.kap = kap;
    this.ayarlar = ayarlar;
    this.dil = ayarlar.dil;
    kap.innerHTML = `
      <div id="kararma"></div>
      <div id="hedef" class="gizli"></div>
      <div id="siparis" class="gizli"></div>
      <div id="saat" class="gizli"></div>
      <div id="nisangah" class="gizli"></div>
      <div id="istem" class="gizli"></div>
      <div id="altyazi"></div>
      <div id="durum" class="gizli"><div class="dolgu"></div></div>
      <div id="pil" class="gizli"></div>
      <div id="bolum" class="gizli"></div>
      <div id="karar" class="gizli"></div>
      <div id="sayfa" class="katman gizli"><div class="kagit"><h3></h3><p></p><div class="kucuk"></div></div></div>
      <div id="harita" class="katman gizli"><canvas></canvas><div class="kucuk"></div></div>
      <div id="duraklat" class="katman panel gizli"></div>
      <div id="olum" class="katman gizli"></div>
      <div id="son" class="katman gizli"></div>
      <div id="menu" class="katman gizli"></div>
      <div id="ayarlar" class="katman panel gizli"></div>
      <div id="hakkinda" class="katman panel gizli"></div>
      <div id="yukleme" class="katman"><div class="baslik"></div><div class="cubuk"><div class="dolgu"></div></div><p></p></div>`;
    this.altyaziKuyrugu = Promise.resolve();
    this.altyaziSurumu = 0;
    this._yuklemeYaz();
  }

  get m() {
    document.documentElement.lang = this.dil;
    return METIN[this.dil];
  }

  goster(id, acik = true) {
    $('#' + id, this.kap).classList.toggle('gizli', !acik);
  }

  // ---------------------------------------------------------------- yükleme
  _yuklemeYaz() {
    $('#yukleme .baslik', this.kap).textContent = this.m.baslik;
    $('#yukleme p', this.kap).textContent = this.m.yukleniyor;
  }

  ilerleme(oran) {
    $('#yukleme .dolgu', this.kap).style.width = `${Math.round(oran * 100)}%`;
  }

  // ---------------------------------------------------------------- menüler
  /**
   * @param {{kayitVar:boolean, dokunmatik:boolean}} durum
   * @param {{basla:Function, devam:Function, ayarDegisti:Function}} geri
   */
  menu(durum, geri) {
    const m = this.m;
    const el = $('#menu', this.kap);
    el.innerHTML = `
      <div class="baslik">${m.baslik}</div>
      <div class="altbaslik">${m.altBaslik}</div>
      <div class="dugmeler">
        ${durum.kayitVar ? `<button data-e="devam">${m.devam}</button>` : ''}
        <button data-e="basla">${m.basla}</button>
        <button data-e="ayarlar">${m.ayarlar}</button>
        <button data-e="hakkinda">${m.hakkinda}</button>
      </div>
      <div class="alt-not">${m.kulaklik}<br>${durum.dokunmatik ? m.kontrollerDokunmatik : m.kontroller}</div>`;
    el.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.e === 'ayarlar') return this.ayarPaneli(() => this.menu(durum, geri), geri.ayarDegisti);
      if (b.dataset.e === 'hakkinda') return this.hakkinda(() => this.menu(durum, geri));
      this.goster('menu', false);
      geri[b.dataset.e]();
    };
    this.goster('yukleme', false);
    this.goster('menu', true);
  }

  ayarPaneli(kapandi, degisti) {
    const m = this.m, a = this.ayarlar;
    const el = $('#ayarlar', this.kap);
    el.innerHTML = `<div class="ic">
      <h2>${m.ayarlar}</h2>
      <label>${m.dil}<select data-a="dil"><option value="tr">Türkçe</option><option value="en">English</option></select></label>
      <label>${m.kalite}<select data-a="kalite">${Object.entries(m.kaliteler).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
      <label>${m.hassasiyet}<input type="range" data-a="hassasiyet" min="0.3" max="2.5" step="0.05"></label>
      <label>${m.ses}<input type="range" data-a="ses" min="0" max="1" step="0.05"></label>
      <label>${m.seslendirme}<select data-a="seslendirme"><option value="acik">${m.acikKapali.acik}</option><option value="kapali">${m.acikKapali.kapali}</option></select></label>
      <div class="dugmeler"><button data-e="geri">${m.geri}</button></div></div>`;
    for (const g of el.querySelectorAll('[data-a]')) {
      g.value = a[g.dataset.a];
      g.oninput = () => {
        a[g.dataset.a] = g.type === 'range' ? +g.value : g.value;
        if (g.dataset.a === 'dil') { this.dil = a.dil; this.ayarPaneli(kapandi, degisti); }
        degisti(g.dataset.a);
      };
    }
    $('[data-e=geri]', el).onclick = () => { this.goster('ayarlar', false); kapandi(); };
    this.goster('menu', false);
    this.goster('duraklat', false);
    this.goster('ayarlar', true);
  }

  hakkinda(kapandi) {
    const el = $('#hakkinda', this.kap);
    el.innerHTML = `<div class="ic"><h2>${this.m.hakkinda}</h2><p>${this.m.hakkindaMetin}</p><div class="dugmeler"><button>${this.m.geri}</button></div></div>`;
    $('button', el).onclick = () => { this.goster('hakkinda', false); kapandi(); };
    this.goster('menu', false);
    this.goster('hakkinda', true);
  }

  duraklat(acik, geri) {
    const el = $('#duraklat', this.kap);
    if (acik) {
      el.innerHTML = `<div class="ic" style="align-items:center"><h2>${this.m.duraklatildi}</h2><div class="dugmeler">
        <button data-e="surdur">${this.m.surdur}</button><button data-e="ayarlar">${this.m.ayarlar}</button><button data-e="anaMenu">${this.m.anaMenu}</button></div>
        <p class="kucuk" style="text-align:center">${this.m.kontroller}</p></div>`;
      el.onclick = (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.dataset.e === 'ayarlar') return this.ayarPaneli(() => this.duraklat(true, geri), geri.ayarDegisti);
        geri[b.dataset.e]();
      };
    }
    this.goster('duraklat', acik);
  }

  // ---------------------------------------------------------------- oyun içi
  oyunIci(acik) {
    for (const id of ['hedef', 'nisangah', 'saat']) this.goster(id, acik);
    if (!acik) this.goster('siparis', false);
    if (!acik) { this.goster('istem', false); this.goster('durum', false); this.goster('pil', false); }
  }

  /**
   * Tezgâh paneli: kim ne istedi, elinde ne var. siparis null ise gizlenir.
   * @param {{kim:string, istenen:string[], elde:string[]}|null} d
   */
  siparisPaneli(d) {
    const el = $('#siparis', this.kap);
    if (!d || (!d.istenen?.length && !d.elde?.length)) { el.classList.add('gizli'); return; }
    const ad = (u) => this.m.urun[u] || u;
    const kalan = [...(d.elde || [])];
    const satir = (u) => {
      const i = kalan.indexOf(u);
      if (i >= 0) kalan.splice(i, 1);
      return `<li class="${i >= 0 ? 'tamam' : ''}">${u === '?' ? this.m.bilinmeyen : ad(u)}</li>`;
    };
    el.innerHTML = (d.istenen?.length ? `<div class="baslik">${d.kim ? `${d.kim} · ` : ''}${this.m.siparis}</div><ul>${d.istenen.map(satir).join('')}</ul>` : '')
      + (d.elde?.length ? `<div class="baslik">${this.m.elde}</div><ul class="elde">${d.elde.map((u) => `<li>${ad(u)}</li>`).join('')}</ul>` : '');
    el.classList.remove('gizli');
  }

  hedef(metin) {
    const el = $('#hedef', this.kap);
    if (el.textContent === metin) return;
    el.textContent = metin;
    el.classList.remove('soluk');
    clearTimeout(this._hedefZaman);
    this._hedefZaman = setTimeout(() => el.classList.add('soluk'), 7000);
  }

  saat(dakika) {
    const s = Math.floor(dakika / 60) % 24, d = Math.floor(dakika % 60);
    $('#saat', this.kap).textContent = `${String(s).padStart(2, '0')}:${String(d).padStart(2, '0')}`;
  }

  istem(metin, dokunmatik) {
    const el = $('#istem', this.kap);
    if (!metin) { el.classList.add('gizli'); return; }
    el.innerHTML = `<kbd>${dokunmatik ? this.m.dokun : this.m.etkilesim}</kbd>${metin}`;
    el.classList.remove('gizli');
  }

  durum(dayaniklilik, pil, fenerAcik) {
    const d = $('#durum', this.kap);
    d.classList.toggle('gizli', dayaniklilik > 0.98);
    $('.dolgu', d).style.width = `${Math.round(dayaniklilik * 100)}%`;
    const p = $('#pil', this.kap);
    p.classList.toggle('gizli', !(fenerAcik && pil < 0.35));
    p.textContent = `${this.m.pil} ${Math.round(pil * 100)}%`;
  }

  /**
   * Konuşma satırlarını sırayla gösterir ve (seslendirme açıksa) okutur. Yeni bir kesit eskisini keser.
   * Satırlar [rol, metin] çiftidir; rol '' ise anlatıcıdır.
   */
  altyazi(satirlar, { kes = false, ic = false, fisilti = false, telefon = false } = {}) {
    const el = $('#altyazi', this.kap);
    if (kes) { this.altyaziSurumu++; el.style.opacity = 0; this.konusma?.kes(); this.konusan = null; }
    const surum = this.altyaziSurumu;
    const is = async () => {
      for (const [rol, metin] of satirlar) {
        if (surum !== this.altyaziSurumu) return;
        const ad = rol ? (this.m.kisi?.[rol] ?? rol) : '';
        const sinif = [rol === 'o' ? 'o' : '', ic ? 'ic' : '', fisilti ? 'fisilti' : '', telefon ? 'telefon' : ''].join(' ').trim();
        el.className = sinif;
        el.innerHTML = ad ? `<b>${ad}${telefon && rol !== 'sen' ? ' ☏' : ''}</b>${metin}` : `<i>${metin}</i>`;
        el.style.opacity = 1;
        this.konusan = rol;
        const okuma = this.konusma && rol && !ic ? this.konusma.soyle(rol, metin, { fisilti, telefon }) : bekle(Math.max(2200, metin.length * 62));
        await Promise.all([okuma, bekle(1100)]);
        if (this.konusan === rol) this.konusan = null;
        if (surum !== this.altyaziSurumu) return;
        el.style.opacity = 0;
        await bekle(300);
      }
    };
    this.altyaziKuyrugu = kes ? is() : this.altyaziKuyrugu.then(is);
    return this.altyaziKuyrugu;
  }

  /**
   * Diyalog seçenekleri: 1, 2, 3 tuşları ya da tıklama. sure verilirse geri sayar; süre biterse -1.
   * @param {string[]} secenekler
   */
  secim(secenekler, { sure = 0, baslik = '' } = {}) {
    const el = $('#karar', this.kap);
    el.innerHTML = (baslik ? `<div class="soru">${baslik}</div>` : '')
      + secenekler.map((metin, i) => `<button data-i="${i}"><kbd>${i + 1}</kbd> ${metin}</button>`).join('')
      + (sure ? '<div class="sure"><div class="dolgu"></div></div>' : '');
    el.classList.remove('gizli');
    return new Promise((coz) => {
      let bitti = false;
      const bitir = (i) => {
        if (bitti) return;
        bitti = true;
        el.classList.add('gizli');
        this._kararTus = null;
        coz(i);
      };
      el.onclick = (e) => { const b = e.target.closest('button'); if (b) bitir(+b.dataset.i); };
      this._kararTus = (kod) => {
        const m = /^(?:Digit|Numpad)(\d)$/.exec(kod);
        if (m && +m[1] >= 1 && +m[1] <= secenekler.length) bitir(+m[1] - 1);
      };
      if (sure) {
        const dolgu = $('.sure .dolgu', el);
        dolgu.style.transition = 'none';
        dolgu.style.width = '100%';
        requestAnimationFrame(() => { dolgu.style.transition = `width ${sure}s linear`; dolgu.style.width = '0%'; });
        setTimeout(() => bitir(-1), sure * 1000);
      }
    });
  }

  async bolum(ad, alt = '', sure = 3500) {
    const el = $('#bolum', this.kap);
    el.innerHTML = '';
    el.append(ad);
    if (alt) { const a = document.createElement('div'); a.className = 'bolumAlt'; a.textContent = alt; el.append(a); }
    el.classList.remove('gizli');
    await bekle(sure);
    el.classList.add('gizli');
  }

  kararma(oran, sure = 1.2) {
    const el = $('#kararma', this.kap);
    el.style.transition = `opacity ${sure}s`;
    el.style.opacity = oran;
    return bekle(sure * 1000);
  }

  /** Defter sayfası: E, dokunma ya da tıklamayla kapanır. */
  sayfa({ baslik, metin }, kacinci) {
    const el = $('#sayfa', this.kap);
    $('h3', el).textContent = baslik;
    $('p', el).textContent = metin;
    $('.kucuk', el).textContent = kacinci ? `${kacinci}` : '';
    this.goster('sayfa', true);
    return new Promise((coz) => {
      const kapat = () => {
        removeEventListener('keydown', tus);
        el.removeEventListener('pointerdown', kapat);
        this.goster('sayfa', false);
        coz();
      };
      const tus = (e) => { if (['KeyE', 'Escape', 'Space', 'Enter'].includes(e.code)) kapat(); };
      setTimeout(() => {
        addEventListener('keydown', tus);
        el.addEventListener('pointerdown', kapat);
      }, 600);
    });
  }

  /** Semtin kuşbakışı haritası; oyuncu ve hedefler işaretli. */
  harita(acik, { semt, oyuncu, hedefler = [], yon = 0 } = {}) {
    this.goster('harita', acik);
    if (!acik) return;
    const el = $('#harita', this.kap);
    $('.kucuk', el).textContent = `${this.m.harita} · ${this.m.haritaIpucu} · © OpenStreetMap`;
    const c = $('canvas', el);
    // Harita, oyuncuyu ve hedefleri kapsayan bölgeye odaklanır.
    const xs = [oyuncu.x, ...hedefler.map((h) => h.x)], zs = [oyuncu.z, ...hedefler.map((h) => h.z)];
    let genislik = Math.max(...xs) - Math.min(...xs) + 260, yukseklik = Math.max(...zs) - Math.min(...zs) + 220;
    const oran = (innerWidth * 0.94) / (innerHeight * 0.82);
    if (genislik / yukseklik < oran) genislik = yukseklik * oran; else yukseklik = genislik / oran;
    const merkezX = (Math.max(...xs) + Math.min(...xs)) / 2, merkezZ = (Math.max(...zs) + Math.min(...zs)) / 2;
    const olcek = Math.min(innerWidth * 0.94 / genislik, innerHeight * 0.82 / yukseklik);
    c.width = Math.round(genislik * olcek * devicePixelRatio);
    c.height = Math.round(yukseklik * olcek * devicePixelRatio);
    c.style.width = `${Math.round(genislik * olcek)}px`;
    const ctx = c.getContext('2d');
    const k = c.width / genislik;
    const x0 = merkezX - genislik / 2, z0 = merkezZ - yukseklik / 2;
    const T = (x, z) => [(x - x0) * k, (z - z0) * k];
    ctx.fillStyle = '#0d1418';
    ctx.fillRect(0, 0, c.width, c.height);
    // kara/su
    const y = semt.yukselti;
    ctx.fillStyle = '#1b1a17';
    for (let j = 0; j < y.gz; j += 2) for (let i = 0; i < y.gx; i += 2) {
      if (y.veri[j * y.gx + i] < 0.2) continue;
      const [px, pz] = T(y.x0 + i * y.hucre, y.z0 + j * y.hucre);
      if (px < -10 || pz < -10 || px > c.width + 10 || pz > c.height + 10) continue;
      ctx.fillRect(px - 0.5, pz - 0.5, y.hucre * 2 * k + 1, y.hucre * 2 * k + 1);
    }
    const yolCiz = (p) => {
      ctx.beginPath();
      for (let i = 0; i < p.length; i += 2) { const [a, b] = T(p[i], p[i + 1]); i ? ctx.lineTo(a, b) : ctx.moveTo(a, b); }
    };
    ctx.strokeStyle = '#3a372f';
    ctx.lineCap = 'round';
    for (const r of semt.yollar) { ctx.lineWidth = r.w * k * 0.9; yolCiz(r.p); ctx.stroke(); }
    ctx.fillStyle = '#5a5244';
    for (const b of semt.binalar) {
      const [bx, bz] = T(b.p[0], b.p[1]);
      if (bx < -40 || bz < -40 || bx > c.width + 40 || bz > c.height + 40) continue;
      yolCiz(b.p); ctx.closePath(); ctx.fill();
    }
    // sokak adları (kısa ve seyrek)
    ctx.font = `${Math.round(11 * devicePixelRatio)}px Georgia, serif`;
    ctx.fillStyle = 'rgba(233,228,216,0.4)';
    const yazildi = new Set();
    for (const r of semt.yollar) {
      if (!r.ad || yazildi.has(r.ad) || r.p.length < 6 || r.w < 6.5) continue;
      yazildi.add(r.ad);
      const i = Math.floor(r.p.length / 4) * 2;
      const [a, b] = T(r.p[i], r.p[i + 1]);
      if (a > 0 && b > 0 && a < c.width && b < c.height) ctx.fillText(r.ad, a, b);
    }
    // hedefler
    ctx.font = `${Math.round(14 * devicePixelRatio)}px Georgia, serif`;
    const dp = devicePixelRatio;
    for (const h of hedefler) {
      const [a, b] = T(h.x, h.z);
      ctx.strokeStyle = h.tamam ? 'rgba(233,228,216,0.35)' : '#c9a46a';
      ctx.lineWidth = 2 * dp;
      ctx.beginPath(); ctx.arc(a, b, 11 * dp, 0, Math.PI * 2); ctx.stroke();
      if (h.tamam) { ctx.beginPath(); ctx.moveTo(a - 7 * dp, b - 7 * dp); ctx.lineTo(a + 7 * dp, b + 7 * dp); ctx.stroke(); }
      ctx.fillStyle = h.tamam ? 'rgba(233,228,216,0.45)' : '#e9e4d8';
      ctx.fillText(h.ad, a + 15 * dp, b + 4 * dp);
    }
    // oyuncu oku
    const [ox, oz] = T(oyuncu.x, oyuncu.z);
    ctx.save();
    ctx.translate(ox, oz);
    ctx.rotate(-yon);
    ctx.fillStyle = '#e9e4d8';
    ctx.beginPath(); ctx.moveTo(0, -11 * dp); ctx.lineTo(7 * dp, 8 * dp); ctx.lineTo(0, 4 * dp); ctx.lineTo(-7 * dp, 8 * dp); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  karar(secenekler) {
    const el = $('#karar', this.kap);
    if (!secenekler) { el.classList.add('gizli'); return; }
    el.innerHTML = secenekler.map(([tus, metin], i) => `<button data-i="${i}"><kbd>${tus}</kbd> ${metin}</button>`).join('');
    el.classList.remove('gizli');
    return new Promise((coz) => {
      el.onclick = (e) => { const b = e.target.closest('button'); if (b) { el.classList.add('gizli'); this._kararTus = null; coz(+b.dataset.i); } };
      this._kararTus = (kod) => {
        const i = secenekler.findIndex(([t]) => kod === 'Key' + t || kod === 'Digit' + t);
        if (i >= 0) { el.classList.add('gizli'); this._kararTus = null; coz(i); }
      };
    });
  }

  olum(sayi, geri, tur = 'yakalandi') {
    const el = $('#olum', this.kap);
    const o = this.m.olum[tur] || { baslik: this.m.olum.baslik, alt: this.m.olum.alt(sayi) };
    el.innerHTML = `<h1>${o.baslik}</h1><div class="kucuk">${typeof o.alt === 'function' ? o.alt(sayi) : o.alt}</div>
      <div class="dugmeler" style="margin-top:36px"><button data-e="yeniden">${this.m.yeniden}</button><button data-e="anaMenu">${this.m.anaMenu}</button></div>`;
    el.onclick = (e) => { const b = e.target.closest('button'); if (b) { this.goster('olum', false); geri[b.dataset.e](); } };
    this.goster('olum', true);
  }

  async son(tur, istatistik, geri) {
    const s = this.m.son[tur];
    const el = $('#son', this.kap);
    el.innerHTML = `<h1>${s.baslik}</h1><div class="satirlar">${s.satirlar.map((t) => `<p>${t}</p>`).join('')}</div>
      <div class="kucuk" style="margin-top:28px;opacity:0" id="istatistik">${this.m.son.sure} ${istatistik.sure} · ${this.m.son.yakalanma} ${istatistik.yakalanma}<br><br>${this.m.son.tesekkur}</div>
      <div class="dugmeler" style="margin-top:20px;opacity:0" id="sonDugme"><button>${this.m.anaMenu}</button></div>`;
    this.goster('son', true);
    for (const p of el.querySelectorAll('.satirlar p')) { await bekle(2600); p.classList.add('goster'); }
    await bekle(2500);
    $('#istatistik', el).style.cssText = 'margin-top:28px;opacity:1;transition:opacity 2s';
    $('#sonDugme', el).style.cssText = 'margin-top:20px;opacity:1;transition:opacity 2s';
    $('#sonDugme button', el).onclick = () => { this.goster('son', false); geri(); };
  }
}
