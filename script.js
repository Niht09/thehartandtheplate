const menuToggle = document.querySelector('[data-menu-toggle]');
const mobileMenu = document.querySelector('[data-mobile-menu]');
const year = document.querySelector('[data-year]');

if (year) {
  year.textContent = new Date().getFullYear();
}

if (menuToggle && mobileMenu) {
  const closeMenu = () => {
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open menu');
    mobileMenu.classList.remove('is-open');
    document.body.classList.remove('menu-open');
  };

  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Open menu' : 'Close menu');
    mobileMenu.classList.toggle('is-open', !isOpen);
    document.body.classList.toggle('menu-open', !isOpen);
  });

  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeMenu();
    }
  });
}

const heroCarousel = document.querySelector('[data-hero-carousel]');

if (heroCarousel) {
  const slides = Array.from(heroCarousel.querySelectorAll('[data-slide]'));
  const dots = Array.from(heroCarousel.querySelectorAll('[data-carousel-dot]'));
  const prev = heroCarousel.querySelector('[data-carousel-prev]');
  const next = heroCarousel.querySelector('[data-carousel-next]');
  let activeIndex = Math.max(0, slides.findIndex((slide) => slide.classList.contains('is-active')));
  let autoTimer;

  const showSlide = (index) => {
    activeIndex = (index + slides.length) % slides.length;

    slides.forEach((slide, slideIndex) => {
      slide.classList.toggle('is-active', slideIndex === activeIndex);
    });

    dots.forEach((dot, dotIndex) => {
      dot.classList.toggle('is-active', dotIndex === activeIndex);
      dot.setAttribute('aria-selected', String(dotIndex === activeIndex));
    });
  };

  const restartAuto = () => {
    window.clearInterval(autoTimer);
    autoTimer = window.setInterval(() => showSlide(activeIndex + 1), 6500);
  };

  prev?.addEventListener('click', () => {
    showSlide(activeIndex - 1);
    restartAuto();
  });

  next?.addEventListener('click', () => {
    showSlide(activeIndex + 1);
    restartAuto();
  });

  dots.forEach((dot, dotIndex) => {
    dot.addEventListener('click', () => {
      showSlide(dotIndex);
      restartAuto();
    });
  });

  showSlide(activeIndex);

  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && slides.length > 1) {
    restartAuto();
  }
}

// Uber Eats-style sticky menu tabs and category drawer
(() => {
  const tabScroller = document.querySelector('[data-menu-tabs]');
  const tabs = Array.from(document.querySelectorAll('[data-menu-tab]'));
  const sections = tabs
    .map((tab) => document.querySelector(tab.getAttribute('href')))
    .filter(Boolean);
  const prevButton = document.querySelector('[data-menu-tabs-prev]');
  const nextButton = document.querySelector('[data-menu-tabs-next]');
  const drawer = document.querySelector('[data-menu-drawer]');
  const drawerOpen = document.querySelector('[data-menu-drawer-open]');
  const drawerClose = document.querySelector('[data-menu-drawer-close]');
  const drawerBackdrop = document.querySelector('[data-menu-drawer-backdrop]');
  const drawerLinks = Array.from(document.querySelectorAll('[data-menu-drawer-link]'));

  if (!tabScroller || !tabs.length) return;

  const setActive = (id) => {
    tabs.forEach((tab) => {
      const isActive = tab.getAttribute('href') === `#${id}`;
      tab.classList.toggle('is-active', isActive);
      tab.setAttribute('aria-current', isActive ? 'true' : 'false');
      if (isActive) {
        tab.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    });

    drawerLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
    });
  };

  const getStickyOffset = () => {
    const header = document.querySelector('[data-header]');
    const sticky = document.querySelector('[data-menu-sticky]');
    return (header?.offsetHeight || 0) + (sticky?.offsetHeight || 0) + 14;
  };

  const scrollToSection = (hash) => {
    const target = document.querySelector(hash);
    if (!target) return;
    const top = target.getBoundingClientRect().top + window.scrollY - getStickyOffset();
    window.scrollTo({ top, behavior: 'smooth' });
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', (event) => {
      event.preventDefault();
      const hash = tab.getAttribute('href');
      scrollToSection(hash);
      history.replaceState(null, '', hash);
    });
  });

  prevButton?.addEventListener('click', () => {
    tabScroller.scrollBy({ left: -320, behavior: 'smooth' });
  });

  nextButton?.addEventListener('click', () => {
    tabScroller.scrollBy({ left: 320, behavior: 'smooth' });
  });

  const openDrawer = () => {
    if (!drawer) return;
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    drawerOpen?.setAttribute('aria-expanded', 'true');
    if (drawerBackdrop) drawerBackdrop.hidden = false;
    document.body.classList.add('category-drawer-open');
  };

  const closeDrawer = () => {
    if (!drawer) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    drawerOpen?.setAttribute('aria-expanded', 'false');
    if (drawerBackdrop) drawerBackdrop.hidden = true;
    document.body.classList.remove('category-drawer-open');
  };

  drawerOpen?.addEventListener('click', openDrawer);
  drawerClose?.addEventListener('click', closeDrawer);
  drawerBackdrop?.addEventListener('click', closeDrawer);

  drawerLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const hash = link.getAttribute('href');
      closeDrawer();
      scrollToSection(hash);
      history.replaceState(null, '', hash);
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeDrawer();
  });

  if ('IntersectionObserver' in window && sections.length) {
    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible?.target?.id) setActive(visible.target.id);
    }, {
      root: null,
      rootMargin: `-${getStickyOffset()}px 0px -55% 0px`,
      threshold: [0.08, 0.2, 0.4]
    });

    sections.forEach((section) => observer.observe(section));
  }

  setActive(sections[0]?.id || tabs[0].getAttribute('href').replace('#', ''));
})();

