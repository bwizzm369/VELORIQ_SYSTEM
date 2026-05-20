/**
 * VELORIQ client bootstrap — loads CLIENT_CONFIG then engine.js (Step 3 prep).
 *
 * Default: root client.config.js (unchanged localhost behavior).
 * Optional: ?client=<clientId> loads clients/<clientId>/client.config.js (slug: a-z, 0-9, hyphen).
 * Missing client bundle falls back to root client.config.js with a console error.
 */
(function () {
  "use strict";

  var CLIENT_ID_PATTERN = /^[a-z0-9-]+$/;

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

  var prefix = rootPrefixFromPathname();
  var params = new URLSearchParams(location.search);
  var raw = params.get("client");
  var trimmed = raw ? String(raw).trim() : "";
  var clientId = trimmed && CLIENT_ID_PATTERN.test(trimmed) ? trimmed : null;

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
