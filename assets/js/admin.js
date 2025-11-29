// Admin UI: daftar produk, tambah/edit/hapus, ubah stok
// Menggunakan endpoint /api/products yang disediakan mock-api.js

function qs(q, el=document){ return el.querySelector(q) }
function qsa(q, el=document){ return Array.from(el.querySelectorAll(q)) }

const tableBody = qs('#productsTable tbody');
const productModal = new bootstrap.Modal(qs('#productModal'));
const form = qs('#productForm');
const refreshBtn = qs('#refreshBtn');
const addNewBtn = qs('#addNewBtn');
const adminAlert = qs('#adminAlert');

async function loadProducts(){
  try {
    const res = await fetch('/api/products');
    if(!res.ok) throw new Error('Gagal load produk');
    const data = await res.json();
    renderTable(data);
  } catch (e) {
    showAlert('danger', 'Gagal mengambil produk: ' + e.message);
  }
}

function showAlert(type, text){
  adminAlert.innerHTML = `<div class="alert alert-${type}">${text}</div>`;
  setTimeout(()=> adminAlert.innerHTML = '', 3500);
}

function renderTable(items){
  tableBody.innerHTML = items.map(p => `
    <tr data-id="${p.id}">
      <td style="width:90px"><img src="${p.image}" style="height:64px;object-fit:cover"></td>
      <td>${p.name}</td>
      <td>${p.category}</td>
      <td>${p.price.toLocaleString()}</td>
      <td>${p.stock ?? 0}</td>
      <td>${p.bestseller ? 'Ya' : 'Tidak'}</td>
      <td style="white-space:nowrap">
        <button class="btn btn-sm btn-primary btn-edit">Edit</button>
        <button class="btn btn-sm btn-warning btn-stock">Stok</button>
        <button class="btn btn-sm btn-danger btn-delete">Hapus</button>
      </td>
    </tr>
  `).join('');

  // wire actions
  qsa('.btn-edit').forEach(b => b.addEventListener('click', onEdit));
  qsa('.btn-delete').forEach(b => b.addEventListener('click', onDelete));
  qsa('.btn-stock').forEach(b => b.addEventListener('click', onChangeStock));
}

async function onEdit(e){
  const id = e.currentTarget.closest('tr').dataset.id;
  try {
    const res = await fetch(`/api/products/${id}`);
    if(!res.ok) throw new Error('Produk tidak ditemukan');
    const p = await res.json();
    qs('#prodId').value = p.id;
    qs('#prodName').value = p.name;
    qs('#prodCat').value = p.category || '';
    qs('#prodPrice').value = p.price || 0;
    qs('#prodStock').value = p.stock || 0;
    qs('#prodBest').value = p.bestseller ? 'true' : 'false';
    qs('#prodImage').value = p.image || '';
    qs('#prodShort').value = p.short || '';
    qs('#prodDesc').value = p.description || '';
    productModal.show();
  } catch (err) {
    showAlert('danger', err.message);
  }
}

async function onDelete(e){
  const id = e.currentTarget.closest('tr').dataset.id;
  if(!confirm('Hapus produk ini?')) return;
  try {
    const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
    if(!res.ok) throw new Error('Gagal hapus');
    showAlert('success', 'Produk dihapus');
    loadProducts();
  } catch (err) {
    showAlert('danger', err.message);
  }
}

async function onChangeStock(e){
  const id = e.currentTarget.closest('tr').dataset.id;
  const newStock = parseInt(prompt('Masukkan jumlah stok baru (angka):'));
  if (isNaN(newStock)) return;
  try {
    const res = await fetch(`/api/stock/${id}`, { method: 'PATCH', body: JSON.stringify({ stock: newStock }) });
    if(!res.ok) throw new Error('Gagal update stok');
    showAlert('success', 'Stok berhasil diupdate');
    loadProducts();
  } catch (err) {
    showAlert('danger', err.message);
  }
}

form.addEventListener('submit', async (e)=>{
  e.preventDefault();
  const id = qs('#prodId').value;
  const payload = {
    name: qs('#prodName').value,
    category: qs('#prodCat').value,
    price: Number(qs('#prodPrice').value) || 0,
    stock: Number(qs('#prodStock').value) || 0,
    bestseller: qs('#prodBest').value === 'true',
    image: qs('#prodImage').value,
    short: qs('#prodShort').value,
    description: qs('#prodDesc').value
  };
  try {
    let res;
    if (id) {
      res = await fetch(`/api/products/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
    } else {
      res = await fetch(`/api/products`, { method: 'POST', body: JSON.stringify(payload) });
    }
    if(!res.ok) throw new Error('Gagal menyimpan produk');
    showAlert('success', 'Produk tersimpan');
    productModal.hide();
    loadProducts();
  } catch (err) {
    showAlert('danger', err.message);
  }
});

refreshBtn.addEventListener('click', loadProducts);
addNewBtn.addEventListener('click', ()=>{
  // reset form
  qs('#prodId').value = '';
  form.reset();
  qs('#prodBest').value = 'false';
  productModal.show();
});

// initial load
loadProducts();