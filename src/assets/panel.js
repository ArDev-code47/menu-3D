// Panel keterangan (kiri), tombol navigasi, indikator titik, dan keyboard.
// Panel hanya membaca data dan memanggil callback; state ada di main.js.

const formatRupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

export function initPanel(root, menus, { onPrev, onNext, onSelect } = {}) {
  const el = {
    kategori: root.querySelector('#kategori'),
    nama: root.querySelector('#nama'),
    harga: root.querySelector('#harga'),
    deskripsi: root.querySelector('#deskripsi'),
    bahan: root.querySelector('#bahan'),
    prev: root.querySelector('#btn-prev'),
    next: root.querySelector('#btn-next'),
    dots: root.querySelector('#dots'),
    teks: root.querySelector('#panel-kiri'),
  };

  if (Object.values(el).some((element) => !element)) {
    throw new Error('Elemen panel menu tidak lengkap.');
  }

  const prevClick = () => onPrev?.();
  const nextClick = () => onNext?.();
  el.prev.addEventListener('click', prevClick);
  el.next.addEventListener('click', nextClick);

  const onKeyDown = (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      onPrev?.();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      onNext?.();
    }
  };
  document.addEventListener('keydown', onKeyDown);

  // --- Indikator titik (satu tombol per menu, bisa diklik) ---
  const dotButtons = menus.map((menu, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'dot';
    dot.setAttribute('aria-label', `Tampilkan ${menu.nama}`);
    dot.addEventListener('click', () => onSelect?.(i));
    el.dots.appendChild(dot);
    return dot;
  });

  // Mengulang animasi fade pada teks panel setiap kali menu berganti
  function restartFade() {
    el.teks.classList.remove('fade-out');
    void el.teks.offsetWidth; // paksa reflow agar animasi mulai ulang
    el.teks.classList.remove('fade-out');
    el.teks.classList.add('fade-in');
    el.teks.addEventListener('animationend', () => el.teks.classList.remove('fade-in'), { once: true });
  }

  function render(index) {
    const menu = menus[index];
    if (!menu) return;

    el.kategori.textContent = menu.kategori;
    el.nama.textContent = menu.nama;
    el.harga.textContent = formatRupiah.format(menu.harga).replace(/ /g, ' ');
    el.deskripsi.textContent = menu.deskripsi;
    el.bahan.textContent = `Bahan: ${menu.bahan.join(', ')}`;
    el.teks.setAttribute('aria-label', `${menu.nama}, ${menu.harga}`);

    dotButtons.forEach((dot, i) => {
      const aktif = i === index;
      dot.classList.toggle('aktif', aktif);
      if (aktif) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });

    restartFade();
  }

  function dispose() {
    el.prev.removeEventListener('click', prevClick);
    el.next.removeEventListener('click', nextClick);
    document.removeEventListener('keydown', onKeyDown);
  }

  return { render, dispose };
}
