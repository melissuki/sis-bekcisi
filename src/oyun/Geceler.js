// Üç gecenin senaryosu. Her gece, Oyun'un beklenebilir yapı taşlarıyla yazılmış bir akıştır:
// kepengi aç, müşterileri karşıla, telefonla gelen siparişi götür, dön, kepengi kapat, yukarı çık, uyu.
// Korku, Chilla's Art oyunlarındaki gibi yavaş kurulur: önce gündelik iş ve tuhaf ama zararsız
// anlar ("jab"), sonra iş tekrarlanırken bozulan küçük şeyler, en sonda gerçek korkutma.
// Kayıt noktaları: her gecenin başı (adım 0), teslimata çıkış (adım 1); üçüncü gecede Elif'i
// bulduktan sonrası (adım 2).
import * as THREE from 'three';
import { karakoncolosModeli, DURUS, duruşUygula } from '../varlik/model.js';

const DUKKAN_GIRIS = { x: 0.2, z: 0.25, yaw: 0 };
const DUKKAN_KAPI_ICI = { x: 0.2, z: 0.2, yaw: Math.PI };
const EV_GIRIS = { x: 0.0, z: -0.7, yaw: 0 };

/** Senaryoların kullandığı, AI'sız duran bir Karakoncolos (lamba altında, kapı aralığında...). */
function heykel(o) {
  if (!o.heykel) {
    const m = karakoncolosModeli();
    duruşUygula(m, DURUS.dik, 1);
    m.visible = false;
    o.dis.add(m);
    o.heykel = m;
  }
  return o.heykel;
}

function yarisi(...vaatler) {
  return Promise.race(vaatler);
}

// ------------------------------------------------------------------ ortak adımlar
async function kepengiAc(o) {
  o.hedef(o.m.hedef.kepengiAc);
  await o.eylem('kapi', o.m.istem.kepengiAc);
  o.ses.kepenk(true);
  await o.bekle(900);
  o.dukkanDurumu({ acik: true });
  o.dukkan.isiklariAc(true);
  o.ses.sigorta();
}

async function kepengiKapat(o) {
  o.hedef(o.m.hedef.kepengiKapat);
  await o.eylem('kapi', o.m.istem.kepengiKapat);
  o.ses.kepenk(false);
  await o.bekle(900);
  o.dukkanDurumu({ acik: false });
}

async function disariCik(o) {
  await o.eylem('kapi', o.m.istem.disariCik);
  await o.gec('dis', o.dukkanOnu);
}

async function iceriGir(o, istem = o.m.istem.iceriGir) {
  const k = o.dukkanKapisi;
  o.haritaHedefleri([]);
  await o.disNokta({ x: k.kx + k.ox * 0.6, z: k.kz + k.oz * 0.6, menzil: 2.8, istem });
  await o.gec('dukkan', DUKKAN_GIRIS);
}

async function yukariCik(o) {
  o.hedef(o.m.hedef.yukariCik);
  await o.eylem('evKapisi', o.m.istem.yukariCik);
  o.dukkan.isiklariAc(false, false);
  await o.gec('ev', EV_GIRIS);
  o.ev.isiklariAc(true);
  o.ev.televizyon(false);
}

async function uyu(o, satirlar) {
  o.hedef(o.m.hedef.uyu);
  await o.eylem('kanepe', o.m.istem.uyu);
  o.oyuncu.hareketEdebilir = false;
  o.ev.isiklariAc(false);
  o.ses.sigorta();
  await o.arayuz.kararma(1, 2.5);
  if (satirlar) await o.konus(satirlar);
  await o.bekle(1200);
  o.oyuncu.hareketEdebilir = true;
}

/** Gece başlığı: kararmadan açılırken. */
async function geceBasligi(o, n) {
  const g = o.m.gece[n];
  o.arayuz.kararma(0, 2.5);
  await o.arayuz.bolum(g.baslik, g.alt, 4200);
}

/** Bir kapıya teslimat: haritada işaretli, kapıyı çal. */
async function kapiyaGit(o, kapi, yerAdi) {
  o.hedef(o.m.hedef.teslimat(yerAdi));
  o.haritaHedefleri([{ x: kapi.dx, z: kapi.dz, ad: yerAdi, tamam: false }]);
  await o.disNokta({ x: kapi.kx + kapi.ox * 0.3, z: kapi.kz + kapi.oz * 0.3, menzil: 2.6, istem: o.m.istem.kapiCal });
  o.ses.vurus(kapi.kx, kapi.y + 1.2, kapi.kz, 0.6);
  await o.bekle(450);
  o.ses.vurus(kapi.kx, kapi.y + 1.2, kapi.kz, 0.6);
}

/** Kapıda konuşan biri: kapı açılır, içeriden ışık vurur; konuşma boyunca bakış ona kilitlenir. */
async function kapidaKonus(o, kapi, ad, satirlar) {
  const k = o.kisi(ad);
  kapi.ac(true);
  kapi.lamba(true);
  o.ses.kapi(true);
  const x = kapi.kx + kapi.ox * 0.28, z = kapi.kz + kapi.oz * 0.28;
  k.yerlestir(o.dis, x, z, Math.atan2(kapi.ox, kapi.oz), kapi.y);
  const oy = o.oyuncu;
  oy.hareketEdebilir = false;
  oy.dondurmaBakisi = { x, z, y: kapi.y + k.model.userData.gozY, hiz: 3 };
  await o.diyalog(satirlar);
  oy.dondurmaBakisi = null;
  oy.hareketEdebilir = true;
  o.ses.kapi(false);
  kapi.ac(false);
  kapi.lamba(false);
  k.kaldir();
}

