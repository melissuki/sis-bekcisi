// Karakoncolos'un bedeni: kodla kurulmuş, iskelet gibi eklemli bir figür.
// Keçi bacaklı, kolları dizlerini geçen, uzun parmaklı, yüzü gerilmiş bir kafatası gibi.
// Her eklem bir THREE.Group'tur; duruşlar (dik, izle, sürün, koş, yakala) bu açılarla kurulur.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Tohumlu rastgele: model her açılışta aynı görünsün.
function tohum(s) {
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let _dokular = null;
function dokular() {
  if (_dokular || typeof document === 'undefined') return _dokular;
  const r = tohum(77);
  const tuval = (w, h, ciz) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    ciz(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  };
  // Deri: kurumuş, morumsu gri, damarlı.
  const deri = tuval(256, 256, (g, w, h) => {
    g.fillStyle = '#3a332e';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) {
      const v = 30 + r() * 40;
      g.fillStyle = `rgba(${v + 10},${v},${v - 4},${0.08 + r() * 0.12})`;
      g.fillRect(r() * w, r() * h, 1 + r() * 4, 1 + r() * 4);
    }
    g.strokeStyle = 'rgba(20,12,16,0.55)';
    for (let i = 0; i < 40; i++) {
      g.lineWidth = 0.6 + r() * 1.2;
      g.beginPath();
      let x = r() * w, y = r() * h;
      g.moveTo(x, y);
      for (let k = 0; k < 8; k++) { x += (r() - 0.5) * 24; y += r() * 18; g.lineTo(x, y); }
      g.stroke();
    }
  });
  // Yüz: solgun, çatlak, göz çevresi çökük ve koyu.
  const yuz = tuval(256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h * 0.45, 10, w / 2, h * 0.5, w * 0.6);
    gr.addColorStop(0, '#cfc6b4');
    gr.addColorStop(1, '#8d8473');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1800; i++) {
      const v = 150 + r() * 70;
      g.fillStyle = `rgba(${v},${v - 8},${v - 20},0.18)`;
      g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3);
    }
    g.strokeStyle = 'rgba(40,26,22,0.75)';
    for (let i = 0; i < 26; i++) {
      g.lineWidth = 0.5 + r();
      g.beginPath();
      let x = r() * w, y = r() * h;
      g.moveTo(x, y);
      for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 30; y += (r() - 0.5) * 30; g.lineTo(x, y); }
      g.stroke();
    }
  });
  _dokular = { deri, yuz };
  return _dokular;
}

/** Ucu sivrilen, hafif kıvrık tek bir kıl ya da saç teli. */
function tel(uzunluk, kalinlik, egri, r) {
  const geo = new THREE.CylinderGeometry(kalinlik * 0.15, kalinlik, uzunluk, 4, 4, true);
  geo.translate(0, -uzunluk / 2, 0);
  const p = geo.attributes.position;
  const ex = (r() - 0.5) * egri, ez = (r() - 0.5) * egri;
  for (let i = 0; i < p.count; i++) {
    const t = -p.getY(i) / uzunluk;
    p.setX(i, p.getX(i) + ex * t * t);
    p.setZ(i, p.getZ(i) + ez * t * t);
  }
  return geo;
}

/** Bir noktaya, verilen yönde sarkan tel. */
function yerlestir(geo, x, y, z, rx, rz) {
  geo.rotateX(rx);
  geo.rotateZ(rz);
  geo.translate(x, y, z);
  return geo;
}

function eklem(ebeveyn, x = 0, y = 0, z = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  ebeveyn.add(g);
  return g;
}

/** Aşağı (-Y) uzanan, ucu inceltilmiş bir uzuv parçası. */
function uzuv(ebeveyn, boy, r1, r2, malzeme) {
  const geo = new THREE.CylinderGeometry(r2, r1, boy, 9, 3);
  geo.translate(0, -boy / 2, 0);
  // Kemikli görünsün diye ortası biraz incelir.
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = -p.getY(i) / boy;
    const s = 1 - Math.sin(t * Math.PI) * 0.22;
    p.setX(i, p.getX(i) * s);
    p.setZ(i, p.getZ(i) * s);
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, malzeme);
  ebeveyn.add(m);
  // Eklem topuzu
  const topuz = new THREE.Mesh(new THREE.SphereGeometry(r1 * 1.15, 8, 6), malzeme);
  ebeveyn.add(topuz);
  return m;
}

