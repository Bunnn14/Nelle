// Set your FormSubmit email here. FormSubmit will ask you to confirm it once.
const FORM_SUBMIT_ENDPOINT = "https://formsubmit.co/ajax/andradanellejan@gmail.com";

const screens = Array.from(document.querySelectorAll(".screen"));
const carouselImages = Array.from(document.querySelectorAll(".carousel-image"));
const carouselIndicators = Array.from(document.querySelectorAll(".carousel-indicator"));
const carouselStatus = document.querySelector("#carousel-status");
const previousPhotoButton = document.querySelector(".carousel-previous");
const nextPhotoButton = document.querySelector(".carousel-next");
const stepCopy = document.querySelector("#step-copy");
const stepCount = document.querySelector("#step-count");
const progressFill = document.querySelector("#progress-fill");
const calendarMonth = document.querySelector("#calendar-month");
const calendarDays = document.querySelector("#calendar-days");
const selectedDateCopy = document.querySelector("#selected-date");
const previousMonthButton = document.querySelector("#previous-month");
const nextMonthButton = document.querySelector("#next-month");
const startTimeInput = document.querySelector("#start-time");
const endTimeInput = document.querySelector("#end-time");
const dateError = document.querySelector("#date-error");
const submitButton = document.querySelector("#submit-button");
const dateForm = document.querySelector("#date-form");
const imageViewer = document.querySelector("#image-viewer");
const imageViewerPhoto = document.querySelector("#image-viewer-photo");
const imageViewerClose = document.querySelector(".image-viewer-close");
const clickablePhotos = [...carouselImages, document.querySelector(".thank-you-photo")];

const stepLabels = ["A little invitation", "Pick a day", "Thank you"];
const now = new Date();
const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
let visibleMonth = new Date(today.getFullYear(), today.getMonth(), 1);
let selectedDate = null;
let currentScreen = 1;
let activePhotoIndex = 0;

function showPhoto(index, direction) {
  const nextIndex = (index + carouselImages.length) % carouselImages.length;
  if (nextIndex === activePhotoIndex) return;

  activePhotoIndex = (index + carouselImages.length) % carouselImages.length;
  carouselImages.forEach((image, imageIndex) => {
    image.classList.remove("enter-from-left", "enter-from-right");
    image.classList.toggle("is-active", imageIndex === activePhotoIndex);
    image.tabIndex = imageIndex === activePhotoIndex ? 0 : -1;
  });
  carouselImages[activePhotoIndex].classList.add(direction > 0 ? "enter-from-right" : "enter-from-left");
  carouselIndicators.forEach((indicator, imageIndex) => {
    const active = imageIndex === activePhotoIndex;
    indicator.classList.toggle("is-active", active);
    indicator.setAttribute("aria-pressed", String(active));
  });
  carouselStatus.textContent = `Photo ${activePhotoIndex + 1} of ${carouselImages.length}`;
}

function openFullSizePhoto(image) {
  imageViewerPhoto.src = image.currentSrc || image.src;
  imageViewerPhoto.alt = image.alt;
  imageViewer.showModal();
  imageViewerClose.focus();
}

clickablePhotos.forEach((image) => {
  image.addEventListener("click", () => openFullSizePhoto(image));
  image.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openFullSizePhoto(image);
    }
  });
});

imageViewerClose.addEventListener("click", () => imageViewer.close());
imageViewer.addEventListener("click", (event) => {
  if (event.target === imageViewer) imageViewer.close();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && imageViewer.open) imageViewer.close();
});

function showScreen(number) {
  currentScreen = number;
  screens.forEach((screen, index) => {
    const active = index + 1 === number;
    screen.hidden = !active;
    screen.classList.toggle("screen-active", active);
  });
  stepCopy.textContent = stepLabels[number - 1];
  stepCount.textContent = `${number} of ${screens.length}`;
  progressFill.style.width = `${number / screens.length * 100}%`;
  document.querySelector(".invitation-card").setAttribute("aria-label", `${stepLabels[number - 1]}, step ${number} of ${screens.length}`);
  const scrollBehavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  window.scrollTo({ top: 0, behavior: scrollBehavior });
}

function dateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatSelectedDate(date) {
  return new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric"
  }).format(date);
}