/** Yolun yüzde kaçı yürünmüş (başlangıçtan hedefe düz çizgi uzaklığına göre). */
function ilerlemeOlcer(o, ax, az, bx, bz) {
  const L = Math.hypot(bx - ax, bz - az) || 1;
  return () => 1 - Math.hypot(bx - o.oyuncu.x, bz - o.oyuncu.z) / L;
}

/** Görünür, yanan bir sokak lambası: oyuncunun önünde, belli uzaklıkta. */
function ondekiLamba(o, rMin = 10, rMax = 24) {
  const oy = o.oyuncu, f = oy.ileri();
  let iyi = null, iyiPuan = -1;
  for (const l of o.sehir.acikLambalar) {
    if (l.sondurulen) continue;
    const dx = l.x - oy.x, dz = l.z - oy.z, d = Math.hypot(dx, dz);
    if (d < rMin || d > rMax) continue;
    const on = (dx * f.x + dz * f.z) / d;
    if (on < 0.8 || !o.dunyaDis.gorusVar(oy.x, oy.z, l.x, l.z)) continue;
    if (on > iyiPuan) { iyiPuan = on; iyi = l; }
  }
  return iyi;
}

/** Lambanın altında duran o: bakınca lamba söner ve yok olur. */
async function lambaAltinda(o, satir, sonra) {
  const l = ondekiLamba(o);
  if (!l) return false;
  const h = heykel(o);
  const oy = o.oyuncu;
  const dx = oy.x - l.x, dz = oy.z - l.z, d = Math.hypot(dx, dz);
  const x = l.x + (dx / d) * 2.2, z = l.z + (dz / d) * 2.2;
  h.position.set(x, o.sehir.yukseklik(x, z), z);
  h.rotation.y = Math.atan2(-(oy.x - x), -(oy.z - z));
  h.visible = true;
  const kafaY = h.position.y + 2.1;
  await yarisi(o.bekleKosul(() => o.bakiyorMu(x, kafaY, z, 0.97)), o.bekle(9000));
  o.ses.takirti(x, kafaY, z);
  o.korkuDarbesi = 0.8;
  o.akil.darbe(0.05);
  if (satir) o.konus(satir);
  await yarisi(o.bekleKosul(() => Math.hypot(oy.x - x, oy.z - z) < 9), o.bekle(2600));
  l.sondurulen = true;
  o.ses.sigorta();
  h.visible = false;
  await o.bekle(900);
  l.sondurulen = false;
  if (sonra) await o.konus(sonra);
  return true;
}

