
"use strict";

// ==========================================
// ZYNEX SUPABASE CONFIGURATION
// ==========================================

const SUPABASE_URL = "https://bfrluzhuxxsudfcybwks.supabase.co";
const SUPABASE_KEY = "sb_publishable_PewlmDXruPH-aT49y8UP_A_sGp39TND";

let supabaseClient = null;

if (window.supabase) {
  supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
  );
} else {
  console.warn("Supabase library could not be loaded. Dynamic content is disabled.");
}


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

        closeMobileNav();
      }
    });
  });
}


// ==========================================
// 2. MOBILE NAVIGATION
// ==========================================

function closeMobileNav() {
  const header = document.getElementById("siteHeader");
  const toggle = document.getElementById("navToggle");

  if (header) header.classList.remove("nav-open");
  if (toggle) toggle.setAttribute("aria-expanded", "false");
}

function initializeMobileNav() {
  const header = document.getElementById("siteHeader");
  const toggle = document.getElementById("navToggle");

  if (!header || !toggle) return;

  toggle.addEventListener("click", () => {
    const isOpen = header.classList.toggle("nav-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  document.addEventListener("click", event => {
    if (!header.classList.contains("nav-open")) return;
    if (header.contains(event.target)) return;
    closeMobileNav();
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeMobileNav();
  });
}


// ==========================================
// 3. HEADER SCROLL STATE + PROGRESS BAR
// ==========================================

function initializeScrollUI() {
  const header = document.getElementById("siteHeader");
  const progress = document.getElementById("scrollProgress");

  function update() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;

    if (header) {
      header.classList.toggle("scrolled", scrollTop > 30);
    }

    if (progress) {
      const height =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio = height > 0 ? (scrollTop / height) * 100 : 0;
      progress.style.width = Math.min(100, Math.max(0, ratio)) + "%";
    }
  }

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
}


// ==========================================
// 4. SCROLL REVEAL
// ==========================================

function initializeReveal() {
  const elements = document.querySelectorAll(
    ".product-card, .section-heading, .about, .contact form, .demo-heading, .demo-showcase, .solution-card, .process-step, .trust-item, .about-value"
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
// 5. ANIMATED COUNTERS
// ==========================================

function initializeCounters() {
  const counters = document.querySelectorAll(".trust-number");

  if (!counters.length) return;

  function animate(element) {
    const target = parseInt(element.dataset.count || "0", 10);
    const suffix = element.dataset.suffix || "";
    const duration = 1400;
    const start = performance.now();

    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(target * eased);

      element.textContent = value + suffix;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        element.textContent = target + suffix;
      }
    }

    requestAnimationFrame(step);
  }

  if (!("IntersectionObserver" in window)) {
    counters.forEach(animate);
    return;
  }

  const observer = new IntersectionObserver(
    (entries, currentObserver) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animate(entry.target);
          currentObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );

  counters.forEach(counter => observer.observe(counter));
}


// ==========================================
// 6. LOAD PRODUCTS FROM SUPABASE
// ==========================================

async function loadProducts() {
  const productGrid = document.getElementById("productGrid");

  if (!productGrid) return;

  if (!supabaseClient) return;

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

    if (!products || products.length === 0) {
      return;
    }

    productGrid.innerHTML = "";

    products.forEach(product => {
      const card = document.createElement("article");
      card.className = "product-card";

      if (product.image_url) {
        const image = document.createElement("img");

        image.src = product.image_url;
        image.alt = product.name || "ZYNEX Product";
        image.loading = "lazy";

        card.appendChild(image);

      } else {
        const icon = document.createElement("div");

        icon.className = "product-icon";
        icon.textContent = "💻";

        card.appendChild(icon);
      }

      const category = document.createElement("p");

      category.className = "product-type";
      category.textContent =
        product.category || "ZYNEX SOFTWARE";

      const title = document.createElement("h3");

      title.textContent =
        product.name || "Unnamed Product";

      const description = document.createElement("p");

      description.textContent =
        product.description ||
        "Discover this ZYNEX software product.";

      card.append(category, title, description);

      if (product.price_text) {
        const price = document.createElement("p");

        price.className = "product-price";
        price.textContent = product.price_text;

        card.appendChild(price);
      }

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

    console.log("ZYNEX products loaded:", products.length);

  } catch (error) {
    console.error("Product loading error:", error);
  }
}


// ==========================================
// 7. CONTACT FORM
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
      formStatus.textContent = "Sending your message...";
    }

    if (!supabaseClient) {
      if (formStatus) {
        formStatus.textContent =
          "Message could not be sent right now. Please try again later.";
      }
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.innerHTML = originalButtonHTML;
      }
      return;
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
// 8. LOAD WEBSITE LOGO
// ==========================================

