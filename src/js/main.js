//! ===========  Selectors  =========== //

//? ======= searchInput-meals  =============//
const searchInput = document.getElementById("search-input");

//? ======= Nav-links  ==============//
const mealsLink = document.getElementById("meals-link");
const productsLink = document.getElementById("products-link");
const foodLogLink = document.getElementById("foodlog-link");

//? ======= main-sections  ==============//
const searchFiltersSection = document.getElementById("search-filters-section");
const mealCategoriesSection = document.getElementById(
  "meal-categories-section",
);
const allRecipesSection = document.getElementById("all-recipes-section");
const productsSection = document.getElementById("products-section");
const foodLogSection = document.getElementById("foodlog-section");

//? ======= main-sections  ==============//
const productSearchInput = document.getElementById("product-search-input");
const searchProductBtn = document.getElementById("search-product-btn");

//? ======= prodct-search   ==============//
const productsGrid = document.getElementById("products-grid");
const productsCount = document.getElementById("products-count");

//? ======= buttons =============== //
const backToMealsBtn = document.getElementById("back-to-meals-btn");
const closeProductModalBtn = document.getElementById("close-product-modal");
const closeProductModalXBtn = document.getElementById("close-product-modal-x");
const logMealBtn = document.getElementById("log-meal-btn");

const barcodeInput = document.getElementById("barcode-input");
const lookupBarcodeBtn = document.getElementById("lookup-barcode-btn");

//! ===========  Variables  =========== //

let mealsList = [];
let categoriesList = [];
let areasList = [];
let productsList = [];
//? ======= Food Log-LocalStorage  ==============//
let foodLog = JSON.parse(localStorage.getItem("foodLog")) || [];
//? ======= currently selected meal  ==============//
let currentMeal = null;
//? ======= Currently selected product  ==============//
let currentProduct = null;

//! ========= Initialization  ========= //

getMeals();
getCategories();
getArea();

//! ======= Event-listeners  ========  //

//? ======= search-meals ==============//
searchInput.addEventListener("input", function () {
  searchMeals(searchInput.value);
});

//? ======= navigation ==============//
mealsLink.addEventListener("click", showMealsPage);
productsLink.addEventListener("click", showProductsPage);
foodLogLink.addEventListener("click", showFoodLogPage);

//? =======  search products by name ==============//
searchProductBtn.addEventListener("click", function () {
  searchProducts(productSearchInput.value);
});

//? =======   Back to meals page ==============//
backToMealsBtn.addEventListener("click", backToMeals);

//? =======  close Product Modal ==============//
closeProductModalBtn.addEventListener("click", closeProductModal);
closeProductModalXBtn.addEventListener("click", closeProductModal);

//? =======  Log current meal ==============//
logMealBtn.addEventListener("click", function () {
  if (!currentMeal) return;

  addMealToFoodLog(currentMeal);

  Swal.fire({
    icon: "success",
    title: "Meal Logged!",
    html: `<p>${currentMeal.name} has been added to your daily log.</p>`,
    timer: 2000,
    timerProgressBar: true,
    showConfirmButton: false,
  });
});

//? ======= search product by barcode==============//
lookupBarcodeBtn.addEventListener("click", function () {
  const barcode = barcodeInput.value.trim();

  if (!barcode) return;

  searchByBarcode(barcode);
});

//! ======================================= api getFunctions  ================================= //

//? ==================  getMeals  ======================= //

async function getMeals() {
  showLoading();
  try {
    const response = await fetch(
      "https://nutriplan-api.vercel.app/api/meals/search?q=chicken&page=1&limit=25",
    );

    const res = await response.json();

    mealsList = res.results;

    displayMeals();
  } catch (error) {
    console.log(error);
  } finally {
    hideLoading();
  }
}

//? ==================  getCategories ======================= //

async function getCategories() {
  showLoading();
  try {
    const response = await fetch(
      "https://nutriplan-api.vercel.app/api/meals/categories",
    );

    const res = await response.json();

    categoriesList = res.results;

    displayCategories();
  } catch (error) {
    console.log(error);
  } finally {
    hideLoading();
  }
}

//? ==================  filterMeals-category ======================= //

async function filterMeals(category) {
  showLoading();
  try {
    const response = await fetch(
      `https://nutriplan-api.vercel.app/api/meals/filter?category=${category}&page=1&limit=25`,
    );

    const res = await response.json();

    mealsList = res.results;

    displayMeals();
  } catch (error) {
    console.log(error);
  } finally {
    hideLoading();
  }
}

//? ==================   getArea   ======================= //