// ================================================================== BİRİNCİ GECE
async function gece1(o, kayit) {
  const m = o.m, g = m.g1;
  const adim = kayit?.adim || 0;
  o.kaydet(adim);

  if (adim < 1) {
    o._mekan('dukkan', DUKKAN_KAPI_ICI);
    o.dukkan.isiklariAc(false, false);
    o.dukkan.yalnizAmpul = true;
    await geceBasligi(o, 1);
    await o.konus(g.giris);
    await kepengiAc(o);
    o.dukkan.yalnizAmpul = false;
    await o.bekle(1200);
    o.ses.titresim(2);
    await o.bekle(2000);
    await o.konus(g.telefon, { telefon: true });
    await o.konus(g.kepenkSonrasi);
    o.konus([['', m.ipucuTezgah]]);
    o.hedef(m.hedef.bekle);
    await yarisi(o.bekleKosul(() => o.oyuncu.z < -2.4), o.bekle(14000));
    await o.bekle(2500);

    // Tahsin Amca: tütün, sonra sobanın yanında bir sigara içimi sohbet
    await o.musteri('tahsin', g.tahsin);
    await o.bekle(7000);

    // Elif: ekmek ve lokum. "Arkandaki teyze kim?"
    const elif = await o.musteri('elif', { gelis: g.elif.gelis, siparis: g.elif.siparis, yanlis: g.elif.yanlis, sonra: g.elif.sonra }, { gitmez: true });
    elif.bakis = new THREE.Vector3(-2.3, 1.75, -2.62);
    o.ses.carpma(-2.3, 0.5, -2.7, 0.15);
    o.korkuDarbesi = 0.35;
    await o.konus(g.elif.donus);
    await yarisi(o.bekleKosul(() => o.bakiyorMu(-2.3, 1.5, -2.62, 0.9)), o.bekle(7000));
    await o.bekle(600);
    await o.konus(g.elif.palto);
    elif.bakis = 'oyuncu';
    await o.konus(g.elif.gidis);
    await o.musteriGitsin(elif);
    await o.bekle(6000);

    // Telefon: Yorgo Efendi
    await o.telefonCal();
    await o.konus(g.yorgoTelefon, { telefon: true });
    await o.siparisBekle(m.poset, g.yorgoSiparis);
    await o.konus(g.posetHazir);
    o.kaydet(1);
  }

  // ---- teslimat: Patrikhane'nin arka sokağı
  if (o.mekan !== 'dukkan') { o._mekan('dukkan', o.dukkanArkasi); o.dukkanDurumu({ acik: true }); o.dukkan.isiklariAc(true, false); o.arayuz.kararma(0, 1.5); }
  o.hedef(m.hedef.teslimat('Patrikhane'));
  await disariCik(o);
  o.konus(g.disarida);
  const yk = o.yorgoKapisi;
  const bas = o.dukkanKapisi;
  const ilerleme = ilerlemeOlcer(o, bas.x, bas.z, yk.dx, yk.dz);
  const yol = kapiyaGit(o, yk, 'Patrikhane');
  // yolda: kahve kapanır, duvara dönük adam, uzakta toynak, kedi
  (async () => {
    await o.bekle(5000);
    o.ses.kepenk(false);
    await o.konus(g.kahveKapandi);
    await o.bekleKosul(() => ilerleme() > 0.3);
    await duvardakiAdam(o, g);
    await o.bekleKosul(() => ilerleme() > 0.65);
    const f = o.oyuncu.ileri();
    for (let i = 0; i < 4; i++) { o.ses.toynak(o.oyuncu.x - f.z * 40 + f.x * 20, o.oyuncu.y, o.oyuncu.z + f.x * 40 + f.z * 20, false); await o.bekle(520); }
    await o.konus(g.toynakUzak);
    await o.bekleKosul(() => ilerleme() > 0.88);
    o.ses.kedi(yk.kx + yk.ox * 2 + 2, yk.y + 2, yk.kz + yk.oz * 2 - 1);
    await o.bekle(900);
    await o.konus(g.kedi);
  })().catch(() => {});
  await yol;
  await o.konus(g.yorgo.kapi);
  await kapidaKonus(o, yk, 'yorgo', g.yorgo.konusma);

  // ---- dönüş: arkadan ayak sesi
  o.hedef(m.hedef.dukkanaDon);
  o.konus(g.donus);
  const geri = ilerlemeOlcer(o, yk.dx, yk.dz, bas.x, bas.z);
  const donus = iceriGir(o);
  (async () => {
    await o.bekleKosul(() => geri() > 0.45);
    const oy = o.oyuncu, f = oy.ileri();
    const ax = oy.x - f.x * 7, az = oy.z - f.z * 7;
    for (let i = 0; i < 5; i++) { o.ses.toynak(ax, oy.y, az, false); await o.bekle(600); }
    o.korkuDarbesi = 0.6;
    await o.konus(g.toynakArkada);
    await yarisi(o.bekleKosul(() => o.bakiyorMu(ax, oy.y + 1.5, az, 0.8)), o.bekle(5000));
    await o.konus(g.kimseYok);
  })().catch(() => {});
  o.radyoAc();
  o.dukkan.defterGoster([{ metin: 'Zemheri 1974 · Bir isim.', kirmizi: true }], 'Veresiye');
  await donus;

  // ---- içeride: radyo kendiliğinden açık, defter son sayfada
  await o.konus(g.radyo);
  o.hedef(m.hedef.radyo);
  await o.eylem('radyo', m.istem.radyoKapat);
  o.radyoKapat();
  o.ses.sigorta();
  await o.konus(g.defterAcik);
  o.hedef(m.hedef.defter);
  await o.eylem('defter', m.istem.defter);
  await o.sayfaOku(g.defterSayfa);
  await o.konus(g.defterSonrasi);
  o.hedef(m.hedef.bekle);
  await o.bekle(5000);

  // Kemal Reis: rakı, leblebi ve "senin adın ne?"
  await o.musteri('kemal', g.kemal);
  await o.bekle(3000);

  // ---- kapanış, yukarı, kepenge vuruş
  await o.konus(g.kapanis);
  await kepengiKapat(o);
  await yukariCik(o);
  await o.konus(g.yukarida);
  o.hedef(m.hedef.uyu);
  await yarisi(o.bekleKosul(() => Math.hypot(o.oyuncu.x + 5.2, o.oyuncu.z + 3.8) < 2.6), o.bekle(20000));
  for (let i = 0; i < 3; i++) { o.ses.kepengeVur(0.8); await o.bekle(700); }
  o.korkuDarbesi = 0.7;
  await o.konus(g.vurus);
  await o.konus(g.kimO);
  await o.bekle(1500);
  await o.konus(g.sessizlik);
  await o.bekle(1600);
  o.ses.kepengeVur(1);
  o.akil.darbe(0.05);
  await uyu(o, g.uyku);
  o._geceBaslat(2);
}

/** Sokağın ilerisinde, duvara dönük duran biri. Bakınca ya da yaklaşınca yok olur. */
async function duvardakiAdam(o, g) {
  const n = o.ondekiNokta(16, 26, 0.85);
  if (!n) return;
  const k = o.kisi('yabanci');
  const oy = o.oyuncu;
  // Oyuncuya sırtını döner: yüzü sokağın ilerisine, duvara doğru.
  const yon = Math.atan2(n.x - oy.x, n.z - oy.z);
  k.yerlestir(o.dis, n.x, n.z, yon, o.sehir.yukseklik(n.x, n.z));
  k.bakis = null;
  k.egik = 0.35;
  await yarisi(o.bekleKosul(() => o.bakiyorMu(n.x, k.gozY, n.z, 0.96)), o.bekle(12000));
  await o.konus(g.duvardaki);
  // Gözünü ayırdığında ya da çok yaklaştığında yok olur.
  await yarisi(
    o.bekleKosul(() => !o.bakiyorMu(n.x, k.gozY, n.z, 0.85)),
    o.bekleKosul(() => Math.hypot(oy.x - n.x, oy.z - n.z) < 7),
  );
  o.lambaPatlat();
  k.kaldir();
  await o.bekle(1200);
  await o.konus(g.duvardakiYok);
}

