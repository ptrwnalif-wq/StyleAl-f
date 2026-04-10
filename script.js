/* ================================================================
   StyleAl'f — script.js
   Mencakup:
   - Soal 4: Validasi JavaScript form pembelian
   - Soal 5: Katalog Dinamis (array of object, tambah/hapus DOM)
   - Fitur tambahan: scroll header, hamburger, keranjang live
   ================================================================ */

/* ----------------------------------------------------------------
   UTILITAS
   ---------------------------------------------------------------- */
const fmt = (n) => 'Rp ' + n.toLocaleString('id-ID');

/* ----------------------------------------------------------------
   HEADER — scroll effect & hamburger mobile
   ---------------------------------------------------------------- */
const header     = document.getElementById('site-header');
const hamburger  = document.getElementById('hamburger');
const mobileNav  = document.getElementById('mobileNav');

window.addEventListener('scroll', () => {
  if (window.scrollY > 30) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }
});

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  mobileNav.classList.toggle('open');
});

function closeMobile() {
  hamburger.classList.remove('open');
  mobileNav.classList.remove('open');
}

/* ----------------------------------------------------------------
   SOAL 5 — KATALOG DINAMIS
   Data disimpan dalam array of object (min 4 item)
   Ditampilkan ke halaman, user dapat tambah/hapus tanpa reload
   ---------------------------------------------------------------- */

// Array of object — data awal katalog
let katalogData = [
  { id: 1, nama: 'Maxi Dress Elegan',    kategori: 'Wanita',   harga: 289000, icon: '👗' },
  { id: 2, nama: 'Kemeja Slim Fit',      kategori: 'Pria',     harga: 219000, icon: '👔' },
  { id: 3, nama: 'Sneakers Urban',       kategori: 'Aksesori', harga: 459000, icon: '👟' },
  { id: 4, nama: 'Hoodie Oversize',      kategori: 'Unisex',   harga: 349000, icon: '🧥' },
  { id: 5, nama: 'Tas Selempang Mini',   kategori: 'Aksesori', harga: 179000, icon: '👜' },
  { id: 6, nama: 'Scarf Cashmere',       kategori: 'Unisex',   harga: 139000, icon: '🧣' },
];
let nextId = 7;

/**
 * Render katalog ke DOM sesuai filter pencarian & kategori
 */
function renderKatalog() {
  const grid     = document.getElementById('katalogGrid');
  const countEl  = document.getElementById('itemCount');
  const q        = document.getElementById('searchInput').value.toLowerCase().trim();
  const katFilter = document.getElementById('filterKat').value;

  const filtered = katalogData.filter(item => {
    const matchNama = item.nama.toLowerCase().includes(q);
    const matchKat  = katFilter === '' || item.kategori === katFilter;
    return matchNama && matchKat;
  });

  // Update counter
  countEl.textContent = `${filtered.length} item`;

  // Tampilkan item
  if (filtered.length === 0) {
    grid.innerHTML = '<p class="katalog-empty">Tidak ada produk yang cocok dengan pencarian.</p>';
    return;
  }

  grid.innerHTML = filtered.map((item, idx) => `
    <div class="katalog-item" id="item-${item.id}" style="animation-delay:${idx * 50}ms">
      <div class="katalog-icon">${item.icon}</div>
      <div class="katalog-info">
        <h4>${escapeHtml(item.nama)}</h4>
        <span>${item.kategori}</span>
      </div>
      <div class="katalog-price">${fmt(item.harga)}</div>
      <button class="btn-del" onclick="removeItem(${item.id})" title="Hapus item">✕</button>
    </div>
  `).join('');
}

/**
 * Tambah item baru ke katalog (DOM tanpa reload)
 */
function addItem() {
  const nama  = document.getElementById('newName').value.trim();
  const kat   = document.getElementById('newKat').value;
  const harga = parseInt(document.getElementById('newHarga').value, 10);
  const icon  = document.getElementById('newIcon').value.trim() || '🛍️';

  // Validasi input tambah
  if (!nama) {
    alert('⚠️ Nama produk wajib diisi!');
    document.getElementById('newName').focus();
    return;
  }
  if (!harga || harga <= 0 || isNaN(harga)) {
    alert('⚠️ Harga harus berupa angka positif!');
    document.getElementById('newHarga').focus();
    return;
  }

  // Tambah ke array
  katalogData.push({ id: nextId++, nama, kategori: kat, harga, icon });

  // Reset form tambah
  document.getElementById('newName').value  = '';
  document.getElementById('newHarga').value = '';
  document.getElementById('newIcon').value  = '';

  // Re-render
  renderKatalog();
}

