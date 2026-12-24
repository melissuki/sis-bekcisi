// Yerde süzülen sis: oyuncunun çevresinde dönen, kameraya bakan yumuşak lekeler.
import * as THREE from 'three';
import { sisLekesi } from './dokular.js';

export class SisParcaciklari {
  constructor(adet = 60, yaricap = 22) {
    this.adet = adet;
    this.yaricap = yaricap;
    const g = new THREE.PlaneGeometry(1, 1);
    this.malzeme = new THREE.MeshBasicMaterial({
      map: sisLekesi(), transparent: true, depthWrite: false, opacity: 0.09, color: 0x55606b, fog: true,
    });
    this.mesh = new THREE.InstancedMesh(g, this.malzeme, adet);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 2;
    this.p = Array.from({ length: adet }, () => ({
      x: (Math.random() - 0.5) * 2 * yaricap, y: 0.3 + Math.random() * 2.2, z: (Math.random() - 0.5) * 2 * yaricap,
      s: 5 + Math.random() * 7, hx: (Math.random() - 0.5) * 0.4, hz: (Math.random() - 0.5) * 0.4, a: Math.random() * 6.28,
    }));
    this.m = new THREE.Matrix4();
    this.q = new THREE.Quaternion();
    this.v = new THREE.Vector3();
    this.olc = new THREE.Vector3();
  }

  guncelle(dt, kamera) {
    const R = this.yaricap;
    const kx = kamera.position.x, kz = kamera.position.z, ky = kamera.position.y;
    this.q.copy(kamera.quaternion);
    this.p.forEach((p, i) => {
      p.x += p.hx * dt; p.z += p.hz * dt;
      // kameranın etrafında sar
      const dx = p.x - kx, dz = p.z - kz;
      if (Math.abs(dx) > R) p.x = kx + ((((dx + R) % (2 * R)) + 2 * R) % (2 * R)) - R;
      if (Math.abs(dz) > R) p.z = kz + ((((dz + R) % (2 * R)) + 2 * R) % (2 * R)) - R;
      this.v.set(p.x, ky - 1.4 + p.y, p.z);
      this.olc.set(p.s, p.s * 0.6, 1);
      this.m.compose(this.v, this.q, this.olc);
      this.mesh.setMatrixAt(i, this.m);
    });
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}