// ================================================================== İKİNCİ GECE
async function gece2(o, kayit) {
  const m = o.m, g = m.g2;
  const adim = kayit?.adim || 0;
  o.kaydet(adim);

  if (adim < 1) {
    // Dükkânın önüne gelirsin: kepenkte üç uzun tırmık.
    const k = o.dukkanKapisi;
    o._mekan('dis', { x: k.x + k.ox * 2.2, z: k.z + k.oz * 2.2, yaw: Math.atan2(k.ox, k.oz) });
    await geceBasligi(o, 2);
    await o.konus(g.giris);
    await yarisi(o.bekleKosul(() => o.bakiyorMu(k.kx, o.oyuncu.y + 1.2, k.kz, 0.9)), o.bekle(4000));
    await o.konus(g.kepenk);
    o.hedef(m.hedef.kepengiAc);
    await o.disNokta({ x: k.kx + k.ox * 0.6, z: k.kz + k.oz * 0.6, menzil: 2.8, istem: m.istem.kepengiAc });
    o.ses.kepenk(true);
    await o.bekle(800);
    o.dukkanDurumu({ acik: true });
    await o.gec('dukkan', DUKKAN_GIRIS);
    o.dukkan.isiklariAc(true);
    await o.konus(g.iceride);
    o.hedef(m.hedef.bekle);
    await yarisi(o.bekleKosul(() => o.oyuncu.z < -2.4), o.bekle(12000));
    await o.bekle(3000);

    // Nazife Hanım: tuz, mum, kurallar ve nal
    await o.musteri('nazife', g.nazife);
    o.elde.push('nal');
    o._panel();
    await o.konus(g.nalAlindi);
    await korunmaVakti(o, g, 30000);

    // Sevim: Kemal kayıp
    await o.musteri('sevim', { gelis: g.sevim.gelis });
    await korunmaVakti(o, g, 6000);

    // Paltolu adam
    await paltoluAdam(o, g);
    await o.bekle(4000);

    // Telefon: babaannenin sesi
    await o.telefonCal();
    o.ses.parazit(1.2, 0.06);
    await o.konus(g.telefon, { telefon: true });
    o.akil.darbe(0.08);
    await o.konus(g.telefonSonrasi);
    await o.siparisBekle(m.poset, g.telefonSiparis);
    o.kaydet(1);
  }

  if (o.mekan !== 'dukkan') { o._mekan('dukkan', o.dukkanArkasi); o.dukkanDurumu({ acik: true }); o.dukkan.isiklariAc(true, false); o.arayuz.kararma(0, 1.5); }
  o.hedef(m.hedef.teslimat('Patrikhane'));
  await disariCik(o);
  const yk = o.yorgoKapisi, bas = o.dukkanKapisi;
  const ilerleme = ilerlemeOlcer(o, bas.x, bas.z, yk.dx, yk.dz);
  yk.lamba(false);
  const yol = kapiyaGit(o, yk, 'Patrikhane');
  (async () => {
    await o.bekleKosul(() => ilerleme() > 0.45);
    await catidaIzler(o, g);
  })().catch(() => {});
  // Kapı aralık, içerisi karanlık
  await o.yakininda(yk.dx, yk.dz, 14);
  yk.ac(true, 0x050506);
  await yol;
  await o.konus(g.yorgo.karanlik);
  await o.konus(g.yorgo.ses);
  const i = await o.secimli(g.yorgo.secim);
  if (i === 1) await yorgonunEvi(o, g, yk);
  else {
    await o.konus(g.yorgo.birakti);
    for (let k = 0; k < 3; k++) { o.ses.toynak(yk.kx - yk.ox, yk.y, yk.kz - yk.oz, false); await o.bekle(500); }
    yk.ac(false);
  }

  // İskele: Kemal Reis'in teknesi
  const isk = o.fenerIskele;
  o.hedef(m.hedef.iskele);
  o.haritaHedefleri([{ x: isk.x, z: isk.z, ad: 'Fener İskelesi', tamam: false }]);
  await o.yakininda(isk.x, isk.z, 14);
  await o.konus(g.iskele);
  const bere = beresi(o, isk);
  await o.disNokta({ x: bere.position.x, y: bere.position.y + 0.2, z: bere.position.z, menzil: 2.4, istem: m.istem.bak });
  o.dis.remove(bere);
  o.akil.darbe(0.05);
  await o.konus(g.bere);

  // Dönüş: lambanın altında o
  o.hedef(m.hedef.dukkanaDon);
  const donus = iceriGir(o);
  (async () => {
    await o.bekle(6000);
    for (let d = 0; d < 6; d++) {
      if (await lambaAltinda(o, g.lamba, g.lambaSondu)) break;
      await o.bekle(3000);
    }
    await o.konus(g.donus);
  })().catch(() => {});
  await donus;

  // Kapanış ve yukarıda: sesli mesaj, penceredeki yüz, kapıdaki ses
  await o.konus(g.kapanis);
  await kepengiKapat(o);
  await yukariCik(o);
  // Salona, kanepenin yanına gelince telefon titrer.
  o.hedef(m.hedef.uyu);
  await yarisi(o.bekleKosul(() => Math.hypot(o.oyuncu.x + 5.2, o.oyuncu.z + 3.8) < 3.2), o.bekle(25000));
  await o.bekle(1500);
  o.ses.titresim(3);
  await o.bekle(3400);
  await o.konus(g.yukarida);
  o.ses.parazit(1.2, 0.05);
  await o.konus(g.mesaj, { kes: true, telefon: true });
  o.akil.darbe(0.08);
  await o.konus(g.mesajSonrasi);
  await o.bekle(800);
  const ev = o.ev;
  ev.disIsik.intensity = 0;
  ev.pencereYuzu(true);
  o.ses.takirti(-4.4, 1.6, -6.6);
  // Cama tıkırdayan bir şey: dönüp bakana kadar (en çok sekiz saniye) orada bekler.
  await yarisi(o.bekleKosul(() => o.bakiyorMu(-4.4, 1.5, -6.9, 0.93)), o.bekle(8000));
  for (const [a, ms] of [[false, 120], [true, 90], [false, 160], [true, 0]]) { ev.isiklariAc(a); if (ms) await o.bekle(ms); }
  o.korkuDarbesi = 1;
  o.akil.darbe(0.06);
  await o.konus(g.pencere);
  await o.bekle(700);
  ev.pencereYuzu(false);
  ev.disIsik.intensity = 6;
  await o.bekle(900);
  for (let k = 0; k < 3; k++) { o.ses.vurus(-0.35, 1, 1.2, 1.2); await o.bekle(900); }
  await o.konus(g.kapiVurus);
  await o.konus(g.kapidaki, { kes: true });
  const kapi = await o.secimli(g.kapiSecim);
  if (kapi === 0) {
    await kapiyiActi(o);
    return;
  }
  if (kapi === 1) {
    await o.konus(g.kimsin);
    await o.secimli(g.kimsinSecim);
  }
  await o.konus(g.tisladi);
  for (let k = 0; k < 4; k++) { o.ses.toynak(-0.35, 0, 2.5 + k, false); await o.bekle(450); }
  await o.konus(g.gitti);
  await uyu(o, g.uyku);
  o._geceBaslat(3);
}

