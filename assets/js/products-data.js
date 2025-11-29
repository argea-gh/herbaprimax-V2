// Mengambil data produk dari endpoint /api/products (mock-api dipasang di mock-api.js)
// Exposes global PRODUCTS (array) and PRODUCTS_LOADED (Promise)

window.PRODUCTS = [];
window.PRODUCTS_LOADED = (async function(){
  try {
    const res = await fetch('/api/products');
    if (res.ok) {
      const data = await res.json();
      window.PRODUCTS = data;
      return data;
    } else {
      console.warn('Gagal fetch /api/products, menggunakan fallback kosong.');
      window.PRODUCTS = [];
      return [];
    }
  } catch (e) {
    console.error('Error fetch products', e);
    window.PRODUCTS = [];
    return [];
  }
})();