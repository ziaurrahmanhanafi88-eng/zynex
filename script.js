
"use strict";

// ==========================================
// ZYNEX SUPABASE CONFIGURATION
// ==========================================

const SUPABASE_URL = "https://bfrluzhuxxsudfcybwks.supabase.co";
const SUPABASE_KEY = "sb_publishable_PewlmDXruPH-aT49y8UP_A_sGp39TND";

if (!window.supabase) {
  throw new Error("Supabase library could not be loaded.");
}

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);


// ==========================================
// 1. SMOOTH NAVIGATION
// ==========================================

function initializeNavigation() {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
      const href = link.getAttribute("href");

      if (!href || href === "#") return;

      const target = document.querySelector(href);

      if (target) {
        event.preventDefault();

        target.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });

        if (history.replaceState) {
          history.replaceState(null, "", href);
        }
      }
    });
  });
}


// ==========================================
// 2. SCROLL REVEAL
// ==========================================

function initializeReveal() {
  const elements = document.querySelectorAll(
    ".product-card, .section-heading, .about, .contact form, .demo-heading, .demo-showcase, .solution-card"
  );

  if (!("IntersectionObserver" in window)) {
    elements.forEach(element => {
      element.classList.add("visible");
    });
    return;
  }

  const observer = new IntersectionObserver(
    (entries, currentObserver) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          currentObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12
    }
  );

  elements.forEach(element => {
    if (!element.classList.contains("visible")) {
      element.classList.add("reveal");
      observer.observe(element);
    }
  });
}


// ==========================================
// 3. LOAD PRODUCTS FROM SUPABASE
// ==========================================

async function loadProducts() {
  const productGrid = document.getElementById("productGrid");

  if (!productGrid) return;

  productGrid.innerHTML = "<p>Loading ZYNEX products...</p>";

  try {
    const { data: products, error } = await supabaseClient
      .from("products")
      .select(
        "id, name, slug, category, description, price_text, image_url"
      )
      .eq("is_published", true)
      .order("created_at", {
        ascending: false
      });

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

      // PRODUCT IMAGE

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

      // PRODUCT CATEGORY

      const category = document.createElement("p");

      category.className = "product-type";
      category.textContent =
        product.category || "ZYNEX SOFTWARE";

      // PRODUCT TITLE

      const title = document.createElement("h3");

      title.textContent =
        product.name || "Unnamed Product";

      // PRODUCT DESCRIPTION

      const description = document.createElement("p");

      description.textContent =
        product.description ||
        "Discover this ZYNEX software product.";

      card.append(category, title, description);

      // PRODUCT PRICE

      if (product.price_text) {
        const price = document.createElement("p");

        price.className = "product-price";
        price.textContent = product.price_text;

        card.appendChild(price);
      }

      // PRODUCT DETAILS LINK

      const link = document.createElement("a");

      link.href = product.slug
        ? "details.html?slug=" +
          encodeURIComponent(product.slug)
        : "#contact";

      link.textContent = product.slug
        ? "View Product Details →"
        : "Request a Demo →";

      card.appendChild(link);

      productGrid.appendChild(card);
    });

    initializeReveal();

    console.log(
      "ZYNEX products loaded:",
      products.length
    );

  } catch (error) {
    console.error("Product loading error:", error);

    productGrid.innerHTML =
      "<p>Products could not be loaded. Please try again later.</p>";
  }
}


// ==========================================
// 4. CONTACT FORM
// ==========================================

function initializeContactForm() {
  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");

  if (!contactForm) return;

  contactForm.addEventListener("submit", async event => {
    event.preventDefault();

    if (!contactForm.checkValidity()) {
      contactForm.reportValidity();
      return;
    }

    const name = document.getElementById("name");
    const email = document.getElementById("email");
    const subject = document.getElementById("subject");
    const message = document.getElementById("message");

    if (!name || !email || !subject || !message) {
      console.error("Contact form fields are missing.");
      return;
    }

    const inquiry = {
      name: name.value.trim(),
      email: email.value.trim(),
      subject: subject.value.trim(),
      message: message.value.trim()
    };

    const submitButton = contactForm.querySelector(
      'button[type="submit"]'
    );

    const originalButtonHTML = submitButton
      ? submitButton.innerHTML
      : "";

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Sending...";
    }

    if (formStatus) {
      formStatus.textContent =
        "Sending your message...";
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
        submitButton.innerHTML = originalButtonHTML;
      }
    }
  });
}