export function karakoncolosModeli() {
  const r = tohum(1974);
  const d = dokular();
  const deri = new THREE.MeshStandardMaterial({ color: 0x8a7f78, map: d?.deri ?? null, roughness: 0.92 });
  const yuzM = new THREE.MeshStandardMaterial({ color: 0xffffff, map: d?.yuz ?? null, roughness: 0.75, emissive: 0xffffff, emissiveMap: d?.yuz ?? null, emissiveIntensity: 0.16 });
  const kil = new THREE.MeshStandardMaterial({ color: 0x0b0908, roughness: 1, side: THREE.DoubleSide });
  const kara = new THREE.MeshBasicMaterial({ color: 0x000000 });
  const dis = new THREE.MeshStandardMaterial({ color: 0xc9bb93, roughness: 0.5 });
  const boynuzM = new THREE.MeshStandardMaterial({ color: 0x2a231b, roughness: 0.7 });
  const pirilti = new THREE.MeshBasicMaterial({ color: 0xfff2d0 });
  const pence = new THREE.MeshStandardMaterial({ color: 0x15100c, roughness: 0.4 });

  const g = new THREE.Group();
  const kalca = eklem(g, 0, 1.05, 0);

  // ---------------------------------------------------------------- gövde
  const govde = eklem(kalca);
  const profil = [
    [0.0, -0.06], [0.13, -0.02], [0.15, 0.1], [0.11, 0.26], [0.13, 0.36], [0.19, 0.48], [0.21, 0.6], [0.2, 0.7], [0.16, 0.8], [0.09, 0.86], [0.05, 0.9],
  ].map(([a, b]) => new THREE.Vector2(a, b));
  const govdeGeo = new THREE.LatheGeometry(profil, 16);
  // Kaburgalar: yan yüzeyde dalgalanan çıkıntılar
  {
    const p = govdeGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      if (y > 0.34 && y < 0.78) {
        const k = 1 + Math.max(0, Math.sin((y - 0.34) * 46)) * 0.07;
        p.setX(i, p.getX(i) * k);
        p.setZ(i, p.getZ(i) * k);
      }
    }
    govdeGeo.computeVertexNormals();
  }
  const govdeMesh = new THREE.Mesh(govdeGeo, deri);
  govdeMesh.scale.set(1, 1, 0.72);
  govde.add(govdeMesh);
  // Omurga: sırttan dışarı çıkan düğümler
  for (let i = 0; i < 11; i++) {
    const y = 0.05 + i * 0.075;
    const k = new THREE.Mesh(new THREE.SphereGeometry(0.028 - i * 0.0008, 6, 5), deri);
    k.position.set(0, y, 0.1 + Math.sin(i * 0.4) * 0.02 + (i > 6 ? 0.03 : 0));
    k.scale.set(1, 0.7, 1.3);
    govde.add(k);
  }
  // Sırttaki keçe gibi kara kıllar
  {
    const parcalar = [];
    for (let i = 0; i < 150; i++) {
      const a = (r() - 0.5) * 2.6; // arkaya doğru
      const y = 0.32 + r() * 0.62;
      const rad = 0.17;
      parcalar.push(yerlestir(tel(0.12 + r() * 0.35, 0.012 + r() * 0.01, 0.12, r), Math.sin(a) * rad, y, Math.cos(a) * rad * 0.72, 0.35 + r() * 0.4, (r() - 0.5) * 0.6));
    }
    govde.add(new THREE.Mesh(mergeGeometries(parcalar), kil));
  }

  // ---------------------------------------------------------------- boyun ve kafa
  const boyun = eklem(govde, 0, 0.86, -0.02);
  const boyunMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.055, 0.3, 8), deri);
  boyunMesh.position.y = 0.15;
  boyun.add(boyunMesh);
  const kafa = eklem(boyun, 0, 0.3, 0);
  {
    // Kafatası: at yüzü gibi uzun; şakakları ve yanakları çökük, elmacık kemikleri çıkık.
    const kGeo = new THREE.SphereGeometry(0.14, 28, 22);
    const p = kGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      y *= 1.6;
      if (y < 0) { x *= 0.72 + (y + 0.22) * 0.9; z *= 0.92; }
      const on = z < -0.05;
      if (on && y < 0.02 && y > -0.12) x *= 0.84 - Math.max(0, 0.06 - Math.abs(y + 0.05)) * 2; // çökük yanaklar
      if (on && Math.abs(y - 0.035) < 0.03) { x *= 1.06; z -= 0.006; } // elmacık
      x += (r() - 0.5) * 0.005; z += (r() - 0.5) * 0.005;
      p.setXYZ(i, x, y, z);
    }
    kGeo.computeVertexNormals();
    const kafatasi = new THREE.Mesh(kGeo, yuzM);
    kafatasi.position.y = 0.1;
    kafa.add(kafatasi);
  }
  // Göz çukurları: içe göçmüş, biri ötekinden büyük; derinde iki küçük ışık.
  const gozler = [];
  for (const s of [-1, 1]) {
    const buyuk = s > 0 ? 1.18 : 0.92;
    const cukur = new THREE.Mesh(new THREE.SphereGeometry(0.03 * buyuk, 14, 12), kara);
    cukur.scale.set(0.95, 1.5, 0.5);
    cukur.position.set(s * 0.047, 0.155 + (s > 0 ? -0.006 : 0.004), -0.122);
    cukur.rotation.z = s * 0.35;
    kafa.add(cukur);
    // Gözlerden yanaklara katran gibi akan iki kara iz
    const iz = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), kara);
    iz.scale.set(0.55, 4.2, 0.4);
    iz.position.set(s * 0.05 + s * 0.004, 0.085, -0.13);
    iz.rotation.z = -s * 0.08;
    kafa.add(iz);
    const goz = new THREE.Mesh(new THREE.SphereGeometry(0.009, 6, 5), pirilti);
    goz.position.set(s * 0.046 + (s > 0 ? 0.008 : -0.003), 0.15 + (s > 0 ? -0.01 : 0.004), -0.135);
    kafa.add(goz);
    gozler.push(goz);
  }
  // Burun yerine iki yarık
  for (const s of [-1, 1]) {
    const yarik = new THREE.Mesh(new THREE.SphereGeometry(0.01, 6, 5), kara);
    yarik.scale.set(0.6, 2.0, 0.6);
    yarik.position.set(s * 0.011, 0.085, -0.142);
    yarik.rotation.z = s * 0.3;
    kafa.add(yarik);
  }
  // Kulaklara kadar yırtılmış sırıtış: üst dişler sabit, alt çene menteşeden açılır.
  const agizIci = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), kara);
  agizIci.scale.set(1.42, 0.62, 0.66);
  agizIci.rotation.x = Math.PI;
  agizIci.position.set(0, 0.025, -0.075);
  kafa.add(agizIci);
  // Dudaksız dişeti: koyu kırmızı bir şerit
  const dieti = new THREE.Mesh(new THREE.TorusGeometry(0.104, 0.011, 6, 28, Math.PI * 1.3), new THREE.MeshStandardMaterial({ color: 0x3b1416, roughness: 0.5 }));
  dieti.rotation.set(Math.PI / 2 - 0.12, 0, Math.PI * 1.5 - Math.PI * 0.65);
  dieti.scale.set(1, 0.92, 1);
  dieti.position.set(0, 0.032, -0.028);
  kafa.add(dieti);
  const ustDisler = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 23 - 0.5) * 2.7;
    const ortada = 1 - Math.abs(a) / 1.4;
    const geo = new THREE.ConeGeometry(0.0075 + ortada * 0.002, 0.04 + r() * 0.035 + ortada * 0.012, 4);
    geo.rotateX(Math.PI);
    const dm = new THREE.Mesh(geo, dis);
    dm.position.set(Math.sin(a) * 0.106, 0.016 + a * a * 0.018, -Math.cos(a) * 0.106 * 0.9 - 0.024);
    dm.rotation.z = (r() - 0.5) * 0.5;
    dm.rotation.x = (r() - 0.5) * 0.3;
    kafa.add(dm);
    ustDisler.push(dm);
  }
  const cene = eklem(kafa, 0, 0.03, 0.02);
  {
    const ceneGeo = new THREE.SphereGeometry(0.1, 18, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.32);
    const ceneMesh = new THREE.Mesh(ceneGeo, yuzM);
    ceneMesh.scale.set(0.95, 1.4, 1.12);
    ceneMesh.position.set(0, 0.0, -0.05);
    cene.add(ceneMesh);
    for (let i = 0; i < 20; i++) {
      const a = (i / 19 - 0.5) * 2.4;
      const dm = new THREE.Mesh(new THREE.ConeGeometry(0.007, 0.035 + r() * 0.03, 4), dis);
      dm.position.set(Math.sin(a) * 0.094, -0.004 + a * a * 0.014, -Math.cos(a) * 0.094 - 0.042);
      dm.rotation.z = (r() - 0.5) * 0.6;
      cene.add(dm);
    }
    // Çeneden sarkan koyu, ıslak bir dil
    const dil = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), new THREE.MeshStandardMaterial({ color: 0x2c0b0c, roughness: 0.25 }));
    dil.scale.set(1.1, 0.45, 2.6);
    dil.position.set(0.012, -0.016, -0.11);
    cene.add(dil);
  }
  // Kıvrık keçi boynuzları
  for (const s of [-1, 1]) {
    const egri = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.05, 0.25, -0.05),
      new THREE.Vector3(s * 0.1, 0.33, 0.0),
      new THREE.Vector3(s * 0.14, 0.34, 0.09),
      new THREE.Vector3(s * 0.15, 0.27, 0.16),
      new THREE.Vector3(s * 0.12, 0.2, 0.15),
    ]);
    const geo = new THREE.TubeGeometry(egri, 20, 0.02, 7, false);
    // incelt
    const p = geo.attributes.position;
    const say = 21, cevre = 8;
    for (let i = 0; i < say; i++) {
      const t = i / (say - 1);
      const merkez = egri.getPoint(t);
      for (let k = 0; k < cevre; k++) {
        const j = i * cevre + k;
        const v = new THREE.Vector3(p.getX(j), p.getY(j), p.getZ(j)).sub(merkez).multiplyScalar(1 - t * 0.85).add(merkez);
        p.setXYZ(j, v.x, v.y, v.z);
      }
    }
    geo.computeVertexNormals();
    kafa.add(new THREE.Mesh(geo, boynuzM));
  }
  // Tepeden sırta ve yüzün iki yanına dökülen uzun, ıslak siyah saç
  {
    const parcalar = [];
    for (let i = 0; i < 130; i++) {
      const onde = i < 9; // ilk teller yüzün önüne, bir gözün üstüne düşer
      const a = onde ? Math.PI + 0.25 + r() * 0.45 : (r() - 0.5) * Math.PI * 1.45;
      const yuk = 0.16 + r() * 0.12;
      const rad = 0.12 + (0.28 - yuk) * 0.2;
      const x = Math.sin(a) * rad, z = Math.cos(a) * rad;
      const L = onde ? 0.3 + r() * 0.35 : 0.35 + r() * 0.75;
      parcalar.push(yerlestir(tel(L, onde ? 0.004 + r() * 0.003 : 0.006 + r() * 0.006, 0.2, r), x, onde ? yuk + 0.04 : yuk, onde ? z - 0.03 : z, onde ? 0.08 : Math.cos(a) * 0.25, -Math.sin(a) * (onde ? 0.05 : 0.25)));
    }
    kafa.add(new THREE.Mesh(mergeGeometries(parcalar), kil));
  }

  // ---------------------------------------------------------------- kollar: dizleri geçen, uzun parmaklı
  const kol = (s) => {
    const omuz = eklem(govde, s * 0.2, 0.78, 0);
    const omuzTopu = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), deri);
    omuz.add(omuzTopu);
    uzuv(omuz, 0.8, 0.045, 0.034, deri);
    // üst koldaki kıllar
    const parcalar = [];
    for (let i = 0; i < 26; i++) parcalar.push(yerlestir(tel(0.08 + r() * 0.18, 0.009, 0.08, r), (r() - 0.5) * 0.06, -r() * 0.45, 0.03 + r() * 0.02, 0.5, (r() - 0.5)));
    omuz.add(new THREE.Mesh(mergeGeometries(parcalar), kil));
    const dirsek = eklem(omuz, 0, -0.8, 0);
    uzuv(dirsek, 0.9, 0.034, 0.024, deri);
    const bilek = eklem(dirsek, 0, -0.9, 0);
    const avuc = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.1, 0.025), deri);
    avuc.position.y = -0.05;
    bilek.add(avuc);
    const parmaklar = [];
    for (let f = 0; f < 5; f++) {
      const basParmak = f === 4;
      const kok = eklem(bilek, basParmak ? -s * 0.0 : (f - 1.5) * 0.019, basParmak ? -0.03 : -0.1, basParmak ? -0.03 : 0);
      if (basParmak) kok.rotation.z = s * 0.7;
      let ust = kok;
      const boylar = basParmak ? [0.06, 0.05] : [0.1, 0.09, 0.08];
      const zincir = [];
      boylar.forEach((b, k) => {
        if (k > 0) ust = eklem(ust, 0, -boylar[k - 1], 0);
        uzuv(ust, b, 0.009 - k * 0.0015, 0.0075 - k * 0.0015, deri);
        zincir.push(ust);
      });
      const tirnak = new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.05, 5), pence);
      tirnak.geometry.rotateX(Math.PI);
      tirnak.position.y = -boylar[boylar.length - 1] - 0.022;
      zincir[zincir.length - 1].add(tirnak);
      parmaklar.push(zincir);
    }
    return { omuz, dirsek, bilek, parmaklar };
  };
  const solKol = kol(-1), sagKol = kol(1);

  // ---------------------------------------------------------------- keçi bacakları
  const bacak = (s) => {
    const uyluk = eklem(kalca, s * 0.11, 0, 0);
    uzuv(uyluk, 0.62, 0.065, 0.045, deri);
    const kilParca = [];
    for (let i = 0; i < 40; i++) kilParca.push(yerlestir(tel(0.1 + r() * 0.2, 0.012, 0.1, r), (r() - 0.5) * 0.12, -r() * 0.55, (r() - 0.5) * 0.12, 0.2, (r() - 0.5) * 0.4));
    uyluk.add(new THREE.Mesh(mergeGeometries(kilParca), kil));
    const diz = eklem(uyluk, 0, -0.62, 0);
    uzuv(diz, 0.56, 0.045, 0.032, deri);
    const ayakBilegi = eklem(diz, 0, -0.56, 0);
    uzuv(ayakBilegi, 0.4, 0.032, 0.026, deri);
    const toynak = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.07, 8), pence);
    toynak.position.y = -0.42;
    ayakBilegi.add(toynak);
    return { uyluk, diz, ayakBilegi, toynak };
  };
  const solBacak = bacak(-1), sagBacak = bacak(1);

  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; o.frustumCulled = false; } });
  // Gözler gölgeye karışmasın.
  for (const goz of gozler) goz.castShadow = false;
  g.userData = { kalca, govde, boyun, kafa, cene, gozler, solKol, sagKol, solBacak, sagBacak, ustDisler };
  // Yüzüne, nereden geldiği belirsiz soğuk bir ışık düşer: karanlıkta yalnızca yüzü seçilir.
  const yuzIsigi = new THREE.PointLight(0x9fb4d0, 2.2, 3.2, 2);
  yuzIsigi.position.set(0, 0.25, -0.55);
  kafa.add(yuzIsigi);
  g.userData.yuzIsigi = yuzIsigi;
  g.scale.setScalar(1.12);
  duruşUygula(g, DURUS.dik, 1);
  return g;
}

