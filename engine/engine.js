/**
 * VELORIQ engine — Phase 0 validation, config apply, modules visibility.
 * Phase 2 — optional modulesCopy overrides for module card title/body.
 * Optional data-driven menu layer (clients/<id>/data/menu.json).
 * Loaded by engine/client-loader.js after window.CLIENT_CONFIG is set.
 */
(function () {
  "use strict";

  const MENU_CACHE_TTL_MS = 60 * 60 * 1000;
  const MENU_CACHE_PREFIX = "veloriq:menu:";
  const SAFE_CLIENT_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

  const log = (level, message, data = {}) => {
    setTimeout(() => {
      console[level](`[VELORIQ:${level}] ${message}`, data);
    }, 0);
  };

  const HEX_COLOR = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;
  const WHATSAPP_NUMBER = /^\d{8,15}$/;

  const REQUIRED_COPY_STRINGS = [
    "engineSuffix",
    "badge",
    "heroTitle",
    "heroTitleAccent",
    "heroText",
    "ctaPrimary",
    "ctaSecondary",
    "footerTagline",
    "demoMessage"
  ];

  const REQUIRED_COPY_SECTIONS = {
    solutions: ["label", "title", "description"],
    modulesSection: ["label", "title", "description"],
    industries: ["label", "title", "description"],
    contact: ["label", "title", "description", "cta"]
  };

  const MODULE_CARD_IDS = new Set([
    "ordering",
    "qrMenu",
    "dashboard",
    "loyalty",
    "whatsapp",
    "kitchen"
  ]);

  function isNonEmptyString(value) {
    return typeof value === "string" && value.trim().length > 0;
  }

  function validateConfig(config) {
    const errors = [];

    if (!config || typeof config !== "object") {
      return ["CLIENT_CONFIG must be an object"];
    }

    if (!isNonEmptyString(config.clientId)) errors.push("clientId (non-empty string) is required");
    if (!isNonEmptyString(config.brandName)) errors.push("brandName (non-empty string) is required");
    if (!isNonEmptyString(config.industry)) errors.push("industry (non-empty string) is required");

    if (!config.colors || typeof config.colors !== "object") {
      errors.push("colors (object) is required");
    } else {
      if (!isNonEmptyString(config.colors.background) || !HEX_COLOR.test(config.colors.background.trim())) {
        errors.push("colors.background must be a hex color (e.g. #080C10)");
      }
      if (!isNonEmptyString(config.colors.accent) || !HEX_COLOR.test(config.colors.accent.trim())) {
        errors.push("colors.accent must be a hex color (e.g. #C8A96B)");
      }
    }

    if (!isNonEmptyString(config.whatsapp) || !WHATSAPP_NUMBER.test(config.whatsapp.trim())) {
      errors.push("whatsapp must be 8–15 digits (country code, no +)");
    }

    if (!config.modules || typeof config.modules !== "object" || Array.isArray(config.modules)) {
      errors.push("modules (object) is required");
    } else if (Object.keys(config.modules).length === 0) {
      errors.push("modules must contain at least one module flag");
    } else {
      Object.entries(config.modules).forEach(([key, enabled]) => {
        if (typeof enabled !== "boolean") {
          errors.push(`modules.${key} must be a boolean`);
        }
      });
    }

    if (!config.copy || typeof config.copy !== "object") {
      errors.push("copy (object) is required");
    } else {
      REQUIRED_COPY_STRINGS.forEach((key) => {
        if (!isNonEmptyString(config.copy[key])) {
          errors.push(`copy.${key} (non-empty string) is required`);
        }
      });

      Object.entries(REQUIRED_COPY_SECTIONS).forEach(([section, fields]) => {
        const block = config.copy[section];
        if (!block || typeof block !== "object") {
          errors.push(`copy.${section} (object) is required`);
          return;
        }
        fields.forEach((field) => {
          if (!isNonEmptyString(block[field])) {
            errors.push(`copy.${section}.${field} (non-empty string) is required`);
          }
        });
      });

      if (!Array.isArray(config.copy.mockPreview) || config.copy.mockPreview.length !== 3) {
        errors.push("copy.mockPreview must be an array of exactly 3 items");
      } else {
        config.copy.mockPreview.forEach((item, index) => {
          if (!item || typeof item !== "object") {
            errors.push(`copy.mockPreview[${index}] must be an object`);
            return;
          }
          if (!isNonEmptyString(item.title)) {
            errors.push(`copy.mockPreview[${index}].title is required`);
          }
          if (!isNonEmptyString(item.description)) {
            errors.push(`copy.mockPreview[${index}].description is required`);
          }
        });
      }
    }

    return errors;
  }

  function warnModuleSync(config) {
    const domModules = new Set(
      [...document.querySelectorAll("[data-module]")].map((el) => el.dataset.module)
    );
    const configModules = new Set(Object.keys(config.modules || {}));

    configModules.forEach((key) => {
      if (!domModules.has(key)) {
        log("warn", `Module "${key}" in config has no matching [data-module] element`);
      }
    });

    domModules.forEach((key) => {
      if (!configModules.has(key)) {
        log("warn", `[data-module="${key}"] exists in HTML but is missing from config.modules`);
      }
    });
  }

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  function applyModulesCopy(config) {
    const modulesCopy = config.modulesCopy;
    if (!modulesCopy || typeof modulesCopy !== "object" || Array.isArray(modulesCopy)) {
      return;
    }

    const modules = config.modules || {};

    Object.keys(modulesCopy).forEach((moduleId) => {
      if (!MODULE_CARD_IDS.has(moduleId)) {
        log("warn", `modulesCopy.${moduleId} is not a known module id — ignored`);
      }
    });

    Object.entries(modulesCopy).forEach(([moduleId, entry]) => {
      if (!MODULE_CARD_IDS.has(moduleId)) return;
      if (modules[moduleId] !== true) return;

      if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
        log("warn", `modulesCopy.${moduleId} must be an object — skipped`);
        return;
      }

      const title = entry.title;
      const body = entry.body;

      document.querySelectorAll(`[data-module="${moduleId}"]`).forEach((card) => {
        if (isNonEmptyString(title)) {
          const titleEl = card.querySelector("h3");
          if (titleEl) titleEl.textContent = title.trim();
        }
        if (isNonEmptyString(body)) {
          const bodyEl = card.querySelector("p");
          if (bodyEl) bodyEl.textContent = body.trim();
        }
      });
    });
  }

  function rootPrefixFromPathname() {
    const p = location.pathname.replace(/\\/g, "/");
    if (/\/engine\/?(?:index\.html)?$/i.test(p)) return "../";
    return "";
  }

  function menuCacheKey(clientId) {
    return `${MENU_CACHE_PREFIX}${clientId}`;
  }

  function readMenuCache(clientId) {
    try {
      const raw = localStorage.getItem(menuCacheKey(clientId));
      if (!raw) return null;
      const entry = JSON.parse(raw);
      if (!entry || typeof entry.fetchedAt !== "number" || !entry.data) return null;
      if (Date.now() - entry.fetchedAt > MENU_CACHE_TTL_MS) return null;
      return entry.data;
    } catch {
      return null;
    }
  }

  function writeMenuCache(clientId, data) {
    try {
      localStorage.setItem(
        menuCacheKey(clientId),
        JSON.stringify({ fetchedAt: Date.now(), data })
      );
    } catch {
      /* quota / private mode — ignore */
    }
  }

  function clearMenuCache(clientId) {
    try {
      localStorage.removeItem(menuCacheKey(clientId));
    } catch {
      /* ignore */
    }
  }

  function validateMenuData(data) {
    if (!data || typeof data !== "object" || Array.isArray(data)) return null;

    const currency =
      typeof data.currency === "string" && data.currency.trim().length === 3
        ? data.currency.trim().toUpperCase()
        : "EUR";

    if (!Array.isArray(data.categories) || data.categories.length === 0) {
      return null;
    }

    const categories = [];

    for (const category of data.categories) {
      if (!category || typeof category !== "object" || Array.isArray(category)) {
        return null;
      }
      if (!isNonEmptyString(category.name)) return null;
      if (!Array.isArray(category.items) || category.items.length === 0) return null;

      const items = [];
      for (const item of category.items) {
        if (!item || typeof item !== "object" || Array.isArray(item)) return null;
        if (!isNonEmptyString(item.name)) return null;
        if (typeof item.price !== "number" || !Number.isFinite(item.price) || item.price < 0) {
          return null;
        }
        items.push({
          id: isNonEmptyString(item.id) ? item.id.trim() : undefined,
          name: item.name.trim(),
          description: isNonEmptyString(item.description) ? item.description.trim() : "",
          price: item.price
        });
      }

      categories.push({
        id: isNonEmptyString(category.id) ? category.id.trim() : undefined,
        name: category.name.trim(),
        items
      });
    }

    let section;
    if (data.section && typeof data.section === "object" && !Array.isArray(data.section)) {
      const block = data.section;
      if (
        isNonEmptyString(block.label) &&
        isNonEmptyString(block.title) &&
        isNonEmptyString(block.description)
      ) {
        section = {
          label: block.label.trim(),
          title: block.title.trim(),
          description: block.description.trim()
        };
      }
    }

    return {
      version: typeof data.version === "number" ? data.version : 1,
      currency,
      section,
      categories
    };
  }

  function formatMenuPrice(price, currency) {
    try {
      return new Intl.NumberFormat(undefined, {
        style: "currency",
        currency
      }).format(price);
    } catch {
      return `${price} ${currency}`;
    }
  }

  function applyMenuSectionCopy(menu) {
    if (!menu.section) return;
    setText("menuSectionLabel", menu.section.label);
    setText("menuSectionTitle", menu.section.title);
    setText("menuSectionDescription", menu.section.description);
  }

  function renderClientMenu(container, menu) {
    container.textContent = "";

    menu.categories.forEach((category) => {
      const block = document.createElement("div");
      block.className = "menu-category";

      const head = document.createElement("div");
      head.className = "section-head";
      const title = document.createElement("h2");
      title.textContent = category.name;
      head.appendChild(title);
      block.appendChild(head);

      const grid = document.createElement("div");
      grid.className = "grid";

      category.items.forEach((item) => {
        const card = document.createElement("div");
        card.className = "card";

        const nameEl = document.createElement("h3");
        nameEl.textContent = item.name;
        card.appendChild(nameEl);

        if (item.description) {
          const descEl = document.createElement("p");
          descEl.textContent = item.description;
          card.appendChild(descEl);
        }

        const priceEl = document.createElement("p");
        priceEl.textContent = formatMenuPrice(item.price, menu.currency);
        priceEl.style.color = "var(--gold)";
        priceEl.style.fontWeight = "700";
        priceEl.style.marginTop = "12px";
        card.appendChild(priceEl);

        grid.appendChild(card);
      });

      block.appendChild(grid);
      container.appendChild(block);
    });
  }

  async function loadClientMenu(clientId) {
    const container = document.getElementById("menuContainer");
    if (!container) return null;

    if (!isNonEmptyString(clientId) || !SAFE_CLIENT_ID.test(clientId.trim())) {
      log("warn", "loadClientMenu skipped — invalid clientId", { clientId });
      return null;
    }

    const slug = clientId.trim();
    const cachedRaw = readMenuCache(slug);
    let menu = validateMenuData(cachedRaw);
    if (!menu && cachedRaw) clearMenuCache(slug);

    if (!menu) {
      const url = `${rootPrefixFromPathname()}clients/${slug}/data/menu.json`;

      try {
        const response = await fetch(url, { credentials: "same-origin" });
        if (!response.ok) {
          log("warn", "Menu data unavailable", { clientId: slug, status: response.status });
          return null;
        }

        const json = await response.json();
        menu = validateMenuData(json);
        if (!menu) {
          log("warn", "Invalid menu.json", { clientId: slug });
          return null;
        }

        writeMenuCache(slug, menu);
      } catch (err) {
        log("warn", "Failed to load menu.json", {
          clientId: slug,
          error: err && err.message ? err.message : String(err)
        });
        return null;
      }
    }

    applyMenuSectionCopy(menu);
    renderClientMenu(container, menu);
    const menuSection = document.getElementById("menu");
    if (menuSection) menuSection.classList.remove("hidden");
    log("info", "Client menu rendered", {
      clientId: slug,
      categories: menu.categories.length
    });
    return menu;
  }

  function applyCopy(copy) {
    setText("copyBadge", copy.badge);
    setText("heroTitle", copy.heroTitle);
    setText("heroTitleAccent", copy.heroTitleAccent);
    setText("heroText", copy.heroText);
    setText("ctaPrimary", copy.ctaPrimary);
    setText("ctaSecondary", copy.ctaSecondary);
    setText("footerTagline", copy.footerTagline);

    setText("solutionsLabel", copy.solutions.label);
    setText("solutionsTitle", copy.solutions.title);
    setText("solutionsDescription", copy.solutions.description);

    setText("modulesSectionLabel", copy.modulesSection.label);
    setText("modulesSectionTitle", copy.modulesSection.title);
    setText("modulesSectionDescription", copy.modulesSection.description);

    setText("industriesLabel", copy.industries.label);
    setText("industriesTitle", copy.industries.title);
    setText("industriesDescription", copy.industries.description);

    setText("contactLabel", copy.contact.label);
    setText("contactTitle", copy.contact.title);
    setText("contactDescription", copy.contact.description);
    setText("whatsappBtn", copy.contact.cta);

    const cards = document.querySelectorAll("#mockPreview .mock-card");
    copy.mockPreview.forEach((item, index) => {
      const card = cards[index];
      if (!card) return;
      const titleEl = card.querySelector(".mock-title");
      const descEl = card.querySelector("p");
      if (titleEl) titleEl.textContent = item.title;
      if (descEl) descEl.textContent = item.description;
    });
  }

  function applyConfig() {
    if (!window.CLIENT_CONFIG) {
      log("error", "Missing CLIENT_CONFIG");
      return;
    }

    const config = window.CLIENT_CONFIG;
    const errors = validateConfig(config);

    if (errors.length > 0) {
      log("error", "Invalid CLIENT_CONFIG", { errors });
      return;
    }

    warnModuleSync(config);

    const { copy } = config;

    document.title = `${config.brandName} — ${copy.engineSuffix}`;

    setText("brandName", config.brandName);
    setText("footerBrand", config.brandName);
    setText("brandInitial", config.brandName.charAt(0));

    applyCopy(copy);

    document.documentElement.style.setProperty("--gold", config.colors.accent.trim());
    document.documentElement.style.setProperty("--bg", config.colors.background.trim());

    Object.entries(config.modules).forEach(([moduleName, isEnabled]) => {
      document.querySelectorAll(`[data-module="${moduleName}"]`).forEach((el) => {
        if (!isEnabled) el.classList.add("hidden");
      });
    });

    applyModulesCopy(config);

    document.getElementById("whatsappBtn").addEventListener("click", () => {
      const msg = encodeURIComponent(copy.demoMessage);
      window.open(`https://wa.me/${config.whatsapp.trim()}?text=${msg}`, "_blank");
    });

    log("info", "Configuration applied successfully", {
      clientId: config.clientId,
      industry: config.industry,
      brandName: config.brandName
    });

    if (document.getElementById("menuContainer")) {
      loadClientMenu(config.clientId);
    }
  }

  document.getElementById("year").textContent = new Date().getFullYear().toString();
  applyConfig();
})();