async function getArea() {
  showLoading();
  try {
    const response = await fetch(
      "https://nutriplan-api.vercel.app/api/meals/areas",
    );

    const res = await response.json();

    areasList = res.results;

    displayAreas();
  } catch (error) {
    console.log(error);
  } finally {
    hideLoading();
  }
}

//? ==================  filterMeals-area ======================= //

async function filterMealsByArea(area) {
  showLoading();
  try {
    const response = await fetch(
      `https://nutriplan-api.vercel.app/api/meals/filter?area=${area}&page=1&limit=25`,
    );

    const res = await response.json();

    mealsList = res.results;

    displayMeals();
  } catch (error) {
    console.log(error);
  } finally {
    hideLoading();
  }
}

//? ==================  getMealDetails ======================= //

async function getMealDetails(id) {
  showLoading();
  try {
    const response = await fetch(
      `https://nutriplan-api.vercel.app/api/meals/${id}`,
    );

    const res = await response.json();

    displayMealDetails(res.result);
  } catch (error) {
    console.log(error);
  } finally {
    hideLoading();
  }
}

//? ================== Search Products ======================= //\

async function searchProducts(query) {
  showLoading();
  try {
    const response = await fetch(
      `https://nutriplan-api.vercel.app/api/products/search?q=${query}&page=1&limit=24`,
    );

    const res = await response.json();

    productsList = res.results;

    displayProducts();
  } catch (error) {
    console.log(error);
  } finally {
    hideLoading();
  }
}

//? ================== Get Product Details-barcode ======================= //

async function getProductDetails(barcode) {
  try {
    const response = await fetch(
      `https://nutriplan-api.vercel.app/api/products/barcode/${barcode}`,
    );

    const res = await response.json();

    console.log(res);

    displayProductDetails(res.result);
  } catch (error) {
    console.log(error);
  }
}

//! =======================================   Functions  ========================================== //

//? ==================  displayMeals  ======================= //

function displayMeals() {
  const recipesGrid = document.getElementById("recipes-grid");

  let cartona = "";
  for (let i = 0; i < mealsList.length; i++) {
    let meal = mealsList[i];
    cartona += `
            <!-- Recipes will be loaded here by JavaScript -->
            <div
              class="recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group"
              data-meal-id="${meal.id}"
            >
              <div class="relative h-48 overflow-hidden">
                <img
                  class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  src="${meal.thumbnail}"
                  alt="Teriyaki Chicken Casserole"
                  loading="lazy"
                />
                <div class="absolute bottom-3 left-3 flex gap-2">
                  <span
                    class="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold rounded-full text-gray-700"
                  >
                    ${meal.category}
                  </span>
                  <span
                    class="px-2 py-1 bg-emerald-500 text-xs font-semibold rounded-full text-white"
                  >
                   ${meal.area}
                  </span>
                </div>
              </div>
              <div class="p-4">
                <h3
                  class="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1"
                >
                  ${meal.name}
                </h3>
                <p class="text-xs text-gray-600 mb-3 line-clamp-2">
                   ${meal.instructions?.[0] || ""}
                </p>
                <div class="flex items-center justify-between text-xs">
                  <span class="font-semibold text-gray-900">
                    <i class="fa-solid fa-utensils text-emerald-600 mr-1"></i>
                    ${meal.category}
                  </span>
                  <span class="font-semibold text-gray-500">
                    <i class="fa-solid fa-globe text-blue-500 mr-1"></i>
                   ${meal.area}
                  </span>
                </div>
              </div>
            </div>
          
    `;
  }
  recipesGrid.innerHTML = cartona;

  document.querySelectorAll(".recipe-card").forEach(function (card) {
    card.addEventListener("click", function () {
      getMealDetails(card.dataset.mealId);
    });
  });

  document.getElementById("recipes-count").textContent =
    `Showing ${mealsList.length} recipes`;
}

//? ==================  displayCategories ======================= //

function displayCategories() {
  const categoriesContainer = document.getElementById("categories-grid");

  let cartona = "";

  for (let i = 0; i < categoriesList.length; i++) {
    let category = categoriesList[i];
    cartona += `
                 <div
                     class="category-card bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-3 border border-emerald-200 hover:border-emerald-400 hover:shadow-md cursor-pointer transition-all group"
                     data-category="${category.name}"
                 >
                 <div class="flex items-center gap-2.5">
                 <div class="text-white w-9 h-9  from-emerald-400 to-green-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm" >
                   <img
                   src="${category.thumbnail}"
                   alt="${category.name}"
                   class="w-6 h-6 object-contain"
                   />
                </div>
                
                <div>
                    <h3 class="text-sm font-bold text-gray-900">
                    ${category.name}
                    </h3>
               </div>
               </div>
               </div>
        `;
  }

  categoriesContainer.innerHTML = cartona;

  document.querySelectorAll(".category-card").forEach(function (card) {
    card.addEventListener("click", function () {
      filterMeals(card.dataset.category);
    });
  });
}