// ---------------------------------------------------------------- duruşlar
// Her duruş: eklem adı -> [rx, ry, rz]; kalca.y ayrıca verilir.
export const DURUS = {
  // Kamburu çıkmış, kollar yere sarkmış, başı öne düşük.
  dik: {
    kalcaY: 1.02, govde: [-0.32, 0, 0], boyun: [-0.35, 0, 0], kafa: [0.55, 0, 0.12], cene: [-0.28, 0, 0],
    solOmuz: [0.32, 0, -0.12], solDirsek: [-0.15, 0, 0.05], sagOmuz: [0.28, 0, 0.14], sagDirsek: [-0.2, 0, -0.05],
    solUyluk: [0.45, 0, -0.04], solDiz: [-1.05, 0, 0], solAyak: [0.75, 0, 0],
    sagUyluk: [0.4, 0, 0.04], sagDiz: [-1.0, 0, 0], sagAyak: [0.72, 0, 0],
  },
  // Köşeden yana eğilerek bakar: gövde yana yatık, baş ters yöne çok bükük.
  izle: {
    kalcaY: 1.0, govde: [-0.25, 0, 0.42], boyun: [-0.1, 0, 0.3], kafa: [0.2, 0, 0.75], cene: [-0.22, 0, 0],
    solOmuz: [0.15, 0, -0.05], solDirsek: [-0.6, 0, 0], sagOmuz: [1.1, 0.2, 0.55], sagDirsek: [-1.5, 0, 0],
    solUyluk: [0.5, 0, -0.1], solDiz: [-1.1, 0, 0], solAyak: [0.78, 0, 0],
    sagUyluk: [0.35, 0, 0.1], sagDiz: [-0.95, 0, 0], sagAyak: [0.7, 0, 0],
  },
  // Çatı kenarında çömelmiş: dizler yüksekte, elleri önde kenarı tutuyor.
  comel: {
    kalcaY: 0.55, govde: [-0.75, 0, 0], boyun: [-0.2, 0, 0], kafa: [0.9, 0, 0.35], cene: [-0.18, 0, 0],
    solOmuz: [1.25, 0, -0.12], solDirsek: [-1.15, 0, 0], sagOmuz: [1.3, 0, 0.12], sagDirsek: [-1.2, 0, 0],
    solUyluk: [1.7, 0, -0.25], solDiz: [-2.4, 0, 0], solAyak: [1.2, 0, 0],
    sagUyluk: [1.65, 0, 0.25], sagDiz: [-2.35, 0, 0], sagAyak: [1.15, 0, 0],
  },
  // Dört ayak üstünde koşu: gövde yere paralel, kollar ön bacak olur.
  kos: {
    kalcaY: 0.92, govde: [-1.32, 0, 0], boyun: [0.25, 0, 0], kafa: [1.05, 0, 0], cene: [-0.55, 0, 0],
    solOmuz: [1.55, 0, -0.18], solDirsek: [-0.85, 0, 0], sagOmuz: [1.55, 0, 0.18], sagDirsek: [-0.85, 0, 0],
    solUyluk: [0.75, 0, -0.08], solDiz: [-1.35, 0, 0], solAyak: [0.85, 0, 0],
    sagUyluk: [0.75, 0, 0.08], sagDiz: [-1.35, 0, 0], sagAyak: [0.85, 0, 0],
  },
  // Avının önünde dikilir: boyu uzar, kollar açılır, çene sonuna kadar.
  yakala: {
    kalcaY: 1.12, govde: [-0.15, 0, 0], boyun: [-0.5, 0, 0], kafa: [0.35, 0, -0.25], cene: [-1.05, 0, 0],
    solOmuz: [0.9, 0, -0.75], solDirsek: [-0.9, 0, 0], sagOmuz: [0.95, 0, 0.8], sagDirsek: [-0.85, 0, 0],
    solUyluk: [0.35, 0, -0.06], solDiz: [-0.85, 0, 0], solAyak: [0.6, 0, 0],
    sagUyluk: [0.35, 0, 0.06], sagDiz: [-0.85, 0, 0], sagAyak: [0.6, 0, 0],
  },
};

