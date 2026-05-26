/**
 * VELORIQ Restaurant sales landing — FR / EN / IT
 */
(function (global) {
  "use strict";

  var STORAGE_KEY = "veloriq-landing-restaurant-lang";
  var DEFAULT_LANG = "fr";
  var SUPPORTED = ["fr", "en", "it"];

  var state = { lang: DEFAULT_LANG, strings: null };

  function get(obj, path) {
    if (!obj || !path) return undefined;
    var parts = path.split(".");
    var cur = obj;
    for (var i = 0; i < parts.length; i++) {
      if (cur == null) return undefined;
      cur = cur[parts[i]];
    }
    return cur;
  }

  function resolveLang(lang) {
    return SUPPORTED.indexOf(lang) >= 0 ? lang : DEFAULT_LANG;
  }

  function applyLang(lang) {
    if (!state.strings) return;
    lang = resolveLang(lang);
    state.lang = lang;

    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {
      /* ignore */
    }

    document.documentElement.lang = lang === "fr" ? "fr" : lang;

    var pack = state.strings[lang];
    if (!pack) return;

    if (pack.meta && pack.meta.title) document.title = pack.meta.title;
    if (pack.meta && pack.meta.description) {
      var desc = document.querySelector('meta[name="description"]');
      if (desc) desc.setAttribute("content", pack.meta.description);
    }

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      var val = get(pack, key);
      if (val == null) return;
      el.textContent = val;
    });

    document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-html");
      var val = get(pack, key);
      if (val == null) return;
      el.innerHTML = val;
    });

    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-aria");
      var val = get(pack, key);
      if (val == null) return;
      el.setAttribute("aria-label", val);
    });

    document.querySelectorAll("[data-i18n-title]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-title");
      var val = get(pack, key);
      if (val == null) return;
      el.setAttribute("title", val);
    });

    document.querySelectorAll(".lang-switcher [data-lang]").forEach(function (btn) {
      var active = btn.getAttribute("data-lang") === lang;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    document.querySelectorAll(".link-preview").forEach(function (el) {
      var t = get(pack, "preview.linkTitle");
      if (t) el.setAttribute("title", t);
    });
  }

  function bindLangSwitcher() {
    var group = document.getElementById("langSwitcher");
    if (!group) return;

    group.querySelectorAll("[data-lang]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyLang(btn.getAttribute("data-lang"));
      });
    });
  }

  function loadStrings() {
    return fetch("./i18n.json", { cache: "no-store" })
      .then(function (res) {
        if (!res.ok) throw new Error("i18n.json " + res.status);
        return res.json();
      });
  }

  function init() {
    bindLangSwitcher();

    var stored = DEFAULT_LANG;
    try {
      stored = localStorage.getItem(STORAGE_KEY) || DEFAULT_LANG;
    } catch (e) {
      stored = DEFAULT_LANG;
    }

    loadStrings()
      .then(function (data) {
        state.strings = data;
        applyLang(resolveLang(stored));
      })
      .catch(function (err) {
        console.warn("[VELORIQ:landing] i18n load failed", err);
      });
  }

  global.VELORIQ_LANDING_I18N = {
    init: init,
    applyLang: function (lang) {
      applyLang(resolveLang(lang));
    },
    getLang: function () {
      return state.lang;
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
