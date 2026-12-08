const API_URL = "https://api-create-1.vercel.app/api/products";

const track = document.getElementById("main4-track");
const prevBtn = document.getElementById("main4-prev");
const nextBtn = document.getElementById("main4-next");

const bestSellerIds = [
  "solomons-bakery-oversized-sweatshi",
  "bleak-midwinter-oversized-jumper",
  "the-streets-belong-to-us-t-shirt",
  "peaky-blinders-women-t-shirt",
  "peaky-blinders-merch-hoodie",
  "peaky-blinders-by-order-hoodie",
  "king-of-hearts-t-shirt",
  "bleak-midwinter-t-shirt",
  "solomons-bakery-t-shirt",
  "the-final-message-t-shirt",
  "solomons-bakery-hoodie",
  "peaky-blinders-final-notes-hoodie",
  "garrison-peaky-blinders-t-shirt",
  "shelby-company-peaky-blinders-t-shirt",
  "peaky-blinders-garrison-jumper",
  "the-garrison-peaky-blinders-hoodie"
];

let sliderProducts = [];
let currentIndex = 0;

function getVisibleCount() {
  if (window.innerWidth >= 1024) {
    return 8;
  }
  if (window.innerWidth >= 768) {
    return 4;
  }
  return 2;
}

function updateSlider() {
  const visibleCount = getVisibleCount();
  const maxIndex = Math.max(0, sliderProducts.length - visibleCount);

  if (currentIndex < 0) {
    currentIndex = 0;
  }
  if (currentIndex > maxIndex) {
    currentIndex = maxIndex;
  }

  const movePercent = (currentIndex * 100) / visibleCount;
  track.style.transform = "translateX(-" + movePercent + "%)";

  if (currentIndex === 0) {
    prevBtn.classList.add("hidden");
    prevBtn.classList.remove("flex");
  } else {
    prevBtn.classList.remove("hidden");
    prevBtn.classList.add("flex");
  }

  if (currentIndex >= maxIndex) {
    nextBtn.classList.add("hidden");
    nextBtn.classList.remove("flex");
  } else {
    nextBtn.classList.remove("hidden");
    nextBtn.classList.add("flex");
  }
}

function renderProducts() {
  track.innerHTML = "";

  sliderProducts.forEach(function (product, index) {
    const favActive = isFavourite(product.id);
    const card = document.createElement("div");
    card.className = "w-1/2 shrink-0 px-2 md:w-1/4 lg:w-1/8 lg:px-2.5";

    card.innerHTML =
      '<div class="relative aspect-square w-full overflow-hidden bg-white">' +
      '<a href="detail.htm?id=' + product.id + '" class="block h-full w-full">' +
      '<img src="' + product.image + '" alt="' + product.name + '" class="h-full w-full object-contain">' +
      "</a>" +
      '<button type="button" data-index="' + index + '" aria-label="Toggle favourite" class="main4-fav-btn absolute top-1.5 right-1.5 flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 bg-white shadow-sm hover:bg-neutral-50 cursor-pointer ' +
      (favActive ? "text-[#8f1c1e]" : "text-neutral-700") +
      '">' +
      '<svg class="h-4 w-4" viewBox="0 0 24 24" fill="' + (favActive ? "currentColor" : "none") + '" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M19.5 12.572 12 20l-7.5-7.428A5 5 0 1 1 12 6.006a5 5 0 1 1 7.5 6.572" />' +
      "</svg>" +
      "</button>" +
      "</div>" +
      '<a href="detail.htm?id=' + product.id + '" class="mt-3 block text-center text-[12px] font-bold leading-snug text-neutral-900 hover:underline lg:text-[13px]">' +
      product.name +
      "</a>" +
      '<p class="mt-1.5 text-center text-[12px] text-neutral-700 lg:text-[13px]">' +
      "\u00A3 " + product.price +
      "</p>";

    track.appendChild(card);
  });

  document.querySelectorAll(".main4-fav-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const product = sliderProducts[Number(btn.dataset.index)];
      const active = toggleFavourite(product);
      updateHeartButtonUI(btn, active);
    });
  });

  updateSlider();
}

function loadMain4Products() {
  fetch(API_URL)
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      const allProducts = data.products || [];
      const picked = [];

      bestSellerIds.forEach(function (id) {
        const found = allProducts.find(function (item) {
          return item.id === id;
        });
        if (found) {
          picked.push(found);
        }
      });

      if (picked.length > 0) {
        sliderProducts = picked;
      } else {
        sliderProducts = allProducts.slice(0, 16);
      }

      renderProducts();
    })
    .catch(function (error) {
      console.log("API error:", error);
    });
}

nextBtn.addEventListener("click", function () {
  currentIndex += getVisibleCount();
  updateSlider();
});

prevBtn.addEventListener("click", function () {
  currentIndex -= getVisibleCount();
  updateSlider();
});

window.addEventListener("resize", updateSlider);

window.addEventListener("pageshow", function () {
  if (sliderProducts.length > 0) {
    renderProducts();
  }
});

loadMain4Products();
