(() => {
  "use strict";

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const revealItems = [...document.querySelectorAll("[data-reveal]")];

  if (revealItems.length) {
    if (!("IntersectionObserver" in window) || prefersReduced) {
      revealItems.forEach((item) => item.classList.add("is-visible"));
    } else {
      document.documentElement.classList.add("reveal");

      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
      );

      revealItems.forEach((item) => revealObserver.observe(item));
    }
  }

  const header = document.querySelector("[data-header]");
  const nav = document.querySelector("[data-nav]");
  const toggle = document.querySelector("[data-nav-toggle]");
  const mobileQuery = window.matchMedia("(max-width: 820px)");

  if (header && nav && toggle) {
    const setOpen = (open) => {
      header.dataset.open = String(open);
      toggle.setAttribute("aria-expanded", String(open));
      const label = toggle.querySelector(".nav-toggle-text");
      if (label) label.textContent = open ? "Close" : "Menu";

      if (mobileQuery.matches) {
        document.body.classList.toggle("nav-open", open);
      } else {
        document.body.classList.remove("nav-open");
      }
    };

    toggle.addEventListener("click", () => {
      setOpen(header.dataset.open !== "true");
    });

    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) setOpen(false);
    });

    document.addEventListener("click", (event) => {
      if (header.dataset.open === "true" && !header.contains(event.target)) {
        setOpen(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && header.dataset.open === "true") {
        setOpen(false);
        toggle.focus();
      }

      if (event.key !== "Tab" || header.dataset.open !== "true") return;

      const focusable = [...nav.querySelectorAll("a[href]")];
      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    const closeOnDesktop = (event) => {
      if (!event.matches) setOpen(false);
    };

    if (typeof mobileQuery.addEventListener === "function") {
      mobileQuery.addEventListener("change", closeOnDesktop);
    } else {
      mobileQuery.addListener(closeOnDesktop);
    }
  }

  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  };

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  const navLinks = [...document.querySelectorAll('.site-nav a[href^="#"]')];
  const targets = navLinks
    .map((link) => {
      const section = document.querySelector(link.getAttribute("href"));
      return section ? { link, section } : null;
    })
    .filter(Boolean);

  const updateCurrentSection = () => {
    if (!targets.length) return;

    const marker = window.scrollY + 120;
    let current = null;

    targets.forEach((item) => {
      if (item.section.offsetTop <= marker) current = item;
    });

    navLinks.forEach((link) => link.removeAttribute("aria-current"));
    if (current) current.link.setAttribute("aria-current", "true");
  };

  if (targets.length) {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        updateCurrentSection();
        ticking = false;
      });
    };

    updateCurrentSection();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  document.querySelectorAll("[data-year]").forEach((element) => {
    element.textContent = String(new Date().getFullYear());
  });

  document.querySelectorAll("[data-print]").forEach((button) => {
    button.addEventListener("click", () => window.print());
  });

  document.querySelectorAll("[data-carousel]").forEach((carousel) => {
    const track = carousel.querySelector("[data-carousel-track]");
    const cards = track ? [...track.querySelectorAll(".service-card")] : [];
    if (!track || !cards.length) return;

    const prev = carousel.querySelector("[data-carousel-prev]");
    const next = carousel.querySelector("[data-carousel-next]");
    let step = 1;
    let maxScroll = 0;
    let pages = 1;

    const goToPage = (index) => {
      const page = Math.max(0, Math.min(pages - 1, index));
      track.scrollTo({
        left: page === pages - 1 ? maxScroll : Math.min(maxScroll, page * step),
        behavior: prefersReduced ? "auto" : "smooth"
      });
    };

    const activePage = () => {
      if (step < 1) return 0;
      return Math.max(0, Math.min(pages - 1, Math.round(track.scrollLeft / step)));
    };

    const measure = () => {
      if (cards.length > 1) {
        step = cards[1].offsetLeft - cards[0].offsetLeft;
      } else {
        step = cards[0].getBoundingClientRect().width;
      }

      if (!step || step < 1) {
        step = cards[0].getBoundingClientRect().width + 16;
      }

      maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      pages = Math.max(1, Math.round(maxScroll / step) + 1);
    };

    const sync = () => {
      if (prev) prev.disabled = track.scrollLeft <= 2;
      if (next) next.disabled = track.scrollLeft >= maxScroll - 2;
    };

    let autoTimer = 0;
    let autoDone = false;
    let autoPaused = false;
    let inView = false;

    const stopAuto = () => {
      if (autoTimer) {
        window.clearInterval(autoTimer);
        autoTimer = 0;
      }
    };

    const tickAuto = () => {
      if (prefersReduced || autoDone) {
        stopAuto();
        return;
      }

      if (track.scrollLeft >= maxScroll - 2) {
        autoDone = true;
        stopAuto();
        return;
      }

      goToPage(activePage() + 1);
    };

    const startAuto = () => {
      if (prefersReduced || autoDone || autoPaused || !inView || autoTimer) return;
      autoTimer = window.setInterval(tickAuto, 2400);
    };

    const stopForGood = () => {
      autoDone = true;
      stopAuto();
    };

    if (prev) prev.addEventListener("click", () => goToPage(activePage() - 1));
    if (next) next.addEventListener("click", () => goToPage(activePage() + 1));

    track.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      stopForGood();
      goToPage(activePage() + (event.key === "ArrowRight" ? 1 : -1));
    });

    track.addEventListener("pointerdown", stopForGood);
    track.addEventListener("wheel", stopForGood, { passive: true });
    track.addEventListener("touchstart", stopForGood, { passive: true });
    carousel.addEventListener("pointerdown", stopForGood);

    carousel.addEventListener("mouseenter", () => {
      autoPaused = true;
      stopAuto();
    });

    carousel.addEventListener("mouseleave", () => {
      autoPaused = false;
      startAuto();
    });

    carousel.addEventListener("focusin", stopForGood);

    if ("IntersectionObserver" in window && !prefersReduced) {
      const carouselObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            inView = entry.isIntersecting;
            if (inView) startAuto();
            else stopAuto();
          });
        },
        { threshold: 0.35 }
      );

      carouselObserver.observe(carousel);
    }

    let frame = 0;
    track.addEventListener(
      "scroll",
      () => {
        if (frame) return;
        frame = window.requestAnimationFrame(() => {
          sync();
          frame = 0;
        });
      },
      { passive: true }
    );

    window.addEventListener("resize", () => {
      measure();
      sync();
    });

    measure();
    sync();
  });

  const form = document.querySelector("[data-form]");

  if (form) {
    form.noValidate = true;

    const submit = form.querySelector("[data-submit]");
    const submitLabel = submit ? submit.textContent : "Send message";

    const fields = [
      {
        input: form.querySelector("#name"),
        error: form.querySelector("#name-error"),
        valid: (value) => value.trim().length > 0
      },
      {
        input: form.querySelector("#email"),
        error: form.querySelector("#email-error"),
        valid: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
      },
      {
        input: form.querySelector("#message"),
        error: form.querySelector("#message-error"),
        valid: (value) => value.trim().length > 0
      }
    ].filter((field) => field.input && field.error);

    const setError = (field, invalid) => {
      if (invalid) {
        field.input.setAttribute("aria-invalid", "true");
      } else {
        field.input.removeAttribute("aria-invalid");
      }
      field.error.hidden = !invalid;
    };

    fields.forEach((field) => {
      field.input.addEventListener("blur", () => {
        setError(field, !field.valid(field.input.value));
      });

      field.input.addEventListener("input", () => {
        if (field.input.getAttribute("aria-invalid") === "true") {
          setError(field, !field.valid(field.input.value));
        }
      });
    });

    const resetSubmit = () => {
      if (!submit) return;
      submit.disabled = false;
      submit.removeAttribute("aria-busy");
      submit.textContent = submitLabel;
      form.removeAttribute("aria-busy");
    };

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      let firstInvalid = null;

      fields.forEach((field) => {
        const invalid = !field.valid(field.input.value);
        setError(field, invalid);
        if (invalid && !firstInvalid) firstInvalid = field.input;
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      if (submit) {
        submit.disabled = true;
        submit.setAttribute("aria-busy", "true");
        submit.textContent = "Sending…";
      }
      form.setAttribute("aria-busy", "true");

      form.submit();
    });

    window.addEventListener("pageshow", (event) => {
      if (event.persisted) resetSubmit();
    });
  }
})();
