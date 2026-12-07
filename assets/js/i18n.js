/* =========================================================
   Sana - i18n.js
   Lightweight dictionary-based translation for EN / FR / AR.
   Dictionaries are keyed by the English source string and
   provided by i18n-fr.js and i18n-ar.js as window.SANA_I18N.
   ========================================================= */
(function () {
  "use strict";

  var STORAGE_KEY = "sana-lang";
  var dict = window.SANA_I18N || {};
  var originals = new WeakMap(); // text node -> original English value
  var attrOriginals = new WeakMap(); // element -> { attr: original }
  var ATTRS = ["placeholder", "alt", "aria-label", "title"];
  var current = "en";

  function normalize(text) {
    return text
      .replace(/\s+/g, " ")
      .trim()
      .replace(/[\u2018\u2019\u02BC]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/[\u2013\u2014]/g, "-")
      .replace(/[\u00B7\u2022]/g, "-");
  }

  function langData(lang) {
    return lang !== "en" && dict[lang] ? dict[lang] : null;
  }

  var normalizedCache = {};
  function normalizedDict(lang) {
    if (normalizedCache[lang] !== undefined) return normalizedCache[lang];
    var data = langData(lang);
    var out = null;
    if (data) {
      out = {};
      Object.keys(data).forEach(function (key) {
        out[normalize(key)] = data[key];
      });
    }
    normalizedCache[lang] = out;
    return out;
  }

  function translateValue(value, lang) {
    var data = normalizedDict(lang);
    if (!data) return value;
    var hit = data[normalize(value)];
    return hit !== undefined ? hit : value;
  }

  function translateTextNode(node, lang) {
    if (!originals.has(node)) originals.set(node, node.nodeValue);
    var raw = originals.get(node);
    if (!normalize(raw)) return;
    var translated = translateValue(raw, lang);
    // keep original leading/trailing whitespace
    var lead = raw.match(/^\s*/)[0];
    var trail = raw.match(/\s*$/)[0];
    node.nodeValue = lead + translated.trim() + trail;
  }

  function translateAttributes(el, lang) {
    if (!attrOriginals.has(el)) {
      var store = {};
      ATTRS.forEach(function (attr) {
        if (el.hasAttribute(attr)) store[attr] = el.getAttribute(attr);
      });
      attrOriginals.set(el, store);
    }
    var originalsForEl = attrOriginals.get(el);
    ATTRS.forEach(function (attr) {
      if (originalsForEl[attr] === undefined) return;
      el.setAttribute(attr, translateValue(originalsForEl[attr], lang));
    });
  }

  function walk(lang) {
    var skip = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1 };
    var walker = document.createTreeWalker(
      document.documentElement,
      NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT,
      {
        acceptNode: function (node) {
          if (node.nodeType === 1) {
            if (skip[node.tagName]) return NodeFilter.FILTER_REJECT;
            if (node.hasAttribute && node.hasAttribute("data-no-i18n")) return NodeFilter.FILTER_REJECT;
            return NodeFilter.FILTER_ACCEPT;
          }
          return NodeFilter.FILTER_ACCEPT;
        }
      }
    );
    var node;
    while ((node = walker.nextNode())) {
      if (node.nodeType === 3) translateTextNode(node, lang);
      else translateAttributes(node, lang);
    }
  }

  function updateSwitchers(lang) {
    document.querySelectorAll("[data-lang]").forEach(function (btn) {
      var active = btn.getAttribute("data-lang") === lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  function apply(lang) {
    if (lang !== "fr" && lang !== "ar") lang = "en";
    current = lang;
    document.documentElement.setAttribute("lang", lang === "en" ? "en" : lang);
    document.documentElement.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
    walk(lang);
    updateSwitchers(lang);
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
  }

  function init() {
    var saved = null;
    try { saved = localStorage.getItem(STORAGE_KEY); } catch (e) {}
    if (saved && saved !== "en") apply(saved);
    else updateSwitchers("en");

    document.addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest("[data-lang]") : null;
      if (!btn) return;
      e.preventDefault();
      apply(btn.getAttribute("data-lang"));
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.SanaI18n = { apply: apply, current: function () { return current; } };
})();