/** Nazife gittikten sonra: nal asma ve tuz dökme (isteğe bağlı) için bir süre. */
async function korunmaVakti(o, g, sure) {
  const m = o.m;
  o.serbestRaf = true;
  o.hedef(o.secimler.nal ? m.hedef.bekle : m.hedef.nalAs);
  const bitti = { v: false };
  (async () => {
    while (!bitti.v) {
      await o.eylem('kapi', () => (o.elde.includes('nal') ? m.istem.nalAs : m.istem.tuzDok), () => o.elde.includes('nal') || (o.elde.includes('tuz') && !o.secimler.tuz));
      if (bitti.v) return;
      if (o.elde.includes('nal')) {
        o.elde.splice(o.elde.indexOf('nal'), 1);
        o.secimler.nal = true;
        o.ses.vurus(0.2, 2.3, 0.95, 0.4);
        o.dukkanDurumu({ nal: true });
        o._panel();
        await o.konus(g.nalAsildi);
        if (!o.secimler.tuz) o.hedef(m.hedef.tuzDok);
      } else {
        o.elde.splice(o.elde.indexOf('tuz'), 1);
        o.secimler.tuz = true;
        o.ses.kagit();
        o.dukkanDurumu({ tuz: true });
        o._panel();
        await o.konus(g.tuzDokuldu);
        o.hedef(m.hedef.bekle);
      }
    }
  })().catch(() => {});
  await o.bekle(sure);
  bitti.v = true;
  delete o.eylemler.kapi;
  o.serbestRaf = false;
  // Elde kalan (nal dışında) ürünleri rafa geri koyduğunu varsay.
  o.elde = o.elde.filter((u) => u === 'nal');
  o._panel();
}

