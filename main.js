import {
  fetchPaginatedCatalog,
  createMultiTableTransaction,
  deleteItemById
} from './api_service.js?v=6';

// State aplikasi frontend untuk sinkronisasi query parameter paginasi & pencarian
let currentPage = 1;
const perPage = 5;
let currentSearch = '';

const tbodyEl = document.getElementById('catalog-tbody');
const formEl = document.getElementById('transaction-form');
const feedbackEl = document.getElementById('feedback-msg');
const pageInfoEl = document.getElementById('pagination-info');
const btnPrev = document.getElementById('btn-prev');
const btnNext = document.getElementById('btn-next');

// 1. Render Tabel Katalog & Metadata Pagination dari JSON Envelope Backend
const loadCatalog = () => {
  fetchPaginatedCatalog(currentPage, perPage, currentSearch)
    .then((envelope) => {
      const items = envelope.data || [];
      const meta = envelope.pagination;

      tbodyEl.innerHTML = '';

      if (items.length === 0) {
        tbodyEl.innerHTML = '<tr><td colspan="6">Tidak ada data tanaman ditemukan.</td></tr>';
      } else {
        items.forEach((item) => {
          const tr = document.createElement('tr');
          tr.innerHTML = `
            <td>#${item.id}</td>
            <td><strong>${item.nama_tanaman}</strong><br><small>Varietas: ${item.varietas}</small></td>
            <td>
              <span class="badge">${item.nama_lahan || 'Tanpa Lahan'}</span><br>
              <small>Pemilik: ${item.pemilik_lahan || '-'}</small>
            </td>
            <td>${item.tanggal_tanam}</td>
            <td><span class="badge-green">${item.status_tumbuh}</span></td>
            <td><button class="btn-del" data-id="${item.id}">Hapus</button></td>
          `;
          tbodyEl.appendChild(tr);
        });
      }

      // Perbarui kontrol navigasi halaman berdasarkan objek pagination backend
      if (meta) {
        pageInfoEl.textContent = `Halaman ${meta.current_page} dari ${meta.total_pages || 1} (Total: ${meta.total_items} item)`;
        btnPrev.disabled = meta.current_page <= 1;
        btnNext.disabled = meta.current_page >= meta.total_pages;
      }
    })
    .catch((err) => {
      tbodyEl.innerHTML = `<tr><td colspan="6" style="color:red;">Gagal terhubung ke API: ${err.message}</td></tr>`;
    });
};

// 2. Handler Submit Form Transaksi Multi-Tabel
formEl.addEventListener('submit', (e) => {
  e.preventDefault();

  const payload = {
    nama_petani: document.getElementById('nama_petani').value.trim(),
    no_hp: document.getElementById('no_hp').value.trim(),
    alamat: document.getElementById('alamat').value.trim(),
    nama_lahan: document.getElementById('nama_lahan').value.trim(),
    lokasi: document.getElementById('lokasi').value.trim(),
    luas_hektar: Number(document.getElementById('luas_hektar').value),
    nama_tanaman: document.getElementById('nama_tanaman').value.trim(),
    varietas: document.getElementById('varietas').value.trim(),
    tanggal_tanam: document.getElementById('tanggal_tanam').value,
    status_tumbuh: document.getElementById('status_tumbuh').value
  };

  createMultiTableTransaction(payload)
    .then((res) => {
      feedbackEl.style.color = '#15803d';
      feedbackEl.textContent = `✔ ${res.message} (ID Tanaman: #${res.data.id})`;
      formEl.reset();
      currentPage = 1;
      loadCatalog();
    })
    .catch((err) => {
      feedbackEl.style.color = '#dc2626';
      feedbackEl.textContent = `✖ Error Transaksi: ${err.message}`;
    });
});

// 3. Event Delegation untuk Tombol Hapus (DELETE)
tbodyEl.addEventListener('click', (e) => {
  if (e.target.classList.contains('btn-del')) {
    const id = e.target.getAttribute('data-id');
    if (confirm(`Yakin ingin menghapus data tanaman ID #${id}?`)) {
      deleteItemById(id)
        .then(() => loadCatalog())
        .catch((err) => alert(err.message));
    }
  }
});

// 4. Event Pencarian & Navigasi Halaman
document.getElementById('btn-search').addEventListener('click', () => {
  currentSearch = document.getElementById('search-input').value;
  currentPage = 1;
  loadCatalog();
});

document.getElementById('btn-reset').addEventListener('click', () => {
  document.getElementById('search-input').value = '';
  currentSearch = '';
  currentPage = 1;
  loadCatalog();
});

btnPrev.addEventListener('click', () => {
  if (currentPage > 1) {
    currentPage--;
    loadCatalog();
  }
});

btnNext.addEventListener('click', () => {
  currentPage++;
  loadCatalog();
});

document.addEventListener('DOMContentLoaded', loadCatalog);
