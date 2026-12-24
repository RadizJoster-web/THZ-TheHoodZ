/**
 * Memformat angka ke format mata uang Rupiah (Rp).
 */
export function formatRupiah(amount) {
  return 'Rp ' + Number(amount || 0).toLocaleString('id-ID');
}

/**
 * Memformat timestamp ISO ke format tanggal lokal Indonesia.
 */
export function formatDate(isoString) {
  if (!isoString) return '-';
  return new Date(isoString).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Mengekstrak pesan error utama dan daftar error validasi dari response Laravel API.
 */
export function extractApiError(error) {
  const data = error?.response?.data;
  if (!data) {
    return { message: 'Gagal terhubung ke server API.', errors: {} };
  }
  return {
    message: data.message || 'Terjadi kesalahan pada permintaan.',
    errors: data.errors || {},
  };
}
