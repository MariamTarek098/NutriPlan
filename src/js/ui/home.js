import { Api } from "./api.js";
import { showMealDetails } from "./details.js";
const api = new Api();

const areasContainer = document.getElementById("areas-buttons");
const categoryContainer = document.getElementById("categories-grid");
const recipesGrid = document.getElementById("recipes-grid");
const recipesCount = document.getElementById("recipes-count");
const gridBtn = document.getElementById("grid-view-btn");
const listBtn = document.getElementById("list-view-btn");
const searchInput = document.getElementById("search-input");
const loadingOverlay = document.getElementById("app-loading-overlay");
const meall = document.querySelector(".meal");

let selectedCategory = "";
let selectedArea = "";
let currentView = "grid"; 
let debounceTimer;

//  CATEGORY STYLES 
const categoryStyles = {
  Beef: {
    bg: "from-red-50 to-rose-50",
    iconBg: "from-red-400 to-red-500",
    icon: "fa-solid fa-drumstick-bite",
  },
  Chicken: {
    bg: "from-yellow-50 to-yellow-100",
    iconBg: "from-yellow-400 to-yellow-500",
    icon: "fa-solid fa-drumstick-bite",
  },
  Dessert: {
    bg: "from-pink-50 to-rose-50",
    iconBg: "from-pink-400 to-pink-500",
    icon: "fa-solid fa-cake-candles",
  },
  Lamb: {
    bg: "from-orange-50 to-amber-50",
    iconBg: "from-orange-400 to-amber-500",
    icon: "fa-solid fa-drumstick-bite",
  },
  Miscellaneous: {
    bg: "from-gray-50 to-gray-100",
    iconBg: "from-gray-400 to-gray-500",
    icon: "fa-solid fa-bowl-rice",
  },
  Pasta: {
    bg: "from-orange-50 to-orange-100",
    iconBg: "from-orange-400 to-orange-500",
    icon: "fa-solid fa-bowl-food",
  },
  Pork: {
    bg: "from-pink-50 to-pink-100",
    iconBg: "from-pink-400 to-pink-500",
    icon: "fa-solid fa-bacon",
  },
  Seafood: {
    bg: "from-blue-50 to-blue-100",
    iconBg: "from-blue-400 to-blue-500",
    icon: "fa-solid fa-fish",
  },
  Side: {
    bg: "from-teal-50 to-teal-100",
    iconBg: "from-teal-400 to-teal-500",
    icon: "fa-solid fa-bowl-rice",
  },
  Starter: {
    bg: "from-green-50 to-green-100",
    iconBg: "from-green-400 to-green-500",
    icon: "fa-solid fa-utensils",
  },
  Vegan: {
    bg: "from-lime-50 to-lime-100",
    iconBg: "from-lime-400 to-lime-500",
    icon: "fa-solid fa-leaf",
  },
  Vegetarian: {
    bg: "from-emerald-50 to-emerald-100",
    iconBg: "from-emerald-400 to-emerald-500",
    icon: "fa-solid fa-seedling",
  },
  Breakfast: {
    bg: "from-yellow-50 to-yellow-100",
    iconBg: "from-yellow-400 to-yellow-500",
    icon: "fa-solid fa-egg",
  },
  Goat: {
    bg: "from-orange-50 to-amber-50",
    iconBg: "from-orange-400 to-amber-500",
    icon: "fa-solid fa-drumstick-bite",
  },
};

//  LAYOUT SWITCH 
function updateRecipesLayout(view) {
  currentView = view;

  if (view === "grid") {
    // Remove any previous grid 
    recipesGrid.classList.remove("grid-cols-2", "grid-cols-6");
    recipesGrid.classList.add("grid", "grid-cols-4", "gap-3");
  } else {
    // Remove grid classes used for grid 
    recipesGrid.classList.remove("grid-cols-4");
    recipesGrid.classList.add("grid", "grid-cols-2", "gap-3");
  }
  gridBtn.classList.toggle("bg-white", view === "grid");
  gridBtn.classList.toggle("shadow-sm", view === "grid");
  listBtn.classList.toggle("bg-white", view === "list");
  listBtn.classList.toggle("shadow-sm", view === "list");
}

gridBtn.addEventListener("click", () => updateRecipesLayout("grid"));
listBtn.addEventListener("click", () => updateRecipesLayout("list"));

async function initApp() {
  try {
    loadingOverlay.style.display = "flex";
    await Promise.all([displayMeals(), displayAreas(), displayCategory()]);
  } catch (err) {
    console.error("Failed to load app data:", err);
  } finally {
    loadingOverlay.style.opacity = 0;
    setTimeout(() => {
      loadingOverlay.style.display = "none";
    }, 500);
  }
}
initApp();

//  MEALS 
async function displayMeals() {
  recipesGrid.innerHTML = `
    <div class="flex items-center justify-center py-12">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
    </div>
  `;

  try {
    const meals = await api.getMeals({
      category: selectedCategory,
      area: selectedArea,
    });

    if (!meals || meals.length === 0) {
      recipesGrid.innerHTML = `<p class="text-center text-red-500">No meals found.</p>`;
      recipesCount.textContent = "Showing 0 recipes";
      return;
    }

    renderMeals(meals);
  } catch (err) {
    recipesGrid.innerHTML = `<p class="text-center text-red-500">Failed to load meals.</p>`;
    recipesCount.textContent = "Showing 0 recipes";
    console.error("Error fetching meals:", err);
  }
}

