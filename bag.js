const bagEmpty = document.getElementById("bag-empty");
const bagContent = document.getElementById("bag-content");
const bagItemsEl = document.getElementById("bag-items");
const bagSubtotal = document.getElementById("bag-subtotal");
const saveBagButtons = document.querySelectorAll(".save-bag-btn");
const saveBagMessages = document.querySelectorAll(".save-bag-msg");
const paypalBtn = document.getElementById("paypal-btn");
const cardBtn = document.getElementById("card-btn");
const checkoutMsg = document.getElementById("checkout-msg");

function getCart() {
  return JSON.parse(localStorage.getItem("cart") || "[]");
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
  renderHeaderCartCount();
}

function getVariantText(item) {
  if (item.color && item.size) {
    return item.color + " (size " + item.size + ")";
  }
  if (item.color) {
    return item.color;
  }
  if (item.size) {
    return "Size " + item.size;
  }
  return "";
}

function getQuantityOptions(selectedQty) {
  const maxOption = Math.max(10, selectedQty);
  let html = "";
  for (let i = 1; i <= maxOption; i++) {
    const selectedAttr = i === selectedQty ? " selected" : "";
    html += '<option value="' + i + '"' + selectedAttr + ">" + i + "</option>";
  }
  return html;
}

function renderBag() {
  const cart = getCart();

  if (cart.length === 0) {
    bagEmpty.classList.remove("hidden");
    bagContent.classList.add("hidden");
    bagContent.classList.remove("grid");
    bagItemsEl.innerHTML = "";
    checkoutMsg.classList.add("hidden");
    return;
  }

  bagEmpty.classList.add("hidden");
  bagContent.classList.remove("hidden");
  bagContent.classList.add("grid");
  bagItemsEl.innerHTML = "";

  let subtotalGbp = 0;

  cart.forEach(function (item, index) {
    const qty = item.qty || 1;
    const itemTotal = item.price * qty;
    subtotalGbp += itemTotal;

    const variantText = getVariantText(item);
    const variantHtml = variantText
      ? '<p class="mt-1.5 text-[13px] text-neutral-700">' + variantText + "</p>"
      : "";

    const row = document.createElement("div");
    row.className = "flex items-start gap-4";

    row.innerHTML =
      '<a href="detail.htm?id=' + item.id + '" class="h-24 w-24 shrink-0 overflow-hidden bg-white sm:h-28 sm:w-28">' +
      '<img src="' + item.image + '" alt="' + item.name + '" class="h-full w-full object-contain">' +
      "</a>" +
      '<div class="min-w-0 flex-1 pr-2">' +
      '<a href="detail.htm?id=' + item.id + '" class="block text-[14px] font-bold leading-snug text-neutral-900 hover:underline sm:text-[15px]">' +
      item.name +
      "</a>" +
      variantHtml +
      '<div class="mt-2 flex items-center gap-1.5 text-[13px] text-neutral-800 sm:text-[14px]">' +
      '<svg class="h-4 w-4 shrink-0 text-neutral-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82Z" />' +
      '<line x1="7" y1="7" x2="7.01" y2="7" />' +
      "</svg>" +
      "<span>\u00A3 " + itemTotal + "</span>" +
      "</div>" +
      "</div>" +
      '<div class="flex shrink-0 flex-col items-end">' +
      '<div class="relative">' +
      '<span class="pointer-events-none absolute -top-2 left-2 bg-white px-1 text-[11px] leading-none text-neutral-500">Quantity</span>' +
      '<select data-index="' + index + '" class="bag-qty-select h-11 w-24 border border-neutral-300 bg-white px-3 text-[14px] text-neutral-900 focus:border-neutral-600 focus:outline-none cursor-pointer">' +
      getQuantityOptions(qty) +
      "</select>" +
      "</div>" +
      '<button type="button" data-index="' + index + '" class="bag-remove-btn mt-2.5 inline-flex items-center gap-1 text-[13px] text-neutral-700 hover:text-neutral-900 cursor-pointer">' +
      '<svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M3 6h18" />' +
      '<path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />' +
      '<path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />' +
      '<line x1="10" y1="11" x2="10" y2="17" />' +
      '<line x1="14" y1="11" x2="14" y2="17" />' +
      "</svg>" +
      "<span>Remove</span>" +
      "</button>" +
      "</div>";

    bagItemsEl.appendChild(row);
  });

  bagSubtotal.textContent = "\u00A3 " + subtotalGbp;

  document.querySelectorAll(".bag-qty-select").forEach(function (select) {
    select.addEventListener("change", function () {
      const updatedCart = getCart();
      const idx = Number(select.dataset.index);
      if (updatedCart[idx]) {
        updatedCart[idx].qty = Number(select.value);
        saveCart(updatedCart);
        renderBag();
      }
    });
  });

  document.querySelectorAll(".bag-remove-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const updatedCart = getCart();
      const idx = Number(btn.dataset.index);
      updatedCart.splice(idx, 1);
      saveCart(updatedCart);
      renderBag();
    });
  });
}

saveBagButtons.forEach(function (btn) {
  btn.addEventListener("click", function () {
    localStorage.setItem("savedBag", JSON.stringify(getCart()));
    saveBagMessages.forEach(function (msg) {
      msg.textContent = "Your bag has been saved.";
      msg.classList.remove("hidden");
    });
    setTimeout(function () {
      saveBagMessages.forEach(function (msg) {
        msg.classList.add("hidden");
      });
    }, 1500);
  });
});

paypalBtn.addEventListener("click", function () {
  checkoutMsg.textContent = "Proceeding to PayPal checkout...";
  checkoutMsg.classList.remove("hidden");
});

cardBtn.addEventListener("click", function () {
  checkoutMsg.textContent = "Proceeding to Card checkout...";
  checkoutMsg.classList.remove("hidden");
});

window.addEventListener("pageshow", renderBag);
window.addEventListener("storage", function (e) {
  if (e.key === "cart") {
    renderBag();
  }
});

renderBag();
