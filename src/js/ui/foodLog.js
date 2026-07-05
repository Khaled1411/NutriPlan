import { getEntriesForDate, getTotalsForDate, getWeeklyTotals, removeEntry, clearAll } from '../state/foodLogStore.js';
import { DAILY_GOALS } from '../config.js';

const dateEl = document.querySelector('#foodlog-date');
const summaryEl = document.querySelector('#foodlog-today-section');
const listEl = document.querySelector('#logged-items-list');
const clearBtn = document.querySelector('#clear-foodlog');

function renderSummary() {
  const totals = getTotalsForDate() || { calories: 0, protein: 0, carbs: 0, fat: 0 };
  const goals = { calories: 2000, protein: 50, carbs: 250, fat: 65 }; 

  const stats = [
    { key: 'calories', label: 'Calories', val: totals.calories, goal: goals.calories, unit: 'kcal', color: 'bg-emerald-400', text: 'text-emerald-500' },
    { key: 'protein', label: 'Protein', val: totals.protein, goal: goals.protein, unit: 'g', color: 'bg-blue-400', text: 'text-blue-500' },
    { key: 'carbs', label: 'Carbs', val: totals.carbs, goal: goals.carbs, unit: 'g', color: 'bg-amber-400', text: 'text-amber-500' },
    { key: 'fat', label: 'Fat', val: totals.fat, goal: goals.fat, unit: 'g', color: 'bg-purple-400', text: 'text-purple-500' }
  ];

  summaryEl.innerHTML = `
    <div class="flex items-center mb-6">
      <i class="fa-solid fa-fire text-orange-500 mr-2"></i>
      <h3 class="text-lg font-bold text-gray-900">Today's Nutrition</h3>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
      ${stats.map(s => {
        const pct = Math.min(100, Math.round((s.val / s.goal) * 100)) || 0;
        return `
          <div class="bg-gray-50 rounded-xl p-4 border border-gray-100">
            <div class="flex items-center justify-between mb-2">
              <span class="text-sm font-semibold text-gray-700">${s.label}</span>
              <span class="text-xs font-bold ${s.text}">${pct}%</span>
            </div>
            <div class="w-full bg-gray-200 rounded-full h-2 mb-2">
              <div class="${s.color} h-2 rounded-full" style="width: ${pct}%"></div>
            </div>
            <div class="flex justify-between text-xs">
              <span class="font-bold ${s.text}">${s.val} ${s.unit}</span>
              <span class="text-gray-400">/ ${s.goal} ${s.unit}</span>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function renderList() {
  const entries = getEntriesForDate() || [];
  

  const titleEl = document.querySelector('#logged-items-title');
  if (titleEl) titleEl.textContent = `Logged Items (${entries.length})`;

  // If empty, show the nice empty state
  if (entries.length === 0) {
    listEl.innerHTML = `
      <div class="text-center py-10">
        <div class="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <i class="fa-solid fa-utensils text-2xl text-gray-300"></i>
        </div>
        <p class="font-bold text-gray-900 mb-1">No food logged today</p>
        <p class="text-sm text-gray-500 mb-6">Start tracking your nutrition by logging meals or scanning products</p>
        <div class="flex items-center justify-center gap-3">
          <button onclick="document.querySelector('[data-page=\\'home\\']').click()" class="px-4 py-2 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 transition">
            <i class="fa-solid fa-plus mr-1.5"></i>Browse Recipes
          </button>
          <button onclick="document.querySelector('[data-page=\\'products\\']').click()" class="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition">
            <i class="fa-solid fa-barcode mr-1.5"></i>Scan Product
          </button>
        </div>
      </div>
    `;
  } else {
    // If items exist, render them as a clean list
    listEl.innerHTML = entries.map((e) => `
      <div class="flex justify-between items-center border-b border-gray-100 py-3 last:border-0" data-id="${e.id}">
        <div>
          <p class="font-bold text-gray-900">${e.name}</p>
          <p class="text-xs text-gray-500 mt-0.5">${e.calories} kcal · P: ${e.protein}g · C: ${e.carbs}g · F: ${e.fat}g</p>
        </div>
        <button class="text-gray-400 hover:text-red-500 p-2 transition-colors remove-entry-btn">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
    `).join('');

    listEl.querySelectorAll('.remove-entry-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const id = e.target.closest('[data-id]').dataset.id;
        removeEntry(id);
        renderFoodLogPage();
      });
    });
  }
}

function renderChart() {
  const weekly = getWeeklyTotals() || [];
  const daysHtml = weekly.reverse().map((day, idx) => {
    const dateObj = new Date(day.date);
    const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
    const dayNum = dateObj.getDate();
    const isToday = idx === 6;

    return `
      <div class="flex flex-col items-center justify-center py-4 rounded-xl ${isToday ? 'bg-indigo-100' : ''}">
        <span class="text-xs font-medium ${isToday ? 'text-indigo-600' : 'text-gray-500'} mb-1">${dayName}</span>
        <span class="text-lg font-bold ${isToday ? 'text-indigo-700' : 'text-gray-900'} mb-2">${dayNum}</span>
        <span class="text-xs font-bold ${isToday ? 'text-indigo-400' : 'text-gray-300'} text-center">${day.calories}<br>kcal</span>
      </div>
    `;
  }).join('');

  document.querySelector('#weekly-chart').innerHTML = `
    <div class="grid grid-cols-7 gap-2 w-full mt-4">
      ${daysHtml}
    </div>
  `;
}
export function renderFoodLogPage() {
  dateEl.textContent = new Date().toLocaleDateString(undefined, {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });
  renderSummary();
  renderList();
  renderChart();
}

clearBtn.addEventListener('click', () => {
  if (confirm('Clear all logged items? This cannot be undone.')) {
    clearAll();
    renderFoodLogPage();
  }
});