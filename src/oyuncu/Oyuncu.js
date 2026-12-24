// Birinci şahıs oyuncu: yürüme, koşma, eğilme, kafa sallanması, el feneri ve çıkardığı ses.
import * as THREE from 'three';

const YURUME = 2.8, KOSMA = 5.6, EGILME = 1.5;
const GOZ = 1.62, EGIK_GOZ = 1.05;
export const OYUNCU_YARICAP = 0.32;

export class Oyuncu {
  /**
   * @param {THREE.PerspectiveCamera} kamera
   * @param {{coz:(x:number,z:number,r:number)=>{x:number,z:number}, yukseklik:(x:number,z:number)=>number, gecilmez?:(x:number,z:number)=>boolean}} dunya
   */
  constructor(kamera, dunya) {
    this.kamera = kamera;
    this.dunya = dunya;
    this.x = 0; this.z = 0; this.y = 0;
    this.yaw = 0; this.pitch = 0;
    this.hiz = 0;
    this.kosuyor = false;
    this.egik = false;
    this.goz = GOZ;
    this.dayaniklilik = 1; // koşu enerjisi 0..1
    this.yorgun = false;
    this.adimFazi = 0;
    this.sallanma = 0;
    this.gurultu = 0; // bekçinin duyabileceği yarıçap (m)
    this.hareketEdebilir = true;
    this.bakabilir = true;
    this.adimSesi = null; // (siddet, kosu) => void
    this.dondurmaBakisi = null; // kesit sahnelerinde zorla bakılan nokta

    // El feneri: kameraya bağlı spot ışık, gölge düşürür.
    this.fener = new THREE.SpotLight(0xfff0d8, 0, 46, 0.4, 0.5, 1.7);
    this.fener.castShadow = true;
    this.fener.shadow.mapSize.set(1024, 1024);
    this.fener.shadow.bias = -0.0004;
    this.fener.shadow.normalBias = 0.02;
    this.fener.shadow.camera.near = 0.3;
    this.fener.position.set(0.22, -0.22, 0.05);
    this.fener.target.position.set(0, -0.15, -6);
    kamera.add(this.fener, this.fener.target);
    // Fenerin yakın çevreyi hafifçe aydınlatan yumuşak sekmesi.
    this.sekme = new THREE.PointLight(0xffe9cc, 0, 7, 2);
    this.sekme.position.set(0, 0, -1.2);
    kamera.add(this.sekme);
    this.fenerAcik = false;
    this.fenerGucu = 1; // 0..1 parazitle düşer
    this.pil = 1;
    this.fenerTitremesi = 0;
  }

  konumla(x, z, yaw = this.yaw) {
    this.x = x; this.z = z; this.yaw = yaw; this.pitch = 0;
    this.y = this.dunya.yukseklik(x, z);
  }

  fenerAc(acik = !this.fenerAcik) {
    if (acik && this.pil <= 0.02) return false;
    this.fenerAcik = acik;
    return true;
  }

  /** Bakış yönü (yatay) birim vektör. */
  ileri() {
    return { x: -Math.sin(this.yaw), z: -Math.cos(this.yaw) };
  }

  /** Kameranın baktığı yön (aşağı-yukarı bakış dahil). */
  bakis() {
    const c = Math.cos(this.pitch);
    return { x: -Math.sin(this.yaw) * c, y: Math.sin(this.pitch), z: -Math.cos(this.yaw) * c };
  }

