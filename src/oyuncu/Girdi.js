// Klavye, fare ve dokunmatik girdiyi tek bir arayüzde toplar.
// Oyuncu yalnızca bu sınıfın değerlerini okur; kontrol cihazından habersizdir.

export class Girdi {
  constructor(tuval, arayuzKabi) {
    this.tuval = tuval;
    this.tuslar = new Set();
    this.basilanlar = new Set(); // bu karede yeni basılanlar
    this.bakisX = 0; // bu karedeki fare/dokunma dönüşü (piksel)
    this.bakisY = 0;
    this.hassasiyet = 1;
    this.joyX = 0; // dokunmatik çubuk (-1..1)
    this.joyZ = 0;
    this.dokunmatik = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
    this.kilitli = false;
    this.etkin = false;
    this._dokunmaBaglari(arayuzKabi);

    addEventListener('keydown', (e) => {
      if (e.repeat) return;
      this.tuslar.add(e.code);
      this.basilanlar.add(e.code);
      if (['Space', 'Tab', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
    });
    addEventListener('keyup', (e) => this.tuslar.delete(e.code));
    addEventListener('blur', () => this.tuslar.clear());
    addEventListener('mousemove', (e) => {
      if (!this.kilitli || !this.etkin) return;
      this.bakisX += e.movementX;
      this.bakisY += e.movementY;
    });
    addEventListener('mousedown', (e) => {
      if (!this.etkin) return;
      if (!this.kilitli && !this.dokunmatik) this.kilitle();
      else if (e.button === 0) this.basilanlar.add('Fare0');
      else if (e.button === 2) this.basilanlar.add('Fare2');
    });
    addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('pointerlockchange', () => {
      this.kilitli = document.pointerLockElement === this.tuval;
      if (!this.kilitli && this.etkin && this.kilitBirakildi) this.kilitBirakildi();
    });
  }

  kilitle() {
    if (this.dokunmatik) return;
    this.tuval.requestPointerLock?.()?.catch?.(() => {});
  }

  birak() {
    if (document.pointerLockElement) document.exitPointerLock();
  }

  basili(...kodlar) {
    return kodlar.some((k) => this.tuslar.has(k));
  }

  yeniBasildi(...kodlar) {
    return kodlar.some((k) => this.basilanlar.has(k));
  }

  /** İleri/yan hareket ekseni (-1..1). */
  eksen() {
    let x = 0, z = 0;
    if (this.basili('KeyW', 'ArrowUp')) z += 1;
    if (this.basili('KeyS', 'ArrowDown')) z -= 1;
    if (this.basili('KeyA', 'ArrowLeft')) x -= 1;
    if (this.basili('KeyD', 'ArrowRight')) x += 1;
    x += this.joyX;
    z += this.joyZ;
    const l = Math.hypot(x, z);
    if (l > 1) { x /= l; z /= l; }
    return { x, z };
  }

  /** Kare sonunda tek seferlik değerleri sıfırlar. */
  kareSonu() {
    this.basilanlar.clear();
    this.bakisX = 0;
    this.bakisY = 0;
  }

  // ---------------------------------------------------------------- dokunmatik
  _dokunmaBaglari(kap) {
    if (!this.dokunmatik) return;
    const d = document.createElement('div');
    d.className = 'dokunmatik';
    d.innerHTML = `
      <div class="joy"><div class="joy-top"></div></div>
      <div class="dk-dugmeler">
        <button data-t="Fener" class="dk-fener" aria-label="fener"></button>
        <button data-t="Kos" class="dk-kos" aria-label="koş"></button>
        <button data-t="Egil" class="dk-egil" aria-label="eğil"></button>
        <button data-t="Etk" class="dk-etk" aria-label="etkileşim"></button>
      </div>
      <button data-t="Harita" class="dk-harita" aria-label="harita"></button>
      <button data-t="Durdur" class="dk-durdur" aria-label="duraklat"></button>`;
    kap.appendChild(d);
    this.dokunmaKatmani = d;
    const joy = d.querySelector('.joy'), top = d.querySelector('.joy-top');
    let joyId = null, joyX0 = 0, joyY0 = 0, bakId = null, bakX = 0, bakY = 0;
    const R = 56;
    const harita = { Fener: 'KeyF', Kos: 'ShiftLeft', Egil: 'KeyC', Etk: 'KeyE', Harita: 'KeyM', Durdur: 'Escape' };
    for (const b of d.querySelectorAll('button')) {
      const kod = harita[b.dataset.t];
      b.addEventListener('touchstart', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (kod === 'ShiftLeft') { this.tuslar.add(kod); b.classList.add('basili'); }
        else this.basilanlar.add(kod);
      }, { passive: false });
      b.addEventListener('touchend', (e) => {
        e.preventDefault();
        this.tuslar.delete(kod);
        b.classList.remove('basili');
      }, { passive: false });
    }
    addEventListener('touchstart', (e) => {
      if (!this.etkin) return;
      for (const t of e.changedTouches) {
        if (t.target.closest('button')) continue;
        if (t.clientX < innerWidth * 0.4 && joyId === null) {
          joyId = t.identifier; joyX0 = t.clientX; joyY0 = t.clientY;
          joy.style.left = `${joyX0 - 70}px`; joy.style.top = `${joyY0 - 70}px`;
          joy.classList.add('etkin');
        } else if (bakId === null) {
          bakId = t.identifier; bakX = t.clientX; bakY = t.clientY;
        }
      }
    }, { passive: true });
    addEventListener('touchmove', (e) => {
      if (!this.etkin) return;
      for (const t of e.changedTouches) {
        if (t.identifier === joyId) {
          let dx = t.clientX - joyX0, dy = t.clientY - joyY0;
          const l = Math.hypot(dx, dy);
          if (l > R) { dx = (dx / l) * R; dy = (dy / l) * R; }
          top.style.transform = `translate(${dx}px, ${dy}px)`;
          this.joyX = dx / R;
          this.joyZ = -dy / R;
        } else if (t.identifier === bakId) {
          this.bakisX += (t.clientX - bakX) * 1.6;
          this.bakisY += (t.clientY - bakY) * 1.6;
          bakX = t.clientX; bakY = t.clientY;
        }
      }
    }, { passive: true });
    const bitir = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === joyId) {
          joyId = null; this.joyX = this.joyZ = 0;
          top.style.transform = ''; joy.classList.remove('etkin');
        } else if (t.identifier === bakId) bakId = null;
      }
    };
    addEventListener('touchend', bitir);
    addEventListener('touchcancel', bitir);
  }

  gorunur(acik) {
    if (this.dokunmaKatmani) this.dokunmaKatmani.style.display = acik ? '' : 'none';
  }
}
