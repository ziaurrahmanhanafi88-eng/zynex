
"use strict";

/* =====================================
   ZYNEX SOFTWARE PLATFORM
   Main JavaScript
===================================== */

/* 1. Mobile navigation */

const navLinks = document.querySelectorAll(".nav a");
const navButton = document.querySelector(".nav-btn");

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.forEach((item) => item.classList.remove("active"));
    link.classList.add("active");
  });
});

if (navButton) {
  navButton.addEventListener("click", () => {
    document.querySelector("#contact")?.scrollIntoView({
      behavior: "smooth"
    });
  });
}

/* 2. Smooth scrolling */

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = document.querySelector(link.getAttribute("href"));

    if (target) {
      event.preventDefault();
      target.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }
  });
});

/* 3. Product cards interaction */

const productCards = document.querySelectorAll(".product-card");

productCards.forEach((card) => {
  card.addEventListener("mouseenter", () => {
    card.style.transition = "transform 0.3s ease";
  });
});

/* 4. Contact form */

const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");

if (contactForm) {
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!contactForm.checkValidity()) {
      contactForm.reportValidity();
      return;
    }

    const formData = new FormData(contactForm);

    const inquiry = {
      name: String(formData.get("name") || "").trim(),
      email: String(formData.get("email") || "").trim(),
      subject: String(formData.get("subject") || "").trim(),
      message: String(formData.get("message") || "").trim()
    };

    if (
      !inquiry.name ||
      !inquiry.email ||
      !inquiry.message
    ) {
      if (formStatus) {
        formStatus.textContent = "Please complete all required fields.";
      }
      return;
    }

    if (formStatus) {
      formStatus.textContent =
        "Your form is ready. Online submission will be enabled after database setup.";
    }

    console.log("ZYNEX inquiry prepared:", inquiry);
  });
}

/* 5. Current year */

const yearElement = document.getElementById("currentYear");

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

/* 6. Scroll reveal */

const revealElements = document.querySelectorAll(
  ".product-card, .section-heading, .about, .contact form"
);

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  revealElements.forEach((element) => {
    element.classList.add("reveal");
    revealObserver.observe(element);
  });
}

console.log("ZYNEX Software Platform initialized.");
