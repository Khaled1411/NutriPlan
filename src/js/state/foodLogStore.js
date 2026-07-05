const STORAGE_KEY = 'nutriplan_foodlog';

function readAll() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? [];
  } catch {
    return [];
  }
}

function writeAll(entries) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function todayKey() {
  return new Date().toISOString().slice(0, 10); // YYYY-MM-DD
}

export function addEntry({ name, calories, protein, carbs, fat, type = 'meal' }) {
  const entries = readAll();
  entries.push({
    id: crypto.randomUUID(),
    date: todayKey(),
    type,
    name,
    calories: Math.round(calories) || 0,
    protein: Math.round(protein) || 0,
    carbs: Math.round(carbs) || 0,
    fat: Math.round(fat) || 0,
  });
  writeAll(entries);
}

export function removeEntry(id) {
  writeAll(readAll().filter((e) => e.id !== id));
}

export function clearAll() {
  writeAll([]);
}

export function getEntriesForDate(date = todayKey()) {
  return readAll().filter((e) => e.date === date);
}

export function getTotalsForDate(date = todayKey()) {
  return getEntriesForDate(date).reduce(
    (totals, e) => ({
      calories: totals.calories + e.calories,
      protein: totals.protein + e.protein,
      carbs: totals.carbs + e.carbs,
      fat: totals.fat + e.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
}
export function getWeeklyTotals() {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    days.push({ date: key, ...getTotalsForDate(key) });
  }
  return days;
}