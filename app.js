/**
 * Premium Skincare Bundle Landing Page - Interactive Logic
 * Handles the countdown timer, sticky header CTA, product bundle selections,
 * inline checkout validation, and interactive FAQ panels.
 */

document.addEventListener("DOMContentLoaded", () => {
  initCountdownTimer();
  initStickyHeader();
  initBundleSelector();
  initCheckoutValidation();
  initFaqAccordion();
});

/**
 * 1. PERSISTENT COUNTDOWN TIMER
 * Creates an authentic sense of urgency by persisting countdown progress in localStorage
 */
function initCountdownTimer() {
  const timerElement = document.getElementById("countdown-timer");
  if (!timerElement) return;

  const COUNTDOWN_DURATION = 15 * 60; // 15 minutes in seconds
  const STORAGE_KEY = "aura_skincare_countdown_time";

  let remainingTime = localStorage.getItem(STORAGE_KEY);

  if (remainingTime === null || isNaN(parseInt(remainingTime)) || parseInt(remainingTime) <= 0) {
    remainingTime = COUNTDOWN_DURATION;
    localStorage.setItem(STORAGE_KEY, remainingTime.toString());
  } else {
    remainingTime = parseInt(remainingTime);
  }

  const updateTimerDisplay = () => {
    const minutes = Math.floor(remainingTime / 60);
    const seconds = remainingTime % 60;
    
    // Format minutes and seconds with leading zeros
    const minStr = minutes.toString().padStart(2, '0');
    const secStr = seconds.toString().padStart(2, '0');
    
    timerElement.textContent = `${minStr}:${secStr}`;
  };

  updateTimerDisplay();

  const timerInterval = setInterval(() => {
    remainingTime--;
    localStorage.setItem(STORAGE_KEY, remainingTime.toString());
    updateTimerDisplay();

    if (remainingTime <= 0) {
      // Reset timer to 15 minutes once it hits zero to keep the site functioning for repeat visits
      remainingTime = COUNTDOWN_DURATION;
      localStorage.setItem(STORAGE_KEY, remainingTime.toString());
    }
  }, 1000);
}

/**
 * 2. STICKY HEADER SHOP NOW CTA
 * Fades and slides in a "Shop Now" button once user scrolls past the Hero fold
 */
function initStickyHeader() {
  const stickyCtaBtn = document.getElementById("sticky-shop-btn");
  const heroSection = document.getElementById("hero-section");
  if (!stickyCtaBtn || !heroSection) return;

  const handleScroll = () => {
    const heroBottom = heroSection.getBoundingClientRect().bottom + window.scrollY;
    // Show the sticky button when scrolled past the bottom of the hero
    if (window.scrollY > heroBottom - 100) {
      stickyCtaBtn.classList.add("visible");
    } else {
      stickyCtaBtn.classList.remove("visible");
    }
  };

  window.addEventListener("scroll", handleScroll);
  // Run once initially to check scroll state
  handleScroll();
}

/**
 * 3. INTERACTIVE BUNDLE SELECTOR
 * Highlights selected package card, updates details, and recalculates form pricing values.
 */
function initBundleSelector() {
  const bundleCards = document.querySelectorAll(".bundle-card");
  const summaryTitle = document.getElementById("summary-bundle-title");
  const summaryPrice = document.getElementById("summary-bundle-price");
  const summarySavings = document.getElementById("summary-bundle-savings");
  const checkoutSubmitBtn = document.getElementById("checkout-submit-btn");

  if (bundleCards.length === 0) return;

  bundleCards.forEach(card => {
    card.addEventListener("click", () => {
      // 1. Remove active state from all bundle cards
      bundleCards.forEach(c => {
        c.classList.remove("selected");
        const radio = c.querySelector('input[type="radio"]');
        if (radio) radio.checked = false;
      });

      // 2. Add active state to clicked card
      card.classList.add("selected");
      const radio = card.querySelector('input[type="radio"]');
      if (radio) radio.checked = true;

      // 3. Extract bundle attributes
      const title = card.getAttribute("data-title");
      const price = card.getAttribute("data-price");
      const savings = card.getAttribute("data-savings");

      // 4. Update the receipt summary block
      if (summaryTitle) summaryTitle.textContent = title;
      if (summaryPrice) summaryPrice.textContent = `${price} L.E.`;
      if (summarySavings) {
        if (savings && savings !== "0") {
          summarySavings.textContent = `Saved ${savings} L.E.`;
          summarySavings.parentElement.classList.remove("hidden");
        } else {
          summarySavings.parentElement.classList.add("hidden");
        }
      }

      // 5. Update submission CTA text
      if (checkoutSubmitBtn) {
        checkoutSubmitBtn.innerHTML = `Complete Purchase - ${price} L.E. <span class="ml-2">→</span>`;
      }
    });
  });
}

