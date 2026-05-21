/**
 * VELORIQ engine — Phase 0 validation, config apply, modules visibility.
 * Phase 2 — optional modulesCopy overrides for module card title/body.
 * Loaded by engine/client-loader.js after window.CLIENT_CONFIG is set.
 */
(function () {
  "use strict";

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
  }

  document.getElementById("year").textContent = new Date().getFullYear().toString();
  applyConfig();
})();
