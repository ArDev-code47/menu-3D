// Fondasi scene Three.js: renderer, kamera, cahaya, render loop, dan resize.
// Kartu menu ada di menuCard.js; file ini hanya menyiapkan "panggung".
import * as THREE from 'three';
import { createMenuCards } from './menuCard.js';

const FOV = 40;
const SISI_KARTU = 3.2; // harus sama dengan CARD di menuCard.js
const JARAK_MIN = 7;

function webglTersedia() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

/**
 * @param {HTMLElement} container  elemen tempat kanvas dipasang (#kanvas)
 * @param {Array} menus            daftar menu dari data/menus.js
 * @param {{ onSelect?: (index:number)=>void, onReady?: ()=>void }} callbacks
 * @returns {{ goTo(index:number): void, dispose(): void }}
 */
export function initScene(container, menus, { onSelect, onReady } = {}) {
  // Lempar error agar main.js bisa menampilkan pesan "WebGL tidak didukung"
  if (!webglTersedia()) throw new Error('WebGL tidak didukung browser ini.');
  if (!container) throw new Error('Kontainer kanvas tidak ditemukan.');

  // --- Scene, kamera, renderer ---
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setClearColor(0x000000, 0); // transparan: latar gradien diatur lewat CSS
  container.appendChild(renderer.domElement);

  // --- Cahaya (dipakai bingkai kartu; gambar memakai material tanpa cahaya agar warna asli) ---
  scene.add(new THREE.AmbientLight(0xffffff, 1.1));
  const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.2);
  keyLight.position.set(3, 5, 6);
  scene.add(keyLight);

  // --- Kartu menu ---
  const cards = createMenuCards({ scene, camera, renderer, menus, onSelect, onReady });

  // --- Resize: ikuti ukuran container, bukan window, agar ikut perubahan layout ---
  function resize() {
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (!width || !height) return;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // batasi agar ringan di ponsel
    renderer.setSize(width, height, false); // false: ukuran CSS tetap diatur stylesheet

    camera.aspect = width / height;

    // Mundurkan kamera bila kanvas sempit/pendek supaya kartu aktif tidak terpotong
    const tanSetengahFov = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const jarakTinggi = SISI_KARTU / 0.6 / 2 / tanSetengahFov; // kartu ≤ 60% tinggi
    const jarakLebar = SISI_KARTU / 0.62 / 2 / (tanSetengahFov * camera.aspect); // ≤ 62% lebar
    camera.position.set(0, 0.8, Math.max(JARAK_MIN, jarakTinggi, jarakLebar));
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }

  let resizeObserver = null;
  if ('ResizeObserver' in window) {
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
  } else {
    window.addEventListener('resize', resize);
  }
  resize();

  // --- Render loop ---
  let waktuTerakhir = performance.now();
  let waktuTotal = 0;
  renderer.setAnimationLoop((sekarang) => {
    const dt = Math.min(Math.max((sekarang - waktuTerakhir) / 1000, 0), 0.05); // batasi lonjakan saat tab kembali aktif
    waktuTerakhir = sekarang;
    waktuTotal += dt;
    cards.update(dt, waktuTotal);
    renderer.render(scene, camera);
  });

  function dispose() {
    renderer.setAnimationLoop(null);
    if (resizeObserver) resizeObserver.disconnect();
    else window.removeEventListener('resize', resize);
    cards.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  }

  return { goTo: cards.goTo, dispose };
}