//? ==================   displayAreas   ======================= //

function displayAreas() {
  const areasContainer = document.getElementById("areas-container");

  let cartona = `
                <button
                   class="area-btn px-4 py-2 bg-emerald-600 text-white rounded-full font-medium text-sm whitespace-nowrap hover:bg-emerald-700 transition-all"
                   data-area="all"
                >
                   All Recipes
                </button>
`;

  for (let i = 0; i < areasList.length; i++) {
    let area = areasList[i];

    cartona += `
            <button
              class="area-btn px-4 py-2 bg-gray-100 text-gray-700 rounded-full font-medium text-sm whitespace-nowrap hover:bg-gray-200 transition-all"
               data-area="${area.name}" 
              >
              ${area.name}
            </button>
        `;
  }

  areasContainer.innerHTML = cartona;

  document.querySelectorAll(".area-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (btn.dataset.area === "all") {
        getMeals();
      } else {
        filterMealsByArea(btn.dataset.area);
      }
    });
  });
}

//? ================== displayMealDetails ======================= //

function displayMealDetails(meal) {
  currentMeal = meal;

  document.getElementById("all-recipes-section").classList.add("hidden");
  document.getElementById("meal-details").classList.remove("hidden");
  document.getElementById("meal-image").src = meal.thumbnail;
  document.getElementById("meal-image").alt = meal.name;
  document.getElementById("meal-name").textContent = meal.name;
  document.getElementById("meal-category").textContent = meal.category;
  document.getElementById("meal-area").textContent = meal.area;

  //? =======  ingredient ======= //
  let ingredients = "";

  for (let i = 0; i < meal.ingredients.length; i++) {
    let ingredient = meal.ingredients[i];

    ingredients += `
        <div class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-emerald-50 transition-colors">

            <input
                type="checkbox"
                class="ingredient-checkbox w-5 h-5 text-emerald-600 rounded border-gray-300"
            >

            <span class="text-gray-700">

                <span class="font-medium text-gray-900">
                    ${ingredient.measure}
                </span>

                ${ingredient.ingredient}

            </span>

        </div>
    `;
  }

  document.getElementById("ingredients-list").innerHTML = ingredients;
  document.getElementById("ingredients-count").textContent =
    meal.ingredients.length + " items";

  //? ==== instructions ===== //

  let instructions = "";

  for (let i = 0; i < meal.instructions.length; i++) {
    instructions += `
        <div
            class="flex gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors"
        >

            <div
                class="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0"
            >
                ${i + 1}
            </div>

            <p class="text-gray-700 leading-relaxed pt-2">
                ${meal.instructions[i]}
            </p>

        </div>
    `;
  }

  document.getElementById("instructions-list").innerHTML = instructions;

  analyzeNutrition(currentMeal);

  //? ======= YouTube =======   //

  const url = new URL(meal.youtube);

  const videoId = url.searchParams.get("v");

  document.getElementById("meal-video").src =
    `https://www.youtube.com/embed/${videoId}?rel=0`;
}

//? ================== Back To Meals ======================= //

function backToMeals() {
  document.getElementById("meal-details").classList.add("hidden");

  document.getElementById("all-recipes-section").classList.remove("hidden");
}

//? ================== Loading ======================= AI helped me with it. //

function showLoading() {
  document.getElementById("loading").classList.remove("hidden");
}

function hideLoading() {
  document.getElementById("loading").classList.add("hidden");
}

//? ==== Nutrition ===== //
async function analyzeNutrition(meal) {
  const ingredients = meal.ingredients.map(
    (item) => `${item.measure} ${item.ingredient}`,
  );

  try {
    const response = await fetch(
      "https://nutriplan-api.vercel.app/api/nutrition/analyze",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": "FhTbLf81fQC7xJnx5Evk94n114DNVKknDFLzRepK",
        },
        body: JSON.stringify({
          recipeName: meal.name,
          ingredients: ingredients,
        }),
      },
    );

    const data = await response.json();

    const nutrition = data.data.perServing;
    document.getElementById("protein-bar").style.width =
      Math.min((nutrition.protein / 50) * 100, 100) + "%";

    document.getElementById("carbs-bar").style.width =
      Math.min((nutrition.carbs / 300) * 100, 100) + "%";

    document.getElementById("fat-bar").style.width =
      Math.min((nutrition.fat / 100) * 100, 100) + "%";

    document.getElementById("fiber-bar").style.width =
      Math.min((nutrition.fiber / 30) * 100, 100) + "%";

    document.getElementById("sugar-bar").style.width =
      Math.min((nutrition.sugar / 100) * 100, 100) + "%";

    document.getElementById("meal-calories").textContent = nutrition.calories;

    document.getElementById("meal-total-calories").textContent =
      data.data.totals.calories;

    document.getElementById("meal-protein").textContent =
      nutrition.protein + "g";

    document.getElementById("meal-carbs").textContent = nutrition.carbs + "g";

    document.getElementById("meal-fat").textContent = nutrition.fat + "g";

    document.getElementById("meal-fiber").textContent = nutrition.fiber + "g";

    document.getElementById("meal-sugar").textContent = nutrition.sugar + "g";
  } catch (error) {
    console.log(error);
  }
}

