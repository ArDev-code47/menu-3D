// Data menu: untuk menambah menu, cukup tambahkan satu objek baru di array ini.
// Gambar disimpan di src/images/ dengan format jpg atau webp dan rasio 1:1.

// Vite mengubah URL ini jadi path yang benar saat dev maupun build.
const gambar = (file) => new URL(`../images/${file}`, import.meta.url).href;

export const menus = [
  {
    id: 'nasi-goreng',
    nama: 'Nasi Goreng Spesial',
    kategori: 'Makanan Utama',
    harga: 28000, // Rupiah; ditampilkan dengan Intl.NumberFormat('id-ID')
    deskripsi: 'Nasi goreng dengan telur mata sapi dan ayam suwir, dimasak dengan kecap manis dan bumbu rempah.',
    bahan: ['nasi', 'telur', 'ayam', 'kecap'],
    gambar: gambar('christopher-alvarenga-rQX9eVpSFz8-unsplash.jpg'),
  },
  {
    id: 'mie-ayam',
    nama: 'Mie Ayam Bakso',
    kategori: 'Makanan Utama',
    harga: 25000,
    deskripsi: 'Mie kenyal dengan topping ayam cincang berbumbu, bakso sapi, dan sawi, disajikan bersama kuah kaldu hangat.',
    bahan: ['mie', 'ayam', 'bakso', 'sawi', 'bawang goreng'],
    gambar: gambar('riccardo-bergamini-Xe14NrSK9io-unsplash.jpg'),
  },
  {
    id: 'sate-ayam',
    nama: 'Sate Ayam Madura',
    kategori: 'Makanan Utama',
    harga: 30000,
    deskripsi: 'Sepuluh tusuk sate ayam bakar dengan bumbu kacang kental, lontong, dan acar timun.',
    bahan: ['ayam', 'kacang tanah', 'kecap', 'lontong'],
    gambar: gambar('markus-winkler-JJWd8lxX5Kk-unsplash.jpg'),
  },
  {
    id: 'gado-gado',
    nama: 'Gado-Gado',
    kategori: 'Makanan Utama',
    harga: 22000,
    deskripsi: 'Sayuran rebus segar dengan tahu, tempe, dan telur, disiram saus kacang gurih manis.',
    bahan: ['kol', 'kangkung', 'tahu', 'tempe', 'telur', 'kacang tanah'],
    gambar: gambar('kalyani-akella-vCNLO20cuwY-unsplash.jpg'),
  },
  {
    id: 'pisang-goreng',
    nama: 'Pisang Goreng Keju',
    kategori: 'Camilan',
    harga: 18000,
    deskripsi: 'Pisang kepok goreng renyah yang ditaburi keju parut dan susu kental manis.',
    bahan: ['pisang kepok', 'tepung', 'keju', 'susu kental manis'],
    gambar: gambar('nancy-ingersoll-J1W-4H9OrH8-unsplash.jpg'),
  },
  {
    id: 'es-cendol',
    nama: 'Es Cendol',
    kategori: 'Dessert',
    harga: 15000,
    deskripsi: 'Cendol hijau kenyal dengan santan, gula merah cair, dan es serut.',
    bahan: ['cendol', 'santan', 'gula merah', 'es serut'],
    gambar: gambar('rob-wicks-fDLBn8X_IlU-unsplash.jpg'),
  },
  {
    id: 'es-teh',
    nama: 'Es Teh Manis',
    kategori: 'Minuman',
    harga: 8000,
    deskripsi: 'Teh melati seduh pekat yang disajikan dingin dengan gula dan es batu.',
    bahan: ['teh melati', 'gula', 'es batu'],
    gambar: gambar('tim-toomey-pe9dvM1rQkM-unsplash.jpg'),
  },
  {
    id: 'kopi-susu',
    nama: 'Kopi Susu Gula Aren',
    kategori: 'Minuman',
    harga: 20000,
    deskripsi: 'Espresso dengan susu segar dan sirup gula aren, disajikan dingin di atas es.',
    bahan: ['espresso', 'susu', 'gula aren', 'es batu'],
    gambar: gambar('tim-toomey-pe9dvM1rQkM-unsplash.jpg'),
  },
];