function renderMeals(meals) {
  recipesCount.textContent = `Showing ${meals.length} recipes`;
  recipesGrid.innerHTML = "";

  meals.forEach((meal) => {
    const card = document.createElement("div");
    card.className =
      "recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group";

    card.innerHTML = `
      <div class="relative h-48 overflow-hidden">
        <img class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            src="${meal.image}" alt="${meal.name}" loading="lazy"/>
        <div class="absolute bottom-3 left-3 flex gap-2">
          <span class="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold rounded-full text-gray-700">${meal.category}</span>
          <span class="px-2 py-1 bg-emerald-500 text-xs font-semibold rounded-full text-white">${meal.area}</span>
        </div>
      </div>
      <div class="p-4">
        <h3 class="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1">${meal.name}</h3>
        <p class="text-xs text-gray-600 mb-3 line-clamp-2">${meal.instructions}</p>
        <div class="flex items-center justify-between text-xs">
          <span class="font-semibold text-gray-900"><i class="fa-solid fa-utensils text-emerald-600 mr-1"></i>${meal.category}</span>
          <span class="font-semibold text-gray-500"><i class="fa-solid fa-globe text-blue-500 mr-1"></i>${meal.area}</span>
        </div>
      </div>
    `;

card.addEventListener("click", async () => {
  const mealDetails = await api.getMealById(meal.id);

  showMealDetails(mealDetails);
});
    recipesGrid.appendChild(card);
  });
}


//  AREAS 
async function displayAreas() {
  try {
    const areas = await api.getAreas();
    areasContainer.innerHTML = "";

    const allBtn = document.createElement("button");
    allBtn.textContent = "All Recipes";
    allBtn.dataset.area = "";
    allBtn.className =
      "px-4 py-2 bg-emerald-600 text-white rounded-full font-medium text-sm whitespace-nowrap";
    areasContainer.appendChild(allBtn);

    if (!areas || areas.length === 0) {
      areasContainer.innerHTML += `<p class="text-sm text-gray-500 mt-2">No areas available.</p>`;
      return;
    }

    areas.forEach((area) => {
      const btn = document.createElement("button");
      btn.textContent = area.name || area; 
      btn.dataset.area = area.name || area;
      btn.className =
        "px-4 py-2 bg-gray-100 text-gray-700 rounded-full font-medium text-sm whitespace-nowrap hover:bg-gray-200 transition-all";
      areasContainer.appendChild(btn);
    });

    areasContainer.addEventListener("click", (e) => {
      const clicked = e.target.closest("button");
      if (!clicked) return;

      areasContainer.querySelectorAll("button").forEach((btn) => {
        btn.classList.remove("bg-emerald-600", "text-white");
        btn.classList.add("bg-gray-100", "text-gray-700");
      });

      clicked.classList.remove("bg-gray-100", "text-gray-700");
      clicked.classList.add("bg-emerald-600", "text-white");

      selectedArea = clicked.dataset.area;

      selectedCategory = "";
      categoryContainer.querySelectorAll(".category-card").forEach((c) => {
        c.classList.remove("border-emerald-400", "shadow-lg");
      });

      displayMeals();
    });
  } catch (err) {
    areasContainer.innerHTML = `<p class="text-red-500">Failed to load areas.</p>`;
    console.error("Error fetching areas:", err);
  }
}

//  CATEGORIES 
async function displayCategory() {
  try {
    const categories = await api.getCategories();
    categoryContainer.innerHTML = "";

    if (!categories || categories.length === 0) {
      categoryContainer.innerHTML = `<p class="text-red-500">No categories available.</p>`;
      return;
    }

    categories.forEach((item) => {
      const style = categoryStyles[item.name] || {};
      const card = document.createElement("div");

      card.className = `category-card bg-gradient-to-br ${style.bg || "bg-gray-200"} rounded-xl p-3 cursor-pointer border border-red-200 hover:border-red-400 hover:shadow-md`;
      card.innerHTML = `
        <div class="flex items-center gap-2">
          <div class="w-9 h-9 text-white rounded-lg flex items-center justify-center bg-gradient-to-br ${style.iconBg || "bg-gray-400"}">
            <i class="${style.icon || "fa-solid fa-utensils"}"></i>
          </div>
          <h3 class="text-sm font-bold">${item.name}</h3>
        </div>
      `;

      card.addEventListener("click", () => {
        selectedCategory = item.name;
        displayMeals();
        setActiveCategory(card);
      });

      categoryContainer.appendChild(card);
    });
  } catch (err) {
    categoryContainer.innerHTML = `<p class="text-red-500">Failed to load categories.</p>`;
    console.error("Error fetching categories:", err);
  }
}


function setActiveCategory(activeCard) {
  categoryContainer.querySelectorAll(".category-card").forEach((c) => {
    c.classList.remove("border-emerald-400", "shadow-lg");
  });

  activeCard.classList.add("border-emerald-400", "shadow-lg");
}

//  SEARCH 
searchInput.addEventListener("input", (e) => {
  const query = e.target.value.trim();
  clearTimeout(debounceTimer);

  debounceTimer = setTimeout(async () => {
    if (query) {
      const meals = await api.searchMeals(query);
      renderMeals(meals);
    } else {
      recipesGrid.innerHTML = "";
      recipesCount.textContent = "Showing 0 recipes";
    }
  }, 300);
});


displayMeals();
displayAreas();
displayCategory();