//? ================== Search Meals ======================= //

async function searchMeals(query) {
  try {
    const response = await fetch(
      `https://nutriplan-api.vercel.app/api/meals/search?q=${query}&page=1&limit=25`,
    );

    const res = await response.json();

    mealsList = res.results;

    displayMeals();
  } catch (error) {
    console.log(error);
  }
}

//? ================== Show Meals Page ======================= //

function showMealsPage() {
  setActiveLink(mealsLink);

  searchFiltersSection.classList.remove("hidden");

  mealCategoriesSection.classList.remove("hidden");

  allRecipesSection.classList.remove("hidden");

  productsSection.classList.add("hidden");

  foodLogSection.classList.add("hidden");
}

//? ================== Show Product Page ======================= //

function showProductsPage() {
  setActiveLink(productsLink);

  searchFiltersSection.classList.add("hidden");

  mealCategoriesSection.classList.add("hidden");

  allRecipesSection.classList.add("hidden");

  productsSection.classList.remove("hidden");

  foodLogSection.classList.add("hidden");
}

//? ================== ShowFoodLog Page ======================= //

function showFoodLogPage() {
  setActiveLink(foodLogLink);

  searchFiltersSection.classList.add("hidden");

  mealCategoriesSection.classList.add("hidden");

  allRecipesSection.classList.add("hidden");

  productsSection.classList.add("hidden");

  foodLogSection.classList.remove("hidden");
}

//? ================== Active Navigation ======================= AI helped me with it. //

function setActiveLink(activeLink) {
  mealsLink.classList.remove("bg-emerald-50", "text-emerald-700");
  productsLink.classList.remove("bg-emerald-50", "text-emerald-700");
  foodLogLink.classList.remove("bg-emerald-50", "text-emerald-700");

  mealsLink.classList.add("text-gray-600");
  productsLink.classList.add("text-gray-600");
  foodLogLink.classList.add("text-gray-600");

  activeLink.classList.remove("text-gray-600");

  activeLink.classList.add("bg-emerald-50", "text-emerald-700");
}

//? ================== Display Products ======================= //

function displayProducts() {
  let cartona = "";

  for (let i = 0; i < productsList.length; i++) {
    let product = productsList[i];

    cartona += `
                <div
                class="product-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group"
                data-barcode="${product.barcode}"
              >
                <div
                  class="relative h-40 bg-gray-100 flex items-center justify-center overflow-hidden"
                >
                  <img
                    class="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300"
                    src="${product.image}"  alt="${product.name}"
                    loading="lazy"
                  />

                  <!-- Nutri-Score Badge -->
                  <div
                    class="absolute top-2 left-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded uppercase"
                  >
                 
                  </div>

                  <!-- NOVA Badge -->
                  <div
                    class="absolute top-2 right-2 bg-lime-500 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center"
                    title="NOVA 2"
                  >
                   ${product.nutritionGrade}
                  </div>
                </div>

                <div class="p-4">
                  <p
                    class="text-xs text-emerald-600 font-semibold mb-1 truncate"
                  >
                  ${product.brand}
                  </p>
                  <h3
                    class="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-emerald-600 transition-colors"
                  >
                   ${product.name}
                  </h3>

                  <div
                    class="flex items-center gap-3 text-xs text-gray-500 mb-3"
                  >
                    <span
                      ><i class="fa-solid fa-weight-scale mr-1"></i>250g</span
                    >
                    <span
                      ><i class="fa-solid fa-fire mr-1"></i>${Math.round(product.nutrients.calories)} kcal</span
                    >
                  </div>

                  <!-- Mini Nutrition -->
                  <div class="grid grid-cols-4 gap-1 text-center">
                    <div class="bg-emerald-50 rounded p-1.5">
                      <p class="text-xs font-bold text-emerald-700">${product.nutrients.protein.toFixed(1)}g</p>
                      <p class="text-[10px] text-gray-500">Protein</p>
                    </div>
                    <div class="bg-blue-50 rounded p-1.5">
                      <p class="text-xs font-bold text-blue-700">${product.nutrients.carbs.toFixed(1)}g</p>
                      <p class="text-[10px] text-gray-500">Carbs</p>
                    </div>
                    <div class="bg-purple-50 rounded p-1.5">
                      <p class="text-xs font-bold text-purple-700">${product.nutrients.fat.toFixed(1)}g</p>
                      <p class="text-[10px] text-gray-500">Fat</p>
                    </div>
                    <div class="bg-orange-50 rounded p-1.5">
                      <p class="text-xs font-bold text-orange-700">${product.nutrients.sugar.toFixed(1)}g</p>
                      <p class="text-[10px] text-gray-500">Sugar</p>
                    </div>
                  </div>
                </div>
              </div>
        `;
  }

  productsGrid.innerHTML = cartona;

  document.querySelectorAll(".product-card").forEach(function (card) {
    card.addEventListener("click", function () {
      const barcode = card.dataset.barcode;

      getProductDetails(barcode);
    });
  });

  productsCount.textContent = `Showing ${productsList.length} products`;
}

