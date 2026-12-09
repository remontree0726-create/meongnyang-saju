/* ============================================================
   멍냥 팩폭 사주 — 공통 푸터 (footer.js)
   config.js 의 FOOTER_* 값을 읽어 <footer id="siteFooter"> 안의 [data-foot] 자리를 채웁니다.
   약관 링크는 각 페이지 HTML 에 그대로 들어 있어 스크립트가 없어도 보입니다.
   값이 비어 있거나 "(" 로 시작하는 자리표시자면 그 줄은 그리지 않습니다(빈 줄·구분점이 남지 않음).
   ============================================================ */
(function () {
  'use strict';
  var C = window.MN_CONFIG || {};

  var root = document.getElementById('siteFooter');
  if (!root) return;

  // 쓸 수 있는 값인지 판단한다. 빈 문자열·공백·"(...)" 자리표시자는 없는 것으로 본다.
  function usable(v) {
    if (v === undefined || v === null) return '';
    var s = String(v).trim();
    if (!s || s.charAt(0) === '(') return '';
    return s;
  }

  function set(el, text) {
    if (!el) return;
    var s = usable(text);
    if (!s) { el.hidden = true; el.textContent = ''; return; }
    el.hidden = false;
    el.textContent = s;
  }

  set(root.querySelector('[data-foot="brand"]'), C.BRAND || '멍냥 팩폭 사주');

  var calc = root.querySelector('[data-foot="calc"]');
  if (root.getAttribute('data-calc') === '1') set(calc, C.CALC_NOTE);
  else if (calc) calc.hidden = true;

  set(root.querySelector('[data-foot="business"]'), C.FOOTER_BUSINESS);

  // 문의 + 판매처(링크가 있을 때만)
  var contact = root.querySelector('[data-foot="contact"]');
  if (contact) {
    var email = usable(C.FOOTER_CONTACT);
    var storeUrl = usable(C.FOOTER_STORE_URL);
    contact.textContent = '';
    if (email) {
      contact.appendChild(document.createTextNode('문의 '));
      var mail = document.createElement('a');
      mail.href = 'mailto:' + email;
      mail.textContent = email;
      contact.appendChild(mail);
    }
    if (storeUrl) {
      if (email) contact.appendChild(document.createTextNode(' · 판매처 '));
      else contact.appendChild(document.createTextNode('판매처 '));
      var store = document.createElement('a');
      store.href = storeUrl;
      store.target = '_blank';
      store.rel = 'noopener';
      store.textContent = '네이버 스마트스토어';
      contact.appendChild(store);
    }
    contact.hidden = !email && !storeUrl;
  }

  set(root.querySelector('[data-foot="note"]'), C.FOOTER_NOTE);
})();