/**
 * Hapus item dari katalog (DOM tanpa reload)
 */
function removeItem(id) {
  const el = document.getElementById('item-' + id);
  if (!el) return;

  // Animasi keluar
  el.classList.add('removing');

  // Hapus dari array & re-render setelah animasi
  setTimeout(() => {
    katalogData = katalogData.filter(item => item.id !== id);

    // Hapus juga dari keranjang
    cart = cart.filter(c => c.katalogId !== id);
    renderCart();
    renderKatalog();
  }, 300);
}

/**
 * Escape HTML untuk cegah XSS
 */
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Render awal
renderKatalog();

/* ----------------------------------------------------------------
   KERANJANG BELANJA — sinkron dengan order summary form
   ---------------------------------------------------------------- */
let cart = [];

/**
 * Tambah produk ke keranjang dari tombol kartu produk
 */
function addToCart(nama, kategori, icon, harga) {
  // Cek apakah sudah ada
  const existing = cart.find(c => c.nama === nama);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ nama, kategori, icon, harga, qty: 1 });
  }
  renderCart();

  // Scroll ke section katalog untuk konfirmasi visual
  document.getElementById('katalog').scrollIntoView({ behavior: 'smooth', block: 'start' });

  // Juga tambahkan ke katalog jika belum ada
  const sudahAda = katalogData.find(k => k.nama === nama);
  if (!sudahAda) {
    katalogData.push({ id: nextId++, nama, kategori, harga, icon });
    renderKatalog();
  }
}

/**
 * Render ringkasan keranjang di sidebar form beli
 */
function renderCart() {
  const osItems = document.getElementById('osItems');
  const osTotal = document.getElementById('osTotal');

  if (cart.length === 0) {
    osItems.innerHTML = '<p class="os-empty">Belum ada item di keranjang.</p>';
    osTotal.textContent = '';
    return;
  }

  osItems.innerHTML = cart.map(item => `
    <div class="os-item">
      <span class="os-item-icon">${item.icon}</span>
      <span class="os-item-name">${escapeHtml(item.nama)}${item.qty > 1 ? ' ×' + item.qty : ''}</span>
      <span class="os-item-price">${fmt(item.harga * item.qty)}</span>
    </div>
  `).join('');

  const total = cart.reduce((sum, c) => sum + c.harga * c.qty, 0);
  osTotal.textContent = 'Total: ' + fmt(total);
}

/* ----------------------------------------------------------------
   SOAL 4 — VALIDASI JAVASCRIPT FORM PEMBELIAN
   Aturan:
   - Field wajib tidak boleh kosong
   - Format email valid (regex)
   - Field angka (telepon, jumlah) harus bernilai positif
   - Pesan error informatif di bawah setiap field
   ---------------------------------------------------------------- */

/**
 * Konfigurasi aturan validasi per field
 */
const validasiRules = {
  fNama: {
    label: 'Nama Lengkap',
    required: true,
  },
  fEmail: {
    label: 'Email',
    required: true,
    email: true,
  },
  fPass: {
    label: 'Password',
    required: true,
    minLen: 6,
  },
  fTelp: {
    label: 'Nomor Telepon',
    required: true,
    positive: true,
    minVal: 1000,
  },
  fJumlah: {
    label: 'Jumlah Pesanan',
    required: true,
    positive: true,
  },
  fUkuran: {
    label: 'Ukuran Produk',
    required: true,
    isSelect: true,
  },
  fPembayaran: {
    label: 'Metode Pembayaran',
    required: true,
    isRadio: true,
  },
  fAlamat: {
    label: 'Alamat Pengiriman',
    required: true,
    minLen: 10,
  },
};

/**
 * Validasi satu field, tampilkan pesan error di bawahnya
 * @param {string} id - ID field
 * @returns {boolean} valid atau tidak
 */
