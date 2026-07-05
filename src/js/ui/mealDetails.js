import { getMealById } from '../api/mealdb.js';
import { analyzeNutrition } from '../api/nutrition.js';
import { addEntry } from '../state/foodLogStore.js';

const el = {
  img: document.querySelector('#meal-details-hero-img'),
  badges: document.querySelector('#meal-details-badges'),
  title: document.querySelector('#meal-details-title'),
  servings: document.querySelector('#hero-servings'),
  calories: document.querySelector('#hero-calories'),
  ingredientsCount: document.querySelector('#meal-details-ingredients-count'),
  ingredients: document.querySelector('#meal-details-ingredients'),
  instructions: document.querySelector('#meal-details-instructions'),
  video: document.querySelector('#meal-details-video'),
  nutritionBox: document.querySelector('#nutrition-facts-container'),
  logBtn: document.querySelector('#log-meal-btn'),
};

function toEmbedUrl(youtubeUrl) {
  if (!youtubeUrl) return null;
  try {
    const videoId = new URL(youtubeUrl).searchParams.get('v');
    return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
  } catch {
    return null;
  }
}

function renderNutritionBox(perServing) {
  const rows = ['protein', 'carbs', 'fat', 'fiber', 'sugar'];
  const colors = { protein: 'emerald', carbs: 'blue', fat: 'purple', fiber: 'orange', sugar: 'pink' };

  el.nutritionBox.innerHTML = `
    <p class="text-sm text-gray-500 mb-4">Per serving</p>
    <div class="text-center py-4 mb-4 bg-linear-to-br from-emerald-50 to-teal-50 rounded-xl">
      <p class="text-sm text-gray-600">Calories per serving</p>
      <p class="text-4xl font-bold text-emerald-600">${Math.round(perServing.calories)}</p>
    </div>
    <div class="space-y-4">
      ${rows.map((key) => `
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <div class="w-3 h-3 rounded-full bg-${colors[key]}-500"></div>
            <span class="text-gray-700">${key[0].toUpperCase() + key.slice(1)}</span>
          </div>
          <span class="font-bold text-gray-900">${Math.round(perServing[key] ?? 0)}g</span>
        </div>`).join('')}
    </div>`;
}

export async function loadMealDetails(id) {
  el.title.textContent = 'Loading...';
  el.ingredients.innerHTML = '';
  el.instructions.innerHTML = '';
  el.video.innerHTML = '';
  el.nutritionBox.innerHTML = '<p class="text-sm text-gray-500">Loading nutrition...</p>';

  const meal = await getMealById(id);
  if (!meal) {
    el.title.textContent = 'Meal not found';
    return;
  }

  el.img.src = meal.thumbnail;
  el.img.alt = meal.name;
  el.title.textContent = meal.name;
  el.badges.innerHTML = [meal.category, meal.area].filter(Boolean).map((tag) => `
    <span class="px-3 py-1 bg-emerald-500 text-white text-sm font-semibold rounded-full">${tag}</span>`
  ).join('');

  el.ingredientsCount.textContent = `${meal.ingredients.length} items`;
  el.ingredients.innerHTML = meal.ingredients.map((i) => `
    <div class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
      <input type="checkbox" class="ingredient-checkbox w-5 h-5 text-emerald-600 rounded border-gray-300" />
      <span class="text-gray-700"><span class="font-medium text-gray-900">${i.measure}</span> ${i.ingredient}</span>
    </div>`).join('');

  el.instructions.innerHTML = meal.instructions.map((step, idx) => `
    <div class="flex gap-4 p-4 rounded-xl hover:bg-gray-50">
      <div class="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0">${idx + 1}</div>
      <p class="text-gray-700 leading-relaxed pt-2">${step}</p>
    </div>`).join('');

  const embedUrl = toEmbedUrl(meal.youtube);
  el.video.innerHTML = embedUrl
    ? `<iframe src="${embedUrl}" class="absolute inset-0 w-full h-full" allowfullscreen></iframe>`
    : '<p class="text-center text-gray-400 py-10">No video available</p>';

  el.logBtn.dataset.mealId = meal.id;
  el.logBtn.textContent = 'Log This Meal';
  el.logBtn.disabled = false;

  let currentNutrition = null;
  try {
    const ingredientStrings = meal.ingredients.map((i) => `${i.measure} ${i.ingredient}`.trim());
    const nutrition = await analyzeNutrition(meal.name, ingredientStrings);
    currentNutrition = nutrition.perServing;
    el.servings.textContent = `${nutrition.servings} servings`;
    el.calories.textContent = `${Math.round(nutrition.perServing.calories)} cal/serving`;
    renderNutritionBox(nutrition.perServing);
  } catch {
    el.nutritionBox.innerHTML = '<p class="text-sm text-gray-500">Nutrition data unavailable for this recipe.</p>';
  }

  el.logBtn.onclick = () => {
    if (!currentNutrition) {
      alert("Nutrition data isn't available for this meal.");
      return;
    }
    addEntry({ name: meal.name, ...currentNutrition, type: 'meal' });
    el.logBtn.textContent = 'Logged ✓';
    el.logBtn.disabled = true;
  };
}