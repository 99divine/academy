(() => {
  'use strict';
  const params = new URLSearchParams(location.search);
  const qa = params.has('qa') || params.has('check');
  const labels = Array.from(document.querySelectorAll('[data-ko]'), el => [el, el.textContent]);
  const buttons = document.querySelectorAll('[data-lang]');
  const description = document.querySelector('meta[name="description"]');
  const original = {title:document.title, desc:description.content};
  const links = document.querySelectorAll('a[href^="/"]');
  function display(lang) {
    const ko = lang === 'ko';
    document.documentElement.lang = lang;
    document.title = ko ? document.body.dataset.titleKo : original.title;
    description.content = ko ? document.body.dataset.descriptionKo : original.desc;
    document.querySelector('meta[property="og:locale"]').content = ko ? 'ko_KR' : 'ja_JP';
    for (const node of document.querySelectorAll('meta[property="og:title"], meta[name="twitter:title"]')) node.content = document.title;
    for (const node of document.querySelectorAll('meta[property="og:description"], meta[name="twitter:description"]')) node.content = description.content;
    for (const [el,ja] of labels) el.textContent = ko ? el.dataset.ko : ja;
    for (const b of buttons) b.setAttribute('aria-pressed',String(b.dataset.lang === lang));
    for (const el of links) {
      const url = new URL(el.href);
      if (url.pathname === '/apply.html' || url.hash === '#pricing') url.searchParams.set('lang',lang);
      if (qa) url.searchParams.set('qa','1');
      el.href = url.href;
    }
    try {localStorage.setItem('lang',lang)} catch {}
  }
  let preferred;
  try {preferred = localStorage.getItem('lang')} catch {}
  const requested = params.get('lang');
  display((['ja','ko'].includes(requested) ? requested : preferred) === 'ko' ? 'ko' : 'ja');
  for (const b of buttons) b.addEventListener('click',() => display(b.dataset.lang));
  window.addEventListener('pageshow',e => {
    if (!e.persisted) return;
    try {display(localStorage.getItem('lang') === 'ko' ? 'ko' : 'ja')} catch {}
  });
  document.addEventListener('click',e => {
    const el = e.target.closest('[data-ga]');
    if (el && typeof gtag === 'function' && !qa) gtag('event',el.dataset.ga);
  },true);
})();
