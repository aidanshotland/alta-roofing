/* =========================================================
   Alta Roofing Co. — Interactions & Motion
   ========================================================= */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasGSAP = typeof window.gsap !== "undefined";

  // Mark ready so pre-animation hidden states apply (avoids FOUC / no-JS fallback)
  if (hasGSAP && !reduceMotion) {
    document.documentElement.classList.add("js-ready");
  }

  document.addEventListener("DOMContentLoaded", init);

  function init() {
    setYear();
    header();
    mobileNav();
    accordion();
    quoteForm();

    if (hasGSAP && !reduceMotion) {
      gsap.registerPlugin(ScrollTrigger);
      heroScene();
      scrollReveals();
      counters();
      processSteps();
    } else {
      // Static fallback: ensure everything is visible
      document.querySelectorAll(".reveal").forEach(function (el) {
        el.style.opacity = 1;
        el.style.transform = "none";
      });
      countersInstant();
    }
  }

  /* ---------- Footer year ---------- */
  function setYear() {
    var y = document.getElementById("year");
    if (y) y.textContent = new Date().getFullYear();
  }

  /* ---------- Sticky header ---------- */
  function header() {
    var el = document.getElementById("header");
    var onScroll = function () {
      el.classList.toggle("is-solid", window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Mobile navigation ---------- */
  function mobileNav() {
    var toggle = document.getElementById("navToggle");
    var drawer = document.getElementById("mobileNav");
    var scrim = document.getElementById("scrim");
    if (!toggle || !drawer) return;

    function open() {
      drawer.classList.add("is-open");
      drawer.setAttribute("aria-hidden", "false");
      toggle.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Close menu");
      scrim.hidden = false;
      requestAnimationFrame(function () { scrim.classList.add("is-visible"); });
      document.body.style.overflow = "hidden";
    }
    function close() {
      drawer.classList.remove("is-open");
      drawer.setAttribute("aria-hidden", "true");
      toggle.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
      scrim.classList.remove("is-visible");
      setTimeout(function () { scrim.hidden = true; }, 350);
      document.body.style.overflow = "";
    }
    toggle.addEventListener("click", function () {
      drawer.classList.contains("is-open") ? close() : open();
    });
    scrim.addEventListener("click", close);
    drawer.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", close); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) close();
    });
  }

  /* ---------- FAQ accordion ---------- */
  function accordion() {
    document.querySelectorAll(".acc").forEach(function (acc) {
      var btn = acc.querySelector(".acc__q");
      var panel = acc.querySelector(".acc__a");
      btn.addEventListener("click", function () {
        var isOpen = acc.classList.contains("is-open");
        // Close siblings for a clean single-open accordion
        document.querySelectorAll(".acc.is-open").forEach(function (other) {
          if (other !== acc) {
            other.classList.remove("is-open");
            other.querySelector(".acc__q").setAttribute("aria-expanded", "false");
            other.querySelector(".acc__a").style.maxHeight = null;
          }
        });
        acc.classList.toggle("is-open", !isOpen);
        btn.setAttribute("aria-expanded", String(!isOpen));
        panel.style.maxHeight = !isOpen ? panel.scrollHeight + "px" : null;
      });
    });
  }

  /* ---------- Hero scroll scene ---------- */
  function heroScene() {
    var hero = document.getElementById("hero");
    var word = document.querySelector("[data-word]");
    if (!hero || !word) return;

    // Opt into the tall scroll region (sticky stage pins while the word grows)
    hero.classList.add("hero--scroll");

    // Start states: word fades in on load; the bottom content stays hidden until you scroll
    gsap.set(word, { opacity: 0 });
    gsap.set("[data-hero]", { opacity: 0, y: 48 });

    // Intro on load — the word fades in; content is revealed on scroll
    gsap.to(word, { opacity: 1, duration: 1.1, ease: "power2.out" });

    // Scrubbed reveal: the word SLIDES UP from behind the roofline as you scroll.
    // Different travel per breakpoint — desktop/tablet start tucked behind the roof;
    // phones (word already in the sky) just get a gentle rise.
    var mm = gsap.matchMedia();
    mm.add("(min-width: 621px)", function () {
      gsap.set(word, { yPercent: 90 });           // start: mostly hidden behind the roof
      gsap.to(word, {
        yPercent: -14,                            // end: risen up into the sky
        ease: "none",
        scrollTrigger: { trigger: hero, start: "top top", end: "bottom bottom", scrub: 0.6 }
      });
    });
    mm.add("(max-width: 620px)", function () {
      gsap.set(word, { yPercent: 14 });
      gsap.to(word, {
        yPercent: -18,
        ease: "none",
        scrollTrigger: { trigger: hero, start: "top top", end: "bottom bottom", scrub: 0.6 }
      });
    });

    // Subtle parallax push on the whole photo (bg + fg move together, stay aligned)
    gsap.to(".hero__img", {
      scale: 1.06,
      ease: "none",
      scrollTrigger: {
        trigger: hero,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.6
      }
    });

    // Bottom content RISES INTO VIEW as you scroll into the hero (was: fade out)
    gsap.to("[data-hero]", {
      opacity: 1,
      y: 0,
      ease: "none",
      stagger: 0.06,
      scrollTrigger: {
        trigger: hero,
        start: "top top",
        end: "20% top",
        scrub: 0.6
      }
    });

  }

  /* ---------- Scroll reveal (staggered) ---------- */
  function scrollReveals() {
    // Group reveals by their parent so grids/rows stagger together
    var groups = new Map();
    document.querySelectorAll(".reveal").forEach(function (el) {
      var parent = el.parentElement;
      if (!groups.has(parent)) groups.set(parent, []);
      groups.get(parent).push(el);
    });

    groups.forEach(function (els) {
      gsap.to(els, {
        opacity: 1,
        y: 0,
        duration: .8,
        ease: "power3.out",
        stagger: 0.09,
        scrollTrigger: {
          trigger: els[0],
          start: "top 85%",
          once: true
        }
      });
    });
  }

  /* ---------- "How it works" step choreography ---------- */
  function processSteps() {
    var steps = gsap.utils.toArray(".process .step");
    if (!steps.length) return;

    var tl = gsap.timeline({
      defaults: { ease: "power3.out" },
      scrollTrigger: { trigger: ".process .steps", start: "top 80%", once: true }
    });

    // 1) each step's top line draws in, left→right, staggered
    tl.fromTo(".process .step__bar",
        { scaleX: 0 },
        { scaleX: 1, duration: .55, stagger: .14, ease: "power2.out" }, 0)
      // 2) the card slides up + fades in
      .fromTo(steps,
        { y: 42, opacity: 0 },
        { y: 0, opacity: 1, duration: .7, stagger: .14 }, 0.05)
      // 3) the big number pops
      .fromTo(".process .step__num",
        { scale: .5, opacity: 0 },
        { scale: 1, opacity: 1, duration: .5, ease: "back.out(1.7)", stagger: .14 }, 0.18);
  }

  /* ---------- Animated stat counters ---------- */
  function counters() {
    document.querySelectorAll("[data-count]").forEach(function (el) {
      var target = parseFloat(el.getAttribute("data-count"));
      var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
      var suffix = el.getAttribute("data-suffix") || "";
      var obj = { val: 0 };
      ScrollTrigger.create({
        trigger: el,
        start: "top 90%",
        once: true,
        onEnter: function () {
          gsap.to(obj, {
            val: target,
            duration: 1.6,
            ease: "power2.out",
            onUpdate: function () {
              el.textContent = format(obj.val, decimals) + suffix;
            },
            onComplete: function () {
              el.textContent = format(target, decimals) + suffix;
            }
          });
        }
      });
    });
  }

  function countersInstant() {
    document.querySelectorAll("[data-count]").forEach(function (el) {
      var target = parseFloat(el.getAttribute("data-count"));
      var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
      var suffix = el.getAttribute("data-suffix") || "";
      el.textContent = format(target, decimals) + suffix;
    });
  }

  function format(n, decimals) {
    if (decimals > 0) return n.toFixed(decimals);
    return Math.round(n).toLocaleString("en-US");
  }

  /* ---------- Quote form (client-side demo) ---------- */
  function quoteForm() {
    var form = document.getElementById("quoteForm");
    if (!form) return;
    var btn = document.getElementById("submitBtn");
    var success = document.getElementById("formSuccess");

    function setError(field, msg) {
      var wrap = field.closest(".field");
      var err = wrap.querySelector("[data-err]");
      wrap.classList.toggle("has-error", !!msg);
      if (err) {
        err.textContent = msg || "";
        err.style.minHeight = msg ? "1.1em" : "0";
      }
    }

    function validate() {
      var ok = true;
      var name = form.name;
      var phone = form.phone;
      var email = form.email;

      if (!name.value.trim()) { setError(name, "Please enter your name."); ok = false; }
      else setError(name, "");

      var digits = phone.value.replace(/\D/g, "");
      if (digits.length < 10) { setError(phone, "Enter a valid phone number."); ok = false; }
      else setError(phone, "");

      if (email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
        setError(email, "Enter a valid email address."); ok = false;
      } else setError(email, "");

      return ok;
    }

    // Validate on blur (not on every keystroke)
    ["name", "phone", "email"].forEach(function (n) {
      form[n].addEventListener("blur", function () {
        if (form[n].closest(".field").classList.contains("has-error")) validate();
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate()) {
        var firstErr = form.querySelector(".field.has-error input");
        if (firstErr) firstErr.focus();
        return;
      }
      btn.classList.add("is-loading");
      btn.disabled = true;

      // Simulated async submit (no backend in this demo)
      setTimeout(function () {
        btn.classList.remove("is-loading");
        btn.disabled = false;
        success.hidden = false;
        if (hasGSAP && !reduceMotion) {
          gsap.fromTo(success, { opacity: 0, scale: .96 }, { opacity: 1, scale: 1, duration: .5, ease: "power2.out" });
        }
        success.setAttribute("tabindex", "-1");
        success.focus();
      }, 1100);
    });
  }
})();
