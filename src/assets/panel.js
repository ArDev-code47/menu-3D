export function initPanel(root, menus, { onPrev, onNext, onSelect }) {
  root.querySelector('#btn-prev').addEventListener('click', onPrev);
  root.querySelector('#btn-next').addEventListener('click', onNext);

  const rupiah = new Intl.NumberFormat('id-ID', {
    style: 'currency', currency: 'IDR', maximumFractionDigits: 0,
  });

  function render(index) {
    const m = menus[index];
    root.querySelector('#kategori').textContent = m.kategori;
    root.querySelector('#nama').textContent = m.nama;
    root.querySelector('#harga').textContent = rupiah.format(m.harga);
    root.querySelector('#deskripsi').textContent = m.deskripsi;
    root.querySelector('#bahan').textContent = 'Bahan: ' + m.bahan.join(', ');
  }

  return { render };
}