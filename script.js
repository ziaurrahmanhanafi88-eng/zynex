
"use strict";

// ==========================================
// ZYNEX SUPABASE CONFIGURATION
// ==========================================

const SUPABASE_URL = "https://bfrluzhuxxsudfcybwks.supabase.co";

const SUPABASE_KEY = "sb_publishable_PewlmDXruPH-aT49y8UP_A_sGp39TND";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

// ==========================================
// 1. SMOOTH NAVIGATION
// ==========================================

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener("click", event => {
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

// ==========================================
// 2. LOAD PRODUCTS FROM DATABASE
// ==========================================

async function loadProducts() {
  const productGrid = document.getElementById("productGrid");

  if (!productGrid) return;

  productGrid.innerHTML = "<p>Loading ZYNEX products...</p>";

  try {
    const { data: products, error } = await supabaseClient
      .from("products")
      .select("id, name, slug, category, description, price_text, image_url")
      .eq("is_published", true)
      .order("created_at", { ascending: false });

    if (error) throw error;

    productGrid.innerHTML = "";

    if (!products || products.length === 0) {
      productGrid.innerHTML =
        "<p>New products are coming soon.</p>";
      return;
    }

    products.forEach(product => {
      const card = document.createElement("article");
      card.className = "product-card";

      // Product Image
      if (product.image_url) {
        const image = document.createElement("img");

        image.src = product.image_url;
        image.alt = product.name || "ZYNEX Product";
        image.loading = "lazy";
        image.style.width = "100%";
        image.style.height = "180px";
        image.style.objectFit = "cover";
        image.style.borderRadius = "12px";

        card.appendChild(image);

      } else {
        const icon = document.createElement("div");
        icon.className = "product-icon";
        icon.textContent = "💻";
        card.appendChild(icon);
      }

      // Category
      const category = document.createElement("p");
      category.className = "product-type";
      category.textContent = product.category || "ZYNEX SOFTWARE";

      // Product Name
      const title = document.createElement("h3");
      title.textContent = product.name || "Unnamed Product";

      // Description
      const description = document.createElement("p");
      description.textContent =
        product.description ||
        "Discover this ZYNEX software product.";

      card.append(category, title, description);

      // Price
      if (product.price_text) {
        const price = document.createElement("p");
        price.className = "product-price";
        price.textContent = product.price_text;
        card.appendChild(price);
      }

      // Product Details Link
      const link = document.createElement("a");

      if (product.slug) {
        link.href =
          "details.html?slug=" +
          encodeURIComponent(product.slug);
      } else {
        link.href = "#contact";
      }

      link.textContent = product.slug
        ? "View Product Details →"
        : "Request a Demo →";

      card.appendChild(link);

      productGrid.appendChild(card);
    });

    initializeReveal();

    console.log("ZYNEX products loaded:", products.length);

  } catch (error) {
    console.error("Product loading error:", error);

    productGrid.innerHTML =
      "<p>Products could not be loaded. Please try again later.</p>";
  }
}

// ==========================================
// 3. CONTACT FORM
// ==========================================

const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");

if (contactForm) {
  contactForm.addEventListener("submit", async event => {
    event.preventDefault();

    if (!contactForm.checkValidity()) {
      contactForm.reportValidity();
      return;
    }

    const inquiry = {
      name: document.getElementById("name").value.trim(),
      email: document.getElementById("email").value.trim(),
      subject: document.getElementById("subject").value.trim(),
      message: document.getElementById("message").value.trim()
    };

    const submitButton = contactForm.querySelector(
      'button[type="submit"]'
    );

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Sending...";
    }

    if (formStatus) {
      formStatus.textContent = "Sending your message...";
    }

    try {
      const { error } = await supabaseClient
        .from("inquiries")
        .insert([inquiry]);

      if (error) throw error;

      if (formStatus) {
        formStatus.textContent =
          "Thank you! Your message was sent successfully.";
      }

      contactForm.reset();

    } catch (error) {
      console.error("Contact form error:", error);

      if (formStatus) {
        formStatus.textContent =
          "Message could not be sent. Please try again.";
      }

    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "Send Enquiry";
      }
    }
  });
}

// ==========================================
// 4. SCROLL REVEAL
// ==========================================

function initializeReveal() {
  if (!("IntersectionObserver" in window)) return;

  const elements = document.querySelectorAll(
    ".product-card, .section-heading, .about, .contact form"
  );

  const observer = new IntersectionObserver(
    (entries, currentObserver) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          currentObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  elements.forEach(element => {
    if (!element.classList.contains("visible")) {
      element.classList.add("reveal");
      observer.observe(element);
    }
  });
}

// ==========================================
// 5. CURRENT YEAR
// ==========================================

const yearElement = document.getElementById("currentYear");

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

// ==========================================
// 6. LOAD WEBSITE LOGO FROM SUPABASE
// ==========================================

async function loadWebsiteLogo() {
  const logoElements = document.querySelectorAll(".logo");

  try {
    const { data, error } = await supabaseClient
      .from("site_settings")
      .select("logo_url")
      .eq("id", 1)
      .maybeSingle();

    if (error) throw error;

    if (!data || !data.logo_url) {
      console.log("No custom ZYNEX logo uploaded yet.");
      return;
    }

    logoElements.forEach(logo => {
      const originalContent = logo.innerHTML;
      const image = document.createElement("img");

      image.src = data.logo_url;
      image.alt = "ZYNEX Software Logo";
      image.className = "site-logo-image";

      image.style.height = "48px";
      image.style.width = "auto";
      image.style.maxWidth = "190px";
      image.style.objectFit = "contain";
      image.style.display = "block";

      image.onerror = () => {
        logo.innerHTML = originalContent;
        console.error("ZYNEX logo could not be loaded.");
      };

      logo.replaceChildren(image);
    });

    console.log("ZYNEX website logo loaded successfully.");

  } catch (error) {
    console.error("Website logo loading error:", error);
  }
}

// ==========================================
// 7. START ZYNEX PLATFORM
// ==========================================

initializeReveal();
loadProducts();
loadWebsiteLogo();

console.log("ZYNEX Software Platform initialized.");



/* ==========================================
   ZYNEX DEMO DEVICE SWITCHER
========================================== */

function initializeDemoSwitcher() {
  const device = document.getElementById("demoDevice");
  const buttons = document.querySelectorAll("[data-demo-mode]");

  if (!device || !buttons.length) return;

  buttons.forEach(button => {
    button.addEventListener("click", () => {
      const mode = button.dataset.demoMode;

      device.classList.remove("desktop-device", "mobile-device");
      device.classList.add(
        mode === "mobile" ? "mobile-device" : "desktop-device"
      );

      buttons.forEach(item => {
        item.classList.toggle("active", item === button);
      });
    });
  });
}

initializeDemoSwitcher();
