#!/usr/bin/env node
// Kullanım: node araclar/donustur.mjs <girdi.osm> <cikti.json> [semt adı]
// OpenStreetMap'ten "Dışa Aktar" ile indirilen .osm dosyasını oyunun semt dosyasına çevirir.
import { readFileSync, writeFileSync } from 'node:fs';
import { osmOku } from './osm.js';
import { semtUret } from './semtUret.js';

const [girdi, cikti, ad = 'semt'] = process.argv.slice(2);
if (!girdi || !cikti) {
  console.error('Kullanım: node araclar/donustur.mjs <girdi.osm> <cikti.json> [semt adı]');
  process.exit(1);
}
const t0 = performance.now();
const osm = osmOku(readFileSync(girdi, 'utf8'));
const semt = semtUret(osm, { ad });
const json = JSON.stringify(semt);
writeFileSync(cikti, json);
const ms = Math.round(performance.now() - t0);
console.log(`${ad}: ${semt.binalar.length} bina, ${semt.yollar.length} yol, ${semt.alanlar.length} alan, ` +
  `${semt.duvarlar.length} duvar, ${semt.isaretler.length} işaret, ${(json.length / 1024).toFixed(0)} KB, ${ms} ms`);
