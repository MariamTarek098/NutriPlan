
const navLinks = document.querySelectorAll(".nav-link");
const sections = document.querySelectorAll(".tt");

const openButton = document.getElementById("header-menu-btn");
const closeButton = document.getElementById("sidebar-close-btn");

const sidebar = document.getElementById("sidebar");
const overlay = document.getElementById("sidebar-overlay");


 const mealDetailsSection = document.getElementById("meal-details");
 
// ===== Open sidebar =====
openButton.addEventListener("click", () => {
  sidebar.classList.add("open");
});

// ===== Close sidebar =====
function closeSidebar() {
  sidebar.classList.remove("open");
}

closeButton.addEventListener("click", () => {
  closeSidebar();
});
// ===== Close when clicking outside =====
document.addEventListener("click", (e) => {
  if (
    sidebar.classList.contains("open") &&
    !sidebar.contains(e.target) &&
    !openButton.contains(e.target)
  ) {
    closeSidebar();
  }
});


// ===== Nav links logic =====
navLinks.forEach((link, index) => {
  link.addEventListener("click", () => {
    // hide all sections
    sections.forEach((section) => section.classList.add("hidden"));

    // reset nav styles
    navLinks.forEach((nav) => {
      nav.classList.remove("bg-emerald-50", "text-emerald-700");
      nav.classList.add("text-gray-600");
    });

    // show matching section
    sections[index].classList.remove("hidden");

    // activate current nav
    link.classList.add("bg-emerald-50", "text-emerald-700");
    link.classList.remove("text-gray-600");

    // hide meal details section if open
    if (mealDetailsSection) mealDetailsSection.classList.add("hidden");

    // close sidebar on mobile
    closeSidebar();
  });
});



const logMeal = document.querySelector(".log-meal");
const scan = document.querySelector(".barcode-scanner");
const meal = document.querySelector(".meal ");

logMeal.addEventListener("click", () => {
  document.querySelector("#foodlog-section").classList.add("hidden");
  document.querySelector(".test").classList.remove("hidden");
});
scan.addEventListener("click", () => {
  document.querySelector("#foodlog-section").classList.add("hidden");
  document.querySelector("#products-section").classList.remove("hidden");
});

meal.addEventListener("click", () => {
  document.querySelector("#products-section").classList.add("hidden");
   document.querySelector(".test").classList.remove("hidden");
});










