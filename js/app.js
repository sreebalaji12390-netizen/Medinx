/**
 * MEDINEXUS — Core Application Bootstrap & Landing Page Interactions
 * Vanilla ES6 Module
 */

import { initNavigation } from './navigation.js';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Navigation & Mobile Drawer
  initNavigation();

  // 2. Set Dynamic Year in Footer
  const currentYearSpan = document.getElementById('current-year');
  if (currentYearSpan) {
    currentYearSpan.textContent = new Date().getFullYear();
  }

  // 3. Scroll Reveal Observer for Sections & Cards
  const revealElements = document.querySelectorAll('.fade-up-element');
  if ('IntersectionObserver' in window && revealElements.length > 0) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    revealElements.forEach((el) => observer.observe(el));
  } else {
    // Fallback if IntersectionObserver is not supported
    revealElements.forEach((el) => el.classList.add('in-view'));
  }

  // 4. Subtle Interactive Parallax for Hero Visual Cards (Desktop only, respects prefers-reduced-motion)
  const heroVisual = document.querySelector('.hero-visual-wrapper');
  const floatingCards = document.querySelectorAll('.hero-floating-card');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (heroVisual && floatingCards.length > 0 && !prefersReducedMotion && window.innerWidth >= 992) {
    heroVisual.addEventListener('mousemove', (e) => {
      const rect = heroVisual.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;

      floatingCards.forEach((card, index) => {
        const factor = (index + 1) * 8;
        card.style.transform = `translate(${x * factor}px, ${y * factor}px)`;
      });
    });

    heroVisual.addEventListener('mouseleave', () => {
      floatingCards.forEach((card) => {
        card.style.transform = '';
      });
    });
  }
});
