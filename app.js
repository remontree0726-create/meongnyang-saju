/* ============================================================
   멍냥 팩폭 사주 — 화면 동작 (app.js)
   ============================================================ */
(function () {
  'use strict';
  var MN = window.MN, C = window.MN_CONFIG, CT = window.MNContent;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  var state = {
    gender: 'f',
    calendar: 'solar',
    leap: false,
    master: 'dog',
    chart: null,
    unlocked: false,
    sample: false
  };

  var MIN_YEAR = 1900, MAX_YEAR = 2100, LUNAR_MIN = 1900, LUNAR_MAX = 2050;

  /* ---------- 초기화 ---------- */
  function init() {
    // ?reset=1 : 이 기기에 기억된 이용권 인증을 지운다 (공용 기기에서 쓰는 용도)
    if (/[?&]reset=1/.test(location.search)) {
      try { localStorage.removeItem('mn_unlocked_hash'); } catch (e) {}
    }
    fillSelects();
    bindSegments();
    bindForm();
    bindCodes();
    bindMisc();
    applyConfig();
    restoreLast();
    updateDayOptions();
    updateHourState();
  }

  function fillSelects() {
    var y = $('#bYear'), m = $('#bMonth'), d = $('#bDay'), h = $('#bHour'), mi = $('#bMinute');
    var yOpts = '';
    for (var i = MAX_YEAR; i >= MIN_YEAR; i--) yOpts += '<option value="' + i + '">' + i + '년</option>';
    y.innerHTML = yOpts;
    y.value = 1995;
    var mOpts = '';
    for (var k = 1; k <= 12; k++) mOpts += '<option value="' + k + '">' + k + '월</option>';
    m.innerHTML = mOpts; m.value = 1;

    var hOpts = '';
    for (var t = 0; t < 24; t++) hOpts += '<option value="' + t + '">' + (t < 10 ? '0' + t : t) + '시</option>';
    h.innerHTML = hOpts; h.value = 12;
    var miOpts = '';
    for (var q = 0; q < 60; q++) miOpts += '<option value="' + q + '">' + (q < 10 ? '0' + q : q) + '분</option>';
    mi.innerHTML = miOpts; mi.value = 0;

    y.addEventListener('change', updateDayOptions);
    m.addEventListener('change', updateDayOptions);
  }

  function daysInLunarMonth(y, m) {
    var solar = MN.lunarToSolar(y, m, state.leap, 1);
    if (!solar) return 0;
    var n = 0;
    for (var d = 1; d <= 30; d++) if (MN.lunarToSolar(y, m, state.leap, d)) n = d;
    return n;
  }

  function updateDayOptions() {
    var y = +$('#bYear').value, m = +$('#bMonth').value;
    var prev = +$('#bDay').value || 1;
    var max;
    if (state.calendar === 'lunar') {
      max = daysInLunarMonth(y, m) || 30;
      $('#dateHint').textContent = state.leap ? '음력 윤달 기준으로 입력해 주세요.' : '음력 기준으로 입력해 주세요. (1900~2050년)';
    } else {
      max = new Date(y, m, 0).getDate();
      $('#dateHint').textContent = '양력 기준으로 입력해 주세요.';
    }
    if (+$('#bYear').value > MAX_YEAR) max = 31;
    var opts = '';
    for (var d = 1; d <= max; d++) opts += '<option value="' + d + '">' + d + '일</option>';
    $('#bDay').innerHTML = opts;
    $('#bDay').value = Math.min(prev, max);

    // 음력 범위 안내
    if (state.calendar === 'lunar' && (+$('#bYear').value < LUNAR_MIN || +$('#bYear').value > LUNAR_MAX)) {
      $('#dateHint').textContent = '음력 변환은 1900~2050년만 지원해요. 양력으로 바꿔 입력해 주세요.';
    }
  }

  function bindSegments() {
    $$('[data-gender]').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('[data-gender]').forEach(function (x) { x.classList.remove('is-on'); });
        b.classList.add('is-on');
        state.gender = b.dataset.gender;
      });
    });
    $$('[data-cal]').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('[data-cal]').forEach(function (x) { x.classList.remove('is-on'); });
        b.classList.add('is-on');
        state.calendar = b.dataset.cal;
        var leapBtn = $('[data-leap]');
        leapBtn.hidden = state.calendar !== 'lunar';
        if (state.calendar !== 'lunar') { state.leap = false; leapBtn.classList.remove('is-on'); }
        updateDayOptions();
      });
    });
    $('[data-leap]').addEventListener('click', function () {
      state.leap = !state.leap;
      this.classList.toggle('is-on', state.leap);
      updateDayOptions();
    });
    $$('[data-master]').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('[data-master]').forEach(function (x) { x.classList.remove('is-on'); });
        b.classList.add('is-on');
        state.master = b.dataset.master;
      });
    });
  }

  function updateHourState() {
    var off = $('#unknownTime').checked;
    $('#bHour').disabled = off;
    $('#bMinute').disabled = off;
    $('#bHour').style.opacity = off ? .45 : 1;
    $('#bMinute').style.opacity = off ? .45 : 1;
  }

  function bindMisc() {
    $('#unknownTime').addEventListener('change', updateHourState);
    $('#backBtn').addEventListener('click', function () {
      $('#viewResult').hidden = true;
      $('#viewForm').hidden = false;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    $('#gotoReportBtn').addEventListener('click', function () {
      $('#lockArea').scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (state.unlocked) $('#reportArea').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('#cardBtn').addEventListener('click', downloadCard);
    $('#cardBtn2').addEventListener('click', downloadCard);
    $('#printBtn').addEventListener('click', function () { window.print(); });
  }

  function applyConfig() {
    $('#priceLabel').textContent = C.PRICE_LABEL;
    $('#buyNote').textContent = C.PURCHASE_NOTE;
    $('#footCalc').textContent = C.CALC_NOTE;
    $('#footOwner').textContent = C.FOOTER_OWNER;
    $('#footBusiness').textContent = C.FOOTER_BUSINESS;
    $('#footContact').textContent = C.FOOTER_CONTACT;
    $('#footNote').textContent = C.FOOTER_NOTE;
    var buy = $('#buyBtn');
    var channel = C.PURCHASE_CHANNEL || '스마트스토어';
    if (!C.PURCHASE_URL) {
      buy.parentElement.classList.add('is-empty');
      buy.textContent = channel + ' 오픈 준비 중입니다';
      buy.addEventListener('click', function (e) {
        e.preventDefault();
        toast(channel + ' 링크를 준비하고 있어요. 조금만 기다려 주세요!');
      });
    } else {
      buy.textContent = C.PURCHASE_BUTTON_TEXT || (channel + '에서 이용권 구매하기');
      buy.href = C.PURCHASE_URL;
    }
    if (C.SAMPLE_UNLOCK_ENABLED) {
      var sb = $('#sampleBtn');
      sb.hidden = false;
      sb.addEventListener('click', function () { unlockReport(true); });
    }
  }

  /* ---------- 입력 → 계산 ---------- */
  function bindForm() {
    $('#sajuForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var err = $('#formError');
      err.hidden = true;
      var y = +$('#bYear').value, m = +$('#bMonth').value, d = +$('#bDay').value;
      var unknown = $('#unknownTime').checked;
      var hour = +$('#bHour').value, minute = +$('#bMinute').value;

      if (state.calendar === 'lunar') {
        if (y < LUNAR_MIN || y > LUNAR_MAX) return showError('음력 변환은 1900~2050년만 지원해요. 양력으로 바꿔 입력해 주세요.');
        if (!MN.lunarToSolar(y, m, state.leap, d)) return showError('그 음력 날짜는 없어요. 윤달 여부와 일자를 확인해 주세요.');
      } else {
        if (y < MIN_YEAR || y > MAX_YEAR) return showError('1900~2100년 사이 생년월일을 입력해 주세요.');
        var maxD = new Date(y, m, 0).getDate();
        if (d < 1 || d > maxD) return showError('그 날짜는 없어요. 생년월일을 확인해 주세요.');
      }

      var chart = MN.buildChart({
        year: y, month: m, day: d,
        calendar: state.calendar, leap: state.leap,
        hour: unknown ? 0 : hour, minute: unknown ? 0 : minute,
        timeUnknown: unknown,
        name: $('#name').value.trim(),
        gender: state.gender,
        master: state.master
      });
      if (chart.error) return showError('사주를 계산하지 못했어요. 입력값을 확인해 주세요.');
      state.chart = chart;
      saveLast(chart, unknown, hour, minute);
      render(chart);
    });
  }

  function showError(msg) {
    var err = $('#formError');
    err.textContent = msg;
    err.hidden = false;
    err.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return false;
  }

  function saveLast(chart, unknown, hour, minute) {
    try {
      localStorage.setItem('mn_last', JSON.stringify({
        n: chart.name, g: state.gender, c: state.calendar, l: state.leap, m: state.master,
        y: chart.input.year, mo: chart.input.month, d: chart.input.day, un: unknown ? 1 : 0,
        h: hour, mi: minute
      }));
    } catch (e) {}
  }
  function restoreLast() {
    try {
      var v = JSON.parse(localStorage.getItem('mn_last') || 'null');
      if (!v) return;
      $('#name').value = v.n || '';
      state.gender = v.g || 'f'; state.master = v.m || 'dog';
      state.calendar = v.c || 'solar'; state.leap = !!v.l;
      $$('[data-gender]').forEach(function (b) { b.classList.toggle('is-on', b.dataset.gender === state.gender); });
      $$('[data-master]').forEach(function (b) { b.classList.toggle('is-on', b.dataset.master === state.master); });
      $$('[data-cal]').forEach(function (b) { b.classList.toggle('is-on', b.dataset.cal === state.calendar); });
      $('[data-leap]').hidden = state.calendar !== 'lunar';
      $('[data-leap]').classList.toggle('is-on', state.leap);
      $('#bYear').value = v.y; $('#bMonth').value = v.mo;
      updateDayOptions();
      $('#bDay').value = v.d;
      $('#unknownTime').checked = !!v.un;
      $('#bHour').value = v.h; $('#bMinute').value = v.mi;
      updateHourState();
    } catch (e) {}
  }

  /* ---------- 결과 렌더 ---------- */
  function elClass(elIdx) { return ['el-mok', 'el-hwa', 'el-to', 'el-geum', 'el-su'][elIdx]; }

  function render(chart) {
    $('#viewForm').hidden = true;
    var view = $('#viewResult');
    view.hidden = false;

    var nameTxt = chart.name ? chart.name : '나의 사주';
    $('#resName').textContent = nameTxt;
    var meta;
    if (chart.input.calendar === 'lunar') {
      meta = '음력 ' + chart.input.year + '.' + pad(chart.input.month) + '.' + pad(chart.input.day) +
        (chart.input.leap ? '(윤달)' : '') + ' → 양력 ' + chart.solar.y + '.' + pad(chart.solar.m) + '.' + pad(chart.solar.d);
    } else {
      meta = '양력 ' + chart.solar.y + '.' + pad(chart.solar.m) + '.' + pad(chart.solar.d);
    }
    meta += (chart.timeKnown ? ' ' + pad(chart.hour) + ':' + pad(chart.minute) : ' · 시간 모름') +
      ' · ' + (chart.gender === 'm' ? '남' : '여');
    $('#resMeta').textContent = meta;
    $('#resBadge').textContent = chart.strength;

    $('#resNote').textContent = '절기 절입 시각 기준으로 계산한 사주입니다. ' +
      (chart.timeKnown ? '' : '시간을 몰라 시주를 제외한 3주로 봤어요.');

    // 기둥
    var ph = '';
    chart.pillars.forEach(function (p) {
      var has = p.stem !== null;
      ph += '<div class="pillar' + (has ? '' : ' dim') + '">';
      ph += '<div class="p-label">' + p.label + '</div>';
      ph += '<div class="p-top">' + (has ? p.tenGodStem : '') + '</div>';
      if (has) {
        ph += '<div class="p-stem ' + elClass(MN.STEMS[p.stem].el) + '">' + MN.STEMS[p.stem].ch + '</div>';
        ph += '<div class="p-branch ' + elClass(MN.BRANCHES[p.branch].el) + '">' + MN.BRANCHES[p.branch].ch + '</div>';
        ph += '<div class="p-ko">' + MN.STEMS[p.stem].ko + MN.BRANCHES[p.branch].ko + '</div>';
        ph += '<div class="p-bot">' + p.tenGodBranch + '</div>';
      } else {
        ph += '<div class="p-stem">–</div><div class="p-branch">–</div><div class="p-ko">미상</div><div class="p-bot"></div>';
      }
      ph += '</div>';
    });
    $('#pillars').innerHTML = ph;

    // 오행
    var counts = chart.ohaeng, total = counts.reduce(function (a, b) { return a + b; }, 0);
    var oh = '';
    counts.forEach(function (n, i) {
      var pct = total ? Math.round(n / total * 100) : 0;
      oh += '<div class="bar-row">' +
        '<span class="el-name ' + elClass(i) + '">' + MN.ELS[i] + '</span>' +
        '<span class="bar"><span class="fill" style="width:0%;background:' + MN.EL_COLOR[MN.ELS[i]] + '"></span></span>' +
        '<span class="cnt">' + n + '</span></div>';
    });
    $('#ohaeng').innerHTML = oh;
    requestAnimationFrame(function () {
      var fills = $$('#ohaeng .fill');
      counts.forEach(function (n, i) { setTimeout(function () { fills[i].style.width = (total ? n / total * 100 : 0) + '%'; }, 40 * i); });
    });

    // 도사 말
    var lines = CT.freeLines(chart);
    $('#sayImg').src = chart.master === 'cat' ? 'assets/cat.webp?v=2' : 'assets/dog.webp?v=2';
    $('#sayWho').textContent = chart.master === 'cat' ? '시크 턱시도냥 도사' : '복슬 팩폭 강아지 도사';
    $('#sayGreet').textContent = CT.greeting(chart);
    $('#sayLines').innerHTML = lines.map(function (l) { return '<li>' + CT.escapeHtml(l) + '</li>'; }).join('');

    // 잠금 미리보기
    var sec1 = CT.report(chart)[0];
    var txt = sec1.html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    $('#blurPreview').textContent = txt.slice(0, 260);

    // 상태 초기화
    if (!state.unlocked) {
      $('#lockArea').hidden = false;
      $('#reportArea').hidden = true;
    } else {
      renderReport(chart);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  /* ---------- 이용권 코드 ---------- */
  function normalizeCode(raw) {
    var s = (raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (s.indexOf('MN') === 0) s = s.slice(2);
    if (s.length !== 8) return null;
    return 'MN-' + s.slice(0, 4) + '-' + s.slice(4);
  }

  async function sha256Hex(str) {
    var buf = new TextEncoder().encode(str);
    var digest = await crypto.subtle.digest('SHA-256', buf);
    return Array.prototype.map.call(new Uint8Array(digest), function (b) {
      return ('0' + b.toString(16)).slice(-2);
    }).join('');
  }

  function bindCodes() {
    $('#codeBtn').addEventListener('click', function () { tryUnlock(); });
    $('#codeInput').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); tryUnlock(); }
    });
    $('#codeInput').addEventListener('blur', function () {
      var canon = normalizeCode(this.value);
      if (canon) this.value = canon;
    });
    $('#codeInput').addEventListener('input', function () {
      var el = this, pos = el.selectionStart;
      var v = el.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (v.length > 10 && v.indexOf('MN') === 0) v = v.slice(0, 10);
      el.value = v;
    });
    // 이전에 열었던 코드 기억
    if (state.chart === null) {
      // 아직 없음
    }
    var saved = null;
    try { saved = localStorage.getItem('mn_unlocked_hash'); } catch (e) {}
    if (saved && (window.MN_CODE_HASHES || []).indexOf(saved) >= 0) {
      state.unlocked = true; // 이 브라우저에서 이미 인증한 코드
    }
  }

  async function tryUnlock() {
    var err = $('#codeError');
    err.hidden = true;
    var code = normalizeCode($('#codeInput').value);
    if (!code) {
      err.textContent = '코드 형식이 아니에요. MN-XXXX-XXXX 형태로 입력해 주세요.';
      err.hidden = false;
      return;
    }
    if (!window.crypto || !crypto.subtle) {
      err.textContent = '지금 브라우저에서는 코드 확인이 안 돼요. https 주소로 접속해 주세요.';
      err.hidden = false;
      return;
    }
    var hash;
    try { hash = await sha256Hex(code); } catch (e) {
      err.textContent = '코드 확인 중 문제가 생겼어요. 다시 시도해 주세요.';
      err.hidden = false; return;
    }
    var ok = (window.MN_CODE_HASHES || []).indexOf(hash) >= 0;
    if (!ok) {
      err.textContent = '사용할 수 없는 코드예요. 코드를 다시 확인해 주세요.';
      err.hidden = false;
      $('#codeInput').focus();
      return;
    }
    try { localStorage.setItem('mn_unlocked_hash', hash); } catch (e) {}
    unlockReport(false);
  }

  function unlockReport(isSample) {
    if (!state.chart) return;
    state.unlocked = true;
    state.sample = !!isSample;
    $('#lockArea').hidden = true;
    renderReport(state.chart);
    $('#reportArea').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderReport(chart) {
    var area = $('#reportArea');
    area.hidden = false;
    $('#lockArea').hidden = true;
    $('#reportTag').textContent = state.sample ? '체험 모드 (테스트용)' : '정밀 리포트 · 이용권 인증됨';
    $('#reportTitle').textContent = (chart.name ? chart.name + '님' : '나의') + ' 사주 정밀 리포트';
    $('#reportSub').textContent = chart.solar.y + '.' + pad(chart.solar.m) + '.' + pad(chart.solar.d) +
      (chart.timeKnown ? ' ' + pad(chart.hour) + '시' : ' (시간 모름)') + ' · ' + chart.strength +
      ' · ' + (chart.master === 'cat' ? '시크 턱시도냥 도사' : '복슬 팩폭 강아지 도사');

    var body = '';
    CT.report(chart).forEach(function (s) {
      body += '<article class="sec" id="' + s.id + '"><h3>' + s.title + '</h3>' + s.html + '</article>';
    });
    $('#reportBody').innerHTML = body;
  }

  /* ---------- 요약 카드 PNG ---------- */
  function loadImg(src) {
    return new Promise(function (res) {
      var im = new Image();
      im.onload = function () { res(im); };
      im.onerror = function () { res(null); };
      im.src = src;
    });
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  async function downloadCard() {
    var chart = state.chart;
    if (!chart) return;
    var W = 1080, H = 1350;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var x = cv.getContext('2d');
    var F = '"Noto Sans KR", sans-serif';
    if (document.fonts && document.fonts.ready) { try { await document.fonts.ready; } catch (e) {} }

    // 배경
    var g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#FFF9F2'); g.addColorStop(1, '#FFEFE0');
    x.fillStyle = g; x.fillRect(0, 0, W, H);

    // 상단 브랜드
    x.fillStyle = '#E85F2B';
    x.font = '700 30px ' + F;
    x.fillText('멍냥 팩폭 사주', 72, 92);
    x.fillStyle = '#9A938C';
    x.font = '400 23px ' + F;
    x.fillText('만세력으로 계산한 진짜 사주팔자', 72, 130);

    // 메인 카드
    var cardTop = 168, cardH = 520;
    x.fillStyle = '#1E2A44';
    roundRect(x, 56, cardTop, W - 112, cardH, 40); x.fill();

    x.fillStyle = '#FFC97A';
    x.font = '800 26px ' + F;
    x.fillText(chart.strength, 96, cardTop + 58);

    x.fillStyle = '#FFFFFF';
    x.font = '900 42px ' + F;
    x.fillText(chart.name ? chart.name + '님의 사주' : '나의 사주', 96, cardTop + 112);

    x.fillStyle = '#A9B2C8';
    x.font = '400 23px ' + F;
    x.fillText(chart.solar.y + '.' + pad(chart.solar.m) + '.' + pad(chart.solar.d) +
      ' · ' + (chart.timeKnown ? pad(chart.hour) + ':' + pad(chart.minute) : '시간 모름'), 96, cardTop + 148);

    // 4기둥
    var pw = (W - 192 - 36) / 4;
    chart.pillars.forEach(function (p, i) {
      var px = 96 + i * (pw + 12);
      var py = cardTop + 182;
      x.fillStyle = 'rgba(255,255,255,0.08)';
      roundRect(x, px, py, pw, 316, 24); x.fill();
      x.textAlign = 'center';
      x.fillStyle = '#8E99B4'; x.font = '700 22px ' + F;
      x.fillText(p.label, px + pw / 2, py + 38);
      if (p.stem !== null) {
        x.fillStyle = '#FFD9B8'; x.font = '700 78px ' + F;
        x.fillText(MN.STEMS[p.stem].ch, px + pw / 2, py + 138);
        x.fillText(MN.BRANCHES[p.branch].ch, px + pw / 2, py + 224);
        x.fillStyle = '#C9D0E2'; x.font = '400 23px ' + F;
        x.fillText(MN.STEMS[p.stem].ko + MN.BRANCHES[p.branch].ko, px + pw / 2, py + 272);
        x.fillStyle = '#8E99B4'; x.font = '400 20px ' + F;
        x.fillText(p.tenGodStem === '일간' ? '일간' : p.tenGodStem, px + pw / 2, py + 306);
      } else {
        x.fillStyle = '#6C7690'; x.font = '700 60px ' + F;
        x.fillText('–', px + pw / 2, py + 160);
        x.fillStyle = '#8E99B4'; x.font = '400 22px ' + F;
        x.fillText('시간 모름', px + pw / 2, py + 210);
      }
      x.textAlign = 'left';
    });

    // 도사 이미지 (카드 우측 상단)
    var master = await loadImg(chart.master === 'cat' ? 'assets/cat.webp?v=2' : 'assets/dog.webp?v=2');
    if (master) x.drawImage(master, W - 232, cardTop + 22, 136, 136);

    // 오행 바
    var counts = chart.ohaeng, total = counts.reduce(function (a, b) { return a + b; }, 0) || 1;
    x.fillStyle = '#20242F'; x.font = '800 29px ' + F;
    x.fillText('오행 분포', 72, 758);
    counts.forEach(function (n, i) {
      var by = 802 + i * 52;
      x.fillStyle = '#3B3F4A'; x.font = '800 25px ' + F;
      x.fillText(MN.ELS[i], 72, by + 24);
      x.fillStyle = '#F1E4D6';
      roundRect(x, 126, by + 5, W - 300, 24, 12); x.fill();
      x.fillStyle = MN.EL_COLOR[MN.ELS[i]];
      roundRect(x, 126, by + 5, Math.max(16, (W - 300) * (n / total)), 24, 12); x.fill();
      x.fillStyle = '#78716B'; x.font = '700 23px ' + F;
      x.fillText(n + '개', W - 148, by + 26);
    });

    // 3줄 팩폭
    x.fillStyle = '#20242F'; x.font = '800 29px ' + F;
    x.fillText('도사의 3줄 팩폭', 72, 1086);
    x.fillStyle = '#3B3F4A'; x.font = '600 26px ' + F;
    var lines = CT.freeLines(chart);
    lines.forEach(function (l, i) {
      var t = clipLine(l, 34);
      x.fillStyle = MN.EL_COLOR['화'];
      x.fillText('•', 72, 1140 + i * 50);
      x.fillStyle = '#3B3F4A';
      x.fillText(t, 102, 1140 + i * 50);
    });

    // 하단
    x.fillStyle = '#EADCCD';
    x.fillRect(72, 1272, W - 144, 1.5);
    x.fillStyle = '#9A938C'; x.font = '700 24px ' + F;
    x.fillText('나도 사주 보러 가기', 72, 1318);
    x.fillStyle = '#E85F2B';
    x.textAlign = 'right';
    x.fillText('remontree0726-create.github.io/meongnyang-saju', W - 72, 1318);
    x.textAlign = 'left';

    cv.toBlob(function (blob) {
      if (!blob) { toast('카드를 만들지 못했어요'); return; }
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = '멍냥사주_' + (chart.name || '나') + '_' + chart.solar.y + pad(chart.solar.m) + pad(chart.solar.d) + '.png';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      toast('요약 카드를 저장했어요. SNS에 올려보세요!');
    }, 'image/png');
  }

  // 카드용 한 줄 클리핑: 첫 문장 우선, 길면 말줄임
  function clipLine(text, max) {
    var first = text.split(/(?<=[.!?])\s/)[0];
    var t = (first.length >= 8 ? first : text);
    if (t.length > max) t = t.slice(0, max - 1) + '…';
    return t;
  }

  function wrapText(ctx, text, x0, y0, maxW, lh, maxLines) {
    var line = '', y = y0, lines = 0;
    for (var i = 0; i < text.length; i++) {
      var test = line + text[i];
      if (ctx.measureText(test).width > maxW) {
        ctx.fillText(line, x0, y);
        y += lh; lines++;
        line = text[i];
        if (lines >= maxLines) { ctx.fillText(line + '…', x0, y); return; }
      } else line = test;
    }
    if (line) ctx.fillText(line, x0, y);
  }

  /* ---------- toast ---------- */
  var toastTimer = null;
  function toast(msg) {
    var el = $('.toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('on'); }, 2600);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
