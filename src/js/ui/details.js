import { Api } from "./api.js";
const api = new Api();

let latestNutrition = null;
let servings = 1;

export async function showMealDetails(meal) {
  const mealDetailsSection = document.getElementById("meal-details");

  mealDetailsSection.classList.remove("hidden");
  document.getElementById("recipes-grid").classList.add("hidden");
  const testEl = document.querySelector(".test");
  if (testEl) testEl.classList.add("hidden");

  mealDetailsSection.innerHTML = `
    <div class="max-w-7xl mx-auto">
      <button id="back-to-meals-btn" class="flex items-center gap-2 text-gray-600 hover:text-emerald-600 font-medium mb-6 transition-colors">
        <i class="fa-solid fa-arrow-left"></i>
        <span>Back to Recipes</span>
      </button>

      <div class="bg-white rounded-2xl shadow-lg overflow-hidden mb-8">
        <div class="relative h-80 md:h-96">
          <img src="${meal.image}" alt="${meal.name}" class="w-full h-full object-cover" />
          <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
          <div class="absolute bottom-0 left-0 right-0 p-8">
            <div class="flex items-center gap-3 mb-3">
              <span class="px-3 py-1 bg-emerald-500 text-white text-sm font-semibold rounded-full">${meal.category}</span>
              <span class="px-3 py-1 bg-blue-500 text-white text-sm font-semibold rounded-full">${meal.area}</span>
            </div>
            <h1 class="text-3xl md:text-4xl font-bold text-white mb-2">${meal.name}</h1>
            <div class="flex items-center gap-6 text-white/90">
              <span class="flex items-center gap-2"><i class="fa-solid fa-clock"></i><span>30 min</span></span>
              <span class="flex items-center gap-2"><i class="fa-solid fa-utensils"></i><span>4 servings</span></span>
              <span class="flex items-center gap-2">
                <i class="fa-solid fa-fire"></i>
                <span id="hero-calories">Calculating...</span>
              </span>
            </div>
          </div>
        </div>
      </div>
          <!-- Action Buttons -->
          <div class="flex flex-wrap gap-3 mb-8">
            <button
              id="log-meal-btn"
              class="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all"
              data-meal-id="${meal.id}"
            >
              <i class="fa-solid fa-clipboard-list"></i>
              <span>Log This Meal</span>
            </button>
          </div>
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div class="lg:col-span-2 space-y-8">
          <div class="bg-white rounded-2xl shadow-lg p-6">
            <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <i class="fa-solid fa-list-check text-emerald-600"></i> Ingredients
            </h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              ${meal.ingredients
                .map(
                  (item) => `
                <div class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-emerald-50 transition-colors">
                  <input type="checkbox" class="w-5 h-5 text-emerald-600 rounded border-gray-300"/>
                  <span class="text-gray-700"><span class="font-medium text-gray-900">${item.measure}</span> ${item.ingredient}</span>
                </div>
              `,
                )
                .join("")}
            </div>
          </div>

          <div class="bg-white rounded-2xl shadow-lg p-6">
            <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <i class="fa-solid fa-shoe-prints text-emerald-600"></i> Instructions
            </h2>
            <div class="space-y-4">
              ${meal.instructions
                .map(
                  (step, index) => `
                <div class="flex gap-4 p-4 rounded-xl hover:bg-gray-50">
                  <div class="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0">${index + 1}</div>
                  <p class="text-gray-700 leading-relaxed pt-2">${step}</p>
                </div>
              `,
                )
                .join("")}
            </div>
          </div>
          <div class="bg-white rounded-2xl shadow-lg p-6">
            <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <i class="fa-solid fa-video text-red-500"></i> Video Tutorial
            </h2>
            <div class="relative aspect-video rounded-xl overflow-hidden bg-gray-100">
              <iframe
                src="${meal.video ? meal.video.replace("watch?v=", "embed/") : ""}"
                class="absolute inset-0 w-full h-full"
                frameborder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowfullscreen
              ></iframe>
            </div>
          </div>
        </div>
       
        <div class="space-y-6">
          <div class="bg-white rounded-2xl shadow-lg p-6 sticky top-24">
            <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <i class="fa-solid fa-chart-pie text-emerald-600"></i> Nutrition Facts
            </h2>
            <div id="nutrition-facts-container">
               </div>
          </div>
        </div>
      </div>
    </div>
  `;
  
  document.getElementById("back-to-meals-btn").onclick = () => {
    testEl.classList.remove("hidden");
    mealDetailsSection.classList.add("hidden");

  };
  //  Modal  
  const modal = document.getElementById("meal-modal");
  const modalImg = document.getElementById("modal-meal-img");
  const modalName = document.getElementById("modal-meal-name");
  const closeModalBtn = document.getElementById("close-modal-btn");
  const cancelBtn = document.getElementById("cancel-btn");
  const confirmLogBtn = document.getElementById("confirm-log-btn");
  const logMealBtn = document.getElementById("log-meal-btn");

  logMealBtn.addEventListener("click", () => {
    modalImg.src = meal.image;
    modalName.textContent = meal.name;

    if (latestNutrition) {
      document.getElementById("modal-calories").textContent = Math.round(
        latestNutrition.perServing.calories,
      );

      document.getElementById("modal-protein").textContent =
        `${Math.round(latestNutrition.perServing.protein)}g`;

      document.getElementById("modal-carbs").textContent =
        `${Math.round(latestNutrition.perServing.carbs)}g`;

      document.getElementById("modal-fat").textContent =
        `${Math.round(latestNutrition.perServing.fat)}g`;
    }

    const servingsCountEl = document.getElementById("servings-count");
    const increaseBtn = document.getElementById("increase-servings");
    const decreaseBtn = document.getElementById("decrease-servings");

    servingsCountEl.textContent = servings;

    increaseBtn.addEventListener("click", () =>  {
      servings++;
      servingsCountEl.textContent = servings;
    });

    decreaseBtn.addEventListener("click", () =>  {
      if (servings > 1) {
        servings--;
        servingsCountEl.textContent = servings;
      }
    });

    modal.classList.remove("hidden");
    modal.classList.add("flex");
  });

[closeModalBtn, cancelBtn].forEach((btn) => {
  btn.addEventListener("click", () => {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  });
});

  // Confirm log button click

confirmLogBtn.addEventListener("click", () => {
  const mealObj = meal.log(servings, latestNutrition);

  const savedMeals = JSON.parse(localStorage.getItem("loggedMeals") || "[]");
  savedMeals.push(mealObj);
  localStorage.setItem("loggedMeals", JSON.stringify(savedMeals));

  Swal.fire({
    title: "Meal Logged!",
    text: `${meal.name} (${servings} serving${servings > 1 ? "s" : ""}) added. +${mealObj.calories} calories`,
    icon: "success",
    confirmButtonColor: "#2563eb",
  });

  addMealCardToUI(mealObj);
  updateLoggedItemsCountAndCalories();
  updateFoodLogDate();
  renderWeeklyOverview();

  modal.classList.add("hidden");
  modal.classList.remove("flex");
});


  //  Loading  
  const nutritionContainer = document.getElementById(
    "nutrition-facts-container",
  );
  nutritionContainer.innerHTML = `
    <p class="text-gray-500">Calculating nutrition...</p>
  `;

  // Call 
  const payload = {
    recipeName: meal.name,
    ingredients: meal.ingredients.map((i) => `${i.measure} ${i.ingredient}`),
  };

  try {
    const res = await api.analyzeNutrition(payload);
    if (res?.success) {
      latestNutrition = res.data;
      updateNutritionFacts(res.data);
    }
  } catch (err) {
    nutritionContainer.innerHTML = `<p class="text-red-500">Failed to load nutrition</p>`;
  }
}

