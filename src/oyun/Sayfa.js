// Bekçinin defterinden kopmuş bir sayfa: bir duvara iliştirilmiş, altında titrek bir mum.
// Mumun ışığı sisin içinde uzaktan seçilir; yaklaşınca fısıltı duyulur.
import * as THREE from 'three';
import { rastgele } from '../harita/geo.js';

function kagitDokusu(tohum) {
  const c = document.createElement('canvas');
  c.width = 96; c.height = 128;
  const ctx = c.getContext('2d');
  const r = rastgele(tohum);
  ctx.fillStyle = '#cfc3a4';
  ctx.fillRect(0, 0, 96, 128);
  ctx.strokeStyle = 'rgba(40,30,20,0.75)';
  ctx.lineWidth = 1.2;
  for (let y = 14; y < 118; y += 9) {
    ctx.beginPath();
    let x = 8;
    ctx.moveTo(x, y);
    while (x < 86 - r() * 20) { x += 3 + r() * 5; ctx.lineTo(x, y + (r() - 0.5) * 3); }
    ctx.stroke();
  }
  for (let i = 0; i < 8; i++) {
    const x = r() * 96, y = r() * 128, rr = 6 + r() * 18;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rr);
    g.addColorStop(0, 'rgba(90,60,30,0.35)');
    g.addColorStop(1, 'rgba(90,60,30,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 96, 128);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export class Sayfa {
  constructor(kimlik, konum, sira) {
    this.kimlik = kimlik;
    this.konum = konum;
    this.alindi = false;
    this.grup = new THREE.Group();
    const yon = konum.yon || 0;
    const kagit = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.32), new THREE.MeshStandardMaterial({ map: kagitDokusu(sira + 11), roughness: 0.9, side: THREE.DoubleSide }));
    kagit.castShadow = true;
    if (konum.duvarda) {
      kagit.position.set(konum.x, konum.y + 1.35, konum.z);
      kagit.rotation.set(0, yon, (sira % 2 ? 1 : -1) * 0.12);
    } else {
      kagit.position.set(konum.x, konum.y + 0.02, konum.z);
      kagit.rotation.set(-Math.PI / 2, 0, sira);
    }
    this.kagit = kagit;
    this.grup.add(kagit);
    // Mum: duvarın dibinde, kâğıdın altında.
    const ox = konum.ox || 0, oz = konum.oz || 0;
    const mx = konum.x + ox * 0.25, mz = konum.z + oz * 0.25;
    const mum = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.14, 8), new THREE.MeshStandardMaterial({ color: 0xd8cfb8, roughness: 0.6 }));
    mum.position.set(mx, konum.y + 0.07, mz);
    this.grup.add(mum);
    this.alev = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffd28a }));
    this.alev.scale.set(1, 2.2, 1);
    this.alev.position.set(mx, konum.y + 0.17, mz);
    this.grup.add(this.alev);
    this.isik = new THREE.PointLight(0xffa850, 4, 8, 1.4);
    this.isik.position.set(mx + ox * 0.1, konum.y + 0.35, mz + oz * 0.1);
    this.grup.add(this.isik);
    this.dunyaKonumu = kagit.position.clone();
    this.fisilti = null;
  }

  sifirla(alindi) {
    this.alindi = !!alindi;
    this.grup.visible = !this.alindi;
    if (this.fisilti) { this.fisilti.dur(); this.fisilti = null; }
  }

  al() {
    this.alindi = true;
    this.grup.visible = false;
    if (this.fisilti) { this.fisilti.dur(); this.fisilti = null; }
  }

  guncelle(t, oyuncu, ses) {
    if (this.alindi) return;
    const f = Math.sin(t * 11 + this.konum.x) * 0.25 + Math.sin(t * 27.3) * 0.12 + Math.sin(t * 3.1) * 0.15;
    this.isik.intensity = 4 + f * 2.5;
    this.alev.scale.set(1, 2.2 + f * 0.8, 1);
    const d = Math.hypot(oyuncu.x - this.konum.x, oyuncu.z - this.konum.z);
    if (d < 22 && !this.fisilti && ses.hazir) this.fisilti = ses.fisilti(this.konum.x, this.konum.y + 1.2, this.konum.z);
    else if (d > 30 && this.fisilti) { this.fisilti.dur(); this.fisilti = null; }
  }
}