// ==========================================
// 5. LOAD WEBSITE LOGO
// ==========================================

async function loadWebsiteLogo() {
  const logoElements = document.querySelectorAll(".logo");

  if (!logoElements.length) return;

  try {
    const { data, error } = await supabaseClient
      .from("site_settings")
      .select("logo_url")
      .eq("id", 1)
      .maybeSingle();

    if (error) throw error;

    if (!data || !data.logo_url) {
      console.log("Default ZYNEX logo is active.");
      return;
    }

    logoElements.forEach(logo => {
      const originalContent = logo.innerHTML;

      const image = document.createElement("img");

      image.src = data.logo_url;
      image.alt = "ZYNEX Software Logo";
      image.className = "site-logo-image";

      image.onerror = () => {
        logo.innerHTML = originalContent;

        console.error(
          "Custom ZYNEX logo could not be loaded."
        );
      };

      logo.replaceChildren(image);
    });

    console.log("Custom ZYNEX logo loaded.");

  } catch (error) {
    console.error(
      "Website logo loading error:",
      error
    );
  }
}


// ==========================================
// 6. DESKTOP / MOBILE DEMO SWITCHER
// ==========================================

function initializeDemoSwitcher() {
  const desktopDevice = document.getElementById("demoDevice");

  const mobileDevice = document.getElementById(
    "demoMobileDevice"
  );

  const buttons = document.querySelectorAll(
    "[data-demo-mode]"
  );

  if (!desktopDevice || !mobileDevice || !buttons.length) {
    console.warn(
      "Demo desktop, mobile or mode buttons not found."
    );
    return;
  }

  function setDemoMode(mode) {
    if (mode !== "desktop" && mode !== "mobile") {
      return;
    }

    const showDesktop = mode === "desktop";

    // DESKTOP VISIBILITY

    desktopDevice.hidden = !showDesktop;

    desktopDevice.style.setProperty(
      "display",
      showDesktop ? "block" : "none",
      "important"
    );

    desktopDevice.setAttribute(
      "aria-hidden",
      String(!showDesktop)
    );

    desktopDevice.classList.toggle(
      "active",
      showDesktop
    );

    // MOBILE VISIBILITY

    mobileDevice.hidden = showDesktop;

    mobileDevice.style.setProperty(
      "display",
      showDesktop ? "none" : "block",
      "important"
    );

    mobileDevice.setAttribute(
      "aria-hidden",
      String(showDesktop)
    );

    mobileDevice.classList.toggle(
      "active",
      !showDesktop
    );

    // BUTTON ACTIVE STATE

    buttons.forEach(button => {
      const active = button.dataset.demoMode === mode;

      button.classList.toggle("active", active);

      button.setAttribute(
        "aria-pressed",
        String(active)
      );
    });
  }

  // INITIAL MODE

  setDemoMode("desktop");

  // BUTTON EVENTS

  buttons.forEach(button => {
    button.addEventListener("click", () => {
      setDemoMode(button.dataset.demoMode);
    });
  });

  console.log("ZYNEX demo switcher initialized.");
}


// ==========================================
// 7. CURRENT YEAR
// ==========================================

function initializeCurrentYear() {
  const yearElement = document.getElementById("currentYear");

  if (yearElement) {
    yearElement.textContent =
      new Date().getFullYear();
  }
}


// ==========================================
// 8. START ZYNEX PLATFORM
// ==========================================

function initializeZynex() {
  initializeNavigation();

  initializeReveal();

  initializeContactForm();

  initializeDemoSwitcher();

  initializeCurrentYear();

  loadProducts();

  loadWebsiteLogo();

  console.log(
    "ZYNEX Software Platform initialized."
  );
}


// ==========================================
// DOM READY
// ==========================================

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    initializeZynex,
    { once: true }
  );
} else {
  initializeZynex();
}
