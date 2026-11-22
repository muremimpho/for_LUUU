/* ---- EmailJS settings (all three values are filled in; see README.md) ---- */
const EMAILJS = {
  publicKey: 'yCwaPTkdylU3TT4iD',    /* EmailJS dashboard > Account > General > Public Key */
  serviceId: 'service_mjumx0r',    /* EmailJS dashboard > Email Services > Service ID */
  templateId: 'template_ja0ur4x',  /* One-Time Password template */
  to: 'mpho@icloud.com'            /* where her answer is sent */
};

/* Shared behaviour for every page: transitions, hearts, music, reveals, lightbox. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const toShell = msg => { try { if (window.top !== window.self) parent.postMessage(Object.assign({ src: 'luyanda' }, msg), '*'); } catch (e) {} };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* Fade out, then navigate */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-t]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    document.body.classList.add('leaving');
    setTimeout(() => { if (/\/index\.html$/.test(a.pathname) && window.top !== window.self) { toShell({ type: 'music-reset' }); try { top.location.replace(a.href); } catch (er) { top.location.href = a.href; } } else location.replace(a.href); }, reduce ? 0 : 450);
  });
  addEventListener('pageshow', () => document.body.classList.remove('leaving'));

  /* Floating hearts */
  if (!reduce) {
    const box = document.createElement('div');
    box.className = 'hearts'; box.setAttribute('aria-hidden', 'true');
    document.body.prepend(box);
    const spawn = () => {
      const h = document.createElement('span'), d = 9 + Math.random() * 8;
      h.className = 'fh'; h.textContent = Math.random() < .7 ? '\u2764' : '\u2726';
      h.style.cssText = 'left:' + Math.random() * 100 + '%;font-size:' + (10 + Math.random() * 16) + 'px;animation-duration:' + d + 's;--dx:' + (Math.random() * 80 - 40) + 'px';
      box.append(h); setTimeout(() => h.remove(), d * 1000);
    };
    for (let i = 0; i < 6; i++) setTimeout(spawn, i * 400);
    setInterval(spawn, 1100);
  }

  /* Music lives in the outer page (index.html) so it keeps playing between pages. */
  if (!$('#memory')) toShell({ type: 'duck', value: false }); /* any page without the video lets the music play */
  const openBtn = $('a[href="apology.html"].btn');
  if (openBtn && document.title.indexOf('The beginning') === 0) openBtn.addEventListener('click', () => toShell({ type: 'music-start' }));

  /* Scroll reveals for cards */
  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
    items.forEach((el, i) => { el.style.transitionDelay = (i % 3) * 120 + 'ms'; io.observe(el); });
  } else items.forEach(el => el.classList.add('in'));

  /* Memories page: the video starts by itself. If the browser refuses to start it with sound,
     it starts muted and the first tap or key press turns the sound on. */
  const mem = $('#memory');
  if (mem) {
    const sync = () => toShell({ type: 'duck', value: !mem.paused && !mem.ended && !mem.muted });
    ['play', 'pause', 'ended', 'volumechange'].forEach(ev => mem.addEventListener(ev, sync));
    mem.addEventListener('click', () => { if (mem.paused) mem.play(); });
    const p = mem.play();
    if (p) p.catch(() => {
      mem.muted = true; mem.play().catch(() => {});
      const unmute = () => { mem.muted = false; removeEventListener('pointerdown', unmute); removeEventListener('keydown', unmute); };
      addEventListener('pointerdown', unmute); addEventListener('keydown', unmute);
    });
  }

  /* Fit every page to the screen with no scrolling: shrink the text size until the content fits. */
  const mainEl = $('main');
  if (mainEl) {
    const fit = () => {
      let fs = Math.min(22, Math.max(13, innerWidth / 20));
      const cs = getComputedStyle(mainEl), pt = parseFloat(cs.paddingTop), pb = parseFloat(cs.paddingBottom);
      const over = () => {
        const k = [...mainEl.children].filter(el => !el.hidden && el.offsetHeight);
        if (!k.length) return false;
        const top = Math.min(...k.map(el => el.offsetTop)), bot = Math.max(...k.map(el => el.offsetTop + el.offsetHeight));
        return top < pt - 1 || bot > mainEl.clientHeight - pb + 1 || mainEl.scrollWidth > mainEl.clientWidth + 1;
      };
      mainEl.style.setProperty('--fs', fs + 'px');
      while (over() && fs > 8) { fs -= 0.5; mainEl.style.setProperty('--fs', fs + 'px'); }
    };
    fit();
    addEventListener('resize', fit); addEventListener('load', fit);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  }

  /* Final page: reveal message. Clicking only shows words; it does not imply forgiveness. */
  const sayBtn = $('#say'), msg = $('#said');
  if (sayBtn && msg) sayBtn.addEventListener('click', () => { msg.hidden = false; sayBtn.hidden = true; const again = $('#again'); if (again) again.hidden = false; setTimeout(() => dispatchEvent(new Event('resize')), 0); msg.setAttribute('tabindex', '-1'); msg.focus({ preventScroll: true }); });
  /* Last page: she picks an answer, a reply appears, her answer is emailed to you via EmailJS,
     and only then can she start over. */
  const choices = $('#choices'), reply = $('#reply'), sent = $('#sent');
  let lastErr = '';
  try { if (/debug/.test(location.search)) sessionStorage.setItem('luyanda-debug', '1'); } catch (e) {}
  const debugOn = () => { try { return sessionStorage.getItem('luyanda-debug') === '1'; } catch (e) { return false; } };
  function sendAnswer(code, label) {
    if (/^YOUR_/.test(EMAILJS.publicKey) || /^YOUR_/.test(EMAILJS.serviceId)) { console.warn('EmailJS is not set up yet: the answer was not sent.'); return Promise.resolve(false); }
    const time = new Date().toLocaleString('en-ZA', { dateStyle: 'medium', timeStyle: 'short' });
    return fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ service_id: EMAILJS.serviceId, template_id: EMAILJS.templateId, user_id: EMAILJS.publicKey,
        template_params: { to_email: EMAILJS.to, passcode: code, time: time, answer: label, message: 'Luyanda answered: ' + label } })
    }).then(r => r.ok ? true : r.text().then(t => { lastErr = r.status + ' ' + t; console.warn('EmailJS error', lastErr); return false; }))
      .catch(err => { lastErr = String(err); console.warn('EmailJS request failed:', err); return false; });
  }
  if (choices && reply) choices.addEventListener('click', e => {
    const b = e.target.closest('button[data-reply]');
    if (!b) return;
    reply.textContent = b.dataset.reply; reply.hidden = false; choices.hidden = true;
    const again = $('#again'); if (again) again.hidden = false;
    reply.setAttribute('tabindex', '-1'); reply.focus({ preventScroll: true });
    sent.textContent = 'Sending your answer to me\u2026'; sent.hidden = false;
    setTimeout(() => dispatchEvent(new Event('resize')), 0);
    sendAnswer(b.dataset.code, b.textContent).then(ok => {
      sent.textContent = ok ? 'Your answer was sent to me.' : 'Your answer did not reach me, so please tell me yourself if you want to.' + (debugOn() && lastErr ? ' [' + lastErr + ']' : '');
      dispatchEvent(new Event('resize'));
    });
  });
})();
