
"use strict";

// ZYNEX SUPABASE CONFIGURATION
const SUPABASE_URL = "https://bfrluzhuxxsudfcybwks.supabase.co";
const SUPABASE_KEY = "sb_publishable_PewlmDXruPH-aT49y8UP_A_sGp39TND";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

// 1. Smooth navigation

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

// 2. Contact form connected to Supabase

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
      subject: String(formData.get("subject") || "").trim() || null,
      message: String(formData.get("message") || "").trim()
    };

    if (!inquiry.name || !inquiry.email || !inquiry.message) {
      formStatus.textContent = "Please complete the required fields.";
      return;
    }

    const submitButton = contactForm.querySelector(
      'button[type="submit"]'
    );

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Sending...";
    }

    formStatus.textContent = "Sending your message...";

    try {
      const { error } = await supabaseClient
        .from("inquiries")
        .insert([inquiry]);

      if (error) {
        throw error;
      }

      formStatus.textContent =
        "Thank you! Your message has been submitted successfully.";

      contactForm.reset();

    } catch (error) {
      console.error("ZYNEX inquiry error:", error);

      formStatus.textContent =
        "Message could not be sent. Please try again later.";

    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "Send Message";
      }
    }
  });
}

// 3. Product card effects

document.querySelectorAll(".product-card").forEach((card) => {
  card.addEventListener("mouseenter", () => {
    card.style.transition = "transform .3s ease";
  });
});

// 4. Current year

const yearElement = document.getElementById("currentYear");

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

// 5. Scroll reveal

const revealElements = document.querySelectorAll(
  ".product-card, .section-heading, .about, .contact form"
);

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealElements.forEach((element) => {
    element.classList.add("reveal");
    observer.observe(element);
  });
}

console.log("ZYNEX Platform connected to Supabase.");
