1. index.html (Done)

Dikerjakan oleh Orang B untuk fitur F3 dan F6. File ini berisi kerangka halaman, yaitu header atau logo, elemen <aside> sebagai panel keterangan (dengan atribut aria-live), elemen <div> sebagai kontainer kanvas, dan tag <script type="module" src="/src/main.js">.



2. src/styles/main.css (Done)

Dikerjakan oleh Orang B untuk fitur F6. File ini berisi tema gelap hangat (latar #14110f dengan aksen emas atau oranye), layout dua kolom pada lebar 1024 px ke atas (panel 40% di kiri, kanvas 60% di kanan) yang bertumpuk vertikal di bawah 1024 px, pengaturan font dengan teks minimal 16 px, gaya fokus tombol, aturan prefers-reduced-motion, dan efek fade teks selama 250 ms.

3. src/data/menus.js (Done)

Dikerjakan oleh Orang B untuk fitur F5. File ini berisi export const menus = [...] dengan 6 sampai 8 objek menu. Setiap objek memiliki field id, nama, kategori, harga, deskripsi, bahan, dan gambar.

4. src/ui/panel.js

Dikerjakan oleh Orang B untuk fitur F3, F4, dan F10. File ini berisi fungsi initPanel(root, menus, { onPrev, onNext, onSelect }) yang mengembalikan { render(index) }. Fungsi tersebut merender kategori, nama, harga (memakai Intl.NumberFormat('id-ID') sehingga tampil seperti "Rp 28.000"), deskripsi, dan bahan. File ini juga membuat tombol Sebelumnya dan Berikutnya, indikator titik, efek fade, serta tampilan loading dan pesan error bila WebGL tidak didukung.

5. src/scene/createScene.js

Dikerjakan oleh Orang A untuk fitur F1 dan F10. File ini berisi pembuatan THREE.Scene, PerspectiveCamera, dan WebGLRenderer (dengan pixel ratio Math.min(devicePixelRatio, 2)), pengaturan cahaya, render loop memakai requestAnimationFrame, handler resize (memperbarui camera.aspect, lalu memanggil updateProjectionMatrix() dan renderer.setSize()), serta deteksi dukungan WebGL.

6. src/scene/menuCards.js

Dikerjakan oleh Orang A untuk fitur F2, F7, F8, dan F9. File ini berisi pembuatan PlaneGeometry dengan MeshBasicMaterial atau MeshStandardMaterial, pemuatan gambar lewat TextureLoader dengan texture.colorSpace = THREE.SRGBColorSpace, susunan kartu melingkar (carousel), animasi perpindahan dengan lerp atau easing sekitar 0,6 detik, raycaster agar kartu bisa diklik, dukungan geser dengan mouse atau jari, dan efek tilt mengikuti kursor maksimal 10 derajat.

7. src/main.js

Dikerjakan berdua (Orang A dan Orang B) untuk fitur F4 dan F8. File ini berisi variabel activeIndex, pemanggilan initScene(container, menus, { onSelect }) dan initPanel(...), serta satu fungsi setActive(i) yang mengubah index dengan wrap-around (setelah menu terakhir kembali ke menu pertama, dan sebaliknya) lalu memanggil scene.goTo(i) dan panel.render(i). File ini juga memuat listener keyboard untuk panah kiri dan kanan.

