// Mahallenin insanları: kodla kurulan, eklemli, konuşan ve göz kırpan figürler.
// Her biri tek bir tarifle (boy, ten, saç, giysi, yaş...) kurulur; yüz bir tuvale çizilir.
// Eklemler THREE.Group'tur: kalça, gövde, boyun, kafa, omuz-dirsek, kalça-diz.
import * as THREE from 'three';

function tohum(s) {
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const renk = (c) => new THREE.Color(c);

/** Bir rengi açar ya da koyulaştırır; tuval için rgb() döner. */
function ton(hex, k) {
  const c = renk(hex);
  c.r = Math.min(1, c.r * k); c.g = Math.min(1, c.g * k); c.b = Math.min(1, c.b * k);
  return `rgb(${(c.r * 255) | 0},${(c.g * 255) | 0},${(c.b * 255) | 0})`;
}

/**
 * Yüz dokusu. Küre UV'sinde ön yüz u=0.25'tedir; yüz oraya, geri kalanı ten rengine boyanır.
 * Ağız ve göz kapakları ayrı parçalardır (konuşurken ve göz kırparken oynarlar).
 */
function yuzDokusu(t) {
  if (typeof document === 'undefined') return null;
  const r = tohum(t.tohum || 1);
  const W = 512, H = 256;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = t.ten;
  g.fillRect(0, 0, W, H);
  // ten pürüzü
  for (let i = 0; i < 3000; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '90,50,40' : '255,230,210'},${0.03 + r() * 0.05})`;
    g.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2);
  }
  const cx = W * 0.25, cy = H * 0.52;
  const s = H / 256;
  // UV'de yatay piksel dikeyden kısadır: yüz yatayda açılarak çizilir.
  g.save();
  g.translate(cx, cy); g.scale(1.4, 1); g.translate(-cx, -cy);
  // yanaklar ve göz altları
  const yanak = (x, y, rr, rgba) => {
    const gr = g.createRadialGradient(x, y, 0, x, y, rr);
    gr.addColorStop(0, rgba); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  };
  yanak(cx - 34 * s, cy + 14 * s, 22 * s, 'rgba(170,70,60,0.18)');
  yanak(cx + 34 * s, cy + 14 * s, 22 * s, 'rgba(170,70,60,0.18)');
  const yorgun = 0.18 + (t.yas || 0) * 0.3 + (t.yorgun || 0);
  yanak(cx - 22 * s, cy - 2 * s, 14 * s, `rgba(70,40,50,${yorgun})`);
  yanak(cx + 22 * s, cy - 2 * s, 14 * s, `rgba(70,40,50,${yorgun})`);
  // burun gölgesi
  g.fillStyle = 'rgba(80,45,35,0.28)';
  g.beginPath();
  g.moveTo(cx - 3 * s, cy - 10 * s); g.lineTo(cx - 7 * s, cy + 14 * s); g.lineTo(cx + 7 * s, cy + 14 * s); g.lineTo(cx + 3 * s, cy - 10 * s);
  g.fill();
  g.fillStyle = 'rgba(40,20,18,0.55)';
  g.fillRect(cx - 6 * s, cy + 15 * s, 4 * s, 2 * s);
  g.fillRect(cx + 2 * s, cy + 15 * s, 4 * s, 2 * s);
  // gözler
  const gozAra = (t.gozAra || 21) * s;
  for (const yon of [-1, 1]) {
    const gx = cx + yon * gozAra, gy = cy - 12 * s;
    g.fillStyle = '#e8e2d6';
    g.beginPath(); g.ellipse(gx, gy, 9 * s, 4.2 * s, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = t.gozRengi || '#2b1d14';
    g.beginPath(); g.arc(gx + (t.bakis || 0) * 2 * s, gy, 3.8 * s, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#050403';
    g.beginPath(); g.arc(gx + (t.bakis || 0) * 2 * s, gy, 1.7 * s, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.7)';
    g.fillRect(gx + 1 * s, gy - 2 * s, 1.5 * s, 1.5 * s);
    // üst kapak çizgisi ve kirpik
    g.strokeStyle = 'rgba(30,18,14,0.9)';
    g.lineWidth = 1.6 * s;
    g.beginPath(); g.ellipse(gx, gy, 9.5 * s, 4.8 * s, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    // kaş
    g.strokeStyle = t.kasRengi || ton(t.sac || '#2a2018', 0.8);
    g.lineWidth = (t.kalinKas ? 3.2 : 2.2) * s;
    g.beginPath();
    g.moveTo(gx - 11 * s * yon * -1 - (yon > 0 ? 0 : 0), gy - 8 * s + (t.catik ? (yon < 0 ? 2 : 2) * s : 0));
    g.quadraticCurveTo(gx, gy - 12 * s, gx + 11 * s * yon, gy - 8 * s - (t.catik ? 1 : 0) * s);
    g.stroke();
  }
  // dudak
  g.fillStyle = t.dudak || 'rgba(140,60,55,0.75)';
  g.beginPath(); g.ellipse(cx, cy + 27 * s, 11 * s, 2.6 * s, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(40,15,12,0.8)';
  g.lineWidth = 1.2 * s;
  g.beginPath(); g.moveTo(cx - 11 * s, cy + 27 * s); g.quadraticCurveTo(cx, cy + (t.asik ? 24 : 28.5) * s, cx + 11 * s, cy + 27 * s); g.stroke();
  // yaş: kırışıklıklar
  const yas = t.yas || 0;
  if (yas > 0.3) {
    g.strokeStyle = `rgba(70,40,30,${0.2 + yas * 0.3})`;
    g.lineWidth = 0.9 * s;
    for (let i = 0; i < 3; i++) {
      g.beginPath(); g.moveTo(cx - 18 * s, cy - (26 + i * 4) * s); g.quadraticCurveTo(cx, cy - (29 + i * 4) * s, cx + 18 * s, cy - (26 + i * 4) * s); g.stroke();
    }
    for (const yon of [-1, 1]) {
      g.beginPath(); g.moveTo(cx + yon * 9 * s, cy + 14 * s); g.quadraticCurveTo(cx + yon * 17 * s, cy + 24 * s, cx + yon * 15 * s, cy + 34 * s); g.stroke();
      for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(cx + yon * 31 * s, cy - (16 - i * 4) * s); g.lineTo(cx + yon * 37 * s, cy - (18 - i * 5) * s); g.stroke(); }
    }
  }
  // sakal gölgesi
  if (t.sakal) {
    const yogun = t.sakal === 'sakal' ? 0.55 : 0.22;
    g.fillStyle = `rgba(${t.sakal === 'sakal' && yas > 0.5 ? '120,115,110' : '40,30,25'},${yogun})`;
    g.beginPath(); g.ellipse(cx, cy + 34 * s, 30 * s, 20 * s, 0, 0, Math.PI); g.fill();
    g.fillRect(cx - 30 * s, cy + 18 * s, 60 * s, 16 * s);
  }
  if (t.sakal === 'biyik' || t.sakal === 'sakal') {
    g.fillStyle = yas > 0.6 ? '#9a948c' : ton(t.sac || '#2a2018', 0.9);
    g.beginPath(); g.ellipse(cx, cy + 22 * s, 14 * s, 4 * s, 0, Math.PI, 0); g.fill();
    g.fillRect(cx - 14 * s, cy + 21 * s, 28 * s, 3 * s);
  }
  // izler: yara, ben, kir
  if (t.ben) { g.fillStyle = 'rgba(50,25,20,0.8)'; g.beginPath(); g.arc(cx + 26 * s, cy + 22 * s, 1.6 * s, 0, Math.PI * 2); g.fill(); }
  if (t.kirli) for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(40,30,25,0.12)'; g.fillRect(cx + (r() - 0.5) * 80 * s, cy + (r() - 0.3) * 60 * s, 2 * s, 2 * s); }
  g.restore();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Kumaş dokusu: örgü ya da yün pürüzü olan düz bir renk. */
const _kumaslar = new Map();
function kumas(hex, desen = 'duz') {
  const k = hex + desen;
  if (_kumaslar.has(k)) return _kumaslar.get(k);
  let map = null;
  if (typeof document !== 'undefined') {
    const r = tohum(hex.length * 31 + desen.length);
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    g.fillStyle = hex; g.fillRect(0, 0, 64, 64);
    if (desen === 'orgu') for (let y = 0; y < 64; y += 4) for (let x = 0; x < 64; x += 4) { g.fillStyle = `rgba(0,0,0,${0.08 + r() * 0.1})`; g.fillRect(x, y, 2, 3); }
    else if (desen === 'kareli') { g.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 0; i < 64; i += 16) { g.fillRect(i, 0, 3, 64); g.fillRect(0, i, 64, 3); } }
    else for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},0.05)`; g.fillRect(r() * 64, r() * 64, 2, 1); }
    map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(3, 3);
  }
  const m = new THREE.MeshStandardMaterial({ color: map ? 0xffffff : hex, map, roughness: 0.95 });
  _kumaslar.set(k, m);
  return m;
}