/** Çıngırak çalar ama kimse yoktur. Gözünü kapıdan ayırınca tezgâhın önünde biri belirir. */
async function paltoluAdam(o, g) {
  const d = o.dukkan;
  o.ses.cingirak();
  d.cingir();
  o.kapiyiOynat();
  await o.konus(g.adam.cingirak);
  await o.konus(g.adam.kimseYok);
  // Kapıya bakmadığın bir buçuk saniye
  let bakmadan = 0, son = performance.now();
  const bakmadi = o.bekleKosul(() => {
    const t = performance.now(), dt = (t - son) / 1000; son = t;
    if (o.bakiyorMu(0.2, 1.4, 0.95, 0.75)) bakmadan = 0; else bakmadan += dt;
    return bakmadan > 1.5;
  });
  // Kapıdan gözünü hiç ayırmazsan ışıklar bir an söner; yandığında oradadır.
  if (await yarisi(bakmadi.then(() => false), o.bekle(20000).then(() => true))) {
    d.isiklariAc(false, false);
    o.ses.sigorta();
    await o.bekle(700);
    d.isiklariAc(true);
  }
  const k = o.kisi('adam');
  const [mx, mz] = d.musteriYeri;
  k.yerlestir(d.sahne, mx, mz + 0.15, Math.PI);
  k.kirpmaz = true;
  k.egik = 0.3;
  k.bakMesafe = 9;
  o.taban = 0.35;
  const cin = o.ses.cinlama(0.035);
  await yarisi(o.bekleKosul(() => o.bakiyorMu(mx, k.gozY, mz, 0.93)), o.bekle(15000));
  o.korkuDarbesi = 1;
  o.ses.takirti(mx, 1.9, mz);
  await o.konus(g.adam.tezgahta);
  await o.konus(g.adam.sessiz);
  o.siparis = { kim: o.m.kisi.adam, istenen: ['?'] };
  o._panel();
  o.serbestRaf = true;
  await o.bekle(7000);
  await o.konus(g.adam.bozukPara);
  if (o.secimler.kemalAd === 0) { await o.konus(g.adam.sesi); o.akil.darbe(0.06); }
  await o.konus(g.adam.soru);
  await o.secimli(g.adam.cevap);
  o.siparis = null;
  o.serbestRaf = false;
  o.elde = o.elde.filter((u) => u === 'nal');
  o._panel();
  await o.konus(g.adam.karanlik);
  d.isiklariAc(false, false);
  o.ses.sigorta();
  await o.bekle(1400);
  k.kaldir();
  cin.dur();
  d.isiklariAc(true);
  o.taban = 0;
  await o.konus(g.adam.gitti);
  // Camın ardında, karşı kaldırımda
  k.yerlestir(d.sahne, 2.0, 3.3, Math.PI);
  k.kirpmaz = true;
  k.egik = 0.1;
  await yarisi(o.bekleKosul(() => o.bakiyorMu(2.0, 1.9, 3.3, 0.9)), o.bekle(8000));
  o.korkuDarbesi = 0.8;
  await o.konus(g.adam.camda);
  await o.bekle(1500);
  d.disIsik.intensity = 0;
  await o.bekle(500);
  k.kaldir();
  d.disIsik.intensity = 7;
  k.kirpmaz = false; k.egik = 0; k.bakMesafe = 5;
}

/** Çatı kenarında çömelmiş; bakınca saklanır. */
async function catidaIzler(o, g) {
  const v = o.varlik;
  v.uyandir('izleyici', 999);
  let yer = false;
  for (let d = 0; d < 6 && !yer; d++) {
    yer = v.gozetle(o.oyuncu, { rMin: 9, rMax: 20, catiOrani: 1 });
    if (!yer) await o.bekle(1500);
  }
  if (!yer) { v.uyut(); return; }
  v.izlemeSuresi = 14;
  await yarisi(o.bekleKosul(() => v.goruldu), o.bekle(14000));
  if (v.goruldu) await o.konus(g.catida);
  await o.bekle(4000);
  v.uyut();
}

/** İçeri girersen: holün sonunda mum yiyen bir şey. Sonra kaç. */
async function yorgonunEvi(o, g, yk) {
  const h = heykel(o);
  const oy = o.oyuncu;
  const x = yk.kx - yk.ox * 0.6, z = yk.kz - yk.oz * 0.6;
  duruşUygula(h, DURUS.comel, 1);
  h.position.set(x, yk.y, z);
  h.rotation.y = Math.atan2(yk.ox, yk.oz) + Math.PI;
  h.visible = true;
  oy.hareketEdebilir = false;
  oy.dondurmaBakisi = { x, z, y: yk.y + 1.1, hiz: 4 };
  await o.konus(g.yorgo.iceri);
  // Döner, yüzünü gösterir
  h.rotation.y = Math.atan2(yk.ox, yk.oz);
  o.ses.korkutma();
  o.son.parazit = 0.9;
  o.son.kirmizi = 0.12;
  o.kamera.fov = 50;
  o.kamera.updateProjectionMatrix();
  o.akil.darbe(0.15);
  await o.bekle(900);
  o.son.parazit = 0; o.son.kirmizi = 0;
  o.kamera.fov = 72;
  o.kamera.updateProjectionMatrix();
  h.visible = false;
  duruşUygula(h, DURUS.dik, 1);
  yk.ac(false);
  oy.dondurmaBakisi = null;
  oy.hareketEdebilir = true;
  o.konus(g.yorgo.kac);
  // Kısa bir kovalama: yirmi saniye peşinde.
  const v = o.varlik;
  v.uyandir('avci', 0);
  v.x = x; v.z = z; v.y = yk.y;
  v.saldirganlik = 0.8;
  v._kovalamayaBasla?.(oy);
  await o.bekle(20000);
  v.birak(oy, 999);
  await o.bekle(4000);
  v.uyut();
}

/** İskelede Kemal Reis'in ıslak beresi. */
function beresi(o, isk) {
  const n = o.ag.enYakin(isk.x, isk.z, 60);
  const x = n >= 0 ? (o.ag.x[n] + isk.x) / 2 : isk.x, z = n >= 0 ? (o.ag.z[n] + isk.z) / 2 : isk.z;
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x283240, roughness: 0.4 }));
  m.scale.set(1.1, 0.55, 1);
  m.position.set(x, o.sehir.yukseklik(x, z) + 0.01, z);
  o.dis.add(m);
  return m;
}

