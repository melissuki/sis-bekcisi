// Eski bir video kaydı gibi görünen son işleme: sahne düşük çözünürlükte çizilir,
// sonra kenarları keskin pikselle büyütülür ve üzerine gren, renk kayması,
// titrek tarama çizgileri, sıralı titreşim (dithering) ve vinyet eklenir.
// Korku arttıkça görüntü bozulur; akıl kaydıkça görüntü dalgalanır, ikiye bölünür, renkleri
// çekilir ve kenarlar nabızla kararır. Düşük çözünürlük aynı zamanda telefonda hız kazandırır.
import * as THREE from 'three';

const KOSE = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const PARCA = /* glsl */ `
uniform sampler2D tSahne;
uniform vec2 uCozunurluk;
uniform float uZaman;
uniform float uKorku;
uniform float uParazit;
uniform float uKararma;
uniform float uKirmizi;
uniform float uParlama;
uniform float uDelilik;
uniform float uNabiz;
varying vec2 vUv;

float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }

float bayer4(vec2 p) {
  ivec2 q = ivec2(mod(p, 4.0));
  int i = q.x + q.y * 4;
  float m[16] = float[16](0., 8., 2., 10., 12., 4., 14., 6., 3., 11., 1., 9., 15., 7., 13., 5.);
  return m[i] / 16.0 - 0.5;
}

vec3 ornek(vec2 uv) { return texture2D(tSahne, uv).rgb; }

void main() {
  vec2 uv = vUv;
  vec2 px = 1.0 / uCozunurluk;
  float satir = floor(uv.y * uCozunurluk.y);
  float bozulma = uParazit + uKorku * 0.35;

  // bant kayması: ara sıra yatay çizgiler sağa sola kayar
  float bant = step(0.985 - bozulma * 0.08, h21(vec2(satir * 0.05, floor(uZaman * 12.0))));
  uv.x += (h21(vec2(satir, floor(uZaman * 30.0))) - 0.5) * px.x * (0.6 + bozulma * 6.0 + bant * 14.0);
  // kayan parazit bandı (kaset izleme hatası)
  float kayan = fract(uZaman * 0.07);
  float bandYakin = smoothstep(0.035, 0.0, abs(uv.y - kayan)) * (0.25 + bozulma);
  uv.x += bandYakin * px.x * 10.0 * sin(uv.y * 400.0 + uZaman * 50.0);

  // akıl kayması: görüntü nefes alır gibi dalgalanır ve hafifçe büker
  float del = uDelilik;
  vec2 m = uv - 0.5;
  uv += m * dot(m, m) * del * 0.18 * (1.0 + 0.5 * sin(uZaman * 0.9));
  uv.x += sin(uv.y * 7.0 + uZaman * 1.3) * 0.0035 * del * del;
  uv.y += sin(uv.x * 5.0 + uZaman * 0.8) * 0.0025 * del * del;

  // renk kanalları hafif kayık
  float kayma = (1.0 + bozulma * 3.5) * px.x;
  vec3 c;
  c.r = ornek(uv + vec2(kayma, 0.0)).r;
  c.g = ornek(uv).g;
  c.b = ornek(uv - vec2(kayma, 0.0)).b;

  // çift görme: sahnenin kayık bir kopyası üstüne biner
  vec2 cift = vec2(sin(uZaman * 0.61), cos(uZaman * 0.43)) * 0.012 * del * del;
  c = mix(c, ornek(uv + cift), 0.38 * smoothstep(0.35, 0.9, del));

  // ucuz parlama: parlak bölgelerin etrafına yumuşak hale
  vec3 parla = vec3(0.0);
  for (int i = 0; i < 8; i++) {
    float a = float(i) * 0.785398;
    vec2 o = vec2(cos(a), sin(a)) * px * 4.0;
    parla += max(ornek(uv + o) - 0.9, 0.0) + max(ornek(uv + o * 2.5) - 0.9, 0.0) * 0.6;
  }
  c += parla * 0.09 * uParlama;

  // renk düzenleme: gölgeler soğuk yeşil-mavi, ışıklar sıcak, biraz soluk
  float l = dot(c, vec3(0.299, 0.587, 0.114));
  c = mix(vec3(l), c, max(0.0, 0.82 - uKorku * 0.3 - del * 0.45));
  c = c * vec3(0.96, 1.0, 0.98) + vec3(0.006, 0.012, 0.014) * (1.0 - l);
  c.r += uKirmizi * 0.35;
  c *= 1.0 - uKirmizi * 0.4;

  // gren
  float g = h21(uv * uCozunurluk + fract(uZaman * 7.13) * 91.7) - 0.5;
  c += g * (0.034 + bozulma * 0.08);
  c += bandYakin * 0.06 * (h21(uv * 300.0 + uZaman) - 0.5);

  // vinyet
  vec2 v = vUv - 0.5;
  c *= 1.0 - dot(v, v) * (0.9 + uKorku * 0.8 + del * 1.6 * (0.6 + uNabiz));
  // en dipte: ara sıra tek bir kare negatif
  float ters = step(0.82, del) * step(0.992, h21(vec2(floor(uZaman * 9.0), 7.0)));
  c = mix(c, vec3(0.9) - c, ters);

  // ton eşleme ve sRGB'ye çevirme
  gl_FragColor = vec4(max(c, 0.0), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>

  // sıralı titreşim ve renk derinliğini düşürme (eski kayıt bantlaşması)
  float d = bayer4(gl_FragCoord.xy / max(1.0, floor(${'${OLCEK}'})));
  gl_FragColor.rgb = floor(gl_FragColor.rgb * 40.0 + d + 0.5) / 40.0;
  // tarama çizgisi
  gl_FragColor.rgb *= 0.94 + 0.06 * step(0.5, fract(gl_FragCoord.y / max(2.0, ${'${OLCEK}'})));
  gl_FragColor.rgb *= 1.0 - uKararma;
}`;