function eklem(ebeveyn, x = 0, y = 0, z = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  ebeveyn.add(g);
  return g;
}

/** Aşağı uzanan, ucu daralan uzuv. */
function uzuv(ebeveyn, boy, r1, r2, mat, dilim = 8) {
  const geo = new THREE.CylinderGeometry(r2, r1, boy, dilim, 1);
  geo.translate(0, -boy / 2, 0);
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  ebeveyn.add(m);
  const topuz = new THREE.Mesh(new THREE.SphereGeometry(r1, dilim, 6), mat);
  ebeveyn.add(topuz);
  return m;
}

/**
 * Bir insan figürü kurar.
 * @param {object} t tarif: { boy, ten, sac, sacTip, basortu, sapka, ust, alt, ayakkabi, palto, sakal,
 *   gozluk, yas, cocuk, kadin, kambur, tohum, desen }
 */
export function insanModeli(t = {}) {
  t = { boy: 1, ten: '#c8a487', sac: '#241a14', sacTip: 'kisa', ust: '#4a4a52', alt: '#2a2a30', ayakkabi: '#16120f', yas: 0.3, ...t };
  const kok = new THREE.Group();
  const govdeBoy = t.cocuk ? 0.72 : 1;
  const tenMat = new THREE.MeshStandardMaterial({ color: t.ten, roughness: 0.75 });
  const ustMat = kumas(t.ust, t.desen || 'orgu');
  const altMat = kumas(t.alt);
  const ayakMat = new THREE.MeshStandardMaterial({ color: t.ayakkabi, roughness: 0.6 });
  const sacMat = new THREE.MeshStandardMaterial({ color: t.yas > 0.65 && !t.boyali ? '#8f8a84' : t.sac, roughness: 0.9 });

  // Kalça yüksekliği ~0.95 m (yetişkin, boy 1.72 m).
  const kalcaY = 0.93 * govdeBoy;
  const kalca = eklem(kok, 0, kalcaY, 0);
  const govde = eklem(kalca, 0, 0, 0);
  // gövde: hafif basık, omuza doğru genişleyen
  const omuzEn = (t.kadin ? 0.145 : 0.17) * govdeBoy * (t.iri || 1);
  const govdeGeo = new THREE.CylinderGeometry(omuzEn, omuzEn * 0.85, 0.56 * govdeBoy, 10, 3);
  govdeGeo.scale(1, 1, 0.66);
  govdeGeo.translate(0, 0.28 * govdeBoy, 0);
  const govdeMesh = new THREE.Mesh(govdeGeo, ustMat);
  govdeMesh.castShadow = true;
  govde.add(govdeMesh);
  // kalça ve etek/pantolon üstü
  const kalcaGeo = new THREE.SphereGeometry(omuzEn * 0.9, 10, 6, 0, Math.PI * 2, Math.PI * 0.35, Math.PI * 0.65);
  kalcaGeo.scale(1, 0.7, 0.68);
  const kalcaMesh = new THREE.Mesh(kalcaGeo, t.etek ? kumas(t.etek) : altMat);
  kalcaMesh.position.y = 0.02;
  govde.add(kalcaMesh);
  // palto ya da uzun etek: gövdeden dizlere inen koni
  if (t.palto || t.etek) {
    const L = (t.palto ? 0.75 : 0.62) * govdeBoy;
    const geo = new THREE.CylinderGeometry(omuzEn * 0.92, omuzEn * (t.palto ? 1.12 : 1.2), L, 12, 1, true);
    geo.scale(1, 1, 0.74);
    geo.translate(0, -L / 2 + 0.05, 0);
    const p = new THREE.Mesh(geo, t.palto ? kumas(t.palto) : kumas(t.etek));
    p.material.side = THREE.DoubleSide;
    p.castShadow = true;
    govde.add(p);
  }
  if (t.palto) {
    const ust = new THREE.Mesh(govdeGeo.clone().scale(1.08, 1.02, 1.12), kumas(t.palto));
    govde.add(ust);
  }
  // atkı
  if (t.atki) {
    const atki = new THREE.Mesh(new THREE.TorusGeometry(0.075 * govdeBoy, 0.035 * govdeBoy, 6, 12), kumas(t.atki, 'orgu'));
    atki.rotation.x = Math.PI / 2;
    atki.position.y = 0.56 * govdeBoy;
    govde.add(atki);
  }

  const boyun = eklem(govde, 0, 0.56 * govdeBoy, 0);
  const boyunMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.052, 0.12, 8), tenMat);
  boyunMesh.position.y = 0.02;
  boyun.add(boyunMesh);
  const kafa = eklem(boyun, 0, 0.065 * govdeBoy, 0);
  const kafaR = t.cocuk ? 0.105 : 0.1;
  const kafaGeo = new THREE.SphereGeometry(kafaR, 24, 18);
  kafaGeo.scale(0.86, 1.08, 0.92);
  const yuzMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: yuzDokusu(t), roughness: 0.72 });
  if (!yuzMat.map) yuzMat.color.set(t.ten);
  const kafaMesh = new THREE.Mesh(kafaGeo, yuzMat);
  kafaMesh.position.y = kafaR * 0.95;
  kafaMesh.castShadow = true;
  kafa.add(kafaMesh);
  // burun
  const burun = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.04, 6), tenMat);
  burun.rotation.x = Math.PI / 2 - 0.25;
  burun.position.set(0, kafaR * 0.92, kafaR * 0.86);
  kafa.add(burun);
  // kulaklar
  for (const yon of [-1, 1]) {
    const k = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), tenMat);
    k.scale.set(0.5, 1.2, 0.9);
    k.position.set(yon * kafaR * 0.85, kafaR, 0);
    kafa.add(k);
  }
  // ağız: konuşurken açılan koyu bir yarık
  const agiz = new THREE.Mesh(new THREE.CircleGeometry(0.016, 12), new THREE.MeshBasicMaterial({ color: 0x1a0806 }));
  agiz.scale.set(1.8, 0.05, 1);
  agiz.position.set(0, kafaR * 0.47, kafaR * 0.905);
  agiz.rotation.x = -0.25;
  kafa.add(agiz);
  // göz kapakları: kırpınca inen ten rengi diskler
  const kapaklar = [];
  for (const yon of [-1, 1]) {
    const kp = new THREE.Mesh(new THREE.CircleGeometry(0.0125, 10), tenMat);
    kp.scale.set(2.0, 0.02, 1);
    kp.position.set(yon * 0.031, kafaR * 1.12, kafaR * 0.82);
    kp.rotation.set(-0.15, yon * 0.32, 0);
    kafa.add(kp);
    kapaklar.push(kp);
  }
  // saç
  const kafaUstu = (oran, mat) => {
    const g = new THREE.SphereGeometry(kafaR * 1.06, 20, 12, 0, Math.PI * 2, 0, Math.PI * oran);
    g.scale(0.88, 1.08, 0.95);
    const m = new THREE.Mesh(g, mat);
    m.position.y = kafaR * 0.98;
    m.castShadow = true;
    kafa.add(m);
    return m;
  };
  if (t.basortu) {
    const ortu = new THREE.MeshStandardMaterial({ color: t.basortu, roughness: 0.95, side: THREE.DoubleSide });
    // Yüzü açık bırakan örtü: kürenin ön dilimi kesilir.
    const bg = new THREE.SphereGeometry(kafaR * 1.12, 22, 14, Math.PI / 2 + 0.75, Math.PI * 2 - 1.5, 0, Math.PI * 0.78);
    bg.scale(0.9, 1.1, 0.98);
    const b = new THREE.Mesh(bg, ortu);
    b.position.y = kafaR * 0.98;
    b.castShadow = true;
    kafa.add(b);
    const alin = new THREE.Mesh(new THREE.SphereGeometry(kafaR * 1.1, 20, 8, 0, Math.PI * 2, 0, Math.PI * 0.2), ortu);
    alin.scale.set(0.9, 1.1, 0.98);
    alin.position.y = kafaR * 1.0;
    alin.rotation.x = -0.35;
    kafa.add(alin);
    // Omuzlara dökülen şal: arkada ve yanlarda, önü açık.
    const sal = new THREE.Mesh(new THREE.CylinderGeometry(kafaR * 0.9, kafaR * 1.7, kafaR * 1.3, 16, 1, true, 0.95, Math.PI * 2 - 1.9), ortu);
    sal.position.set(0, kafaR * 0.2, -kafaR * 0.05);
    kafa.add(sal);
  } else if (t.sacTip !== 'kel' && t.sacTip !== 'yok') {
    const s = kafaUstu(t.sacTip === 'kisa' ? 0.4 : 0.48, sacMat);
    s.rotation.x = -0.32;
    if (t.sacTip === 'uzun' || t.sacTip === 'topuz' || t.sacTip === 'ortulu') {
      // arkadan omuzlara inen saç kütlesi
      const L = t.sacTip === 'uzun' ? 0.3 : 0.14;
      const arka = new THREE.Mesh(new THREE.CylinderGeometry(kafaR * 0.85, kafaR * (t.sacTip === 'uzun' ? 1.05 : 0.7), L, 12, 1, false, Math.PI * 0.55, Math.PI * 0.9), sacMat);
      arka.position.set(0, kafaR * 0.9 - L / 2 + 0.04, -kafaR * 0.15);
      arka.rotation.y = Math.PI;
      kafa.add(arka);
      if (t.sacTip === 'topuz') {
        const tp = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), sacMat);
        tp.position.set(0, kafaR * 1.55, -kafaR * 0.75);
        kafa.add(tp);
      }
      if (t.sacTip === 'uzun') {
        // perçem: yüzün iki yanından inen tutamlar
        for (const yon of [-1, 1]) {
          const tut = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.2, 0.05), sacMat);
          tut.position.set(yon * kafaR * 0.78, kafaR * 0.55, kafaR * 0.3);
          kafa.add(tut);
        }
      }
    }
  }
  if (t.sapka === 'kasket') {
    const sm = kumas(t.sapkaRenk || '#3a3630');
    const ust = kafaUstu(0.32, sm);
    ust.scale.set(1.12, 0.9, 1.14);
    ust.position.y = kafaR * 1.15;
    const siper = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.008, 12, 1, false, -Math.PI * 0.5, Math.PI), sm);
    siper.position.set(0, kafaR * 1.55, kafaR * 0.72);
    siper.rotation.x = 0.15;
    kafa.add(siper);
  } else if (t.sapka === 'bere') {
    const b = kafaUstu(0.45, kumas(t.sapkaRenk || '#2c3440', 'orgu'));
    b.scale.set(1.1, 1.12, 1.1);
  } else if (t.sapka === 'fotr') {
    const sm = new THREE.MeshStandardMaterial({ color: t.sapkaRenk || '#151312', roughness: 0.8 });
    const tac = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.12, 14), sm);
    tac.position.y = kafaR * 2.0;
    kafa.add(tac);
    const kenar = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.01, 18), sm);
    kenar.position.y = kafaR * 1.55;
    kafa.add(kenar);
  }
  if (t.gozluk) {
    const gm = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.3, metalness: 0.6 });
    for (const yon of [-1, 1]) {
      const c = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.0025, 4, 12), gm);
      c.position.set(yon * 0.024, kafaR * 1.12, kafaR * 0.93);
      kafa.add(c);
    }
    const kopru = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.003, 0.003), gm);
    kopru.position.set(0, kafaR * 1.13, kafaR * 0.95);
    kafa.add(kopru);
  }

  // Kollar
  const kolUz = 0.3 * govdeBoy, onkolUz = 0.27 * govdeBoy;
  const omuzlar = [], dirsekler = [], eller = [];
  for (const yon of [-1, 1]) {
    const omuz = eklem(govde, yon * omuzEn * 1.02, 0.52 * govdeBoy, 0);
    const kolMat = t.palto ? kumas(t.palto) : ustMat;
    uzuv(omuz, kolUz, 0.045 * govdeBoy, 0.038 * govdeBoy, kolMat);
    const dirsek = eklem(omuz, 0, -kolUz, 0);
    uzuv(dirsek, onkolUz, 0.038 * govdeBoy, 0.03 * govdeBoy, t.kisaKol ? tenMat : kolMat);
    const el = eklem(dirsek, 0, -onkolUz, 0);
    const avuc = new THREE.Mesh(new THREE.BoxGeometry(0.05 * govdeBoy, 0.09 * govdeBoy, 0.025 * govdeBoy), tenMat);
    avuc.position.y = -0.045 * govdeBoy;
    el.add(avuc);
    omuzlar.push(omuz); dirsekler.push(dirsek); eller.push(el);
  }
  // Bacaklar
  const uylukUz = 0.45 * govdeBoy, baldirUz = 0.43 * govdeBoy;
  const kalcalar = [], dizler = [], ayaklar = [];
  for (const yon of [-1, 1]) {
    const k = eklem(kalca, yon * omuzEn * 0.48, 0, 0);
    uzuv(k, uylukUz, 0.07 * govdeBoy, 0.052 * govdeBoy, altMat);
    const diz = eklem(k, 0, -uylukUz, 0);
    uzuv(diz, baldirUz, 0.05 * govdeBoy, 0.038 * govdeBoy, t.coraplari ? kumas(t.coraplari) : altMat);
    const ayak = eklem(diz, 0, -baldirUz, 0);
    const pabuc = new THREE.Mesh(new THREE.BoxGeometry(0.09 * govdeBoy, 0.06 * govdeBoy, 0.24 * govdeBoy), ayakMat);
    pabuc.position.set(0, -0.025 * govdeBoy, 0.05 * govdeBoy);
    pabuc.castShadow = true;
    ayak.add(pabuc);
    kalcalar.push(k); dizler.push(diz); ayaklar.push(ayak);
  }

  const olcek = (t.boy || 1) * (t.cocuk ? 1 : 1);
  kok.scale.setScalar(olcek);
  kok.userData = {
    tarif: t, kalca, govde, boyun, kafa, agiz, kapaklar, omuzlar, dirsekler, eller, kalcalar, dizler, ayaklar,
    kalcaY, faz: 0, kirpma: 2 + Math.random() * 3, konusma: 0, bakYaw: 0, bakPitch: 0,
    gozY: (kalcaY + 0.56 * govdeBoy + 0.065 * govdeBoy + kafaR * 1.1) * olcek,
  };
  if (t.kambur) govde.rotation.x = 0.22;
  return kok;
}

