import { updateEmptyState } from "./details.js";
import { Api } from "./api.js";

const api = new Api();

const searchInput = document.getElementById("product-search-input");
const searchBtn = document.getElementById("search-product-btn");
const barcodeInput = document.getElementById("barcode-input");
const barcodeBtn = document.getElementById("lookup-barcode-btn");

const productsGrid = document.getElementById("products-grid");
const productsCount = document.getElementById("products-count");
const productCategoryBtns = document.querySelectorAll(".product-category-btn");

const nutriFilterBtns = document.querySelectorAll(".nutri-score-filter");


let allProducts = []; 
let activeNutriGrade = ""; 

//  Loading 
function showLoading() {
  productsGrid.innerHTML = `
    <div class="flex items-center justify-center py-12">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
    </div>
  `;
}

//  Render Products 
function renderProducts(products) {
  productsGrid.innerHTML = "";

  if (!products.length) {
    productsGrid.innerHTML = `<p class="text-center text-red-500">No products found.</p>`;
    productsCount.textContent = "Showing 0 products";
    return;
  }

  productsCount.textContent = `Showing ${products.length} products`;

  products.forEach((product) => {
    const card = document.createElement("div");
    card.className =
      "product-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group";

    card.innerHTML = `
      <div class="relative h-40 bg-gray-100 flex items-center justify-center overflow-hidden">
        <img
          class="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300"
          src="${product.image}"
          alt="${product.name}"
          loading="lazy"
        />

        ${
          product.nutritionGrade
            ? `<div class="absolute top-2 left-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded uppercase">
                Nutri-Score ${product.nutritionGrade}
              </div>`
            : ""
        }

        ${
          product.novaGroup
            ? `<div class="absolute top-2 right-2 bg-lime-500 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center">
                ${product.novaGroup}
              </div>`
            : ""
        }
      </div>

      <div class="p-4">
        <p class="text-xs text-emerald-600 font-semibold mb-1 truncate">
          ${product.brand}
        </p>

        <h3 class="font-bold text-gray-900 mb-2 line-clamp-2">
          ${product.name}
        </h3>

        <div class="flex items-center gap-3 text-xs text-gray-500 mb-3">
          <span><i class="fa-solid fa-weight-scale mr-1"></i>250g</span>
          <span><i class="fa-solid fa-fire mr-1"></i>${product.calories} kcal/100g</span>
        </div>

        <div class="grid grid-cols-4 gap-1 text-center">
          <div class="bg-emerald-50 rounded p-1.5">
            <p class="text-xs font-bold text-emerald-700">${product.protein}g</p>
            <p class="text-[10px] text-gray-500">Protein</p>
          </div>
          <div class="bg-blue-50 rounded p-1.5">
            <p class="text-xs font-bold text-blue-700">${product.carbs}g</p>
            <p class="text-[10px] text-gray-500">Carbs</p>
          </div>
          <div class="bg-purple-50 rounded p-1.5">
            <p class="text-xs font-bold text-purple-700">${product.fat}g</p>
            <p class="text-[10px] text-gray-500">Fat</p>
          </div>
          <div class="bg-orange-50 rounded p-1.5">
            <p class="text-xs font-bold text-orange-700">${product.sugar}g</p>
            <p class="text-[10px] text-gray-500">Sugar</p>
          </div>
        </div>
      </div>
    `;

    //  click to show modal
    card.addEventListener("click", () => {
      showProductDetailsModal(product);
    });

    productsGrid.appendChild(card);
  });
}

function getNutriScoreText(grade) {
  if (!grade) return "Not available";

  switch (grade.toLowerCase()) {
    case "a":
      return "Excellent";
    case "b":
      return "Good";
    case "c":
      return "Average";
    case "d":
      return "Poor";
    case "e":
      return "Very Poor";
    default:
      return "Unknown";
  }
}

function getBarWidth(value, max) {
  const percent = Math.min((value / max) * 100, 100); 
  return percent + "%";
}