function eklemler(u) {
  return {
    govde: u.govde, boyun: u.boyun, kafa: u.kafa, cene: u.cene,
    solOmuz: u.solKol.omuz, solDirsek: u.solKol.dirsek, sagOmuz: u.sagKol.omuz, sagDirsek: u.sagKol.dirsek,
    solUyluk: u.solBacak.uyluk, solDiz: u.solBacak.diz, solAyak: u.solBacak.ayakBilegi,
    sagUyluk: u.sagBacak.uyluk, sagDiz: u.sagBacak.diz, sagAyak: u.sagBacak.ayakBilegi,
  };
}

const _v = new THREE.Vector3();
/** Kalçayı, toynaklardan alçakta olanı tam zemine değecek kadar indirir ya da kaldırır. */
export function zemineOturt(model) {
  const u = model.userData;
  model.updateMatrixWorld(true);
  let enAlt = Infinity;
  for (const b of [u.solBacak, u.sagBacak]) {
    b.toynak.getWorldPosition(_v);
    model.worldToLocal(_v);
    enAlt = Math.min(enAlt, _v.y - 0.035);
  }
  u.kalca.position.y -= enAlt / Math.max(1e-6, model.scale.y);
}

/**
 * Modeli bir duruşa doğru (oran 1: anında) götürür. Duruşun kendisi userData.taban'da tutulur;
 * eklem açıları her çağrıda bu tabandan yeniden yazılır, böylece üstüne eklenen salınımlar birikmez.
 */
export function duruşUygula(model, durus, oran) {
  const u = model.userData;
  const e = u._eklemler || (u._eklemler = eklemler(u));
  if (!u.taban) {
    u.taban = { kalcaY: u.kalca.position.y };
    for (const ad in e) u.taban[ad] = [e[ad].rotation.x, e[ad].rotation.y, e[ad].rotation.z];
  }
  const t = u.taban;
  for (const ad in e) {
    const hedef = durus[ad];
    const b = t[ad];
    if (hedef) for (let i = 0; i < 3; i++) b[i] += (hedef[i] - b[i]) * oran;
    e[ad].rotation.set(b[0], b[1], b[2]);
  }
  t.kalcaY += (durus.kalcaY - t.kalcaY) * oran;
  u.kalca.position.y = t.kalcaY;
  if (!durus.havada) zemineOturt(model);
}
