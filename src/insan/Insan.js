// Bir mahalle sakini: modeli, yeri, yürüyüşü ve bakışı.
// Dükkânda, kapı önünde ya da sokakta durabilir; konuşurken ağzı oynar, yanına gelince sana bakar.
import * as THREE from 'three';
import { insanModeli, insanCanlandir, KADRO } from './insanModeli.js';

const _hedef = new THREE.Vector3();

export class Insan {
  /**
   * @param {string} ad kadrodaki adı (tahsin, nazife...) ve konuşmadaki rolü
   * @param {object} [tarif] kadrodan farklı bir tarif
   */
  constructor(ad, tarif = KADRO[ad]) {
    this.ad = ad;
    this.model = insanModeli(tarif);
    this.x = 0; this.z = 0; this.y = 0;
    this.yon = 0;
    this.hiz = 0;
    this.yol = [];
    this.yuruHizi = tarif?.cocuk ? 1.2 : 1.05;
    this.bakis = 'oyuncu'; // 'oyuncu' | THREE.Vector3 | null
    this.el = null;
    this.kirpmaz = false;
    this.egik = 0;
    this.kafaEgim = 0;
    this.oturuyor = false;
    this.bakMesafe = 5;
    this.model.visible = false;
  }

  get gozY() {
    return this.y + this.model.userData.gozY;
  }

  yerlestir(sahne, x, z, yon = 0, y = 0) {
    if (this.model.parent !== sahne) sahne.add(this.model);
    this.x = x; this.z = z; this.y = y; this.yon = yon;
    this.yol = [];
    this.hiz = 0;
    this.model.visible = true;
    this._yaz();
    return this;
  }

  kaldir() {
    this.model.visible = false;
    this.model.parent?.remove(this.model);
    this.yol = [];
    this._varis?.();
  }

  /**
   * Verilen noktalardan geçerek yürür; varınca çözülür.
   * @param {Array<[number, number]>} noktalar
   * @param {{hiz?:number, sonYon?:number}} [s]
   */
  yuru(noktalar, s = {}) {
    this._varis?.();
    this.yol = noktalar.map(([x, z]) => [x, z]);
    this.sonYon = s.sonYon;
    this.anlikHiz = s.hiz || this.yuruHizi;
    return new Promise((coz) => { this._varis = () => { this._varis = null; coz(); }; });
  }

  _yaz() {
    this.model.position.set(this.x, this.y, this.z);
    this.model.rotation.y = this.yon;
  }

  /**
   * @param {number} dt
   * @param {{kamera: THREE.Camera, konusan?: string|null, yukseklik?: (x:number,z:number)=>number}} c
   */
  guncelle(dt, c) {
    if (!this.model.visible) return;
    let hiz = 0;
    if (this.yol.length) {
      const [tx, tz] = this.yol[0];
      const dx = tx - this.x, dz = tz - this.z;
      const d = Math.hypot(dx, dz);
      const adim = this.anlikHiz * dt;
      if (d <= adim) {
        this.x = tx; this.z = tz;
        this.yol.shift();
        if (!this.yol.length) {
          if (this.sonYon != null) this.hedefYon = this.sonYon;
          this._varis?.();
        }
      } else {
        this.x += (dx / d) * adim; this.z += (dz / d) * adim;
        this.hedefYon = Math.atan2(dx, dz);
        hiz = this.anlikHiz;
      }
    }
    if (this.hedefYon != null) {
      let f = this.hedefYon - this.yon;
      f = Math.atan2(Math.sin(f), Math.cos(f));
      this.yon += f * Math.min(1, dt * 6);
    }
    if (c.yukseklik) this.y = c.yukseklik(this.x, this.z);
    this._yaz();
    let bak = null;
    if (this.bakis === 'oyuncu') {
      c.kamera.getWorldPosition(_hedef);
      if (Math.hypot(_hedef.x - this.x, _hedef.z - this.z) < this.bakMesafe) bak = _hedef;
    } else if (this.bakis) bak = this.bakis;
    insanCanlandir(this.model, dt, {
      hiz,
      konusuyor: c.konusan === this.ad,
      bak,
      el: this.el,
      oturuyor: this.oturuyor,
      kirpmaz: this.kirpmaz,
      egik: this.egik,
      kafaEgim: this.kafaEgim,
      sabit: this.sabitBakis,
    });
  }
}
