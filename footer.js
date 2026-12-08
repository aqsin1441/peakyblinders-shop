const currencyButtons = document.querySelectorAll(".currency-btn");
let currentCurrency = localStorage.getItem("currency") || "GBP";

function setActiveCurrency(code) {
  currentCurrency = code;
  localStorage.setItem("currency", code);

  currencyButtons.forEach(function (btn) {
    if (btn.dataset.currency === code) {
      btn.classList.remove("border-transparent", "text-neutral-300");
      btn.classList.add("border-white", "text-white");
    } else {
      btn.classList.remove("border-white", "text-white");
      btn.classList.add("border-transparent", "text-neutral-300");
    }
  });
}

currencyButtons.forEach(function (btn) {
  btn.addEventListener("click", function () {
    setActiveCurrency(btn.dataset.currency);
  });
});

setActiveCurrency(currentCurrency);
