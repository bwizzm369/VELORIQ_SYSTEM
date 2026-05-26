/**
 * Restaurant bundle — engine preview config (template).
 *
 * Copy to: clients/<slug>/client.config.js
 * Replace every YOUR_* placeholder. clientId must equal folder slug and ?client= value.
 *
 * Contract: PROJECT_MAP.md → CONFIG CONTRACT (Phase 0).
 * Not loaded from templates/ — rename and place under clients/<slug>/ only.
 */
window.CLIENT_CONFIG = {
  clientId: "your-restaurant-slug",
  brandName: "Your Restaurant Name",
  industry: "restaurant",
  businessType: "restaurant, café, fast casual",

  colors: {
    background: "#0F1218",
    accent: "#D4A574"
  },

  whatsapp: "393000000000",

  modules: {
    ordering: true,
    qrMenu: true,
    dashboard: true,
    loyalty: true,
    whatsapp: true,
    kitchen: true
  },

  // Optional — per-module card overrides (Phase 2). Remove block if unused.
  // modulesCopy: {
  //   ordering: { title: "Online Ordering", body: "..." },
  //   qrMenu:   { title: "QR Menu", body: "..." },
  //   kitchen:  { title: "Kitchen Screen", body: "..." },
  //   whatsapp: { title: "WhatsApp", body: "..." },
  //   loyalty:  { title: "Loyalty", body: "..." },
  //   dashboard:{ title: "Dashboard", body: "..." }
  // },

  copy: {
    engineSuffix: "Digital Menu & Orders",
    badge: "Digital Restaurant Operations",
    heroTitle: "Modern ordering.",
    heroTitleAccent: "Full kitchen control.",
    heroText:
      "Replace with 2–3 sentences: how guests order, how the kitchen stays in sync, and why this venue chose a connected stack.",
    ctaPrimary: "Book a Demo",
    ctaSecondary: "Explore Modules",
    footerTagline: "Your Restaurant Name · Digital Operations",
    demoMessage: "Hello, I would like to see the ordering and kitchen demo for Your Restaurant Name.",

    mockPreview: [
      {
        title: "QR Menu",
        description: "Table-side or takeaway QR access to the live menu."
      },
      {
        title: "Online Ordering",
        description: "Pickup and delivery checkout with WhatsApp fallback."
      },
      {
        title: "Kitchen Screen",
        description: "Live tickets from new order to ready."
      }
    ],

    solutions: {
      label: "Restaurant Systems",
      title: "Not a PDF menu. An operating stack.",
      description:
        "Replace with value proposition: digital menu, orders, kitchen visibility, loyalty."
    },

    modulesSection: {
      label: "Your Modules",
      title: "Built for service at peak hour.",
      description:
        "Describe which modules are active for this prospect and why."
    },

    industries: {
      label: "Concept",
      title: "Restaurant-ready positioning.",
      description:
        "Venue type: sit-down, fast casual, dark kitchen, street food, etc."
    },

    contact: {
      label: "Private Demo",
      title: "Preview your flow before go-live.",
      description:
        "One sentence on what the prospect will see in the private demo.",
      cta: "Request a Demo"
    }
  }
};