/** Kapıyı açtın: o. */
async function kapiyiActi(o) {
  const oy = o.oyuncu;
  oy.hareketEdebilir = false;
  oy.dondurmaBakisi = { x: -0.35, z: 0.4, y: 1.7, hiz: 6 };
  await o.bekle(700);
  o.ses.kapi(true);
  o.ev.isiklariAc(false);
  const yuz = o.ev.pencereVarlik;
  yuz.position.set(-0.35, -0.4, 0.55);
  yuz.rotation.y = Math.PI;
  yuz.visible = true;
  await o.bekle(500);
  o.ses.korkutma();
  o.son.parazit = 1;
  o.son.kirmizi = 0.25;
  await o.bekle(500);
  yuz.visible = false;
  yuz.position.set(-4.3, -0.75, -6.95);
  oy.dondurmaBakisi = null;
  o.olum('kapi');
}

// ================================================================== ÜÇÜNCÜ GECE
async function gece3(o, kayit) {
  const m = o.m, g = m.g3;
  const adim = kayit?.adim || 0;
  o.kaydet(adim, { sayfalar: kayit?.sayfalar || [] });
  // Sayfalar ava çıkana kadar sokakta görünmez; kayıttan dönüldüyse alınanlar alınmış kalır.
  const alinan = kayit?.sayfalar || [];
  for (const s of o.sayfalar) s.sifirla(adim < 1 || adim >= 2 || alinan.includes(s.kimlik));

  if (adim < 1) {
    o._mekan('dukkan', DUKKAN_KAPI_ICI);
    o.dukkan.isiklariAc(true, false);
    await geceBasligi(o, 3);
    await o.konus(g.giris);
    await o.konus(g.kepenk);
    await kepengiAc(o);
    o.hedef(m.hedef.bekle);
    await yarisi(o.bekleKosul(() => o.oyuncu.z < -2.4), o.bekle(10000));
    await o.bekle(4000);

    // Tahsin Amca... ilk gecenin aynı sözleriyle. Gözleri hiç kırpılmıyor.
    const tahsin = o.kisi('tahsin');
    tahsin.kirpmaz = true;
    tahsin.kafaEgim = 0.22;
    tahsin.yuruHizi = 0.7;
    await o.musteri('tahsin', { gelis: g.tahsin.gelis, siparis: g.tahsin.siparis, yanlis: g.tahsin.yanlis }, { gitmez: true });
    await o.konus(g.tahsin.sonra);
    const ad = await o.secimli(g.tahsin.secim);
    if (ad === 0) {
      await o.konus(g.tahsin.adVerdi);
      o.ses.gulme(tahsin.x, 1.7, tahsin.z);
      o.akil.darbe(0.15);
      o.dukkan.isiklariAc(false, false);
      await o.bekle(1500);
      tahsin.kaldir();
      o.dukkan.isiklariAc(true);
    } else {
      await o.konus(g.tahsin.reddetti);
      o.ses.hirilti(tahsin.x, 1.9, tahsin.z, 1.6);
      for (let i = 0; i <= 30; i++) { tahsin.model.scale.y = 1 + (i / 30) * 0.45; await o.bekle(40); }
      await o.konus(g.tahsin.ayak);
      o.dukkan.isiklariAc(false, false);
      o.ses.sigorta();
      await o.bekle(1200);
      tahsin.kaldir();
      o.dukkan.isiklariAc(true);
    }
    tahsin.model.scale.y = 1;
    tahsin.kirpmaz = false; tahsin.kafaEgim = 0; tahsin.yuruHizi = 1.05;
    await o.bekle(2500);
    await o.telefonCal();
    await o.konus(g.tahsinTelefon, { telefon: true });
    o.akil.darbe(0.06);
    await o.bekle(2000);

    // Sevgi: Elif kayıp
    await o.musteri('sevgi', { gelis: g.sevgi.gelis });
    o.kaydet(1, { sayfalar: [] });
  }

  // ---- av: Elif'in bıraktığı sayfalar
  if (adim < 2) {
    if (o.mekan !== 'dukkan') { o._mekan('dukkan', o.dukkanArkasi); o.dukkanDurumu({ acik: true }); o.dukkan.isiklariAc(true, false); o.arayuz.kararma(0, 1.5); }
    o.hedef(m.hedef.elif(o.sayfalar.filter((s) => s.alindi).length));
    await disariCik(o);
    await o.konus(g.cikis);
    for (const s of o.sayfalar) s.sifirla(alinan.includes(s.kimlik) && adim >= 1);
    o.oyuncu.fenerAc(true);
    o.taban = 0.12;
    const v = o.varlik;
    v.uyandir('avci', 14);
    v.saldirganlik = (o.secimler.nal ? 0.85 : 1) * (o.secimler.tuz ? 0.9 : 1);
    for (;;) {
      const kalan = o.sayfalar.filter((s) => !s.alindi);
      const n = o.sayfalar.length - kalan.length;
      o.hedef(m.hedef.elif(n));
      if (!kalan.length) break;
      o.haritaHedefleri(o.sayfalar.map((s) => ({ x: s.konum.x, z: s.konum.z, ad: s.ad, tamam: s.alindi })));
      let bulunan = null;
      await yarisi(...kalan.map((s) => o.disNokta({ x: s.dunyaKonumu.x, y: s.dunyaKonumu.y, z: s.dunyaKonumu.z, menzil: 2.4, istem: m.istem.sayfa }).then(() => { bulunan = bulunan || s; })));
      o.disNoktalar = [];
      bulunan.al();
      const sira = o.sayfalar.filter((s) => s.alindi).length;
      await o.sayfaOku(m.sayfa[bulunan.kimlik], m.sayfa.buldun(sira));
      v.saldirganlik += 0.15;
      o.akil.tavan = 1 - sira * 0.08;
      o.akil.darbe(0.04);
      await o.konus(g.sayfaSonrasi[sira - 1]);
      if (sira === 2) v.gozetle(o.oyuncu, { rMin: 9, rMax: 18, catiOrani: 0.6 });
      o.kaydet(1, { sayfalar: o.sayfalar.filter((s) => s.alindi).map((s) => s.kimlik) });
    }

    // Demir Kilise: Elif demir parmaklıkların ardında
    const dk = o.demirKilise;
    o.hedef(m.hedef.demirKilise);
    o.haritaHedefleri([{ x: dk.x, z: dk.z, ad: 'Demir Kilise', tamam: false }]);
    await o.yakininda(dk.x, dk.z, 12);
    await o.konus(g.demirKilise);
    const elif = o.kisi('elif');
    const ex = dk.x + dk.ox * 0.7, ez = dk.z + dk.oz * 0.7;
    elif.yerlestir(o.dis, ex, ez, Math.atan2(dk.ox, dk.oz), o.sehir.yukseklik(ex, ez));
    elif.oturuyor = true;
    await o.disNokta({ x: ex, y: o.sehir.yukseklik(ex, ez) + 0.8, z: ez, menzil: 2.6, istem: m.istem.konus });
    elif.oturuyor = false;
    v.birak(o.oyuncu, 30);
    await o.diyalog(g.elif.bulundu);
    await o.sayfaOku(m.sayfa.stefan, '');
    await o.konus(g.elif.gel);
    o.kaydet(2);
  } else {
    // Kayıttan: Elif yanında, Demir Kilise'nin önünde
    const dk = o.demirKilise;
    o._mekan('dis', { x: dk.x + dk.ox * 2, z: dk.z + dk.oz * 2, yaw: Math.atan2(-dk.ox, -dk.oz) });
    o.arayuz.kararma(0, 1.5);
    const elif = o.kisi('elif');
    elif.yerlestir(o.dis, dk.x + dk.ox * 1.2, dk.z + dk.oz * 1.2, 0, o.sehir.yukseklik(dk.x, dk.z));
    o.oyuncu.fenerAc(true);
    o.varlik.uyandir('avci', 20);
  }

  // ---- şafağa kadar: Elif'i iskeleye götür
  const elif = o.kisi('elif');
  o.takipci = elif;
  elif.bakis = null;
  const v = o.varlik;
  v.saldirganlik = Math.max(v.saldirganlik || 1, 1.3);
  const isk = o.iskele;
  o.hedef(m.hedef.elifiGotur);
  o.haritaHedefleri([{ x: isk.x, z: isk.z, ad: o.semtAyar.bitis, tamam: false }]);
  (async () => {
    await o.bekleKosul(() => v.gorunur && Math.hypot(v.x - o.oyuncu.x, v.z - o.oyuncu.z) < 26);
    for (const satir of g.elif.korkuyor) { await o.konus([satir]); await o.bekle(2500); }
  })().catch(() => {});
  await o.yakininda(isk.x, isk.z, 7);
  await iskeleSonu(o);
}

