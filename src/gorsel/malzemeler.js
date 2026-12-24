// Şehrin malzemeleri. Hepsi MeshStandardMaterial; fener ve sokak lambalarıyla
// fiziksel tabanlı ışıklanır. Özel davranışlar onBeforeCompile ile eklenir.
import * as THREE from 'three';
import * as D from './dokular.js';

const HASH = /* glsl */ `
float sbHash(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.1, 0.17, 0.13));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}`;

/** Cephe malzemesi: atlas karesini kat ve pencere aralığına göre tekrarlar, bazı pencerelerde ışık yakar. */
export function cepheMalzemesi(atlas) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, metalness: 0 });
  m.userData.uniforms = {
    tCephe: { value: atlas.renk },
    tIsik: { value: atlas.isik },
    uIsikOrani: { value: 0.07 },
    uIsikGucu: { value: 1.4 },
  };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, m.userData.uniforms);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
attribute vec2 aStil;
varying vec2 vStil;
varying vec2 vCuv;`)
      .replace('#include <uv_vertex>', `#include <uv_vertex>
vStil = aStil;
vCuv = uv;`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
uniform sampler2D tCephe;
uniform sampler2D tIsik;
uniform float uIsikOrani;
uniform float uIsikGucu;
varying vec2 vStil;
varying vec2 vCuv;
${HASH}
vec2 cepheUv(out vec2 dx, out vec2 dy, out float kat, out float hucreX) {
  vec2 hucre = floor(vCuv);
  vec2 f = fract(vCuv);
  kat = hucre.y;
  hucreX = hucre.x;
  float varyant = step(0.5, sbHash(vec3(hucre.x, kat, vStil.y)));
  float satir = (kat < 0.5 ? 0.0 : 2.0) + varyant;
  vec2 kare = vec2(1.0 / ${D.CEPHE_STILLERI}.0, 1.0 / ${D.CEPHE_SATIRLARI}.0);
  dx = dFdx(vCuv) * kare * 0.96;
  dy = dFdy(vCuv) * kare * 0.96;
  return (vec2(vStil.x, satir) + 0.02 + f * 0.96) * kare;
}`)
      .replace('#include <map_fragment>', `
vec2 cdx, cdy; float ckat, chx;
vec2 cuv = cepheUv(cdx, cdy, ckat, chx);
vec4 cRenk = textureGrad(tCephe, cuv, cdx, cdy);
diffuseColor.rgb *= cRenk.rgb;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
float yanik = step(sbHash(vec3(chx * 1.7 + 3.0, ckat * 3.1, vStil.y + 5.0)), uIsikOrani) * step(0.5, ckat);
totalEmissiveRadiance += textureGrad(tIsik, cuv, cdx, cdy).rgb * yanik * uIsikGucu;`);
  };
  m.customProgramCacheKey = () => 'cephe';
  return m;
}

/**
 * Zemin malzemesi: bir maske dokusuna göre kaldırım, arnavut kaldırımı, asfalt ve
 * çimen karıştırır. Islak sokak etkisi için yollarda pürüzlülük düşer.
 */
export function zeminMalzemesi(maske, maskeKoken, maskeBoyut) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0 });
  const doku = {
    tKaldirim: D.kaldirim(),
    tArnavut: D.arnavutKaldirimi(),
    tAsfalt: D.asfalt(),
    tCim: D.cim(),
  };
  m.userData.uniforms = {
    tMaske: { value: maske },
    uMaskeKoken: { value: new THREE.Vector2(maskeKoken.x, maskeKoken.z) },
    uMaskeBoyut: { value: new THREE.Vector2(maskeBoyut.x, maskeBoyut.z) },
    tKaldirim: { value: doku.tKaldirim },
    tArnavut: { value: doku.tArnavut },
    tAsfalt: { value: doku.tAsfalt },
    tCim: { value: doku.tCim },
    uIslaklik: { value: 0.65 },
  };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, m.userData.uniforms);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
