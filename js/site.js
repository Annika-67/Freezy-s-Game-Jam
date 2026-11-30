

document.addEventListener("DOMContentLoaded", () => {
  setupThemeToggle();
  setupActiveNavigation();
  setupGalleryFilters();
  setupLightbox();
});

function setupThemeToggle() {
  const root = document.documentElement;
  const toggle = document.querySelector("[data-theme-toggle]");
  const storageKey = "personal-art-space-theme";

  if (!toggle) {
    return;
  }

  const savedTheme = window.localStorage.getItem(storageKey);
  const initialTheme = savedTheme === "dark" || savedTheme === "light" ? savedTheme : "light";

  applyTheme(initialTheme);

  toggle.addEventListener("click", () => {
    const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    window.localStorage.setItem(storageKey, nextTheme);
  });

  function applyTheme(theme) {
    root.dataset.theme = theme;
    const isDark = theme === "dark";
    toggle.setAttribute("aria-pressed", String(isDark));
    toggle.textContent = isDark ? "Switch to light mode" : "Switch to dark mode";
  }
}

function setupActiveNavigation() {
  const root = document.documentElement;
  const currentPage = root.dataset.page;
  const currentSubpage = root.dataset.subpage;

  document.querySelectorAll("[data-nav-page]").forEach((link) => {
    if (link.dataset.navPage === currentPage) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  document.querySelectorAll("[data-subpage]").forEach((link) => {
    if (link.dataset.subpage === currentSubpage) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

function setupGalleryFilters() {
  const group = document.querySelector("[data-filter-group]");
  if (!group) {
    return;
  }

  const buttons = [...group.querySelectorAll("[data-filter]")];
  const items = [...document.querySelectorAll("[data-gallery-item]")];
  const count = document.querySelector("[data-gallery-count]");

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedFilter = button.dataset.filter;

      buttons.forEach((filterButton) => {
        filterButton.setAttribute("aria-pressed", String(filterButton === button));
      });

      let visibleItems = 0;
      items.forEach((item) => {
        const shouldShow = selectedFilter === "all" || item.dataset.category === selectedFilter;
        item.hidden = !shouldShow;
        item.classList.toggle("is-hidden", !shouldShow);
        if (shouldShow) {
          visibleItems += 1;
        }
      });

      if (count) {
        count.textContent = `${visibleItems} piece${visibleItems === 1 ? "" : "s"} shown`;
      }
    });
  });
}

function setupLightbox() {
  const lightbox = document.querySelector("[data-lightbox]");
  if (!lightbox) {
    return;
  }

  const mediaFrame = lightbox.querySelector("[data-lightbox-media]");
  const caption = lightbox.querySelector("[data-lightbox-caption]");
  const closeButton = lightbox.querySelector("[data-lightbox-close]");
  const triggers = document.querySelectorAll("[data-lightbox-trigger]");
  let lastFocusedElement = null;
  let closeTimer;

  triggers.forEach((trigger) => {
    trigger.addEventListener("click", () => openLightbox(trigger));
  });

  closeButton?.addEventListener("click", closeLightbox);

  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && lightbox.classList.contains("is-open")) {
      closeLightbox();
    }
  });

  function openLightbox(trigger) {
    const source = trigger.dataset.lightboxSrc;
    if (!source || !mediaFrame) {
      return;
    }

    window.clearTimeout(closeTimer);
    lastFocusedElement = document.activeElement;
    mediaFrame.replaceChildren();

    if (trigger.dataset.lightboxType === "video") {
      const video = document.createElement("video");
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      video.preload = "metadata";
      video.setAttribute("aria-label", trigger.dataset.caption || "Expanded artwork video");

      if (trigger.dataset.lightboxPoster) {
        video.poster = trigger.dataset.lightboxPoster;
      }

      const videoSource = document.createElement("source");
      videoSource.src = source;
      videoSource.type = "video/mp4";
      video.append(videoSource);
      mediaFrame.append(video);
      video.play().catch(() => {
       
      });
    } else {
      const image = document.createElement("img");
      image.src = source;
      image.alt = trigger.dataset.caption || "Expanded artwork";
      image.loading = "eager";
      mediaFrame.append(image);
    }

    if (caption) {
      caption.textContent = trigger.dataset.caption || "Artwork preview";
    }

    lightbox.hidden = false;
    document.body.classList.add("modal-open");
    window.requestAnimationFrame(() => {
      lightbox.classList.add("is-open");
    });
    closeButton?.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    document.body.classList.remove("modal-open");
    closeTimer = window.setTimeout(() => {
      if (!lightbox.classList.contains("is-open")) {
        lightbox.hidden = true;
        mediaFrame?.replaceChildren();
      }
    }, 220);

    if (lastFocusedElement instanceof HTMLElement) {
      lastFocusedElement.focus();
    }
  }
}