  guncelle(dt, girdi, zaman) {
    // ----- bakış
    if (this.bakabilir && !this.dondurmaBakisi) {
      const k = 0.0022 * girdi.hassasiyet;
      this.yaw -= girdi.bakisX * k;
      this.pitch -= girdi.bakisY * k;
      this.pitch = Math.max(-1.35, Math.min(1.35, this.pitch));
    } else if (this.dondurmaBakisi) {
      const h = this.dondurmaBakisi;
      const dx = h.x - this.x, dz = h.z - this.z;
      const hedefYaw = Math.atan2(-dx, -dz);
      let fark = hedefYaw - this.yaw;
      fark = Math.atan2(Math.sin(fark), Math.cos(fark));
      const yakala = 1 - Math.exp(-dt * (h.hiz || 10));
      this.yaw += fark * yakala;
      const hedefPitch = Math.atan2(h.y - (this.y + this.goz), Math.hypot(dx, dz));
      this.pitch += (hedefPitch - this.pitch) * yakala;
    }

    // ----- hareket
    const e = this.hareketEdebilir ? girdi.eksen() : { x: 0, z: 0 };
    const hareket = Math.hypot(e.x, e.z);
    if (girdi.yeniBasildi('KeyC', 'ControlLeft')) this.egik = !this.egik;
    const kosmakIstiyor = girdi.basili('ShiftLeft', 'ShiftRight') && e.z > 0.3 && !this.egik;
    this.kosuyor = kosmakIstiyor && !this.yorgun && hareket > 0.1;
    if (this.kosuyor) {
      this.dayaniklilik -= dt / 6.5;
      if (this.dayaniklilik <= 0) { this.dayaniklilik = 0; this.yorgun = true; }
    } else {
      this.dayaniklilik = Math.min(1, this.dayaniklilik + dt / (hareket > 0.1 ? 11 : 7));
      if (this.yorgun && this.dayaniklilik > 0.35) this.yorgun = false;
    }
    const azami = this.egik ? EGILME : this.kosuyor ? KOSMA : YURUME;
    const hedefHiz = azami * Math.min(1, hareket);
    this.hiz += (hedefHiz - this.hiz) * (1 - Math.exp(-dt * 8));

    if (hareket > 0.01) {
      const sy = Math.sin(this.yaw), cy = Math.cos(this.yaw);
      // kamera koordinatı: ileri -z
      const ix = -sy * e.z + cy * e.x;
      const iz = -cy * e.z - sy * e.x;
      const l = Math.hypot(ix, iz) || 1;
      let kalan = this.hiz * dt;
      const adim = 0.2;
      while (kalan > 1e-4) {
        const s = Math.min(adim, kalan);
        kalan -= s;
        let nx = this.x + (ix / l) * s, nz = this.z + (iz / l) * s;
        const r = this.dunya.coz(nx, nz, OYUNCU_YARICAP);
        nx = r.x; nz = r.z;
        if (this.dunya.gecilmez && this.dunya.gecilmez(nx, nz)) break;
        // aşırı dik basamağa çıkma
        const yeniY = this.dunya.yukseklik(nx, nz);
        if (yeniY - this.y > 0.9) break;
        this.x = nx; this.z = nz;
      }
    }
    const hedefY = this.dunya.yukseklik(this.x, this.z);
    this.y += (hedefY - this.y) * (1 - Math.exp(-dt * 12));

    // ----- adımlar ve ses
    const yatayHiz = this.hiz;
    if (yatayHiz > 0.2) {
      const onceki = this.adimFazi;
      this.adimFazi += dt * yatayHiz * (this.kosuyor ? 1.45 : 2.1);
      if (Math.floor(onceki / Math.PI) !== Math.floor(this.adimFazi / Math.PI) && this.adimSesi) {
        this.adimSesi(this.kosuyor ? 1 : this.egik ? 0.25 : 0.55, this.kosuyor);
      }
    }
    this.gurultu = this.kosuyor ? 26 : yatayHiz > 0.3 ? (this.egik ? 2.5 : 9) : 0;

    // ----- kafa ve kamera
    const hedefGoz = this.egik ? EGIK_GOZ : GOZ;
    this.goz += (hedefGoz - this.goz) * (1 - Math.exp(-dt * 7));
    const bobGenlik = Math.min(1, yatayHiz / KOSMA) * (this.kosuyor ? 0.075 : 0.04);
    this.sallanma += (bobGenlik - this.sallanma) * (1 - Math.exp(-dt * 6));
    const bobY = Math.abs(Math.sin(this.adimFazi)) * this.sallanma;
    const bobX = Math.cos(this.adimFazi) * this.sallanma * 0.5;
    // nefes
    const nefes = Math.sin(zaman * (this.yorgun ? 3.6 : 1.4)) * (this.yorgun ? 0.012 : 0.004);
    const sy = Math.sin(this.yaw), cy = Math.cos(this.yaw);
    this.kamera.position.set(this.x + cy * bobX, this.y + this.goz + bobY + nefes, this.z - sy * bobX);
    this.kamera.rotation.set(this.pitch, this.yaw, Math.cos(this.adimFazi) * this.sallanma * 0.12, 'YXZ');

    // ----- fener
    if (this.fenerAcik) {
      this.pil = Math.max(0, this.pil - dt / 600);
      if (this.pil <= 0) this.fenerAcik = false;
    } else this.pil = Math.min(1, this.pil + dt / 300);
    const pilEtkisi = this.pil < 0.15 ? 0.45 + Math.random() * 0.4 : 1;
    let titreme = 1;
    if (this.fenerTitremesi > 0) {
      const f = Math.sin(zaman * 47) + Math.sin(zaman * 23.3) * 0.8;
      titreme = f > 0.9 * (1 - this.fenerTitremesi) ? 0.05 + Math.random() * 0.3 : 1;
    }
    // Duvara ya da yere çok yakın tutunca fener patlamasın: önündeki engele uzaklığa göre kıs.
    this._uzaklikSayaci = (this._uzaklikSayaci || 0) - dt;
    if (this.fenerAcik && this._uzaklikSayaci <= 0 && this.dunya.gorusVar) {
      this._uzaklikSayaci = 0.1;
      const f = this.ileri();
      let d = 8;
      for (const a of [0.6, 1, 1.5, 2.2, 3, 4.5, 6, 8]) {
        if (!this.dunya.gorusVar(this.x, this.z, this.x + f.x * a, this.z + f.z * a)) { d = a; break; }
      }
      const yatay = d / Math.max(0.2, Math.cos(this.pitch));
      const yer = this.pitch < -0.05 ? this.goz / Math.sin(-this.pitch) : 99;
      this._hedefUzaklik = Math.min(yatay, yer);
    }
    const yakinlik = Math.max(0.12, Math.min(1, Math.pow((this._hedefUzaklik || 8) / 5, 1.4)));
    const guc = this.fenerAcik ? 34 * this.fenerGucu * pilEtkisi * titreme * yakinlik : 0;
    this.fener.intensity += (guc - this.fener.intensity) * (1 - Math.exp(-dt * 30));
    this.sekme.intensity = this.fener.intensity * 0.035;
    // fenerin elde hafif gecikmesi
    this.fener.target.position.x = Math.sin(zaman * 1.1) * 0.08 + bobX * 2;
    this.fener.target.position.y = -0.15 + Math.cos(zaman * 0.9) * 0.05 - bobY * 2;
  }

  /** Bekçinin oyuncuyu ne kadar uzaktan görebileceği (m). */
  gorunurluk() {
    if (this.fenerAcik) return 42;
    return this.egik ? 7 : 14;
  }
}