/**
 * Figürü bir kare ilerletir.
 * @param {THREE.Object3D} m
 * @param {number} dt
 * @param {{hiz?:number, konusuyor?:boolean, bak?:THREE.Vector3|null, el?:string, oturuyor?:boolean, sabit?:boolean}} d
 */
export function insanCanlandir(m, dt, d = {}) {
  const u = m.userData;
  const t = u.tarif;
  const hiz = d.hiz || 0;
  u.faz += dt * (hiz > 0.05 ? 2.2 + hiz * 1.6 : 0);
  const salinim = hiz > 0.05 ? Math.min(1, hiz / 1.4) : 0;
  u.salinim = (u.salinim || 0) + (salinim - (u.salinim || 0)) * Math.min(1, dt * 6);
  const s = u.salinim;
  const a = Math.sin(u.faz * Math.PI);
  // bacaklar
  u.kalcalar[0].rotation.x = a * 0.55 * s;
  u.kalcalar[1].rotation.x = -a * 0.55 * s;
  u.dizler[0].rotation.x = Math.max(0, -Math.cos(u.faz * Math.PI)) * 0.8 * s;
  u.dizler[1].rotation.x = Math.max(0, Math.cos(u.faz * Math.PI)) * 0.8 * s;
  // kollar: yürürken sallanır, dururken iki yana düşer
  const nefes = Math.sin(performance.now() * 0.0012 + (t.tohum || 0)) * 0.012;
  for (let i = 0; i < 2; i++) {
    const yon = i === 0 ? -1 : 1;
    const om = u.omuzlar[i], di = u.dirsekler[i];
    om.rotation.x = (i === 0 ? -a : a) * 0.45 * s;
    om.rotation.z = yon * (0.08 + nefes);
    di.rotation.x = -0.15 - s * 0.2;
  }
  // el kalıpları: tezgaha dayanmak, bir şey uzatmak, telefon tutmak
  if (d.el === 'uzat') { u.omuzlar[1].rotation.x = -1.1; u.dirsekler[1].rotation.x = -0.3; }
  else if (d.el === 'telefon') { u.omuzlar[1].rotation.x = -0.4; u.omuzlar[1].rotation.z = 0.3; u.dirsekler[1].rotation.x = -2.2; }
  else if (d.el === 'cep') { for (let i = 0; i < 2; i++) { u.omuzlar[i].rotation.x = 0.1; u.dirsekler[i].rotation.x = -0.5; } }
  else if (d.el === 'dua') { for (let i = 0; i < 2; i++) { u.omuzlar[i].rotation.x = -0.7; u.omuzlar[i].rotation.z = (i ? -1 : 1) * 0.25; u.dirsekler[i].rotation.x = -1.4; } }
  // gövde ve nefes
  u.kalca.position.y = u.kalcaY + Math.abs(Math.cos(u.faz * Math.PI)) * 0.025 * s;
  u.govde.position.y = nefes * 0.3;
  if (d.oturuyor) {
    u.kalca.position.y = u.kalcaY * 0.5;
    for (let i = 0; i < 2; i++) { u.kalcalar[i].rotation.x = -1.5; u.dizler[i].rotation.x = 1.5; }
  }
  // baş: bakılan noktaya döner (sınırlı); konuşurken hafif sallanır
  let hedefYaw = 0, hedefPitch = 0;
  if (d.bak) {
    const kp = u.kafa.getWorldPosition(_v);
    const dx = d.bak.x - kp.x, dz = d.bak.z - kp.z, dy = d.bak.y - kp.y;
    const dunyaYaw = Math.atan2(dx, dz);
    let fark = dunyaYaw - (m.rotation.y + (m.parent?.rotation?.y || 0));
    fark = Math.atan2(Math.sin(fark), Math.cos(fark));
    hedefYaw = Math.max(-1.1, Math.min(1.1, fark));
    hedefPitch = Math.max(-0.5, Math.min(0.5, -Math.atan2(dy, Math.hypot(dx, dz))));
  }
  const k = Math.min(1, dt * (d.sabit ? 30 : 5));
  u.bakYaw += (hedefYaw - u.bakYaw) * k;
  u.bakPitch += (hedefPitch - u.bakPitch) * k;
  u.kafa.rotation.y = u.bakYaw * 0.7;
  u.boyun.rotation.y = u.bakYaw * 0.3;
  u.kafa.rotation.x = u.bakPitch + (d.konusuyor ? Math.sin(performance.now() * 0.009) * 0.03 : 0) + (d.egik || 0);
  u.kafa.rotation.z = d.kafaEgim || 0;
  // ağız
  if (d.konusuyor) {
    u.konusma += dt * 13;
    const acik = Math.max(0, Math.sin(u.konusma) * 0.6 + Math.sin(u.konusma * 2.7) * 0.4);
    u.agiz.scale.y = 0.05 + acik * 0.9;
  } else u.agiz.scale.y += (0.05 - u.agiz.scale.y) * Math.min(1, dt * 12);
  // göz kırpma (bazıları hiç kırpmaz)
  if (!d.kirpmaz) {
    u.kirpma -= dt;
    const kapali = u.kirpma < 0.12 && u.kirpma > 0;
    for (const kp of u.kapaklar) kp.scale.y = kapali ? 0.9 : 0.02;
    if (u.kirpma <= 0) u.kirpma = 2 + Math.random() * 4;
  } else for (const kp of u.kapaklar) kp.scale.y = 0.02;
}

