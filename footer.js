/* ============================================================
   멍냥 팩폭 사주 — 공통 푸터 (footer.js)
   config.js 의 FOOTER_* 값을 읽어 <footer id="siteFooter"> 안의 [data-foot] 자리를 채웁니다.
   약관 링크는 각 페이지 HTML 에 그대로 들어 있어 스크립트가 없어도 보입니다.
   사업자 정보는 config.js 만 고치면 됩니다.
   ============================================================ */
(function () {
  'use strict';
  var C = window.MN_CONFIG || {};

  var root = document.getElementById('siteFooter');
  if (!root) return;

  function set(el, text) {
    if (!el) return;
    if (!text) { el.hidden = true; el.textContent = ''; return; }
    el.hidden = false;
    el.textContent = text;
  }

  // 값이 "(" 로 시작하는 안내문이면 라벨 없이 그대로, 아니면 "라벨 : 값" 으로 표시
  function line(el, label, value) {
    if (!el) return;
    if (!value) { el.hidden = true; el.textContent = ''; return; }
    var v = String(value);
    el.hidden = false;
    el.textContent = v.charAt(0) === '(' ? v : label + ' : ' + v;
  }

  set(root.querySelector('[data-foot="brand"]'), C.BRAND || '멍냥 팩폭 사주');

  var calc = root.querySelector('[data-foot="calc"]');
  if (root.getAttribute('data-calc') === '1') set(calc, C.CALC_NOTE);
  else if (calc) calc.hidden = true;

  set(root.querySelector('[data-foot="business"]'), C.FOOTER_BUSINESS);
  line(root.querySelector('[data-foot="regno"]'), '사업자등록번호', C.FOOTER_REGNO);
  line(root.querySelector('[data-foot="address"]'), '주소', C.FOOTER_ADDRESS);
  line(root.querySelector('[data-foot="contact"]'), '문의', C.FOOTER_CONTACT);
  set(root.querySelector('[data-foot="note"]'), C.FOOTER_NOTE);
})();
