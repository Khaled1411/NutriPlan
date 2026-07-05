import { searchProducts, getProductByBarcode } from '../api/products.js';

const grid = document.querySelector('#products-grid');
const countEl = document.querySelector('#products-count');
const searchInput = document.querySelector('#product-search-input');
const searchBtn = document.querySelector('#search-product-btn');
const barcodeInput = document.querySelector('#barcode-input');
const barcodeBtn = document.querySelector('#lookup-barcode-btn');
const gradeFilters = document.querySelectorAll('.nutri-score-filter');

let currentProducts = [];
let activeGrade = '';

function renderProducts() {
  const filtered = activeGrade
    ? currentProducts.filter((p) => (p.nutritionGrade ?? '').toLowerCase() === activeGrade)
    : currentProducts;

  countEl.textContent = filtered.length
    ? `${filtered.length} product${filtered.length > 1 ? 's' : ''} found`
    : 'No products found';

  grid.innerHTML = filtered.map((p) => `
    <div class="product-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group" data-barcode="${p.barcode}">
      <div class="relative h-40 bg-gray-100 flex items-center justify-center overflow-hidden">
        ${p.image ? `<img class="w-full h-full object-contain" src="${p.image}" alt="${p.name}" loading="lazy">` : ''}
        <div class="absolute top-2 left-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded uppercase">
          Nutri-Score ${(p.nutritionGrade ?? '?').toUpperCase()}
        </div>
      </div>
      <div class="p-4">
        <h3 class="font-bold text-gray-900 mb-2 line-clamp-2">${p.name}</h3>
        <div class="flex items-center gap-3 text-xs text-gray-500 mb-3">
          <span><i class="fa-solid fa-fire mr-1"></i>${Math.round(p.nutrients?.calories ?? 0)} kcal</span>
        </div>
        <div class="grid grid-cols-3 gap-1 text-center">
          <div class="bg-emerald-50 rounded p-1.5">
            <p class="text-xs font-bold text-emerald-700">${Math.round(p.nutrients?.protein ?? 0)}g</p>
            <p class="text-[10px] text-gray-500">Protein</p>
          </div>
          <div class="bg-blue-50 rounded p-1.5">
            <p class="text-xs font-bold text-blue-700">${Math.round(p.nutrients?.carbs ?? 0)}g</p>
            <p class="text-[10px] text-gray-500">Carbs</p>
          </div>
          <div class="bg-purple-50 rounded p-1.5">
            <p class="text-xs font-bold text-purple-700">${Math.round(p.nutrients?.fat ?? 0)}g</p>
            <p class="text-[10px] text-gray-500">Fat</p>
          </div>
        </div>
        <button class="log-product-btn w-full mt-3 py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700">
          Log This Product
        </button>
      </div>
    </div>`).join('');

  grid.querySelectorAll('.log-product-btn').forEach((btn, idx) => {
    btn.addEventListener('click', () => logProduct(filtered[idx]));
  });
}

function logProduct(product) {
  import('../state/foodLogStore.js').then(({ addEntry }) => {
    addEntry({
      name: product.name,
      calories: product.nutrients?.calories ?? 0,
      protein: product.nutrients?.protein ?? 0,
      carbs: product.nutrients?.carbs ?? 0,
      fat: product.nutrients?.fat ?? 0,
      type: 'product',
    });
    alert(`${product.name} logged!`);
  });
}

async function handleSearch() {
  const query = searchInput.value.trim();
  if (!query) return;
  countEl.textContent = 'Searching...';
  currentProducts = await searchProducts(query);
  renderProducts();
}

async function handleBarcodeLookup() {
  const code = barcodeInput.value.trim();
  if (!code) return;
  countEl.textContent = 'Looking up...';
  try {
    const product = await getProductByBarcode(code);
    currentProducts = product ? [product] : [];
  } catch {
    currentProducts = [];
    countEl.textContent = 'Product not found';
  }
  renderProducts();
}

searchBtn.addEventListener('click', handleSearch);
searchInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') handleSearch(); });

barcodeBtn.addEventListener('click', handleBarcodeLookup);
barcodeInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') handleBarcodeLookup(); });

gradeFilters.forEach((btn) => {
  btn.addEventListener('click', () => {
    activeGrade = btn.dataset.grade;
    gradeFilters.forEach((b) => b.classList.remove('bg-emerald-600', 'text-white'));
    btn.classList.add('bg-emerald-600', 'text-white');
    renderProducts();
  });

document.querySelectorAll('.product-category-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    // Get the text inside the button (e.g., "Snacks") and strip the icon text
    const categoryName = btn.textContent.trim();
    searchInput.value = categoryName;
    handleSearch();
  });
});
});