const BASE_URL = 'https://nutriplan-api.vercel.app/api/';

export async function searchProducts(query) {
  const res = await fetch(`${BASE_URL}products/search?q=${encodeURIComponent(query)}`);
  const data = await res.json();
  return data.results ?? []; 
}

export async function getProductByBarcode(code) {
  const res = await fetch(`${BASE_URL}products/barcode/${code}`);
  if (!res.ok) throw new Error('Product not found');
  const data = await res.json();
  return data.result ?? null;
}