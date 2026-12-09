import { menus } from './data/menus.js';
import { initPanel } from './assets/panel.js';
import { initScene } from './scene/createScene.js';

// Satu-satunya state aplikasi
let activeIndex = 0;
let scene = null;

const loading = document.getElementById('loading');
const error = document.getElementById('error');

function setActive(index) {
  // Modulo membuat navigasi melingkar: terakhir -> pertama, dan sebaliknya
  if (menus.length === 0) {
    activeIndex = 0;
    return;
  }
  activeIndex = (index + menus.length) % menus.length;
  panel.render(activeIndex);
  scene?.goTo(activeIndex);
}

const panel = initPanel(document.body, menus, {
  onPrev: () => setActive(activeIndex - 1),
  onNext: () => setActive(activeIndex + 1),
  onSelect: setActive,
});

try {
  scene = initScene(document.getElementById('kanvas'), menus, {
    onSelect: setActive,
    onReady: () => (loading.hidden = true),
  });
} catch (err) {
  // Panel tetap bisa dipakai walau 3D gagal
  console.warn('Scene 3D gagal dibuat:', err);
  loading.hidden = true;
  error.hidden = false;
}

setActive(0);
