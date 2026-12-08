/* =========================================================
   Sana - scroll.js
   GSAP ScrollTrigger enhancements: staggered reveals,
   hero scroll-out and gentle parallax. Falls back to the
   IntersectionObserver reveals in main.js when GSAP is
   unavailable or the visitor prefers reduced motion.
   ========================================================= */
(function () {
  "use strict";

  if (!window.gsap || !window.ScrollTrigger) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  gsap.registerPlugin(ScrollTrigger);
  document.documentElement.classList.add("gsap-ready");

  /* Staggered reveals, grouped by parent so grids cascade */
  var groups = new Map();
  document.querySelectorAll("[data-reveal]").forEach(function (el) {
    var parent = el.parentElement;
    if (!groups.has(parent)) groups.set(parent, []);
    groups.get(parent).push(el);
  });
  groups.forEach(function (els) {
    gsap.fromTo(els, { opacity: 0, y: 44 }, {
      opacity: 1,
      y: 0,
      duration: 0.9,
      ease: "power3.out",
      stagger: 0.08,
      scrollTrigger: { trigger: els[0], start: "top 88%", once: true }
    });
  });

  /* Hero content drifts and fades as you scroll past */
  var hero = document.querySelector(".hero-slider");
  if (hero) {
    gsap.to(".hero-slide__content", {
      yPercent: 24,
      opacity: 0,
      ease: "none",
      scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true }
    });
    /* text reveal on load for the first slide */
    gsap.from(".hero-slide.is-active .hero-slide__content h1", {
      yPercent: 40, opacity: 0, duration: 1.1, ease: "power3.out", delay: 0.15
    });
  }

  /* Text reveal: headings uncover from a clipped edge as they enter */
  document.querySelectorAll("main h2, .page-hero h1").forEach(function (heading) {
    gsap.fromTo(heading, { clipPath: "inset(0 0 100% 0)", y: 28 }, {
      clipPath: "inset(0 0 0% 0)",
      y: 0,
      duration: 0.9,
      ease: "power3.out",
      scrollTrigger: { trigger: heading, start: "top 88%", once: true }
    });
  });

  /* Gentle parallax on large editorial images (inside clipped .media frames) */
  document.querySelectorAll(".intro-row__media img, .split .media img, .studio-card .media img").forEach(function (img) {
    var frame = img.closest(".media") || img;
    gsap.fromTo(img, { yPercent: -6 }, {
      yPercent: 6,
      ease: "none",
      scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true }
    });
  });

  /* Decorative blobs on inner page heroes */
  document.querySelectorAll(".page-hero__deco").forEach(function (deco) {
    gsap.to(deco, {
      yPercent: 30,
      rotate: 8,
      ease: "none",
      scrollTrigger: { trigger: deco.closest(".page-hero") || deco, start: "top top", end: "bottom top", scrub: true }
    });
  });

  /* Layout shifts after images load or a language switch need a refresh */
  window.addEventListener("load", function () { ScrollTrigger.refresh(); });
  document.querySelectorAll("[data-lang]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      requestAnimationFrame(function () { ScrollTrigger.refresh(); });
    });
  });
})();