function updateNutritionFacts(data) {
  const nutritionContainer = document.getElementById(
    "nutrition-facts-container",
  );
  const heroCaloriesEl = document.getElementById("hero-calories");
  const per = data.perServing;
  const total = data.totals;

  if (heroCaloriesEl)
    heroCaloriesEl.textContent = `${Math.round(per.calories)} cal/serving`;

  nutritionContainer.innerHTML = `
    <p class="text-sm text-gray-500 mb-4">Per serving</p>
    <div class="text-center py-4 mb-4 bg-linear-to-br from-emerald-50 to-teal-50 rounded-xl">
      <p class="text-sm text-gray-600">Calories per serving</p>
      <p class="text-4xl font-bold text-emerald-600 calories-value">${Math.round(per.calories)}</p>
      <p class="text-xs text-gray-500 mt-1 total-calories-value">Total: ${Math.round(total.calories)} cal</p>
    </div>

    <div class="space-y-4">
      ${renderbar("Protein", "emerald", per.protein, 50)}
      ${renderbar("Carbs", "blue", per.carbs, 300)}
      ${renderbar("Fat", "purple", per.fat, 70)}
      ${renderbar("Fiber", "orange", per.fiber, 30)}
      ${renderbar("Sugar", "pink", per.sugar, 50)}
    </div>

    
  `;
}
// Bars
function renderbar(label, color, value, dailyMax) {
  const percent = Math.min((value / dailyMax) * 100, 100);
  return `
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-2">
        <div class="w-3 h-3 rounded-full bg-${color}-500"></div>
        <span class="text-gray-700">${label}</span>
      </div>
      <span class="font-bold text-gray-900">${Math.round(value)}g</span>
    </div>
    <div class="w-full bg-gray-100 rounded-full h-2">
      <div class="bg-${color}-500 h-2 rounded-full" style="width: ${percent}%"></div>
    </div>
  `;
}