function renderCalendar() {
  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthIsCurrent = year === today.getFullYear() && month === today.getMonth();

  calendarMonth.textContent = new Intl.DateTimeFormat(undefined, {
    month: "long",
    year: "numeric"
  }).format(visibleMonth);
  previousMonthButton.disabled = monthIsCurrent;
  previousMonthButton.setAttribute("aria-disabled", String(monthIsCurrent));
  calendarDays.replaceChildren();

  for (let blank = 0; blank < firstDay; blank += 1) {
    const empty = document.createElement("span");
    empty.className = "day-empty";
    empty.setAttribute("aria-hidden", "true");
    calendarDays.append(empty);
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = new Date(year, month, day);
    const button = document.createElement("button");
    const isPast = date < today;
    const isToday = dateKey(date) === dateKey(today);
    const isSelected = selectedDate && dateKey(date) === dateKey(selectedDate);

    button.type = "button";
    button.className = "day-button";
    button.textContent = String(day);
    button.disabled = isPast;
    button.setAttribute("aria-label", formatSelectedDate(date));
    button.setAttribute("aria-pressed", String(Boolean(isSelected)));
    if (isToday) button.classList.add("is-today");
    if (isSelected) button.classList.add("is-selected");
    button.addEventListener("click", () => {
      selectedDate = date;
      selectedDateCopy.textContent = formatSelectedDate(date);
      dateError.textContent = "";
      renderCalendar();
    });
    calendarDays.append(button);
  }
}

function validateDateAndTime() {
  if (!selectedDate) {
    dateError.textContent = "Please choose a date for your little date.";
    return false;
  }
  if (!startTimeInput.value || !endTimeInput.value) {
    dateError.textContent = "Please choose both a start time and an end time.";
    return false;
  }
  if (endTimeInput.value <= startTimeInput.value) {
    dateError.textContent = "Your end time needs to be later than your start time.";
    return false;
  }
  dateError.textContent = "";
  return true;
}

document.querySelectorAll("[data-go]").forEach((button) => {
  button.addEventListener("click", () => showScreen(Number(button.dataset.go)));
});

previousPhotoButton.addEventListener("click", () => showPhoto(activePhotoIndex - 1, -1));
nextPhotoButton.addEventListener("click", () => showPhoto(activePhotoIndex + 1, 1));
carouselIndicators.forEach((indicator, index) => {
  indicator.addEventListener("click", () => showPhoto(index, index > activePhotoIndex ? 1 : -1));
});

previousMonthButton.addEventListener("click", () => {
  if (previousMonthButton.disabled) return;
  visibleMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() - 1, 1);
  renderCalendar();
});

nextMonthButton.addEventListener("click", () => {
  visibleMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 1);
  renderCalendar();
});

dateForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  dateError.textContent = "";
  if (!validateDateAndTime()) return;

  if (window.location.protocol === "file:") {
    dateError.textContent = "Email submission needs this site to be open through localhost or HTTPS, not directly as a file.";
    return;
  }

  if (FORM_SUBMIT_ENDPOINT.endsWith("/your-email@example.com")) {
    dateError.textContent = "Add your email address to the FormSubmit endpoint in style.js before sending.";
    return;
  }

  const submitLabel = submitButton.querySelector(".submit-label");
  submitButton.disabled = true;
  submitLabel.textContent = "Sending your answers...";

  const formData = {
    date: dateKey(selectedDate),
    start_time: startTimeInput.value,
    end_time: endTimeInput.value,
    _subject: "A little date invitation reply",
    _template: "table"
  };
  const encodedFormData = new URLSearchParams(formData);

  try {
    const response = await fetch(FORM_SUBMIT_ENDPOINT, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: encodedFormData.toString()
    });

    const contentType = response.headers.get("content-type") || "";
    if (!response.ok) {
      if (contentType.toLowerCase().includes("application/json")) {
        const result = await response.json();
        throw new Error(result.message || "Your answers could not be sent right now.");
      }
      throw new Error(`FormSubmit could not send your answers (HTTP ${response.status}).`);
    }

    if (contentType.toLowerCase().includes("application/json")) {
      const result = await response.json();
      if (result.success === "false" || result.success === false) {
        throw new Error(result.message || "Your answers could not be sent right now.");
      }
    }

    showScreen(3);
  } catch (error) {
    dateError.textContent = error instanceof TypeError
      ? "We couldn’t reach FormSubmit. Check your connection and try again."
      : `${error.message} Please try again.`;
  } finally {
    submitButton.disabled = false;
    submitLabel.textContent = "Send my reply";
  }
});

renderCalendar();
showScreen(currentScreen);