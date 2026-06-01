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
