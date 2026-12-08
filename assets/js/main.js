/* =========================================================
   Sana Physio & Wellness - main.js
   Header, menu, reveal, counters, slider, accordion,
   tabs, form validation, back-to-top
   ========================================================= */
(function () {
  "use strict";

  var header = document.querySelector(".header");
  var toTop = document.querySelector(".to-top");

  function onScroll() {
    var y = window.scrollY || 0;
    if (header) header.classList.toggle("is-scrolled", y > 8);
    if (toTop) toTop.classList.toggle("is-visible", y > 600);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* Mobile menu */
  var toggle = document.querySelector(".nav-toggle");
  var menu = document.querySelector(".mobile-menu");
  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      menu.classList.toggle("is-open", !open);
      document.body.style.overflow = !open ? "hidden" : "";
    });
    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        toggle.setAttribute("aria-expanded", "false");
        menu.classList.remove("is-open");
        document.body.style.overflow = "";
      });
    });
  }

  /* Reveal on scroll (GSAP in scroll.js takes over when available) */
  var gsapReveal = !!(window.gsap && window.ScrollTrigger) &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var revealEls = document.querySelectorAll("[data-reveal]");
  if (!gsapReveal && "IntersectionObserver" in window && revealEls.length) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* Counters */
  var counters = document.querySelectorAll("[data-count]");
  function animateCount(el) {
    var raw = el.getAttribute("data-count");
    var target = parseFloat(raw);
    var decimals = (raw.split(".")[1] || "").length;
    var duration = 1600;
    var start = null;
    function tick(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      var value = target * eased;
      el.textContent = decimals ? value.toFixed(decimals) : Math.round(value).toLocaleString("en-US");
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if ("IntersectionObserver" in window && counters.length) {
    var countObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            countObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach(function (el) { countObserver.observe(el); });
  }

  /* Slider */
  document.querySelectorAll("[data-slider]").forEach(function (slider) {
    var track = slider.querySelector(".slider__track");
    var slides = slider.querySelectorAll(".slide");
    var prev = slider.querySelector("[data-prev]");
    var next = slider.querySelector("[data-next]");
    var dotsWrap = slider.querySelector(".slider__dots");
    var index = 0;
    var timer = null;
    var dots = [];
    if (!track || slides.length < 2) return;

    if (dotsWrap) {
      slides.forEach(function (_, i) {
        var dot = document.createElement("button");
        dot.className = "slider__dot" + (i === 0 ? " is-active" : "");
        dot.type = "button";
        dot.setAttribute("aria-label", "Go to slide " + (i + 1));
        dot.addEventListener("click", function () { go(i); restart(); });
        dotsWrap.appendChild(dot);
        dots.push(dot);
      });
    }
    function go(i) {
      index = (i + slides.length) % slides.length;
      track.style.transform = "translateX(-" + index * 100 + "%)";
      dots.forEach(function (d, di) { d.classList.toggle("is-active", di === index); });
    }
    function restart() {
      if (timer) clearInterval(timer);
      timer = setInterval(function () { go(index + 1); }, 6000);
    }
    if (prev) prev.addEventListener("click", function () { go(index - 1); restart(); });
    if (next) next.addEventListener("click", function () { go(index + 1); restart(); });

    var startX = null;
    track.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener("touchend", function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) { go(index + (dx < 0 ? 1 : -1)); restart(); }
      startX = null;
    }, { passive: true });
    restart();
  });

  /* Hero slider */
  document.querySelectorAll("[data-hero-slider]").forEach(function (slider) {
    var slides = slider.querySelectorAll(".hero-slide");
    var dots = slider.querySelectorAll(".hero-slider__dot");
    var counter = slider.querySelector(".hero-slider__count");
    var prev = slider.querySelector("[data-hero-prev]");
    var next = slider.querySelector("[data-hero-next]");
    var index = 0;
    var timer = null;
    if (slides.length < 2) return;

    function pad(n) { return (n < 10 ? "0" : "") + n; }
    function go(i) {
      index = (i + slides.length) % slides.length;
      slides.forEach(function (s, si) { s.classList.toggle("is-active", si === index); });
      dots.forEach(function (d, di) { d.classList.toggle("is-active", di === index); });
      if (counter) counter.textContent = pad(index + 1) + " / " + pad(slides.length);
    }
    function restart() {
      if (timer) clearInterval(timer);
      timer = setInterval(function () { go(index + 1); }, 7000);
    }
    dots.forEach(function (dot, di) {
      dot.addEventListener("click", function () { go(di); restart(); });
    });
    if (prev) prev.addEventListener("click", function () { go(index - 1); restart(); });
    if (next) next.addEventListener("click", function () { go(index + 1); restart(); });
    restart();
  });

  /* Accordion */
  document.querySelectorAll("[data-accordion]").forEach(function (acc) {
    var triggers = acc.querySelectorAll(".acc-trigger");
    triggers.forEach(function (trigger) {
      var panel = document.getElementById(trigger.getAttribute("aria-controls"));
      if (!panel) return;
      function setOpen(open) {
        trigger.setAttribute("aria-expanded", String(open));
        panel.style.maxHeight = open ? panel.scrollHeight + "px" : "0px";
      }
      setOpen(trigger.getAttribute("aria-expanded") === "true");
      trigger.addEventListener("click", function () {
        var isOpen = trigger.getAttribute("aria-expanded") === "true";
        triggers.forEach(function (other) {
          var otherPanel = document.getElementById(other.getAttribute("aria-controls"));
          if (other !== trigger && otherPanel) {
            other.setAttribute("aria-expanded", "false");
            otherPanel.style.maxHeight = "0px";
          }
        });
        setOpen(!isOpen);
      });
      window.addEventListener("resize", function () {
        if (trigger.getAttribute("aria-expanded") === "true") panel.style.maxHeight = panel.scrollHeight + "px";
      });
    });
  });

  /* Tabs */
  document.querySelectorAll("[data-tabs]").forEach(function (tabs) {
    var buttons = tabs.querySelectorAll(".tabs__btn");
    var panels = tabs.querySelectorAll(".tabs__panel");
    buttons.forEach(function (btn, i) {
      btn.addEventListener("click", function () {
        buttons.forEach(function (b) { b.setAttribute("aria-selected", "false"); b.setAttribute("tabindex", "-1"); });
        panels.forEach(function (p) { p.hidden = true; });
        btn.setAttribute("aria-selected", "true");
        btn.setAttribute("tabindex", "0");
        if (panels[i]) panels[i].hidden = false;
      });
    });
  });

  /* Form validation */
  function showError(field, message) {
    var error = field.querySelector(".error");
    var input = field.querySelector("input, select, textarea");
    if (input) input.classList.add("is-invalid");
    if (error) { error.textContent = message; error.classList.add("is-shown"); }
  }
  function clearError(field) {
    var error = field.querySelector(".error");
    var input = field.querySelector("input, select, textarea");
    if (input) input.classList.remove("is-invalid");
    if (error) error.classList.remove("is-shown");
  }
  document.querySelectorAll("form[data-validate]").forEach(function (form) {
    form.querySelectorAll(".field").forEach(function (field) {
      var input = field.querySelector("input, select, textarea");
      if (input) input.addEventListener("input", function () { clearError(field); });
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var valid = true;
      form.querySelectorAll("[required]").forEach(function (input) {
        var field = input.closest(".field");
        if (!field) return;
        clearError(field);
        if (!input.value.trim()) { showError(field, "Please fill in this field."); valid = false; }
        else if (input.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim())) { showError(field, "Please enter a valid email address."); valid = false; }
        else if (input.type === "tel" && input.value.replace(/[^\d]/g, "").length < 7) { showError(field, "Please enter a valid phone number."); valid = false; }
      });
      var consent = form.querySelector('input[type="checkbox"][required]');
      if (consent && !consent.checked) {
        var cfield = consent.closest(".field") || consent.closest(".checkbox");
        if (cfield) showError(cfield, "Please accept before continuing.");
        valid = false;
      }
      var msg = form.querySelector(".form-msg");
      if (!valid) {
        if (msg) { msg.textContent = "Please check the highlighted fields."; msg.classList.add("is-error"); }
        return;
      }
      if (msg) {
        msg.classList.remove("is-error");
        msg.textContent = "Thank you - your request has been received. Our team will contact you shortly.";
      }
      form.reset();
    });
  });

  /* Newsletter */
  document.querySelectorAll("form[data-newsletter]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = form.querySelector("input[type='email']");
      var msg = form.querySelector(".form-msg") || form.parentElement.querySelector(".form-msg");
      if (!input || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim())) {
        if (msg) msg.textContent = "Please enter a valid email address.";
        return;
      }
      if (msg) msg.textContent = "You're subscribed - welcome to the Sana journal.";
      form.reset();
    });
  });

  /* Footer year */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* Highlight today in hours */
  var today = new Date().getDay();
  document.querySelectorAll(".hours [data-day]").forEach(function (li) {
    if (parseInt(li.getAttribute("data-day"), 10) === today) li.classList.add("is-today");
  });
})();
