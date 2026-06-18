/* ==========================================================================
   LUMIÈRE HAIR STUDIO — script.js
   Vanilla JS only. No external libraries.
   ========================================================================== */

(function () {
  'use strict';

  /* --------------------------------------------------------------------------
     1. STICKY NAV
     Watches the scroll position. Once the user passes 80px from the top,
     a .scrolled class is added to the nav element. CSS transitions handle
     the white background and box-shadow change (no JS style manipulation).
     -------------------------------------------------------------------------- */
  const nav = document.getElementById('nav');

  function handleNavScroll() {
    if (window.scrollY > 80) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  }

  // Use passive: true so the browser can optimise scroll performance
  window.addEventListener('scroll', handleNavScroll, { passive: true });
  // Run once on load in case the page is refreshed mid-scroll
  handleNavScroll();


  /* --------------------------------------------------------------------------
     2. HAMBURGER MENU
     Toggles .open on the mobile menu panel and updates the aria-expanded
     attribute for screen-reader accessibility.
     Clicking a mobile link also closes the menu automatically.
     -------------------------------------------------------------------------- */
  const hamburger   = document.getElementById('hamburger');
  const mobileMenu  = document.getElementById('mobile-menu');

  hamburger.addEventListener('click', function () {
    const isOpen = mobileMenu.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', isOpen);
  });

  // Close the mobile menu when any link inside it is clicked
  mobileMenu.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      mobileMenu.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });


  /* --------------------------------------------------------------------------
     3. SMOOTH SCROLL
     Intercepts clicks on any anchor whose href starts with '#'.
     Scrolls to the target element and offsets by the nav height (~72px)
     so the section heading isn't hidden underneath the sticky nav bar.
     -------------------------------------------------------------------------- */
  const NAV_OFFSET = 72; // Matches --nav-height in CSS

  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');

      // '#' alone scrolls back to top — let the browser handle it naturally
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      const targetTop = target.getBoundingClientRect().top + window.scrollY - NAV_OFFSET;

      window.scrollTo({
        top: targetTop,
        behavior: 'smooth',
      });
    });
  });


  /* --------------------------------------------------------------------------
     4. FORMSPREE CONTACT FORM SUBMISSION
     Intercepts the native form submit with fetch so we can show a styled
     success message without a page reload (Formspree supports JSON).
     On success: hides the form, shows the success div.
     On failure: shows an inline red error message below the submit button.
     -------------------------------------------------------------------------- */
  const contactForm    = document.getElementById('contact-form');
  const formSuccess    = document.getElementById('form-success');
  const formError      = document.getElementById('form-error');

  if (contactForm) {
    contactForm.addEventListener('submit', async function (e) {
      e.preventDefault();

      // Clear any previous error message
      formError.textContent = '';

      const formData = new FormData(contactForm);

      // Formspree accepts JSON when the Accept header is set correctly
      const data = {};
      formData.forEach(function (value, key) {
        data[key] = value;
      });

      try {
        const response = await fetch(contactForm.action, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
          body: JSON.stringify(data),
        });

        if (response.ok) {
          // Hide the form and reveal the thank-you message
          contactForm.style.display = 'none';
          formSuccess.style.display = 'block';
        } else {
          // Formspree can return validation errors in the JSON body
          const json = await response.json().catch(function () { return {}; });
          const message = (json && json.error) ? json.error : 'Something went wrong. Please try again or call us directly.';
          formError.textContent = message;
        }
      } catch (err) {
        // Network or other unexpected error
        formError.textContent = 'Unable to send your message. Please check your connection and try again.';
      }
    });
  }


  /* --------------------------------------------------------------------------
     5. FADE-IN ON SCROLL (IntersectionObserver)
     Elements with the .fade-in class begin at opacity 0 + translateY(20px)
     (set in CSS). Once they cross the viewport threshold, the observer adds
     .visible which triggers the CSS transition to full opacity at natural
     position. Unobserving after the class is added avoids unnecessary work.
     -------------------------------------------------------------------------- */
  const fadeEls = document.querySelectorAll('.fade-in');

  if ('IntersectionObserver' in window && fadeEls.length) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            // Stop watching once the element has appeared — it won't fade out
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,    // Trigger when 12% of the element is visible
        rootMargin: '0px',  // No extra margin needed
      }
    );

    fadeEls.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    // Fallback for browsers without IntersectionObserver: just show everything
    fadeEls.forEach(function (el) {
      el.classList.add('visible');
    });
  }

})();
