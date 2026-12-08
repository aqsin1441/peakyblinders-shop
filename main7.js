const newsletterForm = document.getElementById("newsletter-form");
const firstNameInput = document.getElementById("first-name");
const emailInput = document.getElementById("newsletter-email");
const firstNameError = document.getElementById("first-name-error");
const emailError = document.getElementById("email-error");
const subscribeMessage = document.getElementById("subscribe-message");

firstNameInput.addEventListener("input", function () {
  if (firstNameInput.value.trim() === "") {
    firstNameError.classList.remove("hidden");
  } else {
    firstNameError.classList.add("hidden");
  }
});

emailInput.addEventListener("input", function () {
  if (emailInput.value.trim() === "") {
    emailError.classList.remove("hidden");
  } else {
    emailError.classList.add("hidden");
  }
});

newsletterForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const firstName = firstNameInput.value.trim();
  const email = emailInput.value.trim();
  let isValid = true;

  if (firstName === "") {
    firstNameError.classList.remove("hidden");
    isValid = false;
  } else {
    firstNameError.classList.add("hidden");
  }

  if (email === "" || !email.includes("@")) {
    emailError.classList.remove("hidden");
    isValid = false;
  } else {
    emailError.classList.add("hidden");
  }

  if (isValid) {
    subscribeMessage.classList.remove("hidden");
    newsletterForm.reset();
    firstNameError.classList.add("hidden");
    emailError.classList.add("hidden");
  } else {
    subscribeMessage.classList.add("hidden");
  }
});
