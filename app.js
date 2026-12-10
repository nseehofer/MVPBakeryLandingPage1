/* =========================================================
   FIPPBA · Landing institucional · Interacciones
   ========================================================= */
(function () {
  "use strict";

  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Año dinámico ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* =========================================================
     HEADER + NAVEGACIÓN
     ========================================================= */
  var header = document.querySelector(".site-header");
  var nav = document.getElementById("mainNav");
  var navToggle = document.getElementById("navToggle");

  function onScrollHeader() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 12);
  }
  onScrollHeader();
  window.addEventListener("scroll", onScrollHeader, { passive: true });

  function closeMenu() {
    if (!nav || !navToggle) return;
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Abrir menú");
    document.body.classList.remove("no-scroll");
  }

  if (nav && navToggle) {
    navToggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
      document.body.classList.toggle("no-scroll", open);
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });

    document.addEventListener("click", function (event) {
      if (!nav.classList.contains("is-open")) return;
      if (nav.contains(event.target) || navToggle.contains(event.target)) return;
      closeMenu();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 920) closeMenu();
    });
  }

  /* ---------- Link activo según sección visible ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-link"));
  var sections = navLinks
    .map(function (link) {
      var id = link.getAttribute("href");
      return id && id.charAt(0) === "#" ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  if (sections.length) {
    var ticking = false;

    function updateActiveLink() {
      var offset = 160;
      var current = sections[0];
      sections.forEach(function (section) {
        if (section.getBoundingClientRect().top <= offset) current = section;
      });
      navLinks.forEach(function (link) {
        link.classList.toggle("is-active", link.getAttribute("href") === "#" + current.id);
      });
      ticking = false;
    }

    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(updateActiveLink);
        }
      },
      { passive: true }
    );
    updateActiveLink();
  }

  /* =========================================================
     TABS · QUIÉNES SOMOS
     ========================================================= */
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab"));

  function activateTab(tab, focus) {
    tabs.forEach(function (item) {
      var selected = item === tab;
      item.classList.toggle("is-active", selected);
      item.setAttribute("aria-selected", String(selected));
      item.setAttribute("tabindex", selected ? "0" : "-1");

      var panel = document.getElementById(item.getAttribute("aria-controls"));
      if (panel) {
        panel.hidden = !selected;
        panel.classList.toggle("is-active", selected);
      }
    });
    if (focus) tab.focus();
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () {
      activateTab(tab, false);
    });

    tab.addEventListener("keydown", function (event) {
      var target = null;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") target = tabs[(index + 1) % tabs.length];
      if (event.key === "ArrowLeft" || event.key === "ArrowUp") target = tabs[(index - 1 + tabs.length) % tabs.length];
      if (event.key === "Home") target = tabs[0];
      if (event.key === "End") target = tabs[tabs.length - 1];
      if (target) {
        event.preventDefault();
        activateTab(target, true);
      }
    });
  });

  /* =========================================================
     HISTORIA · EXPANDIR
     ========================================================= */
  var historyToggle = document.getElementById("historyToggle");
  var historyMore = document.getElementById("historyMore");
  var historyLabel = document.getElementById("historyToggleText");

  if (historyToggle && historyMore) {
    historyToggle.addEventListener("click", function () {
      var expanded = historyToggle.getAttribute("aria-expanded") === "true";
      historyToggle.setAttribute("aria-expanded", String(!expanded));
      historyMore.hidden = expanded;
      if (historyLabel) historyLabel.textContent = expanded ? "Leer el acta completa" : "Cerrar acta";
    });
  }

  /* =========================================================
     STATS · CONTADORES
     ========================================================= */
  var counters = Array.prototype.slice.call(document.querySelectorAll("[data-count]"));

  function animateCounter(el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    var suffix = el.getAttribute("data-suffix") || "";

    if (prefersReduced) {
      el.textContent = target + suffix;
      return;
    }

    var duration = 1400;
    var start = null;

    function frame(timestamp) {
      if (!start) start = timestamp;
      var progress = Math.min((timestamp - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (progress < 1) window.requestAnimationFrame(frame);
    }
    window.requestAnimationFrame(frame);
  }

  if ("IntersectionObserver" in window && counters.length) {
    var counterObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach(function (counter) {
      counterObserver.observe(counter);
    });
  } else {
    counters.forEach(function (counter) {
      counter.textContent = counter.getAttribute("data-count") + (counter.getAttribute("data-suffix") || "");
    });
  }

  /* =========================================================
     REVEAL ON SCROLL
     ========================================================= */
  var reveals = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

  if ("IntersectionObserver" in window && !prefersReduced) {
    document.body.classList.add("js-ready");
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
    reveals.forEach(function (item) {
      revealObserver.observe(item);
    });
  } else {
    reveals.forEach(function (item) {
      item.classList.add("is-visible");
    });
  }

  /* =========================================================
     GALERÍA · LIGHTBOX
     ========================================================= */
  var galleryItems = Array.prototype.slice.call(document.querySelectorAll(".gallery-item"));
  var lightbox = document.getElementById("lightbox");
  var lbImage = document.getElementById("lbImage");
  var lbCaption = document.getElementById("lbCaption");
  var lbCounter = document.getElementById("lbCounter");
  var lbPrev = document.getElementById("lbPrev");
  var lbNext = document.getElementById("lbNext");
  var currentImage = 0;
  var lastFocused = null;

  var slides = galleryItems.map(function (item) {
    var img = item.querySelector("img");
    var cap = item.querySelector(".gallery-item__cap");
    return {
      src: img ? img.getAttribute("src") : "",
      alt: img ? img.getAttribute("alt") : "",
      caption: cap ? cap.textContent.trim() : img ? img.getAttribute("alt") : ""
    };
  });

  function pad(number) {
    return String(number).padStart(2, "0");
  }

  function renderSlide(index) {
    if (!slides.length) return;
    currentImage = (index + slides.length) % slides.length;
    var slide = slides[currentImage];
    lbImage.src = slide.src;
    lbImage.alt = slide.alt;
    lbCaption.textContent = slide.caption;
    lbCounter.textContent = pad(currentImage + 1) + " / " + pad(slides.length);
  }

  function openLightbox(index) {
    if (!lightbox) return;
    lastFocused = document.activeElement;
    renderSlide(index);
    lightbox.hidden = false;
    document.body.classList.add("no-scroll");
    var closeBtn = lightbox.querySelector(".lightbox__close");
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.classList.remove("no-scroll");
    lbImage.src = "";
    if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
  }

  if (lightbox && galleryItems.length) {
    galleryItems.forEach(function (item) {
      item.addEventListener("click", function () {
        openLightbox(parseInt(item.getAttribute("data-index"), 10) || 0);
      });
    });

    lightbox.querySelectorAll("[data-close]").forEach(function (el) {
      el.addEventListener("click", closeLightbox);
    });

    if (lbPrev) lbPrev.addEventListener("click", function () { renderSlide(currentImage - 1); });
    if (lbNext) lbNext.addEventListener("click", function () { renderSlide(currentImage + 1); });

    document.addEventListener("keydown", function (event) {
      if (lightbox.hidden) return;
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") renderSlide(currentImage - 1);
      if (event.key === "ArrowRight") renderSlide(currentImage + 1);
      if (event.key === "Tab") {
        var focusable = lightbox.querySelectorAll("button");
        var first = focusable[0];
        var last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* =========================================================
     FORMULARIO DE CONTACTO
     ========================================================= */
  var form = document.getElementById("contactForm");
  var formStatus = document.getElementById("formStatus");
  var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function setFieldError(input, message) {
    var field = input.closest(".field");
    var error = document.querySelector('[data-error-for="' + input.id + '"]');
    if (field) field.classList.toggle("is-invalid", Boolean(message));
    if (error) error.textContent = message || "";
    input.setAttribute("aria-invalid", message ? "true" : "false");
  }

  function validateField(input) {
    var value = input.value.trim();

    if (input.id === "nombre") {
      setFieldError(input, value.length >= 2 ? "" : "Ingresá tu nombre.");
      return value.length >= 2;
    }
    if (input.id === "email") {
      setFieldError(input, emailPattern.test(value) ? "" : "Ingresá un correo electrónico válido.");
      return emailPattern.test(value);
    }
    if (input.id === "mensaje") {
      setFieldError(input, value.length >= 10 ? "" : "Contanos brevemente tu consulta (mínimo 10 caracteres).");
      return value.length >= 10;
    }
    return true;
  }

  if (form) {
    ["nombre", "email", "mensaje"].forEach(function (id) {
      var input = document.getElementById(id);
      if (!input) return;
      input.addEventListener("blur", function () {
        if (input.value.trim() !== "") validateField(input);
      });
      input.addEventListener("input", function () {
        var field = input.closest(".field");
        if (field && field.classList.contains("is-invalid")) validateField(input);
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var required = ["nombre", "email", "mensaje"].map(function (id) {
        return document.getElementById(id);
      });
      var valid = true;
      var firstInvalid = null;

      required.forEach(function (input) {
        if (!input) return;
        var ok = validateField(input);
        if (!ok && !firstInvalid) firstInvalid = input;
        if (!ok) valid = false;
      });

      if (!valid) {
        formStatus.textContent = "Revisá los campos marcados para poder enviar tu mensaje.";
        formStatus.className = "form-status is-error";
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      formStatus.textContent = "¡Gracias por escribirnos! Tu mensaje fue enviado correctamente. Te responderemos a la brevedad.";
      formStatus.className = "form-status is-success";
      form.reset();
      required.forEach(function (input) {
        if (input) setFieldError(input, "");
      });
    });
  }

  /* =========================================================
     VOLVER ARRIBA
     ========================================================= */
  var toTop = document.getElementById("toTop");

  if (toTop) {
    window.addEventListener(
      "scroll",
      function () {
        toTop.classList.toggle("is-visible", window.scrollY > 600);
      },
      { passive: true }
    );

    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
    });
  }
})();
