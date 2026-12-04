(() => {
  'use strict';
  const config = window.PEME_CONFIG || {};
  const menu = document.querySelector('#navigation');
  const menuButton = document.querySelector('.menu-toggle');
  const toast = document.querySelector('#toast');
  let toastTimer;
  for (const element of document.querySelectorAll('[data-config]')) {
    const value = config[element.dataset.config];
    if (typeof value === 'string' && value.trim()) element.textContent = value.trim();
  }
  function resourceUrl(value) {
    if (typeof value !== 'string' || !value.trim()) return null;
    try {
      const url = new URL(value.trim(), document.baseURI);
      const localPdf = /^documents\/[a-z0-9-]+\.pdf$/i.test(value.trim());
      if (url.protocol === 'file:' && location.protocol === 'file:' && localPdf) return url.href;
      return ['https:', 'http:'].includes(url.protocol) ? url.href : null;
    } catch { return null; }
  }
  function notify(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 4500);
  }
  for (const link of document.querySelectorAll('[data-link]')) {
    const key = link.dataset.link;
    const url = resourceUrl(config[key]);
    if (url) {
      link.href = url;
      if (!link.hasAttribute('download')) { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
    } else {
      link.classList.add('is-unavailable');
      link.setAttribute('aria-disabled', 'true');
      link.addEventListener('click', event => {
        event.preventDefault();
        notify(key.endsWith('PapersUrl') || key === 'programmeUrl' ? 'Le document sera disponible prochainement.' : 'Le formulaire sera disponible prochainement.');
      });
    }
  }
  const contact = document.querySelector('#contact-value');
  const email = typeof config.contactEmail === 'string' ? config.contactEmail.trim() : '';
  if (contact && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    const link = document.createElement('a');
    link.href = 'mailto:' + email;
    link.className = 'text-link';
    link.textContent = email;
    contact.replaceChildren(link);
  }
  function closeMenu() {
    menu?.classList.remove('nav-open');
    menuButton?.setAttribute('aria-expanded', 'false');
    menuButton?.setAttribute('aria-label', 'Ouvrir le menu');
  }
  menuButton?.setAttribute('aria-label', 'Ouvrir le menu');
  menuButton?.addEventListener('click', () => {
    const open = menu?.classList.toggle('nav-open') || false;
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  });
  menu?.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
  document.addEventListener('click', event => {
    if (menu && menuButton && !menu.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
  });
  const year = document.querySelector('#copyright-year');
  if (year) year.textContent = String(new Date().getFullYear());
  if (document.body.dataset.page === 'home') {
    const formerSections = { '#programme': 'programme.html', '#appel': 'appel.html', '#dates': 'informations.html#dates', '#infos': 'informations.html#lieu', '#contact': 'informations.html#contact' };
    const destination = formerSections[location.hash];
    if (destination) location.replace(new URL(destination, document.baseURI).href);
  }
})();