export class SonIsleme {
  constructor(renderer) {
    this.renderer = renderer;
    this.yukseklik = 420; // iç çözünürlük (piksel satır)
    const yuzer = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float');
    this.hedef = new THREE.WebGLRenderTarget(2, 2, {
      type: yuzer ? THREE.HalfFloatType : THREE.UnsignedByteType,
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      depthBuffer: true,
    });
    this.malzeme = this._malzeme(2);
    this.kare = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.malzeme);
    this.kare.frustumCulled = false;
    this.sahne = new THREE.Scene();
    this.sahne.add(this.kare);
    this.kamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.korku = 0;
    this.parazit = 0;
    this.kararma = 0;
    this.kirmizi = 0;
    this.delilik = 0;
    this.nabiz = 0;
  }

  _malzeme(olcek) {
    return new THREE.ShaderMaterial({
      uniforms: {
        tSahne: { value: this.hedef.texture },
        uCozunurluk: { value: new THREE.Vector2(2, 2) },
        uZaman: { value: 0 },
        uKorku: { value: 0 },
        uParazit: { value: 0 },
        uKararma: { value: 0 },
        uKirmizi: { value: 0 },
        uParlama: { value: 1 },
        uDelilik: { value: 0 },
        uNabiz: { value: 0 },
      },
      vertexShader: KOSE,
      fragmentShader: PARCA.replaceAll('${OLCEK}', olcek.toFixed(1)),
      depthTest: false,
      depthWrite: false,
      toneMapped: true,
    });
  }

  boyutla(w, h, pikselOrani = 1) {
    const ih = Math.min(this.yukseklik, Math.round(h * pikselOrani));
    const iw = Math.round((ih * w) / h);
    this.hedef.setSize(iw, ih);
    this.malzeme.uniforms.uCozunurluk.value.set(iw, ih);
    const olcek = (h * pikselOrani) / ih;
    if (Math.abs((this._olcek || 0) - olcek) > 0.01) {
      this._olcek = olcek;
      const eski = this.malzeme;
      this.malzeme = this._malzeme(olcek);
      for (const k of Object.keys(eski.uniforms)) if (k !== 'tSahne' && k !== 'uCozunurluk') this.malzeme.uniforms[k].value = eski.uniforms[k].value;
      this.malzeme.uniforms.uCozunurluk.value.set(iw, ih);
      this.kare.material = this.malzeme;
      eski.dispose();
    }
  }

  ciz(sahne, kamera, zaman) {
    const u = this.malzeme.uniforms;
    u.uZaman.value = zaman;
    u.uKorku.value = this.korku;
    u.uParazit.value = this.parazit;
    u.uKararma.value = this.kararma;
    u.uKirmizi.value = this.kirmizi;
    u.uDelilik.value = this.delilik;
    u.uNabiz.value = this.nabiz;
    this.renderer.setRenderTarget(this.hedef);
    this.renderer.render(sahne, kamera);
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.sahne, this.kamera);
  }
}
