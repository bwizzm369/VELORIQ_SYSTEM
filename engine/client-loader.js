/**
 * VELORIQ client bootstrap — loads CLIENT_CONFIG then engine.js (Step 3 prep).
 *
 * Default: root client.config.js (unchanged localhost behavior).
 * Optional: ?client=<slug> loads clients/<slug>/client.config.js (strict rules below).
 * Invalid slug or missing client bundle falls back to root client.config.js.
 */
(function () {
  "use strict";

  var CLIENT_SLUG_MAX_LEN = 64;

  /** Alnum + internal hyphens only; length and unsafe tokens enforced separately. */
  var SAFE_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

  function rootPrefixFromPathname() {
    var p = location.pathname.replace(/\\/g, "/");
    if (/\/engine\/?(?:index\.html)?$/i.test(p)) return "../";
    return "";
  }

  function logAsync(level, message, data) {
    setTimeout(function () {
      console[level]("[VELORIQ:" + level + "] " + message, data || {});
    }, 0);
  }

  function appendScript(src, onload, onerror) {
    var s = document.createElement("script");
    s.src = src;
    if (onload) s.onload = onload;
    if (onerror) s.onerror = onerror;
    document.body.appendChild(s);
  }

  /**
   * Strict client slug resolution. Returns null slug → load root client.config.js only.
   * Blocks path/encoding/script injection patterns before any URL segment is built.
   */
  function resolveClientSlug(raw) {
    if (raw === null || raw === undefined) return { slug: null };
    var s = String(raw).trim();
    if (s.length === 0) return { slug: null };
    if (s.length > CLIENT_SLUG_MAX_LEN) {
      return { slug: null, reason: "slug_too_long" };
    }
    if (/[\x00-\x1f\x7f]/.test(s)) {
      return { slug: null, reason: "control_char" };
    }
    if (/\s/.test(s)) {
      return { slug: null, reason: "whitespace" };
    }
    if (/[^a-z0-9-]/.test(s)) {
      return { slug: null, reason: "invalid_charset" };
    }
    if (!SAFE_SLUG.test(s)) {
      return { slug: null, reason: "invalid_slug_shape" };
    }
    var scripty = /^(javascript|vbscript)$/i.test(s) || /^data$/i.test(s);
    if (scripty) {
      return { slug: null, reason: "script_like_slug" };
    }
    return { slug: s };
  }

  var prefix = rootPrefixFromPathname();
  var params = new URLSearchParams(location.search);
  var rawClient = params.get("client");

  var resolved = resolveClientSlug(rawClient);
  var clientId = resolved.slug;

  if (resolved.reason && rawClient !== null && String(rawClient).trim() !== "") {
    var preview = String(rawClient);
    if (preview.length > 80) preview = preview.slice(0, 80) + "…";
    logAsync("warn", "Invalid ?client= value; loading root client.config.js", {
      reason: resolved.reason,
      preview: preview
    });
  }

  var engineSrc = prefix === "../" ? "engine.js" : "engine/engine.js";

  function loadEngine() {
    appendScript(engineSrc, null, function () {
      logAsync("error", "Failed to load engine script", { src: engineSrc });
    });
  }

  function loadConfig(src, isFallback) {
    appendScript(
      src,
      loadEngine,
      function () {
        if (!isFallback && clientId) {
          logAsync("error", "Client config failed to load; using root client.config.js", {
            attempted: src,
            clientId: clientId
          });
          loadConfig(prefix + "client.config.js", true);
        } else {
          logAsync("error", "Failed to load CLIENT_CONFIG", { src: src });
        }
      }
    );
  }

  var configSrc =
    clientId !== null
      ? prefix + "clients/" + clientId + "/client.config.js"
      : prefix + "client.config.js";

  loadConfig(configSrc, false);
})();
