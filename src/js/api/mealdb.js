const BASE_URL = 'https://nutriplan-api.vercel.app/api/';

export async function searchMeals(query) {
  const res = await fetch(`${BASE_URL}meals/search?q=${encodeURIComponent(query)}`);
  const data = await res.json();
  return data.results ?? [];
}

export async function getMealById(id) {
  const res = await fetch(`${BASE_URL}meals/${id}`);
  const data = await res.json();
  return data.result ?? null;
}

export async function getInitialMeals(count = 25) {
  const meals = await searchMeals('a');
  return meals.slice(0, count);
}