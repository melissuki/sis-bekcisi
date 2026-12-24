// Basit, indeksli geometri biriktirici. Binlerce binanın duvarını tek bir
// BufferGeometry'de toplamak (az çizim çağrısı) için kullanılır.
import * as THREE from 'three';

export class GeoInsa {
  constructor({ stil = false } = {}) {
    this.konum = [];
    this.normal = [];
    this.uv = [];
    this.indeks = [];
    this.stil = stil ? [] : null;
  }

  get kose() {
    return this.konum.length / 3;
  }

  nokta(x, y, z, nx, ny, nz, u, v, s0 = 0, s1 = 0) {
    this.konum.push(x, y, z);
    this.normal.push(nx, ny, nz);
    this.uv.push(u, v);
    if (this.stil) this.stil.push(s0, s1);
    return this.kose - 1;
  }

  ucgen(a, b, c) {
    this.indeks.push(a, b, c);
  }

  /**
   * Dörtgen ekler: a,b alt; c,d üst (a->b->c->d sırasıyla). İstenen normal yönüyle
   * sarım (winding) tutarlı değilse üçgenleri ters çevirir.
   */
  dortgen(p, n, uvs, s0 = 0, s1 = 0) {
    const i = [];
    for (let k = 0; k < 4; k++) i.push(this.nokta(p[k][0], p[k][1], p[k][2], n[0], n[1], n[2], uvs[k][0], uvs[k][1], s0, s1));
    const e1 = [p[1][0] - p[0][0], p[1][1] - p[0][1], p[1][2] - p[0][2]];
    const e2 = [p[2][0] - p[0][0], p[2][1] - p[0][1], p[2][2] - p[0][2]];
    const cx = e1[1] * e2[2] - e1[2] * e2[1], cy = e1[2] * e2[0] - e1[0] * e2[2], cz = e1[0] * e2[1] - e1[1] * e2[0];
    if (cx * n[0] + cy * n[1] + cz * n[2] >= 0) { this.ucgen(i[0], i[1], i[2]); this.ucgen(i[0], i[2], i[3]); }
    else { this.ucgen(i[0], i[2], i[1]); this.ucgen(i[0], i[3], i[2]); }
  }

  /** Başka bir Three geometrisini dönüşümüyle birlikte ekler. */
  geometriEkle(geo, matris, s0 = 0, s1 = 0) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    const pos = g.attributes.position, nor = g.attributes.normal, uv = g.attributes.uv;
    const nm = new THREE.Matrix3().getNormalMatrix(matris);
    const v = new THREE.Vector3(), n = new THREE.Vector3();
    const bas = this.kose;
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(matris);
      n.fromBufferAttribute(nor, i).applyMatrix3(nm).normalize();
      this.nokta(v.x, v.y, v.z, n.x, n.y, n.z, uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0, s0, s1);
    }
    for (let i = 0; i < pos.count; i++) this.indeks.push(bas + i);
  }

  bos() {
    return this.indeks.length === 0;
  }

  geometri() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.konum, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.normal, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    if (this.stil) g.setAttribute('aStil', new THREE.Float32BufferAttribute(this.stil, 2));
    g.setIndex(this.kose > 65535 ? new THREE.Uint32BufferAttribute(this.indeks, 1) : new THREE.Uint16BufferAttribute(this.indeks, 1));
    g.computeBoundingSphere();
    g.computeBoundingBox();
    return g;
  }
}
