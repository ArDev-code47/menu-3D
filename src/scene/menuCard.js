// Kartu menu 3D: plane bertekstur, susunan melingkar (carousel), animasi,
// klik/geser, dan efek tilt mengikuti kursor.
import * as THREE from 'three';

const CARD = 3.2; // sisi kartu (gambar persegi 1:1)
const BINGKAI = 0.14; // tambahan ukuran bingkai
const DURASI = 0.6; // detik, lama perpindahan antar kartu
const MAX_TILT = THREE.MathUtils.degToRad(10); // maksimal miring kartu aktif
const SWIPE_MIN = 40; // px minimum untuk dianggap geser
const TAP_MAX = 8; // px maksimum gerak untuk dianggap klik

const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const mod = (a, n) => ((a % n) + n) % n;
// Selisih terpendek pada lingkaran, hasil di rentang [-n/2, n/2)
const selisihMelingkar = (d, n) => mod(d + n / 2, n) - n / 2;

// Placeholder bila gambar gagal dimuat, supaya kartu tidak kosong
function buatPlaceholder(teks) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#4a3524');
  grad.addColorStop(1, '#241a12');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = '#e8b04a';
  ctx.font = 'bold 36px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(teks, 256, 256, 440);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Bayangan lembut di bawah kartu aktif (gradien radial transparan)
function buatBayangan() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, 'rgba(0,0,0,0.55)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const texture = new THREE.CanvasTexture(canvas);
  const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(CARD * 1.5, CARD * 0.7), material);
  mesh.rotation.x = -Math.PI / 2; // rebahkan di lantai
  mesh.position.set(0, -CARD / 2 - 0.2, 0);
  return mesh;
}

/**
 * @returns {{ goTo(index:number): void, update(dt:number, time:number): void, dispose(): void }}
 */