export function addMealCardToUI(mealObj) {
  const loggedList = document.getElementById("logged-items-list");

  // Remove empty state if exists
  const emptyState = loggedList.querySelector(".empty-state");
  if (emptyState) emptyState.remove();

  const mealCard = document.createElement("div");
  mealCard.className =
    "flex items-center justify-between bg-gray-50 rounded-2xl p-4 shadow-sm mb-3";

  mealCard.innerHTML = `
    <!-- Left -->
    <div class="flex items-center gap-4">
      <img src="${mealObj.image}" alt="${mealObj.name}" class="w-14 h-14 rounded-xl object-cover"/>
      <div>
        <h3 class="font-semibold text-gray-900">${mealObj.name}</h3>
        <div class="text-sm text-gray-500 flex items-center gap-2">
          <span>${mealObj.servings} serving${mealObj.servings > 1 ? "s" : ""}</span>
          <span class="w-1 h-1 bg-gray-400 rounded-full"></span>
          <span class="text-blue-600 cursor-pointer hover:underline">Recipe</span>
        </div>
        <p class="text-xs text-gray-400 mt-1">${mealObj.time}</p>
      </div>
    </div>

    <!-- Right -->
    <div class="flex items-center gap-4">
      <div class="text-right">
        <p class="text-emerald-600 font-bold text-lg">${mealObj.calories}</p>
        <p class="text-xs text-gray-400">kcal</p>
      </div>
      <button class="text-gray-400 hover:text-red-500 transition">
        <i class="fa-regular fa-trash-can text-lg"></i>
      </button>
    </div>
  `;

  // Delete meal
  mealCard.querySelector("button").addEventListener("click", () => {
    mealCard.remove();

    let savedMeals = JSON.parse(localStorage.getItem("loggedMeals") || "[]");
    savedMeals = savedMeals.filter((m) => m.id !== mealObj.id);
    localStorage.setItem("loggedMeals", JSON.stringify(savedMeals));

    updateEmptyState();
    updateLoggedItemsCountAndCalories();
  });

  loggedList.appendChild(mealCard);
  updateEmptyState();
  updateLoggedItemsCountAndCalories();
}

//  Empty State
export function updateEmptyState() {
  const loggedList = document.getElementById("logged-items-list");
  const emptyStateExists = loggedList.querySelector(".empty-state");

  if (!loggedList.children.length) {
    if (!emptyStateExists) {
      const emptyDiv = document.createElement("div");
      emptyDiv.className = "empty-state text-center py-8 text-gray-500";
      emptyDiv.innerHTML = `
        <i class="fa-solid fa-utensils text-4xl mb-3 text-gray-300"></i>
        <p class="font-medium">No meals logged today</p>
        <p class="text-sm">Add meals from the Meals page or scan products</p>
      `;
      loggedList.appendChild(emptyDiv);
    }
  } else if (emptyStateExists) {
    emptyStateExists.remove();
  }
}

