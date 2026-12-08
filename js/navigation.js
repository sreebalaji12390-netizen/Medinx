/**
 * MEDINEXUS — Navigation & Responsive Drawer Controller
 * Vanilla ES6 Module
 */

export function initNavigation() {
  const header = document.querySelector('.site-header');
  const hamburgerBtn = document.querySelector('.hamburger-btn');
  const mobileDrawer = document.querySelector('.nav-mobile-drawer');
  const navLinks = document.querySelectorAll('.nav-link');

  // 1. Sticky Header Scroll Effect
  if (header) {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
  }

  // 2. Mobile Drawer Toggle
  if (hamburgerBtn && mobileDrawer) {
    hamburgerBtn.addEventListener('click', () => {
      const isExpanded = hamburgerBtn.getAttribute('aria-expanded') === 'true';
      hamburgerBtn.setAttribute('aria-expanded', !isExpanded);
      mobileDrawer.classList.toggle('active');

      // Update hamburger SVG state / accessible label
      if (!isExpanded) {
        hamburgerBtn.setAttribute('aria-label', 'Close menu');
      } else {
        hamburgerBtn.setAttribute('aria-label', 'Open menu');
      }
    });

    // Close mobile drawer when clicking any link
    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        if (mobileDrawer.classList.contains('active')) {
          mobileDrawer.classList.remove('active');
          hamburgerBtn.setAttribute('aria-expanded', 'false');
          hamburgerBtn.setAttribute('aria-label', 'Open menu');
        }
      });
    });

    // Close on resize to desktop
    window.addEventListener('resize', () => {
      if (window.innerWidth >= 992 && mobileDrawer.classList.contains('active')) {
        mobileDrawer.classList.remove('active');
        hamburgerBtn.setAttribute('aria-expanded', 'false');
        hamburgerBtn.setAttribute('aria-label', 'Open menu');
      }
    });
  }
}
