#!/usr/bin/env node
// Kullanım: node araclar/donustur.mjs <semt kimliği>
//      ya da node araclar/donustur.mjs <girdi.osm> <cikti.json> [semt adı]
// OpenStreetMap'ten "Dışa Aktar" ile indirilen .osm dosyasını oyunun semt dosyasına çevirir.
import { readFileSync, writeFileSync } from 'node:fs';
import { osmOku } from './osm.js';
import { semtUret } from './semtUret.js';
import { SEMTLER } from '../src/semtler.js';

const arg = process.argv.slice(2);
let girdi, cikti, ayar;
if (arg.length === 1 && SEMTLER[arg[0]]) {
  const s = SEMTLER[arg[0]];
  girdi = s.osm;
  cikti = 'public/' + s.veri;
  ayar = { ad: arg[0], rakimlar: s.rakimlar };
} else if (arg.length >= 2) {
  [girdi, cikti] = arg;
  ayar = { ad: arg[2] || 'semt' };
} else {
  console.error('Kullanım: node araclar/donustur.mjs <semt kimliği> | <girdi.osm> <cikti.json> [semt adı]');
  console.error('Semtler: ' + Object.keys(SEMTLER).join(', '));
  process.exit(1);
}
const t0 = performance.now();
const osm = osmOku(readFileSync(girdi, 'utf8'));
const semt = semtUret(osm, ayar);
const json = JSON.stringify(semt);
writeFileSync(cikti, json);
const ms = Math.round(performance.now() - t0);
console.log(`${ayar.ad}: ${semt.binalar.length} bina, ${semt.yollar.length} yol, ${semt.alanlar.length} alan, ` +
  `${semt.duvarlar.length} duvar, ${semt.isaretler.length} işaret, ${(json.length / 1024).toFixed(0)} KB, ${ms} ms`);
