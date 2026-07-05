const BASE_URL = 'https://nutriplan-api.vercel.app/api/';
const USDA_API_KEY = 'XiFHRVzIwHS5wOJg9kzoo0xFJgMl892SdnD9fCPh'; 

export async function analyzeNutrition(recipeName, ingredients) {
  const res = await fetch(`${BASE_URL}nutrition/analyze`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': USDA_API_KEY,
    },
    body: JSON.stringify({ recipeName, ingredients }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || err?.error || 'Nutrition lookup failed');
  }

  const data = await res.json();
  return data.data;
}