/** İskelede: arkanda, çok yakında, babaannenin sesi. Dönme. */
async function iskeleSonu(o) {
  const m = o.m;
  o.durum = 'kesit';
  const oy = o.oyuncu;
  oy.hareketEdebilir = false;
  o.varlik.uyut();
  o.hedef(m.hedef.karar);
  await o.konus(m.son.iskele, { kes: true });
  const f = oy.ileri();
  const h = heykel(o);
  const x = oy.x - f.x * 3.2, z = oy.z - f.z * 3.2;
  h.position.set(x, o.sehir.yukseklik(x, z), z);
  h.rotation.y = Math.atan2(-(oy.x - x), -(oy.z - z));
  h.visible = true;
  for (let i = 0; i < 3; i++) { o.ses.toynak(x, oy.y, z, false); await o.bekle(700); }
  o.ses.hirilti(x, oy.y + 2, z, 2.2);
  o.girdi.birak();
  await o.konus(m.son.cagri);
  let secim = await o.secim(m.son.secenekler, { sure: 10 });
  if (secim < 0) {
    await o.konus(m.son.israr);
    secim = await o.secim(m.son.secenekler, { sure: 8 });
  }
  const adVerdi = [o.secimler.adamAd, o.secimler.kapiAd, o.secimler.tahsinAd].some((v) => v === 0);
  const tur = secim === 1 ? 'kotu' : adVerdi ? 'borc' : 'iyi';
  if (tur !== 'kotu') {
    o.ses.vapur(0.9);
    o.ses.carpma(oy.x, -0.5, oy.z, 0.3);
    o.sisRengi.set(0x3a3846);
    h.visible = false;
  } else {
    oy.dondurmaBakisi = { x, z, y: h.position.y + 2.1, hiz: 6 };
    await o.bekle(700);
    o.ses.korkutma();
    o.son.parazit = 1;
    o.son.kirmizi = 0.2;
    await o.bekle(600);
  }
  await o.arayuz.kararma(1, tur === 'kotu' ? 0.2 : 3);
  h.visible = false;
  await o.sonaGel(tur);
}

export const GECELER = [null, gece1, gece2, gece3];