// Logged and Nutrition 
export function updateLoggedItemsCountAndCalories() {
  // Logged items count
  const loggedList = document.getElementById("logged-items-list");
  const count = loggedList
    ? loggedList.querySelectorAll(".flex.items-center.justify-between").length
    : 0;

  const header = document.querySelector("#foodlog-today-section h4");
  if (header) header.textContent = `Logged Items (${count})`;

  // Totals
  const savedMeals = JSON.parse(localStorage.getItem("loggedMeals") || "[]");
  let totalCalories = 0,
    totalProtein = 0,
    totalCarbs = 0,
    totalFat = 0;

  for (const m of savedMeals) {
    totalCalories += m.calories || 0;
    totalProtein += m.protein || 0;
    totalCarbs += m.carbs || 0;
    totalFat += m.fat || 0;
  }

  // Calories
  updatebar("emerald", totalCalories, 2000, `${totalCalories} / 2000 kcal`);

  // Protein
  updatebar("blue", totalProtein, 50, `${totalProtein} / 50 g`);

  // Carbs
  updatebar("amber", totalCarbs, 250, `${totalCarbs} / 250 g`);

  // Fat
  updatebar("purple", totalFat, 65, `${totalFat} / 65 g`);
}

function updatebar(color, value, max, labelText) {
  const label = document.querySelector(
    `#foodlog-today-section .bg-${color}-50 span.text-sm.text-gray-500`,
  );
  const bar = document.querySelector(
    `#foodlog-today-section .bg-${color}-50 .bg-${color}-500`,
  );

  if (label) label.textContent = labelText;
  if (bar) bar.style.width = Math.min((value / max) * 100, 100) + "%";
}

function initFoodLog() {
  const loggedList = document.getElementById("logged-items-list");

  if (!loggedList) return;

  const savedMeals = JSON.parse(localStorage.getItem("loggedMeals") || "[]");

  if (savedMeals.length === 0) {
    updateEmptyState();
  } else {

    savedMeals.forEach((meal) => {
      addMealCardToUI(meal);
    });
  }

  updateLoggedItemsCountAndCalories();
  updateFoodLogDate();
  renderWeeklyOverview();
}

initFoodLog();

//  Food Date
export function updateFoodLogDate() {
  const dateEl = document.getElementById("foodlog-date");
  if (!dateEl) return;

  const today = new Date();
  dateEl.textContent = today.toLocaleDateString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
}

// Weekly Overview chart
export function renderWeeklyOverview() {
  const chartEl = document.getElementById("weekly-chart");
  if (!chartEl) return;

  const savedMeals = JSON.parse(localStorage.getItem("loggedMeals") || "[]");
  const now = new Date();
  const daysData = [];

  let hasAnyCalories = false; 

  // last 7 days
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);

    const dayStr = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString(undefined, { weekday: "short" });
    const dateNum = d.getDate();

    let total = 0;
    let items = 0;

    for (const meal of savedMeals) {
      const mealDate = meal.timeISO?.slice(0, 10) || meal.loggedDate;
      if (mealDate === dayStr) {
        total += meal.calories || 0;
        items++;
      }
    }

    if (total > 0) hasAnyCalories = true;

    daysData.push({ label, dateNum, total, items, isToday: i === 0 });
  }

  if (!hasAnyCalories && savedMeals.length) {
    let totalCalories = 0;
    let totalItems = 0;
    for (const m of savedMeals) {
      totalCalories += m.calories || 0;
      totalItems++;
    }
    const today = daysData[6];
    today.total = totalCalories;
    today.items = totalItems;
  }

  chartEl.innerHTML = `
    <div class="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 max-w-4xl w-full mx-auto">
      <div class="grid grid-cols-7 gap-4 text-center">
        ${daysData
          .map((d) => {
            const totalText = d.total > 0 ? d.total : "0";
            const kcalClass =
              d.total > 0
                ? "text-emerald-600 font-bold text-xl mt-2"
                : "text-gray-300 font-bold text-lg mt-2";
            const kcalLabelClass =
              d.total > 0
                ? "text-emerald-600 text-sm"
                : "text-gray-300 text-sm";

            return `
              <div class="${d.isToday ? "bg-indigo-50 rounded-2xl py-3" : ""}">
                <p class="text-sm text-gray-500">${d.label}</p>
                <p class="font-semibold text-gray-900">${d.dateNum}</p>
                <p class="${kcalClass}">${totalText}</p>
                <p class="${kcalLabelClass}">kcal</p>
                ${d.items ? `<p class="text-xs text-gray-400 mt-1">${d.items} items</p>` : ""}
              </div>
            `;
          })
          .join("")}
      </div>
    </div>
  `;
}
