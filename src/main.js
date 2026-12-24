import * as THREE from 'three';
import { semtiHazirla } from './harita/semtVerisi.js';
import { Sehir } from './harita/sehirKur.js';

const kap = document.getElementById('oyun');
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
kap.appendChild(renderer.domElement);
const sahne = new THREE.Scene();
const sisRengi = new THREE.Color(0x0b0f14);
sahne.background = sisRengi;
sahne.fog = new THREE.FogExp2(sisRengi, 0.02);
const kamera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.1, 600);
sahne.add(new THREE.HemisphereLight(0x3a4a66, 0x0a0806, 0.35));
const ay = new THREE.DirectionalLight(0x8fa6cc, 0.5);
ay.position.set(-200, 300, -150);
sahne.add(ay);
const ham = await (await fetch('/semtler/balat.json')).json();
const semt = semtiHazirla(ham);
const t0 = performance.now();
const sehir = new Sehir(semt);
sahne.add(sehir.grup);
const isiklar = [];
for (let i = 0; i < 8; i++) { const l = new THREE.PointLight(0xffb070, 6, 22, 2); sahne.add(l); isiklar.push(l); }
const q = new URLSearchParams(location.search);
const [x, y, z, lx, ly, lz] = (q.get('kam') || '0,40,0,100,0,100').split(',').map(Number);
const yerden = q.get('yer') ? semt.yukselti.h(x, z) : 0;
kamera.position.set(x, y + yerden, z);
kamera.lookAt(lx, ly + yerden, lz);
kamera.far = 300; kamera.updateProjectionMatrix();
if (q.get('fener')) {
  const f = new THREE.SpotLight(0xfff1dc, 30, 45, 0.42, 0.45, 1.6);
  f.castShadow = true; f.shadow.mapSize.set(1024, 1024); f.shadow.bias = -0.0005;
  kamera.add(f); f.position.set(0.25, -0.2, 0); f.target.position.set(0, -0.3, -5); kamera.add(f.target); sahne.add(kamera);
}
if (q.get('sis')) sahne.fog.density = +q.get('sis');
if (q.get('gunduz')) { sahne.add(new THREE.HemisphereLight(0xffffff, 0x444444, 2.5)); const g = new THREE.DirectionalLight(0xffffff, 2); g.position.set(100, 200, 50); sahne.add(g); sahne.background = new THREE.Color(0x8899aa); sahne.fog.color.set(0x8899aa); }
const yakin = [...sehir.acikLambalar].sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z));
isiklar.forEach((l, i) => yakin[i] && l.position.set(yakin[i].x, yakin[i].y - 0.2, yakin[i].z));
window.__bilgi = { sure: Math.round(performance.now() - t0), cizim: 0, agac: sehir.agacSayisi, lamba: sehir.lambalar.length, engel: sehir.engeller.sayi };
function dongu(t) { sehir.guncelle(t / 1000); renderer.render(sahne, kamera); window.__bilgi.cizim = renderer.info.render.calls; window.__bilgi.ucgen = renderer.info.render.triangles; window.__hazir = true; requestAnimationFrame(dongu); }
requestAnimationFrame(dongu);
