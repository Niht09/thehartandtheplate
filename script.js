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