async function loadWebsiteLogo() {
  const logoElements = document.querySelectorAll(".logo");

  if (!logoElements.length || !supabaseClient) return;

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
    console.error("Website logo loading error:", error);
  }
}


// ==========================================
// 9. LOAD WHATSAPP CONTACT NUMBERS
// ==========================================

async function loadContactNumbers() {
  const container = document.getElementById(
    "aboutContactNumbers"
  );

  if (!container || !supabaseClient) return;

  container.replaceChildren();

  try {
    const { data, error } = await supabaseClient
      .from("site_settings")
      .select("contact_phone")
      .eq("id", 1)
      .maybeSingle();

    if (error) throw error;

    const savedNumbers = data?.contact_phone || "";

    const numbers = savedNumbers
      .split(/\r?\n/)
      .map(number => number.trim())
      .filter(Boolean);

    const uniqueNumbers = [...new Set(numbers)];

    if (!uniqueNumbers.length) {
      console.log("No WhatsApp contact numbers configured.");
      return;
    }

    const heading = document.createElement("p");
    heading.textContent = "CONTACT US ON WHATSAPP";
    heading.style.marginTop = "22px";
    heading.style.marginBottom = "12px";
    heading.style.fontWeight = "700";
    heading.style.letterSpacing = "1px";

    container.appendChild(heading);

    uniqueNumbers.forEach(number => {
      // Keep digits only for the WhatsApp URL.
      const digits = number.replace(/\D/g, "");

      // Reject invalid or incomplete international numbers.
      if (!digits.startsWith("93") || digits.length < 11 || digits.length > 15) {
        console.warn("Invalid WhatsApp number skipped:", number);
        return;
      }

      const link = document.createElement("a");

      link.href = "https://wa.me/" + digits;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "WhatsApp: " + number;
      link.setAttribute(
        "aria-label",
        "Chat with ZYNEX on WhatsApp: " + number
      );

      link.style.display = "block";
      link.style.width = "fit-content";
      link.style.marginBottom = "10px";
      link.style.padding = "10px 16px";
      link.style.border = "1px solid rgba(35,213,232,.35)";
      link.style.borderRadius = "8px";
      link.style.color = "#23d5e8";
      link.style.textDecoration = "none";
      link.style.fontWeight = "600";

      container.appendChild(link);
    });

    console.log("WhatsApp contact numbers loaded.");

  } catch (error) {
    console.error("WhatsApp numbers loading error:", error);
  }
}


// ==========================================
// 10. DESKTOP / MOBILE DEMO SWITCHER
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
    return;
  }

  function setDemoMode(mode) {
    if (mode !== "desktop" && mode !== "mobile") {
      return;
    }

    const showDesktop = mode === "desktop";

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

    desktopDevice.classList.toggle("active", showDesktop);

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

    mobileDevice.classList.toggle("active", !showDesktop);

    buttons.forEach(button => {
      const active = button.dataset.demoMode === mode;

      button.classList.toggle("active", active);

      button.setAttribute(
        "aria-pressed",
        String(active)
      );
    });
  }

  setDemoMode("desktop");

  buttons.forEach(button => {
    button.addEventListener("click", () => {
      setDemoMode(button.dataset.demoMode);
    });
  });

  console.log("ZYNEX demo switcher initialized.");
}


// ==========================================
// 11. CURRENT YEAR
// ==========================================

function initializeCurrentYear() {
  const yearElement = document.getElementById("currentYear");

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }
}


// ==========================================
// 12. START ZYNEX PLATFORM
// ==========================================

function initializeZynex() {
  initializeNavigation();

  initializeMobileNav();

  initializeScrollUI();

  initializeReveal();

  initializeCounters();

  initializeContactForm();

  initializeDemoSwitcher();

  initializeCurrentYear();

  loadProducts();

  loadWebsiteLogo();

  loadContactNumbers();

  console.log("ZYNEX Software Platform initialized.");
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