//  Product Details 
function showProductDetailsModal(product) {
  const existingModal = document.getElementById("product-details-modal");
  if (existingModal) existingModal.remove();

  // Create modal 
  const modal = document.createElement("div");
  modal.id = "product-details-modal";
  modal.className =
    "fixed inset-0 bg-black/50 flex items-center justify-center z-50";

  // Modal content
  modal.innerHTML = `
    <div class="bg-white rounded-2xl max-w-2xl w-full shadow-2xl relative max-h-[90vh] flex flex-col overflow-hidden">
      <button id="close-modal-top" class="absolute top-4 right-4 z-10 text-gray-400 hover:text-gray-800 text-2xl font-bold">&times;</button>

      <div class="flex gap-6 p-6 bg-white">
        <img src="${product.image}" alt="${product.name}" class="w-32 h-32 object-contain rounded-xl bg-gray-50" />
        <div class="flex-1">
          <p class="text-sm text-emerald-600 font-semibold">${product.brand || ""}</p>
          <h2 class="text-2xl font-bold text-gray-900">${product.name}</h2>
          <p class="text-sm text-gray-500 mt-1">300g</p>
          <div class="flex gap-3 mt-4">
            <div class="flex items-center gap-2 bg-red-100 text-red-700 px-3 py-1 rounded-xl text-sm font-semibold">
              <span class="bg-red-600 text-white px-2 py-0.5 rounded-lg">${product.nutritionGrade?.toUpperCase() || "N/A"}</span>
              <div>
                <p>Nutri-Score</p>
                <p>${getNutriScoreText(product.nutritionGrade)}</p>
              </div>
            </div>
            <div class="flex items-center gap-2 bg-orange-100 text-orange-700 px-3 py-1 rounded-xl text-sm font-semibold">
              <span class="bg-orange-600 text-white px-2 py-0.5 rounded-lg">${product.novaGroup || "N/A"}</span>
              <div>
                <p>NOVA</p>
                <p>Processed</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="flex-1 overflow-y-auto px-6 pb-6">
        <div class="bg-emerald-50 rounded-2xl p-6 mt-6">
          <p class="text-sm text-gray-500 mb-1">Nutrition Facts (per 100g)</p>
          <p class="text-5xl font-extrabold text-gray-900 text-center">${product.calories}</p>
          <p class="text-center text-gray-500 mb-6">Calories</p>
          <div class="space-y-4">
            ${renderMacroBar("Protein", product.protein, 20, "emerald")}
            ${renderMacroBar("Carbs", product.carbs, 100, "blue")}
            ${renderMacroBar("Fat", product.fat, 30, "purple")}
            ${renderMacroBar("Sugar", product.sugar, 50, "orange")}
          </div>
          <div class="grid grid-cols-3 gap-4 text-center mt-6 text-sm">
            <div><p class="font-bold">${product.saturatedFat}g</p><p class="text-gray-500">Saturated Fat</p></div>
            <div><p class="font-bold">${product.fiber}g</p><p class="text-gray-500">Fiber</p></div>
            <div><p class="font-bold">${product.salt}g</p><p class="text-gray-500">Salt</p></div>
          </div>
        </div>

        <div class="bg-gray-50 rounded-xl p-4 mt-6">
          <h3 class="font-bold mb-2">Ingredients</h3>
          <p class="text-sm text-gray-600">${product.ingredients || "Not available"}</p>
        </div>

        <div class="bg-red-50 border border-red-200 rounded-xl p-4 mt-4">
          <h3 class="font-bold text-red-700 mb-1">Allergens</h3>
          <p class="text-sm text-red-600">${product.allergens || "None"}</p>
        </div>

        <div class="flex gap-4 mt-6">
          <button class="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-bold">+ Log This Food</button>
          <button id="close-modal-bottom" class="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 rounded-xl font-bold">Close</button>
        </div>
      </div>
    </div>
  `;

  //  bars
  function renderMacroBar(label, value, max, color) {
    return `
      <div>
        <div class="flex justify-between text-sm font-semibold">
          <span class="text-${color}-600">${label}</span>
          <span>${value}g</span>
        </div>
        <div class="h-2 bg-gray-200 rounded-full">
          <div class="h-2 bg-${color}-500 rounded-full" style="width: ${getBarWidth(value, max)}"></div>
        </div>
      </div>`;
  }

  const logButton = modal.querySelector("button.flex-1.bg-emerald-600");
  logButton.addEventListener("click", () => {
    showToast(`${product.name} logged to your daily intake!`);

    const now = new Date();
    const productObj = {
      id: Date.now(),
      name: product.name,
      image: product.image || "https://via.placeholder.com/60",
      calories: product.calories || 0,
      protein: product.protein || 0,
      carbs: product.carbs || 0,
      fat: product.fat || 0,
      sugar: product.sugar || 0,
      time: now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      timeISO: now.toISOString(),
      type: "product",
    };

    const savedMeals = JSON.parse(localStorage.getItem("loggedMeals") || "[]");
    savedMeals.push(productObj);
    localStorage.setItem("loggedMeals", JSON.stringify(savedMeals));

  
      renderProductCardFallback(productObj);
    

    modal.remove();
    updateEmptyState();
  });

  function renderProductCardFallback(item) {
    const loggedList = document.getElementById("logged-items-list");
    const emptyState = loggedList.querySelector(".empty-state");
    if (emptyState) emptyState.remove();

    const productCard = document.createElement("div");
    productCard.className =
      "flex items-center justify-between bg-gray-50 rounded-2xl p-4 shadow-sm mb-3";
    productCard.innerHTML = `
      <div class="flex items-center gap-4">
        <img src="${item.image}" alt="${item.name}" class="w-14 h-14 rounded-xl object-cover" />
        <div>
          <h3 class="font-semibold text-gray-900">${item.name}</h3>
          <div class="text-sm text-gray-500 flex items-center gap-2">
            <span>100g</span>
            <span class="w-1 h-1 bg-gray-400 rounded-full"></span>
            <span class="text-blue-600 cursor-pointer hover:underline">Product</span>
          </div>
          <p class="text-xs text-gray-400 mt-1">${item.time}</p>
        </div>
      </div>
      <div class="flex items-center gap-4">
        <div class="text-right">
          <p class="text-emerald-600 font-bold text-lg">${item.calories}</p>
          <p class="text-xs text-gray-400">kcal</p>
        </div>
        <button class="text-gray-400 hover:text-red-500 transition"><i class="fa-regular fa-trash-can text-lg"></i></button>
      </div>`;

    productCard.querySelector("button").addEventListener("click", () => {
      productCard.remove();
      let saved = JSON.parse(localStorage.getItem("loggedMeals") || "[]");
      saved = saved.filter((m) => m.id !== item.id);
      localStorage.setItem("loggedMeals", JSON.stringify(saved));
      updateEmptyState();
      
    });
    loggedList.appendChild(productCard);
  }

  document.body.appendChild(modal);

  document
    .getElementById("close-modal-top")
    .addEventListener("click", () => modal.remove());
  document
    .getElementById("close-modal-bottom")
    .addEventListener("click", () => modal.remove());
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.remove();
  });
}

