(function () {
  'use strict';

  /* ===== Settings – fill in before launch ===== */
  // Formspree ID is set in the form action in index.html
  var GTM_ID = 'GTM-5FPHPZ69'; // Google Tag Manager container (GA4 is set up inside it)
  var STORAGE_KEY = 'cookie-souhlas';

  // Enables JS-only styles (fade-in); kept here instead of inline <script> because of CSP
  document.documentElement.classList.add('js');

  /* ===== Navigation ===== */
  var nav = document.getElementById('nav');
  if (nav) {
    var onScroll = function () { nav.classList.toggle('je-odscrollovano', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  var toggle = document.querySelector('.nav__prepinac');
  var menu = document.getElementById('menu');
  if (toggle && menu) {
    var setMenu = function (open) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.querySelector('.sr-only').textContent = open ? 'Zavřít menu' : 'Menu';
      menu.classList.toggle('je-otevrene', open);
      document.body.classList.toggle('menu-otevrene', open);
    };
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        toggle.focus();
      }
    });
    window.matchMedia('(min-width: 980px)').addEventListener('change', function (mq) {
      if (mq.matches) setMenu(false);
    });
  }

  /* ===== Gentle fade-in of sections ===== */
  var items = document.querySelectorAll('.odhal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('je-videt');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('je-videt'); });
  }

  /* ===== Contact form (Formspree via fetch; works without JS as a normal POST) ===== */
  var form = document.getElementById('formular');
  var select = document.getElementById('f-zajem');

  function preselectCompany() {
    if (select) select.value = 'Firemní koučink nebo workshop';
  }
  document.querySelectorAll('[data-typ="firma"]').forEach(function (el) {
    el.addEventListener('click', preselectCompany);
  });
  if (/[?&]typ=firma\b/.test(window.location.search)) preselectCompany();

  if (form) {
    var status = form.querySelector('.formular__stav');
    var button = form.querySelector('button[type="submit"]');
    var showStatus = function (text) {
      status.innerHTML = '';
      var p = document.createElement('p');
      p.textContent = text;
      status.appendChild(p);
    };
    form.addEventListener('submit', function (e) {
      if (!window.fetch) return;
      e.preventDefault();
      button.disabled = true;
      fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      }).then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        form.reset();
        showStatus('Děkuji, zpráva dorazila. Ozvu se vám co nejdřív.');
      }).catch(function () {
        showStatus('Zprávu se nepodařilo odeslat. Zkuste to prosím znovu, nebo mi napište na info@irenasuhajova.cz.');
      }).then(function () {
        button.disabled = false;
      });
    });
  }

  /* ===== Cookie consent + GTM/GA4 (Consent Mode v2) + YouTube ===== */
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
    wait_for_update: 500
  });

  // The container is requested only after analytics consent
  var gtmLoaded = false;
  function loadGTM() {
    if (gtmLoaded) return;
    gtmLoaded = true;
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM_ID;
    document.head.appendChild(s);
  }

  function readConsent() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)); } catch (err) { return null; }
  }
  function applyConsent(c) {
    gtag('consent', 'update', { analytics_storage: c && c.analyticke ? 'granted' : 'denied' });
    if (c && c.analyticke) loadGTM();
    document.querySelectorAll('.video[data-youtube-id]').forEach(c && c.videa ? embedVideo : removeVideo);
  }
  function saveConsent(analyticke, videa) {
    var c = { analyticke: !!analyticke, videa: !!videa, datum: new Date().toISOString() };
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(c)); } catch (err) { /* storage blocked */ }
    if (!c.analyticke) {
      // remove GA cookies if consent was withdrawn
      document.cookie.split(';').forEach(function (part) {
        var name = part.split('=')[0].trim();
        if (/^_ga/.test(name)) {
          document.cookie = name + '=; Max-Age=0; path=/';
          document.cookie = name + '=; Max-Age=0; path=/; domain=.' + location.hostname.replace(/^www\./, '');
        }
      });
    }
    applyConsent(c);
    return c;
  }

  var bar = document.getElementById('cookies');
  var choices = document.getElementById('cookies-volby');
  var chkAnalytics = document.getElementById('cookies-analyticke');
  var chkVideo = document.getElementById('cookies-videa');
  var btnSettings = bar && bar.querySelector('[data-cookies="nastaveni"]');
  var btnSave = bar && bar.querySelector('[data-cookies="ulozit"]');
  var lastFocus = null;

  function showSettings(show) {
    if (!bar) return;
    choices.hidden = !show;
    btnSave.hidden = !show;
    btnSettings.hidden = show;
    btnSettings.setAttribute('aria-expanded', String(show));
  }
  function openBar(withSettings) {
    if (!bar) return;
    var c = readConsent();
    chkAnalytics.checked = !!(c && c.analyticke);
    chkVideo.checked = !!(c && c.videa);
    bar.hidden = false;
    showSettings(!!withSettings);
  }
  function closeBar() {
    bar.hidden = true;
    // a play button is hidden once its video loads, so move focus to the video instead
    if (lastFocus && lastFocus.hidden) lastFocus = lastFocus.parentNode.querySelector('iframe');
    if (lastFocus) lastFocus.focus();
    lastFocus = null;
  }

  if (bar) {
    bar.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-cookies]');
      if (!btn) return;
      var action = btn.getAttribute('data-cookies');
      if (action === 'vse') { saveConsent(true, true); closeBar(); }
      else if (action === 'odmitnout') { saveConsent(false, false); closeBar(); }
      else if (action === 'nastaveni') { showSettings(true); chkAnalytics.focus(); }
      else if (action === 'ulozit') { saveConsent(chkAnalytics.checked, chkVideo.checked); closeBar(); }
    });
    var stored = readConsent();
    if (stored) applyConsent(stored); else openBar(false);
  }

  document.querySelectorAll('[data-cookies-nastaveni]').forEach(function (el) {
    el.addEventListener('click', function () {
      lastFocus = el;
      openBar(true);
      chkAnalytics.focus();
    });
  });

  /* YouTube "click to play": iframe is inserted only with consent for embedded videos */
  function embedVideo(box) {
    if (box.querySelector('iframe')) return;
    var id = box.getAttribute('data-youtube-id');
    if (!/^[\w-]{6,20}$/.test(id)) return;
    var iframe = document.createElement('iframe');
    iframe.src = 'https://www.youtube-nocookie.com/embed/' + id;
    iframe.title = box.getAttribute('data-titulek') || 'Video';
    iframe.allow = 'accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen';
    iframe.referrerPolicy = 'strict-origin-when-cross-origin'; // YouTube needs the referrer (error 153 without it)
    iframe.loading = 'lazy';
    box.appendChild(iframe);
    var play = box.querySelector('.video__spustit');
    if (play) play.hidden = true;
  }
  /* Consent withdrawn: unload the YouTube player and show the local poster again */
  function removeVideo(box) {
    var iframe = box.querySelector('iframe');
    if (!iframe) return;
    iframe.remove();
    box.querySelector('.video__spustit').hidden = false;
  }
  document.querySelectorAll('.video[data-youtube-id] .video__spustit').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var c = readConsent();
      if (c && c.videa) embedVideo(btn.closest('.video'));
      else { lastFocus = btn; openBar(true); chkVideo.focus(); }
    });
  });
})();