const _v = new THREE.Vector3();

/** Mahallenin kadrosu: her karakterin değişmez tarifi. */
export const KADRO = {
  tahsin: { tohum: 11, boy: 1.0, ten: '#b9906f', sac: '#2a2420', sacTip: 'kisa', yas: 0.78, sakal: 'biyik', sapka: 'kasket', sapkaRenk: '#3b352d', ust: '#5b4a3a', alt: '#3a332c', palto: '#3e3428', kambur: true, catik: true, kalinKas: true, gozluk: true },
  nazife: { tohum: 23, boy: 0.92, ten: '#c9ad97', yas: 0.9, kadin: true, basortu: '#1b1918', ust: '#2a2420', etek: '#1e1b19', palto: '#24201d', kambur: true, yorgun: 0.15, ben: true },
  elif: { tohum: 37, cocuk: true, boy: 0.8, ten: '#d6b49a', sac: '#3a2618', sacTip: 'uzun', kadin: true, yas: 0, ust: '#b23a3a', alt: '#2b3550', atki: '#e0c070', gozRengi: '#3a2a1a' },
  kemal: { tohum: 41, boy: 1.03, ten: '#b07a5a', sac: '#2a1d16', sacTip: 'kisa', yas: 0.6, sakal: 'sakal', sapka: 'bere', sapkaRenk: '#283240', ust: '#33404a', alt: '#2b2a26', palto: '#2a3036', kirli: true, yorgun: 0.25 },
  sevim: { tohum: 53, boy: 0.95, ten: '#c49c80', yas: 0.55, kadin: true, basortu: '#6a4a52', ust: '#4a3c44', etek: '#2a2628', yorgun: 0.3 },
  yorgo: { tohum: 61, boy: 0.97, ten: '#cbb39f', sac: '#d8d4ce', boyali: true, sacTip: 'kisa', yas: 0.92, sakal: 'sakal', ust: '#2a2a2a', alt: '#1e1e20', palto: '#1a1a1c', kambur: true, gozluk: true, yorgun: 0.2 },
  sevgi: { tohum: 71, boy: 0.97, ten: '#d1ad92', sac: '#2a1a12', sacTip: 'topuz', kadin: true, yas: 0.35, ust: '#6b6f78', alt: '#2c2c34', atki: '#8a2a2a', yorgun: 0.2 },
  yabanci: { tohum: 91, boy: 1.0, ten: '#a89080', sac: '#1a1410', sacTip: 'kisa', ust: '#1c1c20', alt: '#1a1a1c', palto: '#18181a', sapka: 'kasket', sapkaRenk: '#1a1a1a', yas: 0.5 },
  adam: { tohum: 83, boy: 1.24, ten: '#9c958c', sac: '#0c0b0a', sacTip: 'kisa', yas: 0.5, sapka: 'fotr', ust: '#0e0e10', alt: '#0e0e10', palto: '#0d0d0f', ayakkabi: '#050505', gozAra: 25, yorgun: 0.5 },
};
