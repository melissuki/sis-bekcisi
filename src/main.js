import { Oyun } from './oyun/Oyun.js';

const oyun = new Oyun(document.getElementById('oyun'), document.getElementById('arayuz'));
window.__oyun = oyun;
oyun.yukle().catch((e) => {
  console.error(e);
  document.querySelector('#yukleme p').textContent = 'Yüklenemedi / Failed to load: ' + e.message;
});