// Bento hero image gallery: random tile swaps + popup navigation
(() => {
  const gallery = document.querySelector('[data-bento-gallery]');
  const lightbox = document.querySelector('[data-gallery-lightbox]');
  if (!gallery || !lightbox) return;

  const images = window.HEART_PLATE_GALLERY_IMAGES || [
    { src: 'assets/gallery/food-1.svg', caption: 'Breakfast favourites' },
    { src: 'assets/gallery/food-2.svg', caption: 'Italian classics' },
    { src: 'assets/gallery/food-3.svg', caption: 'Comfort plates' },
    { src: 'assets/gallery/food-4.svg', caption: 'Brunch plates' },
    { src: 'assets/gallery/food-5.svg', caption: 'Dinner made fresh' },
    { src: 'assets/gallery/food-6.svg', caption: 'Fresh greens and salads' },
    { src: 'assets/gallery/food-7.svg', caption: 'Pickup-ready meals' },
    { src: 'assets/gallery/food-8.svg', caption: 'Cozy dining room' }
  ];

  const tiles = Array.from(gallery.querySelectorAll('[data-gallery-index]'));
  const lightboxImage = lightbox.querySelector('[data-gallery-lightbox-image]');
  const caption = lightbox.querySelector('[data-gallery-caption]');
  const closeButton = lightbox.querySelector('[data-gallery-close]');
  const prevButton = lightbox.querySelector('[data-gallery-prev]');
  const nextButton = lightbox.querySelector('[data-gallery-next]');
  let activeIndex = 0;
  let randomTimer;

  const normalized = images.map((item) => typeof item === 'string' ? { src: item, caption: 'The Heart and Plate gallery image' } : item);

  const setTileImage = (tile, imageIndex) => {
    const image = normalized[imageIndex % normalized.length];
    const img = tile.querySelector('img');
    const label = tile.querySelector('span');
    if (!img || !image) return;

    tile.classList.add('is-changing');
    window.setTimeout(() => {
      img.src = image.src;
      img.alt = image.caption || 'The Heart and Plate gallery image';
      tile.dataset.galleryIndex = String(imageIndex % normalized.length);
      if (label && image.caption) label.textContent = image.caption;
      tile.classList.remove('is-changing');
    }, 180);
  };

  const openLightbox = (index) => {
    const image = normalized[index];
    if (!image || !lightboxImage) return;
    activeIndex = index;
    lightboxImage.src = image.src;
    lightboxImage.alt = image.caption || 'The Heart and Plate gallery image';
    if (caption) caption.textContent = image.caption || '';
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lightbox-open');
    closeButton?.focus({ preventScroll: true });
  };

  const closeLightbox = () => {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lightbox-open');
  };

  const showNext = (direction = 1) => {
    activeIndex = (activeIndex + direction + normalized.length) % normalized.length;
    const image = normalized[activeIndex];
    if (!image || !lightboxImage) return;
    lightboxImage.src = image.src;
    lightboxImage.alt = image.caption || 'The Heart and Plate gallery image';
    if (caption) caption.textContent = image.caption || '';
  };

  tiles.forEach((tile) => {
    tile.addEventListener('click', () => {
      const index = Number(tile.dataset.galleryIndex || 0);
      openLightbox(index);
    });
  });

  closeButton?.addEventListener('click', closeLightbox);
  prevButton?.addEventListener('click', () => showNext(-1));
  nextButton?.addEventListener('click', () => showNext(1));

  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (event) => {
    if (!lightbox.classList.contains('is-open')) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowLeft') showNext(-1);
    if (event.key === 'ArrowRight') showNext(1);
  });

  const randomSwap = () => {
    if (!tiles.length || normalized.length <= tiles.length) return;
    const tile = tiles[Math.floor(Math.random() * tiles.length)];
    const currentIndexes = new Set(tiles.map((item) => Number(item.dataset.galleryIndex || 0)));
    const available = normalized
      .map((_, index) => index)
      .filter((index) => !currentIndexes.has(index));
    const nextIndex = available.length
      ? available[Math.floor(Math.random() * available.length)]
      : Math.floor(Math.random() * normalized.length);
    setTileImage(tile, nextIndex);
  };

  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    randomTimer = window.setInterval(randomSwap, 3800);
  }

  window.addEventListener('beforeunload', () => window.clearInterval(randomTimer));
})();
