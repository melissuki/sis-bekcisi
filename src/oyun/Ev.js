// Babaannenin Kiremit Caddesi'ndeki evi: dar bir koridor ve eşyaları örtülmemiş bir salon.
// Dış dünyadan ayrı bir sahnedir; kapıdan girince oyuncu buraya taşınır.
import * as THREE from 'three';
import { karakoncolosModeli, DURUS, duruşUygula } from '../varlik/model.js';
import { EngelDunyasi } from '../harita/mekansal.js';
import { rastgele } from '../harita/geo.js';

export function tuvalDoku(w, h, ciz, tekrar = [1, 1]) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  ciz(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...tekrar);
  t.anisotropy = 4;
  return t;
}

export function lekeler(ctx, w, h, r, adet, renk = '40,30,20') {
  for (let i = 0; i < adet; i++) {
    const x = r() * w, y = r() * h, rr = 10 + r() * 60;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rr);
    g.addColorStop(0, `rgba(${renk},${0.06 + r() * 0.12})`);
    g.addColorStop(1, `rgba(${renk},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
}

/** Solmuş çiçekli duvar kağıdı. */
function duvarKagidi() {
  const r = rastgele(1974);
  return tuvalDoku(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#8b8a6d';
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 32) {
      ctx.fillStyle = 'rgba(60,70,50,0.18)';
      ctx.fillRect(x, 0, 3, h);
    }
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const cx = i * 64 + (j % 2) * 32 + 16, cy = j * 64 + 32;
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        ctx.fillStyle = 'rgba(120,60,55,0.35)';
        ctx.beginPath();
        ctx.ellipse(cx + Math.cos(a) * 7, cy + Math.sin(a) * 7, 6, 3, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(70,80,45,0.5)';
      ctx.fillRect(cx - 1, cy + 8, 2, 14);
    }
    lekeler(ctx, w, h, r, 14);
    // nem lekesi ve akıntılar
    const g = ctx.createLinearGradient(0, h * 0.75, 0, h);
    g.addColorStop(0, 'rgba(40,35,25,0)');
    g.addColorStop(1, 'rgba(40,35,25,0.45)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, [2, 1]);
}

function parke() {
  const r = rastgele(7);
  return tuvalDoku(256, 256, (ctx, w, h) => {
    for (let y = 0; y < h; y += 16) {
      let x = -r() * 120;
      while (x < w) {
        const L = 80 + r() * 80;
        const c = new THREE.Color().setHSL(0.07, 0.4, 0.16 + r() * 0.08);
        ctx.fillStyle = '#' + c.getHexString();
        ctx.fillRect(x, y, L, 15);
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(x + L - 1, y, 1, 16);
        for (let k = 0; k < 6; k++) { ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(x, y + r() * 15, L, 1); }
        x += L;
      }
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(0, y + 15, w, 1);
    }
    lekeler(ctx, w, h, r, 8, '0,0,0');
  }, [3, 3]);
}

function hali() {
  const r = rastgele(9);
  return tuvalDoku(256, 160, (ctx, w, h) => {
    ctx.fillStyle = '#5a1d1a';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#b08a4a';
    ctx.lineWidth = 6;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.strokeStyle = '#1f2a3a';
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, w - 48, h - 48);
    ctx.fillStyle = '#1f2a3a';
    ctx.beginPath();
    ctx.moveTo(w / 2, 40); ctx.lineTo(w - 60, h / 2); ctx.lineTo(w / 2, h - 40); ctx.lineTo(60, h / 2); ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#b08a4a';
    ctx.beginPath();
    ctx.moveTo(w / 2, 62); ctx.lineTo(w - 92, h / 2); ctx.lineTo(w / 2, h - 62); ctx.lineTo(92, h / 2); ctx.closePath();
    ctx.fill();
    lekeler(ctx, w, h, r, 20, '0,0,0');
  });
}

/** Eski, soluk bir aile fotoğrafı: iki kişi ve arkalarında uzun bir gölge. */
export function aileFotografi(arkadakiAdam = true) {
  const r = rastgele(1974);
  return tuvalDoku(192, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#b9a88a');
    g.addColorStop(0.55, '#8e7d62');
    g.addColorStop(1, '#5b4c3a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // vapur korkuluğu
    ctx.fillStyle = 'rgba(40,30,20,0.55)';
    ctx.fillRect(0, h * 0.62, w, 6);
    for (let x = 6; x < w; x += 18) ctx.fillRect(x, h * 0.62, 3, h * 0.2);
    const kisi = (cx, boy, koyu) => {
      ctx.fillStyle = koyu;
      ctx.beginPath();
      ctx.ellipse(cx, h - boy * 0.92, boy * 0.09, boy * 0.11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx - boy * 0.2, h);
      ctx.quadraticCurveTo(cx - boy * 0.22, h - boy * 0.7, cx, h - boy * 0.8);
      ctx.quadraticCurveTo(cx + boy * 0.22, h - boy * 0.7, cx + boy * 0.2, h);
      ctx.fill();
    };
    if (arkadakiAdam) {
      ctx.globalAlpha = 0.55;
      kisi(w * 0.78, h * 1.02, '#2a2219');
      ctx.globalAlpha = 1;
    }
    kisi(w * 0.32, h * 0.72, '#3b3024');
    kisi(w * 0.55, h * 0.66, '#4a3c2c');
    // solukluk, çizikler
    lekeler(ctx, w, h, r, 30, '255,240,210');
    ctx.strokeStyle = 'rgba(255,245,220,0.35)';
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      const x = r() * w;
      ctx.moveTo(x, r() * h);
      ctx.lineTo(x + (r() - 0.5) * 30, r() * h);
      ctx.stroke();
    }
    ctx.strokeStyle = '#efe6d2';
    ctx.lineWidth = 10;
    ctx.strokeRect(0, 0, w, h);
  });
}

export class Ev {
  constructor() {
    this.sahne = new THREE.Scene();
    this.sahne.background = new THREE.Color(0x020202);
    this.sahne.fog = new THREE.Fog(0x020202, 4, 16);
    this.engeller = new EngelDunyasi(2);
    this.nesneler = [];
    this.isiklarAcik = false;
    this._kur();
  }

  dunya() {
    return {
      coz: (x, z, r) => this.engeller.coz(x, z, r),
      yukseklik: () => 0,
      gecilmez: () => false,
      gorusVar: (ax, az, bx, bz) => this.engeller.gorusVar(ax, az, bx, bz),
    };
  }

  _kutu(w, h, d, mat, x, y, z, engel = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y + h / 2, z);
    m.castShadow = true;
    m.receiveShadow = true;
    this.sahne.add(m);
    if (engel) this.engeller.cokgenEkle([x - w / 2, z - d / 2, x + w / 2, z - d / 2, x + w / 2, z + d / 2, x - w / 2, z + d / 2]);
    return m;
  }

  _duvar(ax, az, bx, bz, mat, bosluklar = []) {
    // Bir duvarı kapı boşluklarıyla parçalara ayırarak kurar.
    const L = Math.hypot(bx - ax, bz - az);
    const dx = (bx - ax) / L, dz = (bz - az) / L;
    const H = 3;
    let t = 0;
    const parcalar = [];
    for (const [b0, b1, ust = 2.15] of [...bosluklar, [L, L]]) {
      if (b0 > t) parcalar.push([t, b0, 0, H]);
      if (b1 > b0 && ust < H) parcalar.push([b0, b1, ust, H]);
      t = b1;
    }
    for (const [t0, t1, y0, y1] of parcalar) {
      const w = t1 - t0;
      const g = new THREE.PlaneGeometry(w, y1 - y0);
      g.attributes.uv.array.forEach((v, i, a) => { a[i] = i % 2 === 0 ? v * w / 1.4 : v * (y1 - y0) / 1.4; });
      const m = new THREE.Mesh(g, mat);
      const mx = ax + dx * (t0 + w / 2), mz = az + dz * (t0 + w / 2);
      m.position.set(mx, (y0 + y1) / 2, mz);
      // düzlem normali duvarın soluna (odanın içine) baksın
      m.rotation.y = Math.atan2(dz, -dx) + Math.PI;
      m.receiveShadow = true;
      this.sahne.add(m);
      if (y0 === 0) this.engeller.cizgiEkle([ax + dx * t0, az + dz * t0, ax + dx * t1, az + dz * t1], 0.15);
    }
  }

  _kur() {
    const s = this.sahne;
    const duvarMat = new THREE.MeshStandardMaterial({ map: duvarKagidi(), roughness: 0.95, side: THREE.DoubleSide });
    const zemin = new THREE.MeshStandardMaterial({ map: parke(), roughness: 0.7 });
    const tavan = new THREE.MeshStandardMaterial({ color: 0x7a7468, roughness: 1, side: THREE.DoubleSide });
    const ahsap = new THREE.MeshStandardMaterial({ color: 0x2e1d13, roughness: 0.6 });
    const kumas = new THREE.MeshStandardMaterial({ color: 0x4a2422, roughness: 1 });
    const metal = new THREE.MeshStandardMaterial({ color: 0x3a3a36, roughness: 0.5, metalness: 0.7 });

    const yer = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), zemin);
    yer.rotation.x = -Math.PI / 2;
    yer.position.set(-2.5, 0, -3);
    yer.receiveShadow = true;
    s.add(yer);
    const tv = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), tavan);
    tv.rotation.x = Math.PI / 2;
    tv.position.set(-2.5, 3, -3);
    s.add(tv);

    // Koridor (x -0.8..0.8, z -6..0) ve salon (x -5.8..-0.8, z -6..-1.5).
    this._duvar(0.8, 0, 0.8, -6, duvarMat); // koridor doğu
    this._duvar(0.8, -6, -0.8, -6, duvarMat, [[0.4, 1.2]]); // koridor sonu: kilitli kapı boşluğu
    this._duvar(-0.8, 0, 0.8, 0, duvarMat, [[0.4, 1.3]]); // sokak kapısı
    this._duvar(-0.8, -6, -0.8, -4.6, duvarMat);
    this._duvar(-0.8, -3.0, -0.8, 0, duvarMat);
    this._duvar(-0.8, -4.6, -0.8, -3.0, duvarMat, [[0, 1.6, 2.3]]); // salon geçişi
    this._duvar(-0.8, -1.5, -5.8, -1.5, duvarMat);
    this._duvar(-5.8, -1.5, -5.8, -6, duvarMat);
    this._duvar(-5.8, -6, -0.8, -6, duvarMat, [[1.4, 2.6, 2.3]]); // salon penceresi boşluğu (alt duvar ayrıca)
    this._kutu(1.2, 0.9, 0.2, duvarMat, -4.6, 0, -6.05, true);

    // Kapılar
    const kapi = this._kutu(0.9, 2.15, 0.06, ahsap, -0.35, 0, 0.03, false);
    this.sokakKapisi = kapi;
    this._kutu(0.8, 2.15, 0.06, ahsap, -0.4, 0, -6.03, true);
    // Pencere: dışarısı karanlık, sokak lambasının turuncu ışığı
    const dis = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.4), new THREE.MeshBasicMaterial({ color: 0x1a120a }));
    dis.position.set(-4.6, 1.6, -6.3);
    s.add(dis);
    this.disKaranlik = dis;
    // Pencerenin dışında, karanlıkta bekleyen o.
    this.pencereVarlik = karakoncolosModeli();
    duruşUygula(this.pencereVarlik, DURUS.dik, 1);
    this.pencereVarlik.position.set(-4.3, -0.75, -6.95);
    this.pencereVarlik.rotation.y = Math.PI;
    // İçerideki duvarı aydınlatıp kendini ele vermesin: yüz ışığı kısık ve kısa.
    this.pencereVarlik.userData.yuzIsigi.intensity = 0.9;
    this.pencereVarlik.userData.yuzIsigi.distance = 1.6;
    this.pencereVarlik.visible = false;
    s.add(this.pencereVarlik);
    const disIsik = new THREE.SpotLight(0xffa060, 6, 7, 0.6, 0.7, 1.5);
    disIsik.position.set(-4.6, 2.4, -7);
    disIsik.target.position.set(-3.6, 0, -3.5);
    s.add(disIsik, disIsik.target);
    this.disIsik = disIsik;
    for (let i = 0; i < 4; i++) this._kutu(0.04, 1.4, 0.04, ahsap, -4.6 + (i - 1.5) * 0.4, 0.9, -6.1, false);

    // Sigorta kutusu
    const sigorta = this._kutu(0.3, 0.4, 0.12, metal, 0.72, 1.5, -1.2, false);
    sigorta.rotation.y = Math.PI / 2;
    this.nesneler.push({ ad: 'sigorta', konum: new THREE.Vector3(0.7, 1.7, -1.2), menzil: 1.8 });

    // Salon eşyaları
    this._kutu(0.8, 0.45, 2.4, kumas, -5.3, 0, -3.8); // kanepe oturak
    this._kutu(0.25, 0.55, 2.4, kumas, -5.62, 0.45, -3.8, false); // sırt
    this._kutu(0.8, 0.25, 0.25, kumas, -5.3, 0.45, -2.72, false);
    this._kutu(0.8, 0.25, 0.25, kumas, -5.3, 0.45, -4.88, false);
    this.nesneler.push({ ad: 'kanepe', konum: new THREE.Vector3(-5.2, 0.6, -3.8), menzil: 2.0 });
    // Kanepede uyurken kamera bu noktadan tavana ve pencereye bakar.
    this.uykuNoktasi = { x: -5.1, z: -3.2 };
    const halim = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.7), new THREE.MeshStandardMaterial({ map: hali(), roughness: 1 }));
    halim.rotation.x = -Math.PI / 2;
    halim.position.set(-3.4, 0.005, -3.8);
    halim.receiveShadow = true;
    s.add(halim);
    this._kutu(1.1, 0.45, 0.6, ahsap, -3.4, 0, -3.8); // sehpa
    // Albüm
    const albumMat = new THREE.MeshStandardMaterial({ color: 0x3b2418, roughness: 0.7 });
    this.album = this._kutu(0.32, 0.05, 0.24, albumMat, -3.3, 0.45, -3.75, false);
    this.album.rotation.y = 0.3;
    this.nesneler.push({ ad: 'album', konum: new THREE.Vector3(-3.3, 0.5, -3.75), menzil: 1.9, mesh: this.album });

    // Televizyon (tüplü) ve dolabı
    this._kutu(1.4, 0.6, 0.5, ahsap, -3.3, 0, -5.7);
    this._kutu(0.7, 0.55, 0.5, new THREE.MeshStandardMaterial({ color: 0x1b1a18, roughness: 0.5 }), -3.3, 0.6, -5.65, false);
    const ekranKanvas = document.createElement('canvas');
    ekranKanvas.width = 64; ekranKanvas.height = 48;
    this.ekranKanvas = ekranKanvas;
    this.ekranDoku = new THREE.CanvasTexture(ekranKanvas);
    this.ekranDoku.magFilter = THREE.NearestFilter;
    this.ekranMat = new THREE.MeshStandardMaterial({ color: 0x050505, emissive: 0xffffff, emissiveMap: this.ekranDoku, emissiveIntensity: 0 });
    const ekran = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.4), this.ekranMat);
    ekran.position.set(-3.3, 0.88, -5.39);
    s.add(ekran);
    this.ekranIsik = new THREE.PointLight(0x9fb4c8, 0, 5, 1.5);
    this.ekranIsik.position.set(-3.3, 0.9, -5.0);
    s.add(this.ekranIsik);
    this.nesneler.push({ ad: 'televizyon', konum: new THREE.Vector3(-3.3, 0.9, -5.4), menzil: 2, gizli: true });

    // Vitrin
    this._kutu(1.6, 2.0, 0.45, ahsap, -2.2, 0, -1.75);
    const cam = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.2), new THREE.MeshStandardMaterial({ color: 0x0b0f10, roughness: 0.05, metalness: 0.4 }));
    cam.position.set(-2.2, 1.35, -1.98);
    cam.rotation.y = Math.PI;
    s.add(cam);

    // Fotoğraf (kanepenin üstünde)
    const cerceve = this._kutu(0.05, 0.62, 0.48, ahsap, -5.77, 1.35, -3.8, false);
    cerceve.castShadow = false;
    const foto = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.54), new THREE.MeshStandardMaterial({ map: aileFotografi(), roughness: 0.6 }));
    foto.position.set(-5.74, 1.66, -3.8);
    foto.rotation.y = Math.PI / 2;
    s.add(foto);
    this.nesneler.push({ ad: 'foto', konum: new THREE.Vector3(-5.7, 1.66, -3.8), menzil: 2.3 });

    // Koridorda duvar saati ve askılık
    const saat = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 20), new THREE.MeshStandardMaterial({ color: 0xd8d0bc, roughness: 0.6 }));
    saat.rotation.z = Math.PI / 2;
    saat.position.set(0.77, 2.1, -3.4);
    s.add(saat);
    this._kutu(0.3, 1.8, 0.3, ahsap, 0.55, 0, -4.8);

    // Çıkış (kapının iç tarafı)
    this.nesneler.push({ ad: 'cikis', konum: new THREE.Vector3(-0.35, 1.2, -0.1), menzil: 1.7, gizli: true });

    // Işıklar: ampuller sigortadan sonra yanar.
    this.ampuller = [];
    for (const [x, z] of [[0, -3], [-3.3, -3.75]]) {
      const ampul = new THREE.PointLight(0xffc98a, 0, 10, 1.3);
      ampul.position.set(x, 2.65, z);
      ampul.castShadow = true;
      ampul.shadow.mapSize.set(512, 512);
      s.add(ampul);
      const top = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0xffd9a0, emissiveIntensity: 0 }));
      top.position.set(x, 2.65, z);
      s.add(top);
      const kablo = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.3), metal);
      kablo.position.set(x, 2.85, z);
      s.add(kablo);
      this.ampuller.push({ isik: ampul, top });
    }
    this.ortam = new THREE.HemisphereLight(0x5a6070, 0x2a2018, 0.06);
    s.add(this.ortam);
    this.titreme = 0;
  }

  /** Penceredeki yüz: görünür yapar ya da gizler. */
  pencereYuzu(acik) {
    this.pencereVarlik.visible = acik;
    this.disKaranlik.visible = !acik;
    const u = this.pencereVarlik.userData;
    if (acik) { u.kafa.rotation.z = 0.5; u.cene.rotation.x = -0.6; }
  }

  isiklariAc(acik = true) {
    this.isiklarAcik = acik;
    this.titreme = acik ? 1.2 : 0;
  }

  televizyon(acik) {
    this.tvAcik = acik;
  }

  guncelle(dt, t) {
    if (this.titreme > 0) this.titreme -= dt;
    for (const a of this.ampuller) {
      let g = this.isiklarAcik ? 9 : 0;
      if (this.titreme > 0 && Math.sin(t * 40 + a.isik.position.x) > 0.2) g *= 0.15;
      a.isik.intensity = g;
      this.ortam.intensity = this.isiklarAcik ? 0.25 : 0.06;
      a.top.material.emissiveIntensity = g * 0.25;
    }
    // Televizyon karıncası
    if (this.tvAcik) {
      const ctx = this.ekranKanvas.getContext('2d');
      const img = ctx.createImageData(64, 48);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = Math.random() * 255;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
        img.data[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
      this.ekranDoku.needsUpdate = true;
      this.ekranMat.emissiveIntensity = 1.3;
      this.ekranIsik.intensity = 2.2 + Math.random() * 1.2;
    } else {
      this.ekranMat.emissiveIntensity = 0;
      this.ekranIsik.intensity = 0;
    }
  }
}
