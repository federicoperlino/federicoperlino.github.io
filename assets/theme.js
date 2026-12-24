/* theme.js: the site is light unless the visitor asks for dark. The choice is
   kept in this browser. Load it in <head>, before the page is drawn, so the
   page never flashes the other theme. It adds one button to the header.   */
(function () {
  'use strict';
  var root = document.documentElement, KEY = 'theme';
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  function apply(theme) {
    root.dataset.theme = theme;
    var paper = theme === 'light' ? '#ffffff' : '#130d1a';
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    for (var i = 0; i < metas.length; i++) metas[i].setAttribute('content', paper);
  }
  apply(saved === 'dark' ? 'dark' : 'light');

  var SUN = '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="3.6"/><path d="M10 2.2v1.9M10 15.9v1.9M2.2 10h1.9M15.9 10h1.9M4.5 4.5l1.3 1.3M14.2 14.2l1.3 1.3M4.5 15.5l1.3-1.3M14.2 5.8l1.3-1.3"/></svg>';
  var MOON = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M15.8 12.4A6.6 6.6 0 0 1 7.6 4.2a6.6 6.6 0 1 0 8.2 8.2z"/></svg>';
  function label(button) {
    var dark = root.dataset.theme !== 'light';
    button.innerHTML = dark ? SUN : MOON;
    button.setAttribute('aria-label', dark ? 'Switch to the light theme' : 'Switch to the dark theme');
    button.title = dark ? 'Light theme' : 'Dark theme';
  }
  function mount() {
    var inner = document.querySelector('.header-inner');
    if (!inner || inner.querySelector('.theme-toggle')) return;
    var button = document.createElement('button');
    button.type = 'button'; button.className = 'theme-toggle';
    label(button);
    button.addEventListener('click', function () {
      var next = root.dataset.theme === 'light' ? 'dark' : 'light';
      apply(next);
      try { localStorage.setItem(KEY, next); } catch (e) {}
      label(button);
    });
    inner.appendChild(button);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
