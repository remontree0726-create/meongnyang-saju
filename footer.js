/* ============================================================
   멍냥 팩폭 사주 — 공통 푸터 (footer.js)
   config.js 의 FOOTER_* 값을 읽어 <footer id="siteFooter"> 안에 그립니다.
   메인·약관 페이지가 같은 파일을 씁니다. 사업자 정보는 config.js 만 고치면 됩니다.
   ============================================================ */
(function () {
  'use strict';
  var C = window.MN_CONFIG || {};

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  // 값이 "(" 로 시작하는 안내문이면 라벨 없이 그대로, 아니면 "라벨 : 값" 으로 표시
  function line(label, value) {
    if (!value) return '';
    var v = String(value);
    var text = v.charAt(0) === '(' ? v : label + ' : ' + v;
    return '<p class="foot-line">' + esc(text) + '</p>';
  }

  var el = document.getElementById('siteFooter');
  if (!el) return;

  var html = '';
  html += '<p class="foot-brand">' + esc(C.BRAND || '멍냥 팩폭 사주') + '</p>';
  if (el.getAttribute('data-calc') === '1' && C.CALC_NOTE) {
    html += '<p class="foot-line foot-calc">' + esc(C.CALC_NOTE) + '</p>';
  }
  if (C.FOOTER_BUSINESS) html += '<p class="foot-line">' + esc(C.FOOTER_BUSINESS) + '</p>';
  html += line('사업자등록번호', C.FOOTER_REGNO);
  html += line('주소', C.FOOTER_ADDRESS);
  html += line('문의', C.FOOTER_CONTACT);
  html += '<nav class="foot-links" aria-label="약관 및 정책">' +
    '<a href="terms.html">이용약관</a><span aria-hidden="true">·</span>' +
    '<a href="refund.html">취소·환불 정책</a><span aria-hidden="true">·</span>' +
    '<a href="privacy.html">개인정보처리방침</a>' +
    '</nav>';
  if (C.FOOTER_NOTE) html += '<p class="foot-note">' + esc(C.FOOTER_NOTE) + '</p>';
  el.innerHTML = html;
})();
