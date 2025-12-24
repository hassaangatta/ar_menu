let allDishes = [];
let swiper = null;
let lastSelectedDish = null;

/* ---------------------------
   Fetch menu data
---------------------------- */
fetch("menu.json")
  .then((res) => res.json())
  .then((data) => {
    allDishes = data;
    renderMenu(allDishes);
  })
  .catch((err) => {
    console.error("Failed to load menu.json", err);
  });

/* ---------------------------
   Render menu & init Swiper
---------------------------- */
function renderMenu(dishes) {
  const menu = document.getElementById("menu");
  menu.innerHTML = "";

  // No results case
  if (dishes.length === 0) {
    menu.innerHTML =
      "<p style='text-align:center;padding:20px'>No items found</p>";
    if (swiper) {
      swiper.destroy(true, true);
      swiper = null;
    }
    return;
  }

  // Create slides
  dishes.forEach((dish) => {
    menu.innerHTML += `
      <div class="swiper-slide">
        <model-viewer
          src="${dish.model}"
          ar
          ar-modes="webxr scene-viewer quick-look"
          camera-controls
          auto-rotate>
        </model-viewer>

        <h2>${dish.name}</h2>
        <p>${dish.description}</p>
        <h3>${dish.price}</h3>
      </div>
    `;
  });

  // Destroy old swiper before creating new
  if (swiper) {
    swiper.destroy(true, true);
  }

  // Init Swiper
  swiper = new Swiper(".swiper", {
    loop: false,
    navigation: {
      nextEl: ".swiper-button-next",
      prevEl: ".swiper-button-prev",
    },
  });

  // Restore last selected dish if exists
  if (lastSelectedDish) {
    const index = dishes.findIndex((dish) => dish.name === lastSelectedDish);
    if (index !== -1) {
      swiper.slideTo(index, 0);
    }
  }

  // Track currently selected dish
  swiper.on("slideChange", () => {
    const activeSlide = swiper.slides[swiper.activeIndex];
    const dishName = activeSlide.querySelector("h2")?.innerText || null;

    if (dishName) {
      lastSelectedDish = dishName;
    }
  });
}

/* ---------------------------
   Search logic (Swiper-safe)
---------------------------- */
document.getElementById("search").addEventListener("input", (e) => {
  const value = e.target.value.toLowerCase().trim();

  // Clear search → restore full menu & state
  if (value === "") {
    renderMenu(allDishes);
    return;
  }

  // Filter by name only (MVP best practice)
  const filtered = allDishes.filter((dish) =>
    dish.name.toLowerCase().includes(value)
  );

  renderMenu(filtered);
});
