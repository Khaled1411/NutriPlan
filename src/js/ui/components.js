export function createCategoryChip(category, isActive, onClick) {
  const name = typeof category === 'string' ? category : category.name;
  const styles = {
    Beef: { bg: 'from-red-50 to-rose-50', border: 'border-red-200 hover:border-red-400', iconBg: 'from-red-500 to-rose-600', icon: 'fa-drumstick-bite' },
    Chicken: { bg: 'from-amber-50 to-orange-50', border: 'border-amber-200 hover:border-amber-400', iconBg: 'from-amber-500 to-orange-600', icon: 'fa-drumstick-bite' },
    Dessert: { bg: 'from-pink-50 to-rose-50', border: 'border-pink-200 hover:border-pink-400', iconBg: 'from-pink-500 to-rose-500', icon: 'fa-ice-cream' },
    Lamb: { bg: 'from-orange-50 to-amber-50', border: 'border-orange-200 hover:border-orange-400', iconBg: 'from-orange-500 to-amber-600', icon: 'fa-bacon' },
    Miscellaneous: { bg: 'from-slate-50 to-gray-50', border: 'border-slate-200 hover:border-slate-400', iconBg: 'from-slate-500 to-gray-600', icon: 'fa-bowl-food' },
    Pasta: { bg: 'from-yellow-50 to-amber-50', border: 'border-yellow-200 hover:border-yellow-400', iconBg: 'from-yellow-500 to-amber-500', icon: 'fa-wheat-awn' },
    Pork: { bg: 'from-red-50 to-rose-50', border: 'border-red-200 hover:border-red-400', iconBg: 'from-red-400 to-rose-500', icon: 'fa-bacon' },
    Seafood: { bg: 'from-blue-50 to-cyan-50', border: 'border-blue-200 hover:border-blue-400', iconBg: 'from-blue-500 to-cyan-600', icon: 'fa-fish' },
    Side: { bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200 hover:border-emerald-400', iconBg: 'from-emerald-500 to-teal-600', icon: 'fa-carrot' },
    Starter: { bg: 'from-teal-50 to-cyan-50', border: 'border-teal-200 hover:border-teal-400', iconBg: 'from-teal-500 to-cyan-600', icon: 'fa-utensils' },
    Vegan: { bg: 'from-green-50 to-emerald-50', border: 'border-green-200 hover:border-green-400', iconBg: 'from-green-500 to-emerald-600', icon: 'fa-leaf' },
    Vegetarian: { bg: 'from-lime-50 to-green-50', border: 'border-lime-200 hover:border-lime-400', iconBg: 'from-lime-500 to-green-600', icon: 'fa-seedling' },
    default: { bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200 hover:border-emerald-400', iconBg: 'from-emerald-400 to-teal-500', icon: 'fa-utensils' }
  };
  const style = styles[name] || styles.default;
  const activeRing = isActive ? 'ring-2 ring-emerald-500 shadow-md scale-[1.02]' : '';
  const card = document.createElement('div');
  card.className = `category-card bg-gradient-to-br ${style.bg} rounded-xl p-3 border ${style.border} ${activeRing} cursor-pointer transition-all group`;
  card.setAttribute('data-category', name);
  card.innerHTML = `
    <div class="flex items-center gap-2.5">
      <div class="text-white w-9 h-9 bg-gradient-to-br ${style.iconBg} rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm">
        <i class="fa-solid ${style.icon}"></i>
      </div>
      <div>
        <h3 class="text-sm font-bold text-gray-900">${name}</h3>
      </div>
    </div>
  `;
  card.addEventListener('click', () => onClick(name));
  return card;
}
export function createFilterChip(label, isActive, onClick) {
  const btn = document.createElement('button');
  btn.className = `px-4 py-2 rounded-full font-medium text-sm whitespace-nowrap transition-all ${
    isActive ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
  }`;
  btn.textContent = label;
  btn.addEventListener('click', onClick);
  return btn;
}
export function createMealCard(meal, onClick) {
  let description = 'Delicious recipe to try!';
  if (meal.instructions) {
    if (Array.isArray(meal.instructions)) {
      description = meal.instructions[0] || description;
    } else if (typeof meal.instructions === 'string') {
      description = meal.instructions.substring(0, 100);
    }
  }
  const card = document.createElement('div');
  card.className = 'recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group flex flex-col h-full border border-gray-100';
  card.innerHTML = `
    <div class="relative h-48 overflow-hidden shrink-0">
      <img
        class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        src="${meal.thumbnail}"
        alt="${meal.name}"
        loading="lazy"
      />
      <!-- Floating Badges on the Image -->
     <!-- Floating Badges on the Image -->
      <div class="absolute bottom-3 left-3 flex gap-2">
        <span class="px-2 py-1 bg-white text-[11px] font-bold rounded text-gray-700 shadow flex items-center tracking-wide">
          <i class="fa-solid fa-tag text-emerald-600 mr-1.5"></i>${meal.category || 'Meal'}
        </span>
        ${meal.area ? `
        <span class="px-2 py-1 bg-white text-[11px] font-bold rounded text-gray-700 shadow flex items-center tracking-wide">
          <i class="fa-solid fa-globe text-blue-600 mr-1.5"></i>${meal.area}
        </span>` : ''}
      </div>
    
    <!-- Card Content -->
    <div class="p-4 flex flex-col flex-1">
      <h3 class="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1">
        ${meal.name}
      </h3>
      <p class="text-xs text-gray-500 mb-4 line-clamp-2 leading-relaxed">
        ${description}
      </p>
      
      <!-- Footer Icons -->
      <div class="flex items-center justify-between text-xs mt-auto pt-2 border-t border-gray-50">
        <span class="font-bold text-gray-700 flex items-center">
          <i class="fa-solid fa-utensils text-emerald-600 mr-1.5"></i>${meal.category || 'Meal'}
        </span>
        <span class="font-bold text-gray-500 flex items-center">
          <i class="fa-solid fa-globe text-blue-500 mr-1.5"></i>${meal.area || 'Intl.'}
        </span>
      </div>
    </div>
  `;

  card.addEventListener('click', () => onClick(meal.id));
  return card;
}