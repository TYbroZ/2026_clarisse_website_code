// Update copyright year
const yearEl = document.getElementById('currentYear');
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

// Smooth fade transitions between <section class="page"> views
const FADE_DURATION = 350; // Must match the 0.35s CSS transition
const pages = document.querySelectorAll('.page');
const navLinks = document.querySelectorAll('[data-nav]');
let isTransitioning = false;

function getActiveNavName(targetId) {
  const targetSection = document.getElementById(targetId);
  if (!targetSection) return targetId;
  return targetSection.dataset.parent || targetId;
}

function updateNavState(activeNavName) {
  navLinks.forEach((link) => {
    link.classList.toggle('current', link.dataset.nav === activeNavName);
  });
}

function switchPage(targetId) {
  const nextPage = document.getElementById(targetId);
  const currentPage = document.querySelector('.page.active');
  const activeNavbar = document.getElementById('navbar');
  const activeMenuToggle = document.getElementById('menuToggle');

  // Do nothing if target doesn't exist, is already active, or is mid-fade
  if (!nextPage || nextPage === currentPage || isTransitioning) return;
  isTransitioning = true;

  // Close mobile dropdown if open
  if (activeNavbar) {
    activeNavbar.classList.remove('menu-open');
  }
  if (activeMenuToggle) {
    activeMenuToggle.setAttribute('aria-expanded', 'false');
  }

  // Update active state on navigation links
  updateNavState(getActiveNavName(targetId));

  // 1. Trigger fade-out on the current page
  if (currentPage) {
    currentPage.classList.remove('visible');
  }

  // 2. Wait for fade-out to finish before swapping display
  setTimeout(() => {
    if (currentPage) {
      currentPage.classList.remove('active');
    }

    // 3. Make next page active (display: block, opacity: 0)
    nextPage.classList.add('active');

    // 4. Force browser reflow so the CSS transition triggers cleanly
    void nextPage.offsetWidth;

    // 5. Trigger fade-in (opacity: 1)
    nextPage.classList.add('visible');
    window.scrollTo({ top: 0, behavior: 'instant' });

    // Update URL hash without jumping
    history.pushState(null, '', `#${targetId}`);
    isTransitioning = false;
  }, FADE_DURATION);
}

document.querySelectorAll('[data-target]').forEach((trigger) => {
  trigger.addEventListener('click', (e) => {
    const targetId = trigger.dataset.target;
    if (!targetId || !document.getElementById(targetId)) return;

    e.preventDefault();
    switchPage(targetId);
  });
});

function syncInitialPageFromHash() {
  const initialHash = window.location.hash.replace('#', '');
  if (!initialHash) return;

  const startPage = document.getElementById(initialHash);
  if (!startPage || !startPage.classList.contains('page')) return;

  pages.forEach((page) => page.classList.remove('active', 'visible'));
  startPage.classList.add('active', 'visible');
  updateNavState(getActiveNavName(initialHash));
}

window.addEventListener('hashchange', () => {
  const hash = window.location.hash.replace('#', '');
  if (hash && document.getElementById(hash)) {
    switchPage(hash);
  }
});

document.addEventListener('DOMContentLoaded', syncInitialPageFromHash);

// Navbar scroll collapse & mobile horizontal menu
const navbar = document.getElementById('navbar');
const menuToggle = document.getElementById('menuToggle');
const navMenu = document.getElementById('navLinks');

if (navbar) {
  let lastScrollY = window.scrollY || window.pageYOffset || 0;
  const SCROLL_THRESHOLD = 50;

  window.addEventListener('scroll', () => {
    const currentScrollY = window.scrollY || window.pageYOffset || 0;

    if (currentScrollY > SCROLL_THRESHOLD && currentScrollY > lastScrollY) {
      navbar.classList.add('collapsed');
      navbar.classList.remove('menu-open');
      if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
    } else if (currentScrollY < lastScrollY || currentScrollY <= SCROLL_THRESHOLD) {
      navbar.classList.remove('collapsed');
    }

    lastScrollY = Math.max(currentScrollY, 0);
  }, { passive: true });
}

if (menuToggle && navbar && navMenu) {
  menuToggle.addEventListener('click', () => {
    const isOpen = navbar.classList.toggle('menu-open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });

  navMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navbar.classList.remove('menu-open');
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  });
}