/**
 * 4. ONE-STEP CHECKOUT FORM VALIDATION
 * Elegant real-time/submission feedback validation avoiding default postbacks
 */
function initCheckoutValidation() {
  const form = document.getElementById("checkout-form");
  if (!form) return;

  const fields = [
    { id: "customer-name", name: "Full Name", validation: val => val.trim().length > 0 ? "" : "Please enter your name" },
    { id: "customer-email", name: "Email Address", validation: val => {
        if (!val.trim()) return "Please enter your email";
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(val.trim()) ? "" : "Please enter a valid email address";
      }
    },
    { id: "customer-address", name: "Shipping Address", validation: val => val.trim().length > 0 ? "" : "Please enter your shipping address" },
    { id: "customer-city", name: "City", validation: val => val.trim().length > 0 ? "" : "Please enter your city" },
    { id: "customer-zip", name: "ZIP Code", validation: val => val.trim().length > 0 ? "" : "Please enter your ZIP code" },
    { id: "card-number", name: "Card Number", validation: val => {
        const cleaned = val.replace(/\s+/g, "");
        if (!cleaned) return "Please enter your card number";
        return /^\d{16}$/.test(cleaned) ? "" : "Card number must be 16 digits";
      }
    },
    { id: "card-expiry", name: "Expiration Date", validation: val => {
        if (!val.trim()) return "Please enter expiry date";
        return /^(0[1-9]|1[0-2])\/?([0-9]{2})$/.test(val.trim()) ? "" : "Use MM/YY format";
      }
    },
    { id: "card-cvv", name: "CVV", validation: val => {
        if (!val.trim()) return "Enter CVV";
        return /^\d{3,4}$/.test(val.trim()) ? "" : "3 or 4 digits required";
      }
    }
  ];

  // Formatting inputs as user types
  const cardNumberInput = document.getElementById("card-number");
  if (cardNumberInput) {
    cardNumberInput.addEventListener("input", (e) => {
      let value = e.target.value.replace(/\D/g, "");
      let formatted = "";
      for (let i = 0; i < value.length; i++) {
        if (i > 0 && i % 4 === 0) formatted += " ";
        formatted += value[i];
      }
      e.target.value = formatted.substring(0, 19); // 16 digits + 3 spaces
    });
  }

  const expiryInput = document.getElementById("card-expiry");
  if (expiryInput) {
    expiryInput.addEventListener("input", (e) => {
      let value = e.target.value.replace(/\D/g, "");
      if (value.length > 2) {
        e.target.value = value.substring(0, 2) + "/" + value.substring(2, 4);
      } else {
        e.target.value = value;
      }
    });
  }

  const cvvInput = document.getElementById("card-cvv");
  if (cvvInput) {
    cvvInput.addEventListener("input", (e) => {
      e.target.value = e.target.value.replace(/\D/g, "").substring(0, 4);
    });
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let hasErrors = false;

    // Reset previous errors
    fields.forEach(field => {
      const input = document.getElementById(field.id);
      const errorMsg = document.getElementById(`${field.id}-error`);
      if (input) {
        input.classList.remove("border-red-500", "focus:border-red-500", "focus:ring-red-200");
      }
      if (errorMsg) {
        errorMsg.classList.add("hidden");
        errorMsg.textContent = "";
      }
    });

    // Run validations
    fields.forEach(field => {
      const input = document.getElementById(field.id);
      if (!input) return;

      const errorText = field.validation(input.value);
      if (errorText) {
        hasErrors = true;
        input.classList.add("border-red-500", "focus:border-red-500", "focus:ring-red-200");
        const errorMsg = document.getElementById(`${field.id}-error`);
        if (errorMsg) {
          errorMsg.classList.remove("hidden");
          errorMsg.textContent = errorText;
        }
      }
    });

    if (hasErrors) {
      // Scroll to the first error
      const firstError = document.querySelector(".border-red-500");
      if (firstError) {
        firstError.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }

    // SUCCESS FLOW: Show beautiful modal
    showSuccessModal();
  });
}