export function createMenuCards({ scene, camera, renderer, menus, onSelect, onReady }) {
  const dom = renderer.domElement;
  const n = menus.length;
  if (n === 0) {
    onReady?.();
    return {
      goTo() {},
      update() {},
      dispose() {},
    };
  }
  const langkah = (Math.PI * 2) / Math.max(n, 1); // sudut antar kartu
  // Radius cincin: cukup besar agar kartu bersebelahan tidak bertumpuk
  const radius = n > 1 ? Math.max(3, (CARD * 1.05) / (2 * Math.sin(Math.PI / n))) : 3;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const carousel = new THREE.Group();
  scene.add(carousel);
  const bayangan = buatBayangan();
  scene.add(bayangan);

  // Geometri dibagi bersama oleh semua kartu
  const geoGambar = new THREE.PlaneGeometry(CARD, CARD);
  const geoBingkai = new THREE.BoxGeometry(CARD + BINGKAI, CARD + BINGKAI, 0.1);

  // --- Membuat kartu & memuat texture ---
  const loader = new THREE.TextureLoader();
  const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
  let belumSelesai = n;
  const tandaiSelesai = () => {
    belumSelesai -= 1;
    if (belumSelesai === 0) onReady?.();
  };
  if (n === 0) onReady?.();

  const kartu = menus.map((menu, index) => {
    const group = new THREE.Group();
    group.userData = { index, siap: false };
    group.visible = false; // tampil setelah texture selesai dimuat

    const bahanGambar = new THREE.MeshBasicMaterial({ color: 0xffffff }); // warna asli gambar
    const bahanBingkai = new THREE.MeshStandardMaterial({ color: 0xb98a3e, roughness: 0.5, metalness: 0.2 });

    const gambar = new THREE.Mesh(geoGambar, bahanGambar);
    const bingkai = new THREE.Mesh(geoBingkai, bahanBingkai);
    bingkai.position.z = -0.06; // tepat di belakang gambar
    group.add(bingkai, gambar);
    carousel.add(group);

    const selesaiMuat = (texture) => {
      bahanGambar.map = texture;
      bahanGambar.needsUpdate = true;
      group.userData.siap = true;
      group.visible = true;
      tandaiSelesai();
    };

    loader.load(
      menu.gambar,
      (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace; // agar warna tidak pucat
        texture.anisotropy = maxAnisotropy;
        selesaiMuat(texture);
      },
      undefined,
      () => {
        console.warn(`Gambar gagal dimuat: ${menu.gambar}`);
        selesaiMuat(buatPlaceholder(menu.nama));
      }
    );

    return { group, bahanGambar, bahanBingkai };
  });

  // --- State animasi ---
  let aktif = 0; // indeks menu aktif
  let posisi = 0; // posisi carousel (dalam satuan kartu), bisa pecahan saat animasi
  let tween = null; // { dari, ke, t }
  const tilt = { x: 0, y: 0 }; // tilt saat ini
  const tiltTarget = { x: 0, y: 0 };

  function goTo(index) {
    if (n === 0) return;
    aktif = mod(index, n);
    const sekarang = mod(posisi, n);
    const delta = selisihMelingkar(aktif - sekarang, n); // arah terpendek
    posisi = sekarang;
    if (delta === 0) {
      tween = null;
      return;
    }
    if (reduceMotion.matches) {
      posisi = sekarang + delta; // tanpa animasi
      tween = null;
    } else {
      tween = { dari: sekarang, ke: sekarang + delta, t: 0 };
    }
  }

  // Menyusun setiap kartu pada cincin sesuai posisi carousel saat ini
  function susun(time, dt) {
    const animasiPenuh = !reduceMotion.matches;
    const kecepatanTilt = 1 - Math.exp(-dt * 8);
    tilt.x += (tiltTarget.x - tilt.x) * kecepatanTilt;
    tilt.y += (tiltTarget.y - tilt.y) * kecepatanTilt;

    kartu.forEach(({ group, bahanGambar, bahanBingkai }, i) => {
      const d = selisihMelingkar(i - posisi, n); // jarak ke kartu aktif (dalam kartu)
      const jarak = Math.abs(d);
      const sudut = d * langkah;
      const bobot = THREE.MathUtils.smoothstep(1 - Math.min(jarak, 1), 0, 1); // 1 = aktif, 0 = jauh

      // Aktif di depan (z = 0); sisanya melingkar ke belakang
      group.position.set(
        Math.sin(sudut) * radius,
        animasiPenuh ? Math.sin(time * 1.4) * 0.06 * bobot : 0, // melayang pelan
        Math.cos(sudut) * radius - radius
      );
      group.rotation.set(tilt.x * bobot, sudut * 0.55 + tilt.y * bobot, 0);
      group.scale.setScalar(0.74 + 0.26 * bobot); // aktif paling besar

      // Kartu menjauh makin gelap
      const terang = 1 - 0.4 * Math.min(jarak, 1) - 0.15 * Math.min(Math.max(jarak - 1, 0), 2);
      bahanGambar.color.setScalar(terang);
      bahanBingkai.color.setRGB(0.725 * terang, 0.541 * terang, 0.243 * terang);
    });

    bayangan.material.opacity = animasiPenuh ? 0.9 + Math.sin(time * 1.4) * 0.1 : 0.9;
  }

  function update(dt, time) {
    if (tween) {
      tween.t += dt;
      const p = Math.min(tween.t / DURASI, 1);
      posisi = tween.dari + (tween.ke - tween.dari) * easeInOutCubic(p);
      if (p >= 1) {
        posisi = mod(tween.ke, n);
        tween = null;
      }
    }
    susun(time, dt);
  }

  // --- Interaksi: klik, geser, tilt ---
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  // Mengembalikan indeks kartu di bawah pointer, atau -1
  function kartuDi(clientX, clientY) {
    const rect = dom.getBoundingClientRect();
    ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(carousel.children, true);
    for (const hit of hits) {
      let obj = hit.object;
      while (obj && obj.userData.index === undefined) obj = obj.parent;
      if (obj && obj.userData.siap) return obj.userData.index;
    }
    return -1;
  }

  let tekan = null; // { x, y } saat pointer ditekan

  function onPointerDown(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    tekan = { x: e.clientX, y: e.clientY };
    dom.setPointerCapture?.(e.pointerId);
    dom.style.cursor = 'grabbing';
  }

  function onPointerUp(e) {
    if (!tekan) return;
    const dx = e.clientX - tekan.x;
    const dy = e.clientY - tekan.y;
    tekan = null;
    dom.releasePointerCapture?.(e.pointerId);
    dom.style.cursor = 'grab';

    if (Math.abs(dx) >= SWIPE_MIN && Math.abs(dx) > Math.abs(dy) * 1.2) {
      // Geser ke kiri = menu berikutnya, ke kanan = sebelumnya
      onSelect?.(mod(aktif + (dx < 0 ? 1 : -1), n));
    } else if (Math.hypot(dx, dy) <= TAP_MAX) {
      const index = kartuDi(e.clientX, e.clientY);
      if (index >= 0 && index !== aktif) onSelect?.(index);
    }
  }

  function onPointerMove(e) {
    if (e.pointerType !== 'mouse') return; // tilt hanya untuk kursor
    const rect = dom.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 2 - 1; // -1 kiri … 1 kanan
    const py = ((e.clientY - rect.top) / rect.height) * 2 - 1; // -1 atas … 1 bawah
    if (!reduceMotion.matches) {
      tiltTarget.y = THREE.MathUtils.clamp(px, -1, 1) * MAX_TILT;
      tiltTarget.x = THREE.MathUtils.clamp(py, -1, 1) * MAX_TILT;
    }
    if (!tekan) {
      const index = kartuDi(e.clientX, e.clientY);
      dom.style.cursor = index >= 0 && index !== aktif ? 'pointer' : 'grab';
    }
  }

  function onPointerLeave() {
    tiltTarget.x = 0;
    tiltTarget.y = 0;
  }

  function onPointerCancel() {
    tekan = null;
    dom.style.cursor = 'grab';
  }

  dom.style.cursor = 'grab';
  dom.addEventListener('pointerdown', onPointerDown);
  dom.addEventListener('pointerup', onPointerUp);
  dom.addEventListener('pointermove', onPointerMove);
  dom.addEventListener('pointerleave', onPointerLeave);
  dom.addEventListener('pointercancel', onPointerCancel);

  function dispose() {
    dom.removeEventListener('pointerdown', onPointerDown);
    dom.removeEventListener('pointerup', onPointerUp);
    dom.removeEventListener('pointermove', onPointerMove);
    dom.removeEventListener('pointerleave', onPointerLeave);
    dom.removeEventListener('pointercancel', onPointerCancel);
    kartu.forEach(({ bahanGambar, bahanBingkai }) => {
      bahanGambar.map?.dispose();
      bahanGambar.dispose();
      bahanBingkai.dispose();
    });
    geoGambar.dispose();
    geoBingkai.dispose();
    bayangan.material.map.dispose();
    bayangan.material.dispose();
    bayangan.geometry.dispose();
    scene.remove(carousel, bayangan);
  }

  return { goTo, update, dispose };
}