function validate(id) {
  const rule  = validasiRules[id];
  if (!rule) return true;

  const errEl = document.getElementById(id + '-err');
  let el, value;

  if (rule.isRadio) {
    // Radio button — cari yang dichecked
    const radios = document.querySelectorAll('input[name="pembayaran"]');
    value = [...radios].find(r => r.checked)?.value || '';
    el = null;
  } else {
    el = document.getElementById(id);
    value = el ? el.value.trim() : '';
  }

  let msg = '';

  if (rule.required && value === '') {
    msg = `${rule.label} wajib diisi.`;
  } else if (rule.email && value !== '') {
    // Validasi format email dengan regex
    const emailRegex = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(value)) {
      msg = 'Format email tidak valid. Contoh: nama@email.com';
    }
  } else if (rule.minLen && value.length > 0 && value.length < rule.minLen) {
    msg = `${rule.label} minimal ${rule.minLen} karakter.`;
  } else if (rule.positive && value !== '') {
    const num = Number(value);
    if (isNaN(num) || num <= 0) {
      msg = `${rule.label} harus berupa angka positif (lebih dari 0).`;
    } else if (rule.minVal && num < rule.minVal) {
      msg = `${rule.label} tidak valid. Pastikan formatnya benar.`;
    }
  }

  // Tampilkan pesan error
  if (errEl) errEl.textContent = msg;

  // Ubah tampilan field (error / valid / normal)
  if (el) {
    el.classList.toggle('error', msg !== '');
    el.classList.toggle('valid', msg === '' && value !== '');
  }

  return msg === '';
}

/**
 * Submit form — validasi semua field, tampilkan sukses jika valid
 */
function submitForm(e) {
  e.preventDefault();

  // Validasi semua field
  const results = Object.keys(validasiRules).map(id => validate(id));
  const semuaValid = results.every(Boolean);

  if (!semuaValid) {
    // Scroll ke field pertama yang error
    const firstErr = document.querySelector('.fg input.error, .fg select.error, .fg textarea.error');
    if (firstErr) {
      firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
      firstErr.focus();
    }
    return;
  }

  // ---- Sukses ----
  const successEl = document.getElementById('formSuccess');
  const submitBtn = document.querySelector('.btn-submit');

  // Animasi tombol
  submitBtn.textContent = '✔ Pesanan Terkirim!';
  submitBtn.style.background = 'linear-gradient(135deg, #065f46, #10b981)';

  // Tampilkan pesan sukses
  successEl.classList.add('show');

  // Reset form
  document.getElementById('beliForm').reset();
  cart = [];
  renderCart();

  // Bersihkan state validasi
  Object.keys(validasiRules).forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.classList.remove('error', 'valid');
    }
    const errEl = document.getElementById(id + '-err');
    if (errEl) errEl.textContent = '';
  });

  // Reset tombol setelah 5 detik
  setTimeout(() => {
    submitBtn.innerHTML = '<span id="submitText">🛒 Konfirmasi Pembelian</span>';
    submitBtn.style.background = '';
    successEl.classList.remove('show');
  }, 5000);
}

/* ----------------------------------------------------------------
   CARD WISHLIST TOGGLE — interaksi tombol hati
   ---------------------------------------------------------------- */
document.querySelectorAll('.card-wish').forEach(btn => {
  btn.addEventListener('click', () => {
    const isWishlisted = btn.textContent === '♥';
    btn.textContent = isWishlisted ? '♡' : '♥';
    btn.style.color  = isWishlisted ? '' : '#e11d48';
    btn.style.background = isWishlisted ? '' : '#fff';
  });
});

/* ----------------------------------------------------------------
   ANIMASI SCROLL — kartu produk fade-in saat masuk viewport
   ---------------------------------------------------------------- */
const observerOptions = {
  threshold: 0.12,
  rootMargin: '0px 0px -40px 0px',
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
      observer.unobserve(entry.target);
    }
  });
}, observerOptions);

// Siapkan kartu produk untuk animasi scroll
document.querySelectorAll('.card').forEach((card, idx) => {
  card.style.opacity = '0';
  card.style.transform = 'translateY(32px)';
  card.style.transition = `opacity .6s ease ${idx * 80}ms, transform .6s ease ${idx * 80}ms`;
  observer.observe(card);
});

/* ----------------------------------------------------------------
   ACTIVE NAV — highlight link sesuai section yang terlihat
   ---------------------------------------------------------------- */
const sections = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('.nav-link');

const navObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.id;
      navLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === '#' + id);
      });
    }
  });
}, { threshold: 0.4 });

sections.forEach(section => navObserver.observe(section));