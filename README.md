# ZYNEX — Intelligent Software Solutions

> Technology that moves business forward.

ZYNEX is an independent software company building practical digital solutions for
businesses and healthcare organizations. This repository contains the official
ZYNEX website — a fast, dependency-free static site deployed on GitHub Pages.

**Live site:** https://ziaurrahmanhanafi88-eng.github.io/zynex/

---

## ✨ What's inside

| Section | Description |
|---|---|
| **Hero** | Brand statement, primary calls to action and animated product visual |
| **Stats strip** | Animated counters highlighting the ZYNEX ecosystem |
| **Products** | Product cards loaded dynamically from Supabase (with static fallback) |
| **Solutions** | Core capability areas — business, healthcare, digital innovation |
| **Process** | Four-step delivery approach: Discover → Design → Build → Support |
| **Platform preview** | Interactive desktop / mobile preview of the ZYNEX platform |
| **About** | Vision, values and WhatsApp contact channels |
| **Contact** | Inquiry form stored in Supabase |

### Premium features

- **Fully responsive** — dedicated mobile navigation, fluid grids, no horizontal overflow
- **Scroll progress bar** and sticky header state
- **Scroll-reveal animations** via `IntersectionObserver`
- **Animated stat counters**
- **Accessible** — skip link, focus-visible outlines, ARIA labels, reduced-motion support
- **SEO ready** — meta description, Open Graph and Twitter cards
- **Product catalog page** — `details.html` lists all published products when no slug is given
- **Admin dashboard** — `admin.html` for managing products, logo, WhatsApp numbers and inquiries

---

## 📁 Files

```
zynex/
├── index.html              ← main landing page
├── style.css               ← design system, layout, animations, responsive rules
├── premium.css             ← premium components (stats, process, mobile nav)
├── script.js               ← navigation, reveal, counters, Supabase data, contact form
├── details.html            ← product details / catalog page
├── details.css             ← product page styling
├── details.js              ← product loading and catalog rendering
├── admin.html              ← admin dashboard (login + content management)
├── admin.js                ← admin logic (Supabase auth + CRUD)
├── google-auth-config.js   ← optional Google OAuth client ID
├── capacitor.config.json   ← Android wrapper configuration
├── package.json
└── README.md
```

---

## ▶️ Run locally

No build step is required.

```bash
python3 -m http.server 5500
# then open http://localhost:5500
```

---

## 🔐 Supabase

The site reads products, site settings and stores contact inquiries through Supabase.
The publishable key is safe for client-side use; row-level security policies protect the data.

Tables used:

- `products` — `id, name, slug, category, description, price_text, image_url, features, is_published, created_at`
- `site_settings` — `id, logo_url, contact_phone`
- `inquiries` — `name, email, subject, message`

---

## 🚀 Deploy

The site is served directly from the `main` branch via **GitHub Pages**.

```bash
git add .
git commit -m "feat: premium ZYNEX website upgrade"
git push origin main
```

---

## 📄 License

© 2026 ZYNEX Software. All rights reserved.