function showToast(message) {
  const container = document.getElementById("toast-container");
  if (!container) {
    console.warn("Toast container not found!");
    return;
  }

  const toast = document.createElement("div");
  toast.className =
    "bg-emerald-600 text-white px-4 py-3 rounded-lg shadow-lg font-semibold animate-slide-in";
  toast.textContent = message;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.addEventListener("transitionend", () => toast.remove());
  }, 3000);
}

//  Search 
async function searchProducts(query) {
  if (!query) return;

  productsCount.textContent = "Searching...";
  showLoading();

  const products = await api.getProducts(query);

  allProducts = products; 
  activeNutriGrade = ""; 

  renderProducts(products);
}

//  Search Button 
searchBtn.addEventListener("click", async () => {
  const query = searchInput.value.trim();
  await searchProducts(query);
});

//  Category Buttons 
productCategoryBtns.forEach((btn) => {
  btn.addEventListener("click", async () => {
    const query = btn.textContent.trim();
    if (!query) return;
    await searchProducts(query);
  });
});

//  NutriScore Filtering 
function applyNutriScoreFilter(grade) {
  activeNutriGrade = grade;

  const filtered = !grade
    ? allProducts
    : allProducts.filter(
        (p) => p.nutritionGrade && p.nutritionGrade.toLowerCase() === grade,
      );

  renderProducts(filtered);
}

//  Nutri Button  
nutriFilterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const grade = btn.textContent.trim().toLowerCase();
    const finalGrade = grade === "all" ? "" : grade;

    applyNutriScoreFilter(finalGrade);
  });
});

