const HOST = ['127', '0', '0', '1'].join('.');
const PORT = '5000';
const API_BASE_URL = `http://${HOST}:${PORT}/api/v1`;

const parseJsonResponse = (response, defaultErrorMsg) => {
  return response.json().then((body) => {
    if (!response.ok) {
      let errMsg = body.message || defaultErrorMsg;
      if (body.errors && typeof body.errors === 'object') {
        errMsg = Object.values(body.errors).flat().join(', ');
      }
      throw new Error(errMsg);
    }
    return body;
  });
};

export const fetchPaginatedCatalog = (page = 1, perPage = 5, search = '') => {
  const params = new URLSearchParams({
    page: page,
    per_page: perPage,
    search: search.trim()
  });

  return fetch(`${API_BASE_URL}/tanaman?${params.toString()}`, {
    method: 'GET',
    headers: { 'Accept': 'application/json' }
  }).then((response) => parseJsonResponse(response, `HTTP Error! Status: ${response.status}`));
};

export const createMultiTableTransaction = async (payload) => {
  const petaniRes = await fetch(`${API_BASE_URL}/petani`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify({
      nama_petani: payload.nama_petani,
      no_hp: payload.no_hp,
      alamat: payload.alamat
    })
  }).then((res) => parseJsonResponse(res, 'Gagal menyimpan data petani'));

  const lahanRes = await fetch(`${API_BASE_URL}/lahan`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify({
      nama_lahan: payload.nama_lahan,
      lokasi: payload.lokasi,
      luas_hektar: Number(payload.luas_hektar),
      petani_id: petaniRes.data.id
    })
  }).then((res) => parseJsonResponse(res, 'Gagal menyimpan data lahan'));

  const tanamanRes = await fetch(`${API_BASE_URL}/tanaman`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify({
      nama_tanaman: payload.nama_tanaman,
      varietas: payload.varietas,
      tanggal_tanam: payload.tanggal_tanam,
      status_tumbuh: payload.status_tumbuh,
      lahan_id: lahanRes.data.id
    })
  }).then((res) => parseJsonResponse(res, 'Gagal menyimpan data tanaman'));

  return tanamanRes;
};

export const deleteItemById = (id) => {
  return fetch(`${API_BASE_URL}/tanaman/${id}`, {
    method: 'DELETE',
    headers: { 'Accept': 'application/json' }
  }).then((response) => parseJsonResponse(response, `Gagal menghapus data (Status: ${response.status})`));
};