varying vec3 vDunya;`)
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
vDunya = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
uniform sampler2D tMaske, tKaldirim, tArnavut, tAsfalt, tCim;
uniform vec2 uMaskeKoken, uMaskeBoyut;
uniform float uIslaklik;
varying vec3 vDunya;
${HASH}
float sbGurultu(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(sbHash(vec3(i, 1.0)), sbHash(vec3(i + vec2(1, 0), 1.0)), f.x),
             mix(sbHash(vec3(i + vec2(0, 1), 1.0)), sbHash(vec3(i + vec2(1, 1), 1.0)), f.x), f.y);
}`)
      .replace('#include <map_fragment>', `
vec2 xz = vDunya.xz;
vec4 mk = texture2D(tMaske, (xz - uMaskeKoken) / uMaskeBoyut);
vec3 zc = texture2D(tKaldirim, xz / 2.2).rgb;
zc = mix(zc, texture2D(tArnavut, xz / 1.9).rgb, mk.b);
zc = mix(zc, texture2D(tAsfalt, xz / 5.0).rgb, mk.r);
zc = mix(zc, texture2D(tCim, xz / 6.0).rgb, mk.g);
float birikinti = smoothstep(0.55, 0.75, sbGurultu(xz * 0.18) * 0.7 + sbGurultu(xz * 0.9) * 0.3) * (mk.r + mk.b) * uIslaklik;
zc *= mix(1.0, 0.55, birikinti);
diffuseColor.rgb *= zc;`)
      .replace('#include <roughnessmap_fragment>', `
float roughnessFactor = mix(0.92, mix(0.62, 0.08, birikinti), clamp(mk.r + mk.b, 0.0, 1.0) * uIslaklik);
roughnessFactor = mix(roughnessFactor, 0.95, mk.g);`);
  };
  m.customProgramCacheKey = () => 'zemin';
  return m;
}

/** Haliç: hafif dalgalı, koyu ve ışığı yansıtan su yüzeyi. */
export function suMalzemesi() {
  const m = new THREE.MeshStandardMaterial({ color: 0x0a1519, roughness: 0.12, metalness: 0.1 });
  m.userData.uniforms = { uZaman: { value: 0 } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, m.userData.uniforms);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
varying vec3 vDunya;`)
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
vDunya = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
uniform float uZaman;
varying vec3 vDunya;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{
  vec2 p = vDunya.xz;
  float t = uZaman;
  vec2 dalga = vec2(
    sin(p.x * 0.9 + t * 1.1) * 0.5 + sin(p.x * 2.3 + p.y * 1.7 + t * 1.9) * 0.3 + sin(p.y * 4.1 - t * 2.3) * 0.12,
    cos(p.y * 0.8 - t * 0.9) * 0.5 + cos(p.y * 2.1 + p.x * 1.3 - t * 1.6) * 0.3 + cos(p.x * 3.7 + t * 2.1) * 0.12);
  vec3 bozuk = normalize(vec3(dalga.x * 0.09, 1.0, dalga.y * 0.09));
  normal = normalize((viewMatrix * vec4(bozuk, 0.0)).xyz);
}`);
  };
  m.customProgramCacheKey = () => 'su';
  return m;
}

/** Diğer malzemeler, tek seferde oluşturulup paylaşılır. */
export function malzemeler(atlas) {
  const kiremit = D.kiremit();
  const kursun = D.kursun();
  const tas = D.kesmeTas();
  const duz = D.duzCati();
  return {
    cephe: cepheMalzemesi(atlas),
    kiremit: new THREE.MeshStandardMaterial({ map: kiremit, roughness: 0.85 }),
    duzCati: new THREE.MeshStandardMaterial({ map: duz, roughness: 0.95 }),
    kursun: new THREE.MeshStandardMaterial({ map: kursun, roughness: 0.55, metalness: 0.35 }),
    tas: new THREE.MeshStandardMaterial({ map: tas, roughness: 0.9 }),
    demir: new THREE.MeshStandardMaterial({ color: 0x1a1d1c, roughness: 0.6, metalness: 0.6 }),
    altin: new THREE.MeshStandardMaterial({ color: 0x8a7034, roughness: 0.35, metalness: 0.9 }),
    agac: new THREE.MeshStandardMaterial({ color: 0x2a221b, roughness: 1 }),
    ray: new THREE.MeshStandardMaterial({ color: 0x55585a, roughness: 0.3, metalness: 0.9 }),
    iskele: new THREE.MeshStandardMaterial({ map: D.kaldirim(), roughness: 0.85, color: 0x9a948a }),
    feneri: new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0xffc27a, emissiveIntensity: 2.2 }),
    feneriSonuk: new THREE.MeshStandardMaterial({ color: 0x1a1a18, roughness: 0.3 }),
  };
}
