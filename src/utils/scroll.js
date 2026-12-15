// src/utils/scroll.js
// Scrolls the app back to the top. On phones the window scrolls; from md up
// the page scrolls inside <main data-scroll-root> (App.js), so both are reset.

export const scrollAppToTop = (behavior = 'auto') => {
  window.scrollTo({ top: 0, behavior });
  document.querySelectorAll('[data-scroll-root]').forEach((el) => {
    el.scrollTo({ top: 0, behavior });
  });
};