//? ================== Display Product Details ======================= //

function displayProductDetails(product) {
  currentProduct = product;

  document.getElementById("product-modal").classList.remove("hidden");
  document.getElementById("product-modal").classList.add("flex");

  const image = document.getElementById("product-modal-image");
  const placeholder = document.getElementById("product-placeholder");

  if (product.image) {
    image.src = product.image;
    image.alt = product.name;
    image.classList.remove("hidden");
    placeholder.classList.add("hidden");
  } else {
    image.classList.add("hidden");
    placeholder.classList.remove("hidden");
  }

  document.getElementById("product-modal-brand").textContent =
    product.brand || "Unknown";

  document.getElementById("product-modal-name").textContent =
    product.name || "Unknown";

  const grade = product.nutritionGrade
    ? product.nutritionGrade.toUpperCase()
    : "N/A";

  document.getElementById("product-modal-grade").textContent = grade;

  const gradeText = document.getElementById("product-modal-grade-text");

  switch (grade) {
    case "A":
      gradeText.textContent = "Excellent";
      break;

    case "B":
      gradeText.textContent = "Good";
      break;

    case "C":
      gradeText.textContent = "Average";
      break;

    case "D":
      gradeText.textContent = "Poor";
      break;

    case "E":
      gradeText.textContent = "Bad";
      break;

    default:
      gradeText.textContent = "Unknown";
  }

  document.getElementById("product-modal-nova").textContent =
    product.novaGroup ?? "-";

  document.getElementById("product-modal-calories").textContent = Math.round(
    product.nutrients.calories,
  );

  document.getElementById("product-modal-protein").textContent =
    `${product.nutrients.protein.toFixed(1)}g`;

  document.getElementById("product-modal-carbs").textContent =
    `${product.nutrients.carbs.toFixed(1)}g`;

  document.getElementById("product-modal-fat").textContent =
    `${product.nutrients.fat.toFixed(1)}g`;

  document.getElementById("product-modal-sugar").textContent =
    `${product.nutrients.sugar.toFixed(1)}g`;

  document.getElementById("product-modal-fiber").textContent =
    `${product.nutrients.fiber.toFixed(1)}g`;

  document.getElementById("product-modal-sodium").textContent =
    `${product.nutrients.sodium.toFixed(2)}g`;
}

//?======== closeProductModal =========//

function closeProductModal() {
  document.getElementById("product-modal").classList.add("hidden");

  document.getElementById("product-modal").classList.remove("flex");
}

//?======== saveFoodLog =========//

function saveFoodLog() {
  localStorage.setItem("foodLog", JSON.stringify(foodLog));
}

//?======== saveFoodLog =========//

function addMealToFoodLog(meal) {
  foodLog.push(meal);

  saveFoodLog();
}

//?======== addProductToFoodLo =========//

function addProductToFoodLog(product) {
  foodLog.push(product);

  saveFoodLog();
}

//?======== displayFoodLog ========= معرفتش اعملها //

//?========  searchByBarcode ========= //

async function searchByBarcode(barcode) {
  try {
    const response = await fetch(
      `https://nutriplan-api.vercel.app/api/products/barcode/${barcode}`,
    );

    const res = await response.json();

    if (res.result) {
      productsList = [res.result];

      displayProducts();
    }
  } catch (error) {
    console.log(error);
  }
}
