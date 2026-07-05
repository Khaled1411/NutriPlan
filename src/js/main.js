import { getInitialMeals } from './api/mealdb.js';
import { getState, setState, subscribe } from './state/appState.js';
import { createCategoryChip, createMealCard, createFilterChip } from './ui/components.js';
import { loadMealDetails } from './ui/mealDetails.js';
import { renderFoodLogPage } from './ui/foodLog.js';
import './ui/products.js';

const categoriesGrid = document.querySelector('#categories-grid');
const areaFilters = document.querySelector('#area-filters');
const recipesGrid = document.querySelector('#recipes-grid');
const recipesCount = document.querySelector('#recipes-count');
const loadingOverlay = document.querySelector('#app-loading-overlay');
const searchInput = document.querySelector('#search-input');

const PAGES = {
  home: ['#search-filters-section', '#meal-categories-section', '#all-recipes-section'],
  mealDetails: ['#meal-details'],
  products: ['#products-section'],
  foodlog: ['#foodlog-section'],
};

function showPage(pageName) {
  Object.entries(PAGES).forEach(([name, selectors]) => {
    selectors.forEach((sel) => {
      const section = document.querySelector(sel);
      if (section) section.style.display = name === pageName ? '' : 'none';
    });
  });
  if (pageName === 'foodlog') renderFoodLogPage();
}

function renderCategories() {
  const { categories, activeCategory } = getState();
  categoriesGrid.innerHTML = '';
  categories.forEach((cat) => {
    categoriesGrid.appendChild(
      createCategoryChip(cat, cat.name === activeCategory, handleCategoryClick)
    );
  });
}

function renderAreaFilters() {
  const { areas, activeArea } = getState();
  areaFilters.innerHTML = '';
  areaFilters.appendChild(createFilterChip('All Recipes', !activeArea, () => handleAreaClick(null)));
  areas.forEach((area) => {
    areaFilters.appendChild(
      createFilterChip(area.name, area.name === activeArea, () => handleAreaClick(area.name))
    );
  });
}

function renderMeals() {
  const { filteredMeals } = getState();
  recipesGrid.innerHTML = '';
  filteredMeals.forEach((meal) => recipesGrid.appendChild(createMealCard(meal, handleMealClick)));
  recipesCount.textContent = `${filteredMeals.length} recipes`;
}

function handleCategoryClick(categoryName) {
  const { activeCategory, meals } = getState();
  if (activeCategory === categoryName) {
    setState({ activeCategory: null, filteredMeals: meals });
    return;
  }
  const filtered = meals.filter((m) => m.category === categoryName);
  setState({ activeCategory: categoryName, activeArea: null, filteredMeals: filtered });
}

function handleAreaClick(areaName) {
  const { meals } = getState();
  if (!areaName) {
    setState({ activeArea: null, activeCategory: null, filteredMeals: meals });
    return;
  }
  const filtered = meals.filter((m) => m.area === areaName);
  setState({ activeArea: areaName, activeCategory: null, filteredMeals: filtered });
}

function handleMealClick(id) {
  showPage('mealDetails');
  loadMealDetails(id);
}

searchInput.addEventListener('input', (e) => {
  const q = e.target.value.trim().toLowerCase();
  const { meals } = getState();
  const filtered = q ? meals.filter((m) => m.name.toLowerCase().includes(q)) : meals;
  setState({ filteredMeals: filtered });
});

subscribe(() => {
  renderCategories();
  renderAreaFilters();
  renderMeals();
});

document.querySelectorAll('.nav-link').forEach((link) => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    showPage(link.dataset.page);
  });
});

document.querySelector('#back-to-meals-btn').addEventListener('click', () => showPage('home'));

function deriveAreas(meals) {
  return [...new Set(meals.map((m) => m.area).filter(Boolean))].map((name) => ({ name }));
}

async function init() {
  loadingOverlay.style.display = '';
  showPage('home'); 
  
  const meals = await getInitialMeals(25);

  const categories = [
    { name: 'Beef' }, { name: 'Chicken' }, { name: 'Dessert' }, 
    { name: 'Lamb' }, { name: 'Miscellaneous' }, { name: 'Pasta' }, 
    { name: 'Pork' }, { name: 'Seafood' }, { name: 'Side' }, 
    { name: 'Starter' }, { name: 'Vegan' }, { name: 'Vegetarian' }
  ];
  
  const areas = deriveAreas(meals);
  setState({ categories, areas, meals, filteredMeals: meals });
  loadingOverlay.style.display = 'none';
}

document.addEventListener('DOMContentLoaded', init);