/* ═══════════════════════════════════════════════════════════
   PROTEIJO — Aviso de cookies (LGPD)
   Banner compartilhado entre index.html e privacidade.html.
   Guarda a escolha em localStorage e libera/bloqueia os tags
   de analytics via Google Consent Mode v2.
   API pública: window.proteijoCookies.{open,accept,reject,status}
═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var KEY = 'proteijo_consent_v1';

  /* ─── Consent Mode: tudo negado por padrão, antes de qualquer tag ───
     Quando o GA4 / Meta Pixel for instalado, ele já nasce respeitando
     esta escolha — não é preciso mexer neste arquivo.                */
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
    functionality_storage: 'granted',
    security_storage: 'granted',
    wait_for_update: 500
  });

  function read() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function write(v) {
    try { localStorage.setItem(KEY, v); } catch (e) { /* modo privado */ }
  }

  function apply(status) {
    var granted = status === 'accepted' ? 'granted' : 'denied';
    gtag('consent', 'update', {
      ad_storage: granted,
      ad_user_data: granted,
      ad_personalization: granted,
      analytics_storage: granted
    });
    document.dispatchEvent(new CustomEvent('proteijo:consent', { detail: { status: status } }));
  }

  /* ─── Estilos ─── */
  var css = ''
    + '.pj-cc{position:fixed;z-index:300;left:16px;right:16px;bottom:16px;max-width:560px;'
    + 'background:var(--card,#FFFDF8);border:1px solid var(--line,#E7D6BC);border-top:3px solid var(--queijo,#FAAD3D);'
    + 'border-radius:var(--r-lg,22px);box-shadow:var(--sh-lg,0 20px 50px rgba(107,24,21,.14));'
    + 'padding:20px;opacity:0;transform:translateY(12px);visibility:hidden;'
    + 'transition:opacity 260ms var(--ease,ease),transform 260ms var(--ease,ease),visibility 0s linear 260ms;}'
    + '.pj-cc.open{opacity:1;transform:none;visibility:visible;transition:opacity 260ms var(--ease,ease),transform 260ms var(--ease,ease),visibility 0s;}'
    + '@media(min-width:640px){.pj-cc{left:24px;right:auto;bottom:24px;padding:24px;}}'
    + '@media(max-width:639px){body.pj-cc-sticky .pj-cc{bottom:78px;}}'
    + '.pj-cc-title{font-family:var(--font-title,sans-serif);font-size:18px;font-weight:800;color:var(--vinho,#6B1815);margin-bottom:8px;line-height:1.2;}'
    + '.pj-cc-text{font-size:14px;line-height:1.6;color:var(--marrom-2,#6E5A4E);margin-bottom:16px;}'
    + '.pj-cc-text a{color:var(--red-700,#C2151B);font-weight:700;text-decoration:underline;text-underline-offset:2px;}'
    + '.pj-cc-btns{display:flex;flex-wrap:wrap;gap:10px;}'
    + '.pj-cc-btn{flex:1 1 auto;min-width:140px;min-height:46px;padding:12px 20px;border-radius:var(--r-pill,999px);'
    + 'font-family:var(--font-body,sans-serif);font-size:14.5px;font-weight:700;border:none;'
    + 'transition:all var(--t-hover,220ms) var(--ease,ease);}'
    + '.pj-cc-btn:focus-visible{outline:3px solid var(--queijo,#FAAD3D);outline-offset:2px;}'
    + '.pj-cc-yes{background:var(--red,#EA1C24);color:#fff;box-shadow:var(--sh-btn,0 6px 16px rgba(234,28,36,.28));}'
    + '.pj-cc-yes:hover{background:var(--red-700,#C2151B);transform:translateY(-2px);}'
    + '.pj-cc-no{background:#fff;color:var(--marrom-2,#6E5A4E);border:1.5px solid var(--line,#E7D6BC);}'
    + '.pj-cc-no:hover{background:var(--queijo-50,#FBF1DD);border-color:var(--queijo-600,#F2962E);color:var(--vinho,#6B1815);}'
    + 'body.pj-cc-open .fab-wpp{bottom:calc(90px + var(--pj-cc-h,0px));}'
    + '@media(min-width:640px){body.pj-cc-open .fab-wpp{bottom:24px;}}'
    + '@media(prefers-reduced-motion:reduce){.pj-cc{transition:none;}}';

  var el = null;

  function build() {
    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    el = document.createElement('aside');
    el.className = 'pj-cc';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-live', 'polite');
    el.setAttribute('aria-label', 'Aviso de cookies');
    el.innerHTML = ''
      + '<p class="pj-cc-title">A gente usa cookies 🍪</p>'
      + '<p class="pj-cc-text">Usamos cookies para entender como você navega e melhorar o site. '
      + 'Os essenciais são sempre necessários para o site funcionar. '
      + 'Veja tudo na <a href="privacidade.html">Política de Privacidade</a>.</p>'
      + '<div class="pj-cc-btns">'
      + '<button type="button" class="pj-cc-btn pj-cc-yes">Aceitar cookies</button>'
      + '<button type="button" class="pj-cc-btn pj-cc-no">Só os essenciais</button>'
      + '</div>';

    el.querySelector('.pj-cc-yes').addEventListener('click', function () { decide('accepted'); });
    el.querySelector('.pj-cc-no').addEventListener('click', function () { decide('rejected'); });

    document.body.appendChild(el);
    if (document.querySelector('.sticky-cta')) document.body.classList.add('pj-cc-sticky');
  }

  function show() {
    if (!el) build();
    /* força reflow para a transição rodar — sem depender de
       requestAnimationFrame, que não dispara em aba em segundo plano */
    var h = el.offsetHeight;
    el.classList.add('open');
    document.body.classList.add('pj-cc-open');
    document.documentElement.style.setProperty('--pj-cc-h', h + 'px');
  }

  function hide() {
    if (!el) return;
    el.classList.remove('open');
    document.body.classList.remove('pj-cc-open');
  }

  function decide(status) {
    write(status);
    apply(status);
    hide();
  }

  function init() {
    var saved = read();
    if (saved === 'accepted' || saved === 'rejected') {
      apply(saved);          // reaplica a escolha já feita
    } else {
      show();                // primeira visita
    }
  }

  window.proteijoCookies = {
    open: show,
    accept: function () { decide('accepted'); },
    reject: function () { decide('rejected'); },
    status: read
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