/**
 * 5. MODAL SUCCESS DIALOG
 * Overlay showing checkout completion message to buyer
 */
function showSuccessModal() {
  const modal = document.createElement("div");
  modal.className = "fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md transition-all duration-300";
  modal.innerHTML = `
    <div class="bg-[#FDFBF7] max-w-md w-full rounded-2xl p-8 text-center shadow-2xl transform scale-95 opacity-0 transition-all duration-300 border border-[#E8C5C8]/40">
      <div class="w-16 h-16 bg-[#F6ECEE] text-[#D4A5B8] flex items-center justify-center rounded-full mx-auto mb-6">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <h3 class="text-2xl font-serif text-[#2D2D2A] mb-3">Order Placed Successfully!</h3>
      <p class="text-gray-600 text-sm leading-relaxed mb-6">
        Thank you for purchasing the <span class="font-medium text-[#2D2D2A]">Aura Radiance Glow Bundle</span>. We've sent a receipt details email and tracking link to your inbox.
      </p>
      <div class="p-4 bg-[#FAF6F0] rounded-xl text-left border border-gray-100 mb-6">
        <div class="flex justify-between text-xs text-gray-500 mb-1">
          <span>Estimated Delivery:</span>
          <span class="font-medium text-gray-700">2 - 4 Business Days</span>
        </div>
        <div class="flex justify-between text-xs text-gray-500">
          <span>Courier:</span>
          <span class="font-medium text-gray-700">DHL Express (Free Shipping)</span>
        </div>
      </div>
      <button id="modal-close-btn" class="w-full py-3 bg-[#D4A5B8] hover:bg-[#B8859A] text-white rounded-lg text-sm font-medium transition-colors shadow-sm">
        Back to Store
      </button>
    </div>
  `;

  document.body.appendChild(modal);

  // Animate in
  setTimeout(() => {
    const dialog = modal.querySelector("div");
    if (dialog) {
      dialog.classList.remove("scale-95", "opacity-0");
      dialog.classList.add("scale-100", "opacity-100");
    }
  }, 10);

  // Close handler
  const closeBtn = modal.querySelector("#modal-close-btn");
  if (closeBtn) {
    closeBtn.addEventListener("click", () => {
      // Animate out
      const dialog = modal.querySelector("div");
      if (dialog) {
        dialog.classList.remove("scale-100", "opacity-100");
        dialog.classList.add("scale-95", "opacity-0");
      }
      setTimeout(() => {
        document.body.removeChild(modal);
        // Reset checkout form
        const form = document.getElementById("checkout-form");
        if (form) form.reset();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }, 300);
    });
  }
}

/**
 * 6. FAQ ACCORDION INTERACTIVITY
 * Expands clicked accordion panel, and smoothly collapses others
 */
function initFaqAccordion() {
  const faqHeaders = document.querySelectorAll(".faq-header");
  
  if (faqHeaders.length === 0) return;

  faqHeaders.forEach(header => {
    header.addEventListener("click", () => {
      const parent = header.closest(".faq-item");
      if (!parent) return;

      const isActive = parent.classList.contains("active");

      // Close all other accordion sections
      document.querySelectorAll(".faq-item").forEach(item => {
        item.classList.remove("active");
      });

      // If it wasn't active, open it
      if (!isActive) {
        parent.classList.add("active");
      }
    });
  });
}