barcodeBtn.addEventListener("click", async () => {
  const barcode = barcodeInput.value.trim();
  if (!barcode) return;

  productsCount.textContent = "Searching...";
  showLoading();

  try {
    // Fetch product by barcode
    const product = await api.getProductById(barcode);

    showProductDetailsModal(product);
  } catch (err) {
    console.error(err);
    productsGrid.innerHTML = `<p class="text-center text-red-500">Error fetching product.</p>`;
  }
});

// Today's Nutrition for products 
function updateProductNutrition() {
  const savedMeals = JSON.parse(localStorage.getItem("loggedMeals") || "[]");
  const products = savedMeals.filter((item) => item.type === "product");
  let totalCalories = 0,
    totalProtein = 0,
    totalCarbs = 0,
    totalFat = 0;
  for (const p of products) {
    totalCalories += p.calories || 0;
    totalProtein += p.protein || 0;
    totalCarbs += p.carbs || 0;
    totalFat += p.fat || 0;
  }
  const caloriesLabel = document.querySelector(
    "#product-nutrition-summary .bg-emerald-50 span.text-sm.text-gray-500",
  );
  if (caloriesLabel) {
    caloriesLabel.textContent = `${totalCalories} / 2000 kcal`;
  }
  const caloriesBar = document.querySelector(
    "#product-nutrition-summary .bg-emerald-50 .bg-emerald-500",
  );
  if (caloriesBar) {
    const percent = Math.min((totalCalories / 2000) * 100, 100);
    caloriesBar.style.width = percent + "%";
  }
  // Protein
  const proteinLabel = document.querySelector(
    "#product-nutrition-summary .bg-blue-50 span.text-sm.text-gray-500",
  );
  if (proteinLabel) {
    proteinLabel.textContent = `${totalProtein} / 50 g`;
  }
  const proteinBar = document.querySelector(
    "#product-nutrition-summary .bg-blue-50 .bg-blue-500",
  );
  if (proteinBar) {
    const percent = Math.min((totalProtein / 50) * 100, 100);
    proteinBar.style.width = percent + "%";
  }
  // Carbs
  const carbsLabel = document.querySelector(
    "#product-nutrition-summary .bg-amber-50 span.text-sm.text-gray-500",
  );
  if (carbsLabel) {
    carbsLabel.textContent = `${totalCarbs} / 250 g`;
  }
  const carbsBar = document.querySelector(
    "#product-nutrition-summary .bg-amber-50 .bg-amber-500",
  );
  if (carbsBar) {
    const percent = Math.min((totalCarbs / 250) * 100, 100);
    carbsBar.style.width = percent + "%";
  }
  // Fat
  const fatLabel = document.querySelector(
    "#product-nutrition-summary .bg-purple-50 span.text-sm.text-gray-500",
  );
  if (fatLabel) {
    fatLabel.textContent = `${totalFat} / 65 g`;
  }
  const fatBar = document.querySelector(
    "#product-nutrition-summary .bg-purple-50 .bg-purple-500",
  );
  if (fatBar) {
    const percent = Math.min((totalFat / 65) * 100, 100);
    fatBar.style.width = percent + "%";
  }
}

// Product Weekly Overview
function renderProductWeeklyOverview() {
  const chartEl = document.getElementById("product-weekly-chart");
  if (!chartEl) return;

  const savedMeals = JSON.parse(localStorage.getItem("loggedMeals") || "[]");
  const products = savedMeals.filter((item) => item.type === "product");

  const now = new Date();
  const daysData = [];
  // track 
  let hasAnyCalories = false;

  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);

    const dayStr = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString(undefined, { weekday: "short" });
    const dateNum = d.getDate();

    let total = 0;
    let items = 0;

    for (const entry of products) {
      const entryDate = entry.timeISO?.slice(0, 10) || entry.loggedDate;
      if (entryDate === dayStr) {
        total += entry.calories || 0;
        items++;
      }
    }

    if (total > 0) hasAnyCalories = true;

    daysData.push({ label, dateNum, total, items, isToday: i === 0 });
  }

  if (!hasAnyCalories && products.length) {
    let totalCalories = 0;
    let totalItems = 0;
    for (const m of products) {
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

// Auto update 
function initApp() {
  updateProductNutrition();
  renderProductWeeklyOverview();
}

initApp();